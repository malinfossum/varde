import { existsSync, readFileSync } from "node:fs"
import { z } from "zod"
import type { LicenceStatus } from "../gates/types.ts"
import { wwwTwin } from "../net/allowList.ts"
import { HttpsUrl, NonBlank } from "../schema/common.ts"
import type { CuratedUnit } from "../schema/curated.ts"
import type { LockField } from "../schema/lock.ts"
import { FIXED_HOSTS } from "../sources/hosts.ts"
import { REGISTER_SOURCES } from "../sources/registers.ts"
import { httpsHost } from "../text/normalise.ts"

// data/credits.json: the lines Om Varde shows under «Kilder og lisenser», each with the hosts
// whose values it credits. The publish gate reads it; the Om Varde section renders it.
export const CreditsFile = z.strictObject({
	credits: z.array(
		z.strictObject({
			hosts: z
				.array(
					z
						.string()
						.regex(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/, "a bare lowercase host name, like data.brreg.no")
				)
				.min(1),
			line: NonBlank,
			link: HttpsUrl,
		})
	),
})
export type CreditsFile = z.infer<typeof CreditsFile>

// Values that owe a credit line before they publish: open register data (NLOD, CC BY) and a
// catalog whose owner said yes (Kirkens Bymisjon's condition is that Varde shows the information
// comes from their site). Nav's office pages are its own, but the license request promised Nav a
// credit too. A kommune's or provider's own page owes no line: its source link sits beside the
// value instead.
const OWING_LICENSES: ReadonlySet<LicenceStatus> = new Set(["nlod", "ccBy", "granted"])

const BRREG_HOST = REGISTER_SOURCES.brreg.host
const NAV_HOST = REGISTER_SOURCES.nav.host
const KARTVERKET_HOST = REGISTER_SOURCES.kartverket.host
// KLASS's kommune number is in every lock, and NKLM's file only cross-checks legevakt values, so
// no value names either host: they are owed per lock file and per included unit instead.
const KLASS_HOST = REGISTER_SOURCES.klass.host
const NKLM_HOST = REGISTER_SOURCES.nklm.host
// A register's second host in FIXED_HOSTS (a redirect target) owes the register's line.
const REGISTER_ALIASES: Readonly<Record<string, string>> = {
	"www.ssb.no": KLASS_HOST,
	"www.norceresearch.no": NKLM_HOST,
}
const LABELS: Readonly<Record<string, string>> = {
	[KLASS_HOST]: `${KLASS_HOST} (KLASS)`,
	[NKLM_HOST]: `${NKLM_HOST} (NKLM)`,
}

// The host a source URL owes its credit to, as REGISTER_SOURCES or FIXED_HOSTS names it, or
// undefined. A catalog's www twin counts as the catalog, since the allow-list lets it in, and
// nav.no counts as Nav; any other register goes by its exact host.
function owedCreditHost(sourceUrl: string): string | undefined {
	const host = httpsHost(sourceUrl)
	if (host === undefined) return undefined
	const entry = FIXED_HOSTS.find(
		(e) =>
			e.host === host ||
			((e.kind !== "register" || e.host === NAV_HOST) && wwwTwin(host) === e.host)
	)
	if (entry === undefined) return undefined
	if (!OWING_LICENSES.has(entry.licence) && entry.host !== NAV_HOST) return undefined
	return REGISTER_ALIASES[entry.host] ?? entry.host
}

type Tally = { values: number; units: number; files: number; first: string }

// What owes a line, by host: accepted lock values, included curated units and lock files, with
// the first file (as <folder>/<file>) that holds one. Counts only, never a value.
export class OwedCredits {
	readonly #owed = new Map<string, Tally>()

