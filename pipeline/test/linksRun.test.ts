import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { DiscoverError } from "../src/discover/discover.ts"
import { ANCHOR_ONLY_FILE, formatLinksSummary, runLinks } from "../src/discover/linksRun.ts"
import type { DiscoveredPage, KommuneDiscovery } from "../src/discover/types.ts"
import { writeJsonAtomic } from "../src/io/files.ts"
import { markRunFinished, PageCache, writeRunId } from "../src/io/pageCache.ts"
import { CacheBusyError, holdCache } from "../src/io/runLock.ts"
import { AllowList } from "../src/net/allowList.ts"
import type { HostEntry } from "../src/sources/hosts.ts"

const RUN = "run-0000-links"
const T = "2026-12-04T09:00:00Z"
const OWN = "https://www.eksempel.kommune.no"
const PAGE = `${OWN}/helse/`
const LINKED = "https://www.annet-navn.no/tilbud/"
// A national page on the kommune's own host, so only the national-page rule keeps it unread.
const NATIONAL = `${OWN}/nasjonalt/`

const kommune = (): KommuneDiscovery => ({
	kommune: "3405",
	name: "Lillehammer",
	discoveredAt: T,
	site: {
		host: "www.eksempel.kommune.no",
		sitemap: "probe",
		sitemapUrls: 1,
		servicePages: 1,
		kept: 1,
		truncated: false,
	},
	brregComplete: true,
	allSitemapUrls: [],
	units: [
		{ orgNumber: "999999992", name: "EKSEMPEL HJELPESENTER", orgForm: "FLI", register: "enheter" },
	],
	pages: [{ url: PAGE, from: "sitemap" }],
})

const fetched = (url: string, body: string, fetchedAt = T) => ({
	ok: true as const,
	url,
	finalUrl: url,
	status: 200,
	contentType: "text/html",
	headers: {},
	body,
	fetchedAt,
})

// A cache as discover and one finished fetch leave it.
function cacheDir(
	o: {
		runOfPage?: string
		cacheLinked?: boolean
		// The deep link page as an older fetch run stored it, fetched at this time.
		linkedByOlderRun?: string
		noSite?: boolean
		body?: string
		edit?: (k: KommuneDiscovery) => KommuneDiscovery
		national?: DiscoveredPage[]
		cacheNational?: string
		hosts?: (allow: AllowList) => void
		// A second kommune file, 3407, with no site of its own.
		second?: boolean
	} = {}
) {
	const root = mkdtempSync(join(tmpdir(), "varde-links-"))
	const discover = join(root, "discover")
	const allow = new AllowList()
	allow.add("www.eksempel.kommune.no", "kommune", "ownPage")
	o.hosts?.(allow)
	writeJsonAtomic(join(discover, "report.json"), {
		ranAt: T,
		date: "2026-12-04",
		only: ["3405"],
		kommuner: o.second === true ? ["3405", "3407"] : ["3405"],
		renumberings: [],
		nameMismatches: [],
		problems: [],
		hosts: [],
		notFetched: [],
	})
	writeJsonAtomic(join(discover, "national.json"), {
		discoveredAt: T,
		pages: o.national ?? [],
		catalogues: [],
		navOffices: 0,
	})
	writeJsonAtomic(join(discover, "hosts.json"), allow.entries())
	const k = o.edit === undefined ? kommune() : o.edit(kommune())
	writeJsonAtomic(
		join(discover, "kommuner", "3405.json"),
		o.noSite === true ? { ...k, site: undefined } : k
	)
	if (o.second === true) {
		writeJsonAtomic(join(discover, "kommuner", "3407.json"), {
			...kommune(),
			kommune: "3407",
			name: "Gjøvik",
			site: undefined,
			pages: [],
		})
	}
	const pages = join(root, "pages")
	const cache = new PageCache(pages, { runId: o.runOfPage ?? RUN })
	cache.put(fetched(PAGE, o.body ?? `<main><a href="${LINKED}">Eksempel hjelpesenter</a></main>`))
	if (o.cacheLinked === true) {
		cache.put(fetched(LINKED, "<h1>Eksempel hjelpesenter</h1>"))
		cache.put(fetched("https://www.annet-navn.no/", "<h1>Eksempel hjelpesenter</h1>"))
	}
	if (o.cacheNational !== undefined) cache.put(fetched(NATIONAL, o.cacheNational))
	if (o.linkedByOlderRun !== undefined) {
		cache.put(fetched("https://www.annet-navn.no/", "<h1>Eksempel hjelpesenter</h1>"))
	}
	cache.save()
	if (o.linkedByOlderRun !== undefined) {
		const older = new PageCache(pages, { runId: "run-0000-older" })
		older.put(fetched(LINKED, "<h1>Eksempel hjelpesenter</h1>", o.linkedByOlderRun))
		older.save()
	}
	writeRunId(pages, RUN)
	markRunFinished(pages, RUN)
	return root
}
// A narrower fetch run after links: a new run id, and a day later, so no older copy is kept.
const LATER = Date.parse(T) + 25 * 3600_000
function newFetchRun(root: string) {
	writeRunId(join(root, "pages"), "run-0001-narrower")
	markRunFinished(join(root, "pages"), "run-0001-narrower")
}
const linkPagesOf = (root: string, kommune: string) =>
	(JSON.parse(read(root, `discover/kommuner/${kommune}.json`)) as KommuneDiscovery).pages.filter(
		(p) => p.from === "link"
	)
