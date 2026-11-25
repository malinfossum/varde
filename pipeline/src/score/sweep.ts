import { join } from "node:path"
import { DiscoverError } from "../discover/discover.ts"
import { type DiscoveryFiles, readDiscovery } from "../discover/files.ts"
import { readJsonDir } from "../io/files.ts"
import { CLAUDEBOT_BLOCKED, selects } from "../pilot/list.ts"
import { FIELD_NAMES } from "../schema/common.ts"
import { CuratedFile } from "../schema/curated.ts"
import { evidenceQuotes, type LockFile } from "../schema/lock.ts"
import { isKnownWord, midSentenceWords } from "../text/names.ts"
import { siteHost } from "../text/normalise.ts"
import { blockedHostsOf, readAllLocks, ScoreLoadError } from "./load.ts"
import { compareText } from "./sample.ts"

// Lines for a kommune that allows ClaudeBot may be read in an AI session. Lines for the seven that
// block it, and lines whose page or value lies on one of their sites, never go into one, so I read
// those myself. They come last, under their own heading.
export const SWEEP_HEADER =
	"Lines above the read-yourself heading below may be read in an AI session."
export const BLOCKED_HEADER = `Read yourself, and never paste into an AI session: the lines below are for ${CLAUDEBOT_BLOCKED.join(", ")} (they block ClaudeBot), or their page or value lies on one of those kommuners' sites.`
const HOSTS_UNKNOWN =
	"The sites of the kommuner that block ClaudeBot are not known (no discover files, or one has no site there), so every line is under the read-yourself heading."

// What makes a line one I read myself: its kommune blocks ClaudeBot, or its field's source or a
// page of its unit lies on one of their sites (siteHost form). No hosts: their sites are not
// known, so every line is.
export type Blocked = { kommuner: readonly string[]; hosts?: readonly string[] }

export type SweepLine = {
	kommune: string
	unitId: string
	field: string
	where: "value" | "role" | "quote"
	word: string
	blocked: boolean
}

// The capitalised word a value opens with, if any. A value is short, so a one-word name, or the
// first word of a name, would otherwise never be listed.
function openingWord(text: string): string[] {
	const word = /^\s*(\p{Lu}[\p{L}\p{M}]*(?:[-\u2010\u2011][\p{L}\p{M}]+)*)/u.exec(text)?.[1]
	return word === undefined ? [] : [word]
}

// Every capitalised word left in a field's value, role and quotes that does not open a sentence
// and is not a word Varde knows, once per kommune, unit, field, place and word. A value's own
// first word is listed too, since a value is often a name by itself. A dropped field
// holds no text. The "[navn]" marker is lower case, so it is never a word here, and the word
// after it still counts as mid-sentence.
export function sweepLocks(
	locks: readonly LockFile[],
	places: readonly string[],
	blocked: Blocked
): SweepLine[] {
	const lines = new Map<string, SweepLine>()
	// isKnownWord builds its place set on every call, so each distinct word is asked once.
	const known = new Map<string, boolean>()
	const isKnown = (word: string): boolean => {
		let answer = known.get(word)
		if (answer === undefined) {
			answer = isKnownWord(word, places)
			known.set(word, answer)
		}
		return answer
	}
	const hosts = blocked.hosts === undefined ? undefined : new Set(blocked.hosts)
	const onBlockedSite = (url: string) => {
		const host = siteHost(url)
		return hosts === undefined || (host !== undefined && hosts.has(host))
	}
	for (const lock of locks) {
		const kommuneBlocked = blocked.kommuner.includes(lock.kommune)
		for (const unit of lock.units) {
			const unitBlocked =
				kommuneBlocked ||
				hosts === undefined ||
				unit.sources.some((s) => s.kind === "page" && onBlockedSite(s.ref))
			for (const field of FIELD_NAMES) {
				const f = unit.fields[field]
				if (f === undefined || f.status === "dropped") continue
				const lineBlocked = unitBlocked || onBlockedSite(f.sourceUrl)
				const texts: [SweepLine["where"], string][] = []
				if (typeof f.value === "string") texts.push(["value", f.value])
				if (f.role !== undefined) texts.push(["role", f.role])
				for (const q of f.evidence === undefined ? [] : evidenceQuotes(f.evidence))
					texts.push(["quote", q])
				for (const [where, text] of texts) {
					const words =
						where === "value"
							? [...openingWord(text), ...midSentenceWords(text)]
							: midSentenceWords(text)
					for (const word of words) {
						if (isKnown(word)) continue
						const line = {
							kommune: lock.kommune,
							unitId: unit.unitId,
							field,
							where,
							word,
							blocked: lineBlocked,
						}
						lines.set([lock.kommune, unit.unitId, field, where, word].join("\u0000"), line)
					}
				}
			}
		}
	}
	return [...lines.values()].sort(
		(a, b) =>
			compareText(a.kommune, b.kommune) ||
			compareText(a.unitId, b.unitId) ||
			compareText(a.field, b.field) ||
			compareText(a.where, b.where) ||
			compareText(a.word, b.word)
	)
}

