import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { keptByResume, readCrawlReport, resumeFilter } from "../fetch/fetchPages.ts"
import { writeFileAtomic, writeJsonAtomic } from "../io/files.ts"
import { PageCache, readRunId } from "../io/pageCache.ts"
import { holdCache } from "../io/runLock.ts"
import { AllowList } from "../net/allowList.ts"
import { selects } from "../pilot/list.ts"
import { isNotOwnSite } from "../sources/hosts.ts"
import { httpsHost, siteHost } from "../text/normalise.ts"
import { DiscoverError } from "./discover.ts"
import { readDiscovery } from "./files.ts"
import { bare, type CachedPage, findLinkPages, mergeLinkPages } from "./links.ts"
import type { KommuneDiscovery } from "./types.ts"

// The hosts only a link's text kept, for my one read before fetch runs again (ruling 8). Local:
// .cache/ is gitignored, and this file is never printed.
export const ANCHOR_ONLY_FILE = "links/anchor-only-hosts.txt"

export type KommuneLinks = {
	kommune: string
	pagesRead: number
	unreadable: number
	linksKept: number
	linkPages: number
	newHosts: number
}
export type LinksRun = {
	kommuner: KommuneLinks[]
	// Selected kommuner whose own pages this fetch run did not touch, as after a narrower fetch.
	// Links leaves their link pages as they were.
	notRead: string[]
	uncached: number
	// Each new host once, however many kommuner link to it: the number the PR body gives.
	newHosts: number
	anchorOnlyHosts: number
}