// The current fetch run's crawl report, with these pages listed as not fetched.
const writeReport = (root: string, notFetched: unknown[]) =>
	writeJsonAtomic(join(root, "pages", "report.json"), { hosts: [], notFetched })
const read = (root: string, path: string) => readFileSync(join(root, path), "utf8")
const hostsIn = (root: string) =>
	(JSON.parse(read(root, "discover/hosts.json")) as HostEntry[]).map((e) => e.host)
const FILES = [
	"discover/hosts.json",
	"discover/kommuner/3405.json",
	"pages/run.json",
	ANCHOR_ONLY_FILE,
]

describe("runLinks", () => {
	it("adds the link pages and hosts, lists the anchor-only host and marks the fetch unfinished", () => {
		const root = cacheDir()
		const run = runLinks({ root, only: ["3405"] })
		const k = JSON.parse(read(root, "discover/kommuner/3405.json")) as KommuneDiscovery
		expect(k.pages.filter((p) => p.from === "link").map((p) => p.url)).toEqual([
			"https://www.annet-navn.no/",
			LINKED,
		])
		expect(read(root, "discover/hosts.json")).toContain('"www.annet-navn.no"')
		expect(JSON.parse(read(root, "pages/run.json"))).toEqual({ runId: RUN, finished: false })
		expect(read(root, ANCHOR_ONLY_FILE)).toBe("www.annet-navn.no\n")
		expect(run.kommuner).toEqual([
			{ kommune: "3405", pagesRead: 1, unreadable: 0, linksKept: 1, linkPages: 2, newHosts: 1 },
		])
		expect(run.uncached).toBe(2)
		expect(run.newHosts).toBe(1)
	})

	it("writes the same files and counts the same new hosts on a second run", () => {
		const root = cacheDir()
		const firstRun = runLinks({ root, only: ["3405"] })
		const first = FILES.map((f) => read(root, f))
		const secondRun = runLinks({ root, only: ["3405"] })
		expect(FILES.map((f) => read(root, f))).toEqual(first)
		expect(secondRun.newHosts).toBe(firstRun.newHosts)
		expect(secondRun.kommuner).toEqual(firstRun.kommuner)
	})

	it("writes hosts.json, then run.json, then the kommune files", () => {
		const root = cacheDir()
		const order: string[] = []
		runLinks({
			root,
			only: ["3405"],
			write: (path, data) => {
				order.push(path)
				writeJsonAtomic(path, data)
			},
		})
		const hosts = order.findIndex((p) => p.endsWith("hosts.json"))
		const run = order.findIndex((p) => p.endsWith("run.json"))
		const kommuneFile = order.findIndex((p) => p.endsWith("3405.json"))
		expect(hosts).toBeGreaterThanOrEqual(0)
		expect(hosts).toBeLessThan(run)
		expect(run).toBeLessThan(kommuneFile)
	})

	it("leaves run.json unfinished when it stops on a kommune file", () => {
		const root = cacheDir()
		const write = (path: string, data: unknown) => {
			if (path.endsWith("3405.json")) throw new Error("stopped halfway")
			writeJsonAtomic(path, data)
		}
		expect(() => runLinks({ root, only: ["3405"], write })).toThrow("stopped halfway")
		expect(JSON.parse(read(root, "pages/run.json"))).toEqual({ runId: RUN, finished: false })
	})

	it("does not mark the run unfinished for link pages this fetch run already tried", () => {
		const root = cacheDir()
		const miss = (url: string) => ({ ok: false, url, reason: "httpStatus", status: 404 })
		writeReport(root, [miss(LINKED), miss("https://www.annet-navn.no/")])
		expect(runLinks({ root, only: ["3405"] }).uncached).toBe(0)
		expect(JSON.parse(read(root, "pages/run.json"))).toEqual({ runId: RUN, finished: true })
	})

	it("drops a struck host from hosts.json and the kommune file on the next run", () => {
		const root = cacheDir()
		runLinks({ root, only: ["3405"] })
		const notOwnSite = (host: string) => host.endsWith("annet-navn.no")
		runLinks({ root, only: ["3405"], notOwnSite })
		expect(read(root, "discover/hosts.json")).not.toContain("annet-navn.no")
		const k = JSON.parse(read(root, "discover/kommuner/3405.json")) as KommuneDiscovery
		expect(k.pages.some((p) => p.from === "link")).toBe(false)
	})

	// A strike is for link hosts. A unit's Brreg website stays allowed as discover wrote it, since
	// verify builds its allow list from hosts.json.
	it("keeps a struck host that is also a unit's Brreg website", () => {
		const root = cacheDir({
			edit: (k) => ({
				...k,
				units: k.units.map((u) => ({ ...u, website: "https://www.annet-navn.no/" })),
			}),
			hosts: (allow) => allow.add("www.annet-navn.no", "provider", "ownPage"),
		})
		const before = read(root, "discover/hosts.json")
		runLinks({ root, only: ["3405"], notOwnSite: (host) => host.endsWith("annet-navn.no") })
		expect(hostsIn(root)).toContain("www.annet-navn.no")
		expect(read(root, "discover/hosts.json")).toBe(before)
	})

	it("reads no page when the kommune has no site of its own", () => {
		const root = cacheDir({ noSite: true })
		expect(runLinks({ root, only: ["3405"] }).kommuner[0]).toMatchObject({
			pagesRead: 0,
			linkPages: 0,
		})
	})

	it("leaves run.json finished when every link page is cached already", () => {
		const root = cacheDir({ cacheLinked: true })
		runLinks({ root, only: ["3405"] })
		expect(JSON.parse(read(root, "pages/run.json"))).toEqual({ runId: RUN, finished: true })
	})

	// Fetch's own resume rule: a later fetch --resume fetches exactly what links counts here.
	it("counts a link page an older fetch run cached over 24 hours ago as uncached", () => {
		const root = cacheDir({ linkedByOlderRun: "2026-12-03T08:59:00Z" })
		expect(runLinks({ root, only: ["3405"], now: Date.parse(T) }).uncached).toBe(1)
		expect(JSON.parse(read(root, "pages/run.json"))).toEqual({ runId: RUN, finished: false })
	})

	it("counts a link page an older fetch run cached under 24 hours ago as cached", () => {
		const root = cacheDir({ linkedByOlderRun: "2026-12-03T09:01:00Z" })
		expect(runLinks({ root, only: ["3405"], now: Date.parse(T) }).uncached).toBe(0)
		expect(JSON.parse(read(root, "pages/run.json"))).toEqual({ runId: RUN, finished: true })
	})

	it("reads no page an older fetch run cached over 24 hours ago, and names the kommune", () => {
		const root = cacheDir({ runOfPage: "run-0000-older" })
		const run = runLinks({ root, only: ["3405"], now: LATER })
		expect(run.kommuner).toEqual([])
		expect(run.notRead).toEqual(["3405"])
	})

	// A narrower fetch starts a new run, so the current run keeps none of the own pages of a
	// kommune outside it. A full links run has nothing of that kommune to read and must not take
	// it as a kommune with no links.
	it("leaves the link pages of a kommune whose own pages this fetch run does not keep", () => {
		const root = cacheDir({ second: true })
		runLinks({ root, only: ["3405"] })
		const before = read(root, "discover/kommuner/3405.json")
		newFetchRun(root)
		const run = runLinks({ root, only: [], now: LATER })
		expect(read(root, "discover/kommuner/3405.json")).toBe(before)
		expect(linkPagesOf(root, "3405")).toHaveLength(2)
		expect(run.notRead).toEqual(["3405"])
		expect(run.kommuner.map((k) => k.kommune)).toEqual(["3407"])
		expect(hostsIn(root)).toContain("www.annet-navn.no")
		expect(read(root, ANCHOR_ONLY_FILE)).toBe("www.annet-navn.no\n")
	})

	it("strips a struck host's link pages from a kommune this fetch run did not read", () => {
		const root = cacheDir({ second: true })
		runLinks({ root, only: ["3405"] })
		newFetchRun(root)
		const notOwnSite = (host: string) => host.endsWith("annet-navn.no")
		runLinks({ root, only: [], now: LATER, notOwnSite })
		expect(hostsIn(root)).not.toContain("www.annet-navn.no")
		expect(linkPagesOf(root, "3405")).toEqual([])
	})

	// A page skipped because its host stopped was never asked for, so the run did not touch the
	// kommune. A 404 is an answer: the run reached the page, so links reads the kommune with what
	// it has.
	it("counts an own page this fetch run reached as touched, and a stopped host's page as not", () => {
		const root = cacheDir({ runOfPage: "run-0000-older" })
		runLinks({ root, only: ["3405"], now: Date.parse(T) + 3600_000 })
		writeReport(root, [{ ok: false, url: PAGE, reason: "hostSkipped" }])
		expect(runLinks({ root, only: ["3405"], now: LATER }).notRead).toEqual(["3405"])
		expect(linkPagesOf(root, "3405")).toHaveLength(2)
		writeReport(root, [{ ok: false, url: PAGE, reason: "httpStatus", status: 404 }])
		const run = runLinks({ root, only: ["3405"], now: LATER })
		expect(run.notRead).toEqual([])
		expect(run.kommuner[0]).toMatchObject({ pagesRead: 0, linkPages: 0 })
		expect(linkPagesOf(root, "3405")).toEqual([])
	})

	// A unit's own site the kommune lists is not a page links reads, so a copy of it in this run
	// does not make the kommune touched.
	it("leaves the link pages of a kommune whose only page in this fetch run is a unit's site", () => {
		const unit = "https://www.enhet.no/"
		const root = cacheDir({
			edit: (k) => ({ ...k, pages: [...k.pages, { url: unit, from: "brreg" }] }),
		})
		runLinks({ root, only: ["3405"] })
		newFetchRun(root)
		const cache = new PageCache(join(root, "pages"), { runId: "run-0001-narrower" })
		cache.put(fetched(unit, "<h1>Enhet</h1>", new Date(LATER).toISOString()))
		cache.save()
		expect(runLinks({ root, only: ["3405"], now: LATER }).notRead).toEqual(["3405"])
		expect(linkPagesOf(root, "3405")).toHaveLength(2)
	})

	// A page whose last copy landed on the kommune's own site is one links reads, so it counts
	// even when the URL itself sits on another host.
	it("leaves the link pages of a kommune whose pages only redirect to its site", () => {
		const old = "https://www.gammel-kommune.no/helse/"
		const root = cacheDir({ edit: (k) => ({ ...k, pages: [{ url: old, from: "sitemap" }] }) })
		const cache = new PageCache(join(root, "pages"), { runId: RUN })
		cache.put({
			...fetched(old, `<main><a href="${LINKED}">Eksempel hjelpesenter</a></main>`),
			finalUrl: PAGE,
		})
		cache.save()
		expect(runLinks({ root, only: ["3405"] }).kommuner[0]?.linkPages).toBe(2)
		newFetchRun(root)
		expect(runLinks({ root, only: ["3405"], now: LATER }).notRead).toEqual(["3405"])
		expect(linkPagesOf(root, "3405")).toHaveLength(2)
	})

	// fetch --resume keeps such a copy instead of fetching the page again, so it is this run's page.
	it("reads a page an older fetch run cached under 24 hours ago, as fetch --resume keeps it", () => {
		const root = cacheDir({ runOfPage: "run-0000-older" })
		const now = Date.parse(T) + 3600_000
		expect(runLinks({ root, only: ["3405"], now }).kommuner[0]).toMatchObject({
			pagesRead: 1,
			linkPages: 2,
		})
	})

	it("refuses a selection that matches no kommune, and writes nothing", () => {
		const root = cacheDir()
		const before = FILES.map((f) => (f === ANCHOR_ONLY_FILE ? "" : read(root, f)))
		expect(() => runLinks({ root, only: ["9999"] })).toThrow(DiscoverError)
		expect(FILES.slice(0, 3).map((f) => read(root, f))).toEqual(before.slice(0, 3))
	})

	// The list is what I read before the second fetch: a narrower run must not wipe the hosts of
	// the kommuner it left out.
	it("keeps the anchor-only hosts of kommuner outside the selection", () => {
		const root = cacheDir({ second: true })
		runLinks({ root, only: ["3405"] })
		runLinks({ root, only: ["3407"] })
		expect(read(root, ANCHOR_ONLY_FILE)).toBe("www.annet-navn.no\n")
	})

	// I read the list on Windows, and an editor may save it with CRLF line ends.
	it("keeps the anchor-only hosts of kommuner outside the selection when the list has CRLF", () => {
		const root = cacheDir({ second: true })
		runLinks({ root, only: ["3405"] })
		const path = join(root, ANCHOR_ONLY_FILE)
		writeFileSync(path, readFileSync(path, "utf8").replaceAll("\n", " \r\n"))
		runLinks({ root, only: ["3407"] })
		expect(read(root, ANCHOR_ONLY_FILE)).toBe("www.annet-navn.no\n")
	})

	it("drops a kept anchor-only host once it is struck", () => {
		const root = cacheDir({ second: true })
		runLinks({ root, only: ["3405"] })
		runLinks({ root, only: ["3407"], notOwnSite: (host) => host.endsWith("annet-navn.no") })
		expect(read(root, ANCHOR_ONLY_FILE)).toBe("")
	})

	// hosts.json is shared, so a strike leaves it for every kommune: the link pages on it go from
	// every kommune file in the same run, or fetch would meet pages on a host it refuses.
	it("strips a struck host's link pages from kommune files outside the selection", () => {
		const root = cacheDir({ second: true })
		runLinks({ root, only: ["3405"] })
		runLinks({ root, only: ["3407"], notOwnSite: (host) => host.endsWith("annet-navn.no") })
		expect(hostsIn(root)).not.toContain("www.annet-navn.no")
		const k = JSON.parse(read(root, "discover/kommuner/3405.json")) as KommuneDiscovery
		expect(k.pages.some((p) => p.from === "link")).toBe(false)
	})

	// A stop at any point leaves no link page on a host hosts.json refuses: the strike reaches
	// hosts.json only after every kommune file has dropped the host's pages.
	it("strikes a host from hosts.json only after the kommune files drop its pages", () => {
		const root = cacheDir({ second: true })
		runLinks({ root, only: ["3405"] })
		const order: string[] = []
		runLinks({
			root,
			only: ["3407"],
			notOwnSite: (host) => host.endsWith("annet-navn.no"),
			write: (path, data) => {
				const hosts = path.endsWith("hosts.json")
				const struck = hosts && !(data as HostEntry[]).some((e) => e.host === "www.annet-navn.no")
				order.push(hosts ? (struck ? "hosts without it" : "hosts with it") : path.slice(-9))
				writeJsonAtomic(path, data)
			},
		})
		expect(order).toEqual(["hosts with it", "3407.json", "3405.json", "hosts without it"])
	})

	it("keeps a struck host allowed when it stops before a kommune file drops its pages", () => {
		const root = cacheDir({ second: true })
		runLinks({ root, only: ["3405"] })
		const write = (path: string, data: unknown) => {
			if (path.endsWith("3405.json")) throw new Error("stopped halfway")
			writeJsonAtomic(path, data)
		}
		const notOwnSite = (host: string) => host.endsWith("annet-navn.no")
		expect(() => runLinks({ root, only: ["3407"], notOwnSite, write })).toThrow("stopped halfway")
		expect(hostsIn(root)).toContain("www.annet-navn.no")
		expect(linkPagesOf(root, "3405")).toHaveLength(2)
	})

	it("never reads a national page for links", () => {
		const root = cacheDir({
			body: "<main>Ingen lenker her</main>",
			national: [{ url: NATIONAL, from: "sitemap" }],
			cacheNational: '<a href="https://www.eksempelhjelpesenter.no/">Eksempel hjelpesenter</a>',
		})
		const nationalBefore = read(root, "discover/national.json")
		const run = runLinks({ root, only: ["3405"] })
		expect(run.kommuner[0]).toMatchObject({ pagesRead: 1, linksKept: 0, linkPages: 0 })
		expect(run.newHosts).toBe(0)
		expect(read(root, "discover/hosts.json")).not.toContain("eksempelhjelpesenter")
		expect(read(root, "discover/national.json")).toBe(nationalBefore)
		expect(read(root, ANCHOR_ONLY_FILE)).toBe("")
	})

	it("counts no host a national page uses as new", () => {
		const root = cacheDir({ national: [{ url: "https://www.annet-navn.no/om/", from: "sitemap" }] })
		const run = runLinks({ root, only: ["3405"] })
		expect(run.kommuner[0]).toMatchObject({ linkPages: 2, newHosts: 0 })
		expect(run.newHosts).toBe(0)
		expect(read(root, ANCHOR_ONLY_FILE)).toBe("")
	})

	// findLinkPages names a host even when every page on it was discovered already. Fetch has no
	// new page to reach there, so the allow list does not grow.
	it("adds no host whose pages were all discovered already", () => {
		const root = cacheDir({
			edit: (k) => ({
				...k,
				pages: [
					...k.pages,
					{ url: "https://www.annet-navn.no/", from: "sitemap" },
					{ url: LINKED, from: "sitemap" },
				],
			}),
		})
		const run = runLinks({ root, only: ["3405"] })
		expect(run.kommuner[0]).toMatchObject({ linksKept: 1, linkPages: 0, newHosts: 0 })
		expect(read(root, "discover/hosts.json")).not.toContain("annet-navn.no")
		expect(read(root, ANCHOR_ONLY_FILE)).toBe("")
	})

	it("adds one host once when links spell it with and without www.", () => {
		const root = cacheDir({
			body: `<a href="${LINKED}">Eksempel hjelpesenter</a><a href="https://annet-navn.no/om/">Eksempel hjelpesenter</a>`,
		})
		const run = runLinks({ root, only: ["3405"] })
		const hosts = hostsIn(root)
		expect(hosts.filter((h) => h === "annet-navn.no")).toHaveLength(1)
		expect(hosts.filter((h) => h === "www.annet-navn.no")).toHaveLength(1)
		expect(run.newHosts).toBe(1)
		expect(run.kommuner[0]?.newHosts).toBe(1)
		expect(run.anchorOnlyHosts).toBe(1)
		expect(
			read(root, ANCHOR_ONLY_FILE)
				.split("\n")
				.filter((l) => l !== "")
		).toHaveLength(1)
	})

	it("stops before writing anything when a discovery file does not parse", () => {
		const root = cacheDir()
		const hostsBefore = read(root, "discover/hosts.json")
		writeFileSync(join(root, "discover/kommuner/3405.json"), "{")
		expect(() => runLinks({ root, only: ["3405"] })).toThrow(DiscoverError)
		expect(read(root, "discover/hosts.json")).toBe(hostsBefore)
	})

	it("needs a fetch run first", () => {
		const root = cacheDir()
		writeFileSync(join(root, "pages/run.json"), "")
		expect(() => runLinks({ root, only: ["3405"] })).toThrow(DiscoverError)
	})

	it("waits for no one: a held cache lock stops it", () => {
		const root = cacheDir()
		const held = holdCache(join(root, "pages"))
		try {
			expect(() => runLinks({ root, only: ["3405"] })).toThrow(CacheBusyError)
		} finally {
			held.release()
		}
	})
})