// The lines an AI session may read first, then the read-yourself heading and the lines under it,
// then the count.
export function formatSweep(lines: readonly SweepLine[]): string {
	const text = (l: SweepLine) => `${l.kommune} ${l.unitId} ${l.field} ${l.where}: ${l.word}`
	return [
		...lines.filter((l) => !l.blocked).map(text),
		BLOCKED_HEADER,
		...lines.filter((l) => l.blocked).map(text),
		`${lines.length} words to read.`,
	].join("\n")
}

function discoveryOf(cacheDir: string): DiscoveryFiles | undefined {
	try {
		return readDiscovery(join(cacheDir, "discover"))
	} catch (err) {
		if (!(err instanceof DiscoverError)) throw err
		return undefined
	}
}

// Place names from discover's files when the cache has them; else from the curated files, which
// hold each kommune's KLASS name and are committed beside the locks.
export function sweepPlaces(
	root: string,
	cacheDir: string,
	discovery: DiscoveryFiles | undefined = discoveryOf(cacheDir)
): string[] {
	if (discovery !== undefined) return discovery.kommuner.map((k) => k.name)
	return readJsonDir(join(root, "data", "curated")).flatMap((f) => {
		const parsed = CuratedFile.safeParse(f.data)
		return parsed.success ? [parsed.data.name] : []
	})
}

// The sites of every kommune that blocks ClaudeBot, as score finds them, or undefined when discover
// lacks one: a unit of any kommune can be hosted there.
function blockedSites(discovery: DiscoveryFiles | undefined): string[] | undefined {
	if (discovery === undefined) return undefined
	try {
		return blockedHostsOf(discovery, CLAUDEBOT_BLOCKED)
	} catch (err) {
		if (err instanceof ScoreLoadError) return undefined
		throw err
	}
}

// What the sweep command prints. It reads only, and returns the text: no file is written.
export function runSweep(root: string, cacheDir: string, only: readonly string[]): string {
	const discovery = discoveryOf(cacheDir)
	const places = sweepPlaces(root, cacheDir, discovery)
	const hosts = blockedSites(discovery)
	const notes = [
		...(places.length === 0
			? [
					"No place names found (no discover files, no curated files), so kommune names are listed too.",
				]
			: []),
		...(hosts === undefined ? [HOSTS_UNKNOWN] : []),
	]
	const locks = readAllLocks(root).filter((lock) => selects(only, lock.kommune))
	const blocked: Blocked = {
		kommuner: CLAUDEBOT_BLOCKED,
		...(hosts === undefined ? {} : { hosts }),
	}
	return [SWEEP_HEADER, ...notes, formatSweep(sweepLocks(locks, places, blocked))].join("\n")
}
