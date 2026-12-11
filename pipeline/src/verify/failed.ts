import { type RenameIo, writeLockFile } from "../curate/write.ts"
import type { KommuneDiscovery } from "../discover/types.ts"
import { wwwTwin } from "../net/allowList.ts"
import type { CrawlReport, HostLine } from "../net/crawler.ts"
import { isOptedOutHost, isOptedOutUrl, OPTED_OUT_HOSTS } from "../net/optOut.ts"
import type { FailedKind, LockFailure, LockFile, LockInputs } from "../schema/lock.ts"
import { httpsHost } from "../text/normalise.ts"
import { lockPath, type VerifyCounts } from "./verify.ts"

export type { FailedKind }

// The stops a sleeping PC or one bad hour causes. A kommune failed for one of these is not a
// result: score refuses the pilot until fetch --resume has fetched it again. Every other kind is
// lasting and scored as lost recall.
export const TRANSIENT_KINDS: readonly FailedKind[] = ["timeout", "network", "serverError"]

const hostStopped = (host: string, kind: FailedKind): LockFailure => ({
	kind,
	reason: `host stopped: ${kind} (${host})`,
})

// A host and its www twin are one site: kommune sites redirect between the two, and the crawler
// files a skipped redirect under the URL it was asked for while the stop sits on the target.
const withTwin = (host: string): string[] => [host, wwwTwin(host)]

// The stopped lines of the kommune's own site: its exact host first, then its www twin. A site on
// the opt-out list has none: a fetch --resume after the opt-out keeps the stopped run's line.
function ownSiteStops(
	k: KommuneDiscovery,
	report: CrawlReport | undefined,
	optedOut: readonly string[] = OPTED_OUT_HOSTS
): HostLine[] {
	const own = k.site?.host.toLowerCase()
	if (own === undefined || isOptedOutHost(own, optedOut)) return []
	const hosts = report?.hosts ?? []
	return withTwin(own).flatMap((name) =>
		hosts.filter((h) => h.host === name && h.stopped !== undefined)
	)
}

// Why nothing came through for a kommune, from the crawl report. A transient stop comes first, so
// score refuses the pilot until fetch --resume: a lasting stop on the own site must not hide a
// timeout on another page host. Another page host's transient stop counts only when it skipped
// one of this kommune's pages: a shared host can time out on other kommuner's pages alone. Within
// each class: the own site's stop (its host, then its www twin), then the first stopped host among
// its pages' hosts and their twins (in the report's host order). A host on OPTED_OUT_HOSTS has no
// stop that counts: a fetch --resume after the opt-out keeps the stopped run's line for it. Then,
// when every page was refused: optedOut when an email opt-out refused all of them, robots when
// robots.txt did, optedOut again when the two shared them. Else no pages.
// Hosts are public; a reason never holds a URL.
// optedOut is OPTED_OUT_HOSTS outside the tests.
export function failedKind(
	k: KommuneDiscovery,
	report: CrawlReport | undefined,
	optedOut: readonly string[] = OPTED_OUT_HOSTS
): LockFailure {
	const hosts = (report?.hosts ?? []).filter((h) => !isOptedOutHost(h.host, optedOut))
	const pageHosts = new Set(
		k.pages.flatMap((p) => {
			const h = httpsHost(p.url)
			return h === undefined ? [] : withTwin(h)
		})
	)
	const skipped = new Set(
		(report?.notFetched ?? []).filter((n) => n.reason === "hostSkipped").map((n) => n.url)
	)
	const skippedHosts = new Set(
		k.pages.flatMap((p) => {
			const h = skipped.has(p.url) ? httpsHost(p.url) : undefined
			return h === undefined ? [] : withTwin(h)
		})
	)
	const transient = (h: HostLine) => h.stopped !== undefined && TRANSIENT_KINDS.includes(h.stopped)
	const own = ownSiteStops(k, report, optedOut)
	const pageLines = hosts.filter((h) => h.stopped !== undefined && pageHosts.has(h.host))
	const line =
		own.find(transient) ??
		pageLines.find((h) => transient(h) && skippedHosts.has(h.host)) ??
		own[0] ??
		pageLines[0]
	if (line?.stopped !== undefined) return hostStopped(line.host, line.stopped)
	// A page on an opted-out site counts as refused by the opt-out even when the report predates it.
	const reasons = new Map(
		(report?.notFetched ?? []).map((n): [string, string] => [n.url, n.reason])
	)
	const reasonFor = (url: string) => (isOptedOutUrl(url, optedOut) ? "optedOut" : reasons.get(url))
	const refusedBy = (reason: string) => k.pages.every((p) => reasonFor(p.url) === reason)
	const refusedByEither = k.pages.every((p) => {
		const reason = reasonFor(p.url)
		return reason === "robots" || reason === "optedOut"
	})
	// An email opt-out gets its own kind, so a lock never blames robots.txt alone for a site whose
	// robots.txt lets VardeBot in.
	if (k.pages.length > 0 && refusedBy("optedOut")) {
		return { kind: "optedOut", reason: "every page on a site that opted out by email" }
	}
	if (k.pages.length > 0 && refusedBy("robots")) {
		return { kind: "robots", reason: "every page refused by robots.txt" }
	}
	if (k.pages.length > 0 && refusedByEither) {
		return { kind: "optedOut", reason: "every page refused by an email opt-out or robots.txt" }
	}
	// After the opt-out, discover reads no sitemap on the own site, so its pages are gone from
	// k.pages and none of the checks above can name the opt-out.
	const site = k.site?.host
	if (site !== undefined && isOptedOutHost(site, optedOut)) {
		return { kind: "optedOut", reason: "the kommune's own site opted out by email" }
	}
	return { kind: "noPages", reason: "no pages fetched" }
}