describe("formatLinksSummary", () => {
	it("prints counts and kommune numbers only: no URL, host or unit name", () => {
		const root = cacheDir()
		const text = formatLinksSummary(runLinks({ root, only: ["3405"] }))
		expect(text).toContain("3405")
		expect(text).not.toMatch(/https?:|annet-navn|eksempel|hjelpesenter|999999992/i)
	})

	it("names the kommuner it could not read, and what to run first", () => {
		const root = cacheDir({ runOfPage: "run-0000-older" })
		const text = formatLinksSummary(runLinks({ root, only: ["3405"], now: LATER }))
		expect(text).toContain(
			"1 kommune not read (3405): this fetch run did not touch its own pages, so its link pages stay as they were. If its host stopped in this run, run fetch --resume; otherwise run a fetch that includes it. Then run links again."
		)
		expect(text).toContain("No kommune was read.")
		expect(text).not.toContain("cached already")
		const none = { kommuner: [], uncached: 0, newHosts: 0, anchorOnlyHosts: 0 }
		expect(formatLinksSummary({ ...none, notRead: ["3405", "3407"] })).toContain(
			"2 kommuner not read (3405, 3407): this fetch run did not touch their own pages, so their link pages stay as they were. If their hosts stopped in this run, run fetch --resume; otherwise run a fetch that includes them. Then run links again."
		)
	})
})