// Recall Fix 2's links step. It holds the page cache lock, so no fetch or discover runs alongside
// it, reads every kommune's own pages the current fetch run keeps (stored by this run, or a copy
// under 24 hours old that fetch --resume kept), works out everything first,
// and then writes in this order:
// 1. hosts.json with the new link hosts added: a stop after it leaves allowed hosts with no
//    pages, never pages on a host fetch refuses.
// 2. run.json marked unfinished when fetch --resume would still fetch a link page: a stop after
//    it makes verify and score refuse until fetch --resume has run, which is the safe side.
// 3. the kommune files: the ones it read, and any other that holds a link page on a struck host.
// 4. hosts.json again, without the link hosts on the own-site deny list, once no kommune file
//    holds a page on them. A strike takes effect here.
// 5. the anchor-only host list. A run that reads only part of the pilot keeps the earlier lines
//    of hosts still allowed, so a narrower run never wipes a host I have not read yet.
// A selected kommune whose own pages this fetch run did not touch (after a narrower fetch) is not
// read: its link pages stay as they were, apart from a strike, and the summary names it. The run
// touched a page when it keeps a copy of it or reached it and could not store it.
// A selection that matches no kommune is refused before anything is written.
export function runLinks(o: {
	root: string
	only: readonly string[]
	notOwnSite?: (host: string) => boolean
	write?: (path: string, data: unknown) => void
	writeText?: (path: string, text: string) => void
	now?: number
}): LinksRun {
	const write = o.write ?? writeJsonAtomic
	const writeText = o.writeText ?? writeFileAtomic
	const notOwnSite = o.notOwnSite ?? ((host: string) => isNotOwnSite(host))
	const now = o.now ?? Date.now()
	const discoverDir = join(o.root, "discover")
	const pagesDir = join(o.root, "pages")
	const held = holdCache(pagesDir)
	try {
		const found = readDiscovery(discoverDir)
		const selected = found.kommuner.filter((x) => selects(o.only, x.kommune))
		if (selected.length === 0) {
			throw new DiscoverError(`no kommune matches --only ${o.only.join(",")}: nothing was written`)
		}
		const runId = readRunId(pagesDir)
		if (runId === undefined) throw new DiscoverError("pages/run.json is missing: run fetch first")
		const cache = new PageCache(pagesDir, { dryRun: true })
		// Every host discover itself wrote, with or without www.: a link host outside it is new.
		const discovered = new Set([
			...found.kommuner.flatMap((k) => [
				...k.pages.filter((p) => p.from !== "link").flatMap((p) => siteHost(p.url) ?? []),
				...k.units.flatMap((u) => (u.website === undefined ? [] : (siteHost(u.website) ?? []))),
			]),
			...found.national.pages.flatMap((p) => siteHost(p.url) ?? []),
		])
		// A struck host leaves the allow list only when links put it there. A provider host
		// discover wrote (a unit's Brreg website) stays until discover itself drops it, since
		// verify builds its allow list from this file.
		const struck = (host: string) => notOwnSite(host) && !discovered.has(bare(host))
		const allow = AllowList.restore(found.hosts)
		// Pages this fetch run asked for and could not store: expected misses, not work for fetch.
		const notFetched = readCrawlReport(join(pagesDir, "report.json"))?.notFetched ?? []
		const tried = new Set(notFetched.map((n) => n.url))
		// The pages this fetch run dealt with and could not store: a 404, a robots refusal, a host
		// off the allow list. A page skipped because its host stopped was never asked for, so it
		// does not show that the run reached its kommune.
		const reached = new Set(notFetched.filter((n) => n.reason !== "hostSkipped").map((n) => n.url))
		const newHosts = new Set<string>()
		// Keyed by the bare host, so www. and bare spellings of one site make one line.
		const anchorOnly = new Map<string, string>()
		const kommuner: KommuneLinks[] = []
		const notRead: string[] = []
		const read = new Set<KommuneDiscovery>()
		const updated: KommuneDiscovery[] = []
		let uncached = 0
		for (const k of selected) {
			const { cached, unreadable, untouched } = readOwnPages(k, cache, runId, now, reached)
			// A kommune this fetch run left alone is not the same as no links on its pages: stripping
			// its link pages here would undo the last links run that did read them.
			if (untouched) {
				notRead.push(k.kommune)
				continue
			}
			read.add(k)
			const result = findLinkPages(k, cached, notOwnSite)
			// A host whose pages were all discovered already gives fetch nothing new to reach, so
			// only the hosts of this run's link pages join the allow list.
			const pageHosts = new Set(result.pages.flatMap((p) => httpsHost(p.url) ?? []))
			const kommuneNew = new Set<string>()
			for (const h of result.hosts.filter((x) => pageHosts.has(x.host))) {
				allow.add(h.host, "provider", "ownPage")
				const key = bare(h.host)
				if (discovered.has(key)) continue
				kommuneNew.add(key)
				newHosts.add(key)
				if (h.anchorOnly && !anchorOnly.has(key)) anchorOnly.set(key, h.host)
			}
			// A link page is uncached exactly when fetch --resume would fetch it (fetch's own rule: not
			// stored by this run, and no copy under 24 hours old), unless this run tried it already.
			// A copy an older run stored weeks ago is fetched again, so verify never reads it as new;
			// and a resume fetches every page counted here, so a re-run of links counts none of them.
			const toFetch = result.pages.map((p) => p.url).filter((url) => !tried.has(url))
			uncached += resumeFilter(toFetch, cache, runId, now).length
			kommuner.push({
				kommune: k.kommune,
				pagesRead: cached.length,
				unreadable,
				linksKept: result.linksKept,
				linkPages: result.pages.length,
				newHosts: kommuneNew.size,
			})
			updated.push(mergeLinkPages(k, result.pages))
		}
		// hosts.json is shared: a struck host's link pages leave the other kommune files too.
		for (const k of found.kommuner.filter((x) => !read.has(x))) {
			const pages = k.pages.filter((p) => p.from !== "link" || !struck(httpsHost(p.url) ?? ""))
			if (pages.length < k.pages.length) updated.push({ ...k, pages })
		}
		const grown = allow.entries()
		const kept = grown.filter((e) => !(e.kind === "provider" && struck(e.host)))
		const listed = new Map(anchorOnly)
		if (read.size < found.kommuner.length) {
			const allowed = new Set(kept.map((e) => e.host))
			for (const host of readLines(join(o.root, ANCHOR_ONLY_FILE))) {
				if (allowed.has(host) && !listed.has(bare(host))) listed.set(bare(host), host)
			}
		}
		write(join(discoverDir, "hosts.json"), grown)
		if (uncached > 0) write(join(pagesDir, "run.json"), { runId, finished: false })
		for (const k of updated) write(join(discoverDir, "kommuner", `${k.kommune}.json`), k)
		if (kept.length < grown.length) write(join(discoverDir, "hosts.json"), kept)
		const lines = [...listed.values()].sort().map((h) => `${h}\n`)
		writeText(join(o.root, ANCHOR_ONLY_FILE), lines.join(""))
		return {
			kommuner,
			notRead,
			uncached,
			newHosts: newHosts.size,
			anchorOnlyHosts: anchorOnly.size,
		}
	} finally {
		held.release()
	}
}