// True when the kommune's own site (its host or its www twin) stopped for a transient reason.
// Only the own site's lines count, never another page host's, so verify names the kommuner score
// refuses.
export function ownSiteStopTransient(
	k: KommuneDiscovery,
	report: CrawlReport | undefined
): boolean {
	return ownSiteStops(k, report).some(
		(h) => h.stopped !== undefined && TRANSIENT_KINDS.includes(h.stopped)
	)
}

// Whether the crawl report settles every page of a kommune: each one is listed as not fetched (a
// stop, a refusal, a 404). A fetch stopped with Ctrl+C leaves its remaining URLs in neither the
// cache nor the report, and can leave a stale hostSkipped line: a resumed run that made requests
// cleared the host's stop, then stopped itself. So a hostSkipped line counts only while the
// report's line for that URL's host, or for its www twin (a redirect target), still carries a
// stop. A redirect to a third host is not followed here: the line names the URL asked for, not
// the host that stopped. A kommune that is not settled is not finished: it gets no failed lock.
// A kommune with no pages to fetch is settled.
// A page on an opted-out site is settled whatever the report says: the cache hides it, so verify
// can run straight after extract once an entry is added, with no fetch in between.
export function fetchSettled(
	k: KommuneDiscovery,
	report: CrawlReport | undefined,
	optedOut: readonly string[] = OPTED_OUT_HOSTS
): boolean {
	const pages = k.pages.filter((p) => !isOptedOutUrl(p.url, optedOut))
	if (pages.length === 0) return true
	if (report === undefined) return false
	const stopped = new Set(report.hosts.filter((h) => h.stopped !== undefined).map((h) => h.host))
	const hostStopped = (url: string) => {
		const h = httpsHost(url)
		return h !== undefined && withTwin(h).some((name) => stopped.has(name))
	}
	const settled = new Set(
		report.notFetched
			.filter((n) => n.reason !== "hostSkipped" || hostStopped(n.url))
			.map((n) => n.url)
	)
	return pages.every((p) => settled.has(p.url))
}

// A kommune that came through with no pages still gets a lock: no units, and why.
export function failedLock(kommune: string, failure: LockFailure, inputs: LockInputs): LockFile {
	return { kommune, inputs, failed: failure, units: [] }
}

// Writes the failed lock whole. The curated file is left alone, so my answers survive a run whose
// host stopped.
export async function writeFailedLock(
	dataDir: string,
	k: KommuneDiscovery,
	report: CrawlReport | undefined,
	inputs: LockInputs,
	io: RenameIo = {}
): Promise<LockFailure> {
	const failure = failedKind(k, report)
	await writeLockFile(lockPath(dataDir, k.kommune), failedLock(k.kommune, failure, inputs), io)
	return failure
}

// A failed kommune's line in the summary: zero of everything.
export function failedCounts(k: { kommune: string; name: string }): VerifyCounts {
	return {
		kommune: k.kommune,
		name: k.name,
		units: 0,
		auto: 0,
		inclusionReview: 0,
		accepted: 0,
		review: 0,
		dropped: 0,
		noUnitId: 0,
		unitsWithoutPage: 0,
		nationalUnmatched: 0,
		linkPagesGrouped: 0,
		pagesWithProblem: 0,
		pagesStale: 0,
		foldedParents: 0,
		answersUnsettled: 0,
	}
}