	#note(host: string, kind: "values" | "units" | "files", at: string): void {
		const tally = this.#owed.get(host) ?? { values: 0, units: 0, files: 0, first: at }
		tally[kind] += 1
		this.#owed.set(host, tally)
	}

	// An accepted value owes its source's line, and Kartverket's when it holds an address id. Each
	// host counts once a value.
	lockField(field: LockField, at: string): void {
		if (field.status !== "accepted") return
		const hosts = new Set<string>()
		const host = owedCreditHost(field.sourceUrl)
		if (host !== undefined) hosts.add(host)
		if (field.addressId !== undefined) hosts.add(KARTVERKET_HOST)
		for (const h of hosts) this.#note(h, "values", at)
	}

	// A lock with an accepted value owes KLASS's line, and NKLM's when verify read an NKLM edition.
	lockFile(anyAccepted: boolean, nklmEdition: string | undefined, at: string): void {
		if (!anyAccepted) return
		this.#note(KLASS_HOST, "files", at)
		if (nklmEdition !== undefined) this.#note(NKLM_HOST, "files", at)
	}

	// An included unit's curated entry can publish what no lock field carries: verify keeps the
	// curated name when a page heading is not the unit's name, and the entry holds Brreg's org
	// number, Nav's office id and the pages the unit was read from. Its id is Brreg's org number
	// (org:), Kartverket's adresseid (adr:) or the page's own URL (url:, credited through its page
	// host), and it publishes under its KLASS kommune number.
	// Each host counts once a unit.
	curatedUnit(unit: CuratedUnit, at: string): void {
		if (!unit.include) return
		const hosts = new Set<string>([KLASS_HOST])
		if (unit.sources.orgNumber !== undefined || unit.unitId.startsWith("org:")) {
			hosts.add(BRREG_HOST)
		}
		if (unit.unitId.startsWith("adr:")) hosts.add(KARTVERKET_HOST)
		if (unit.sources.navOfficeId !== undefined) hosts.add(NAV_HOST)
		for (const page of unit.sources.pages) {
			const host = owedCreditHost(page)
			if (host !== undefined) hosts.add(host)
		}
		for (const host of hosts) this.#note(host, "units", at)
	}

	// Every owed host the credits file names no line for, sorted by host. A www twin or a
	// register's second host in the file counts, so www.kirkensbymisjon.no credits
	// kirkensbymisjon.no and www.ssb.no credits KLASS.
	missing(credits: CreditsFile): string[] {
		const credited = new Set(
			credits.credits.flatMap((c) =>
				c.hosts.flatMap((h) => [
					h,
					wwwTwin(h),
					...(REGISTER_ALIASES[h] === undefined ? [] : [REGISTER_ALIASES[h]]),
				])
			)
		)
		return [...this.#owed.entries()]
			.filter(([host]) => !credited.has(host))
			.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
			.map(([host, t]) => {
				const parts = [
					count(t.values, "accepted value"),
					count(t.units, "included unit"),
					count(t.files, "lock file"),
				].filter((p) => p !== "")
				const need = t.values + t.units + t.files === 1 ? "needs" : "need"
				return `data/credits.json has no line for ${LABELS[host] ?? host}: ${parts.join(" and ")} ${need} one, first ${t.first}`
			})
	}
}

function count(n: number, noun: string): string {
	return n === 0 ? "" : `${n} ${noun}${n === 1 ? "" : "s"}`
}

export type CreditsRead =
	| { kind: "missing" }
	| { kind: "broken"; problems: string[] }
	| { kind: "ok"; file: CreditsFile }

// Reads data/credits.json. Every check reads its shape, since the Om Varde section renders it; a
// problem names the file and the path, never the file's text (an unknown key is named by kind).
export function readCredits(path: string): CreditsRead {
	if (!existsSync(path)) return { kind: "missing" }
	let data: unknown
	try {
		data = JSON.parse(readFileSync(path, "utf8"))
	} catch {
		return { kind: "broken", problems: ["data/credits.json is not valid JSON"] }
	}
	const parsed = CreditsFile.safeParse(data)
	if (parsed.success) return { kind: "ok", file: parsed.data }
	return {
		kind: "broken",
		problems: parsed.error.issues.map((i) => {
			const at = i.path.length === 0 ? "" : ` ${i.path.join(".")}`
			return `data/credits.json${at}: ${i.code === "unrecognized_keys" ? "unknown key" : i.message}`
		}),
	}
}

// The publish gate, part two. Every source that owes a credit line needs one in data/credits.json
// before its values publish, since Om Varde renders that file under «Kilder og lisenser». A
// missing file fails too; a broken one is already reported by every check.
export function creditProblems(credits: CreditsRead, owed: OwedCredits): string[] {
	if (credits.kind === "missing") return ["data/credits.json is missing"]
	return credits.kind === "ok" ? owed.missing(credits.file) : []
}