// The kommune's own pages the current fetch run keeps, as links reads them: the pages it lists
// that land on its own site. A page whose file no longer matches its entry is unreadable.
// untouched: links would read some page of the kommune, and this fetch run neither keeps one of
// them nor reached one, so there is nothing of it to read. A page links would read sits on the
// kommune's own host, or its last cached copy, of any age, landed there; a unit's own site the
// kommune lists is not one.
function readOwnPages(
	k: KommuneDiscovery,
	cache: PageCache,
	runId: string,
	now: number,
	reached: ReadonlySet<string>
): { cached: CachedPage[]; unreadable: number; untouched: boolean } {
	const own = k.site === undefined ? undefined : siteHost(`https://${k.site.host}/`)
	const cached: CachedPage[] = []
	let unreadable = 0
	if (own === undefined) return { cached, unreadable, untouched: false }
	const ownHost = (url: string) => siteHost(url) === own
	let pages = 0
	let touched = false
	for (const p of k.pages) {
		if (p.from === "link") continue
		const entry = cache.get(p.url)
		if (!ownHost(p.url) && (entry === undefined || !ownHost(entry.finalUrl))) continue
		pages++
		if (reached.has(p.url)) touched = true
		if (entry === undefined || !keptByResume(entry, runId, now)) continue
		touched = true
		if (!ownHost(entry.finalUrl)) continue
		const html = cache.read(entry)
		if (html === undefined) unreadable++
		else cached.push({ url: entry.url, finalUrl: entry.finalUrl, html })
	}
	return { cached, unreadable, untouched: pages > 0 && !touched }
}

const readLines = (path: string) =>
	existsSync(path)
		? readFileSync(path, "utf8")
				.split("\n")
				.map((l) => l.trim())
				.filter((l) => l !== "")
		: []

// What the command prints. Actions logs are public: counts and kommune numbers only.
export function formatLinksSummary(r: LinksRun): string {
	const sum = (f: (k: KommuneLinks) => number) => r.kommuner.reduce((n, k) => n + f(k), 0)
	const line = (label: string, k: Omit<KommuneLinks, "kommune">) =>
		`${label}: ${k.pagesRead} pages read${k.unreadable > 0 ? ` (${k.unreadable} unreadable)` : ""}, ${k.linksKept} links kept, ${k.linkPages} link pages, ${k.newHosts} new hosts`
	return [
		...r.kommuner.map((k) => line(k.kommune, k)),
		line("Total", {
			pagesRead: sum((k) => k.pagesRead),
			unreadable: sum((k) => k.unreadable),
			linksKept: sum((k) => k.linksKept),
			linkPages: sum((k) => k.linkPages),
			// Each host once, not the sum: two kommuner linking to one host add one host.
			newHosts: r.newHosts,
		}),
		...(r.notRead.length === 0
			? []
			: [
					r.notRead.length === 1
						? `1 kommune not read (${r.notRead[0]}): this fetch run did not touch its own pages, so its link pages stay as they were. If its host stopped in this run, run fetch --resume; otherwise run a fetch that includes it. Then run links again.`
						: `${r.notRead.length} kommuner not read (${r.notRead.join(", ")}): this fetch run did not touch their own pages, so their link pages stay as they were. If their hosts stopped in this run, run fetch --resume; otherwise run a fetch that includes them. Then run links again.`,
				]),
		`${r.anchorOnlyHosts} new hosts kept on the link text alone, listed in ${ANCHOR_ONLY_FILE} in the cache folder.`,
		r.uncached > 0
			? `${r.uncached} link pages are not cached yet: run fetch --resume with the same selection.`
			: r.kommuner.length === 0
				? "No kommune was read."
				: "Every link page is cached already.",
	].join("\n")
}
