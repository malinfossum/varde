import { domainToUnicode } from "node:url"
import { load } from "cheerio/slim"
import { getDomain, getDomainWithoutSuffix } from "tldts"
import { wwwTwin } from "../net/allowList.ts"
import { namesMatch, onlyPlaceWords } from "../recall/match.ts"
import { FIXED_HOSTS, isNotOwnSite, isUnsafeHost, NOT_PROVIDER_DOMAINS } from "../sources/hosts.ts"
import { foldNorwegian, httpsHost, normaliseUrl, siteHost } from "../text/normalise.ts"
import { sortPages } from "./discover.ts"
import type { DiscoveredPage, KommuneDiscovery } from "./types.ts"

// Recall Fix 2: a kommune's own pages link to providers Brreg knows but lists no website for.
// This follows a link only when it names a unit Brreg has in that kommune (ruling 3): by its text,
// or by its host's label. Pure: the cached pages come in, the link pages and their hosts go out.

export type CachedPage = { url: string; finalUrl: string; html: string }
export type LinkHost = { host: string; anchorOnly: boolean }
export type LinkResult = {
	pages: DiscoveredPage[]
	hosts: LinkHost[]
	linksKept: number
	// Link pages added only as a host's front page, for ruling 7's fallback.
	frontOnly: string[]
}

export const bare = (host: string) => host.replace(/^www\./, "")
const squash = (text: string) => foldNorwegian(text).replace(/[^a-z0-9]/g, "")
// A register or a catalog keeps its own kind: a link to one is never a provider's own site.
const FIXED = new Set(FIXED_HOSTS.flatMap((h) => [h.host, wwwTwin(h.host)]))

function dropped(
	host: string,
	kommuneDomain: string | null,
	brregHosts: ReadonlySet<string>,
	notOwnSite: (host: string) => boolean
) {
	const domain = getDomain(host) ?? host
	return (
		domain === kommuneDomain ||
		host === "kommune.no" ||
		host.endsWith(".kommune.no") ||
		host === "nav.no" ||
		host.endsWith(".nav.no") ||
		NOT_PROVIDER_DOMAINS.includes(domain) ||
		notOwnSite(host) ||
		isUnsafeHost(host) ||
		FIXED.has(host) ||
		brregHosts.has(bare(host))
	)
}

// A kommune's units, with the folding namedUnits needs worked out once per kommune, not per link.
type NamedUnit = { orgNumber: string; name: string; squashed: string; placeOnly: boolean }
type Kommune = { place: string; squashedPlace: string; units: readonly NamedUnit[] }

function kommuneNames(discovery: KommuneDiscovery): Kommune {
	return {
		place: discovery.name,
		squashedPlace: squash(discovery.name),
		units: discovery.units.map((u) => ({
			orgNumber: u.orgNumber,
			name: u.name,
			squashed: squash(u.name),
			placeOnly: onlyPlaceWords(u.name, discovery.name),
		})),
	}
}

// The units a link names: its text namesMatch-es the unit's name (3 characters or more), unless
// the text or the name is only the kommune's place words ("BUP Kongsvinger" never names
// "KONGSVINGER SV"), or its host label (the registrable domain without its suffix, folded, 5 characters or more) sits in
// the folded name, or the name (5 or more) sits in the label. A label that is only the kommune's
// place ("lillehammer.com", "nordfron.com") ties nothing: it sits in every unit named after the
// town. The hostname comes as punycode, so
// the label goes back to Unicode first: "xn--hjelp-p-nett-zcb" never holds the å a name has.
function namedUnits(text: string, host: string, k: Kommune) {
	const textTies = text.length >= 3 && !onlyPlaceWords(text, k.place)
	const label = squash(domainToUnicode(getDomainWithoutSuffix(host) ?? ""))
	const labelTies =
		label.length >= 5 && label !== k.squashedPlace && !onlyPlaceWords(label, k.place)
	const orgs: string[] = []
	let byHost = false
	for (const u of k.units) {
		const name = u.squashed
		const byLabel =
			labelTies && (name.includes(label) || (name.length >= 5 && label.includes(name)))
		const byText = textTies && !u.placeOnly && namesMatch(text, u.name)
		if (byLabel || byText) orgs.push(u.orgNumber)
		if (byLabel) byHost = true
	}
	return { orgs, byHost }
}

// notOwnSite is the deny-list test; runLinks passes its own, so a test can strike a host.
export function findLinkPages(
	discovery: KommuneDiscovery,
	cached: readonly CachedPage[],
	notOwnSite: (host: string) => boolean = (host) => isNotOwnSite(host)
): LinkResult {
	const own = discovery.site === undefined ? undefined : siteHost(`https://${discovery.site.host}/`)
	if (own === undefined) return { pages: [], hosts: [], linksKept: 0, frontOnly: [] }
	const kommuneDomain = getDomain(own)
	const brregHosts = new Set(
		discovery.units.flatMap((u) => (u.website === undefined ? [] : (siteHost(u.website) ?? [])))
	)
	const names = kommuneNames(discovery)
	// Header and footer links repeat on every page: each host is judged, and each link text and
	// host pair matched, once per kommune.
	const droppedHosts = new Map<string, boolean>()
	const isDropped = (host: string) => {
		let d = droppedHosts.get(host)
		if (d === undefined) {
			d = dropped(host, kommuneDomain, brregHosts, notOwnSite)
			droppedHosts.set(host, d)
		}
		return d
	}
	const named = new Map<string, ReturnType<typeof namedUnits>>()
	const namedBy = (text: string, host: string) => {
		const key = `${host}\u0000${text}`
		let n = named.get(key)
		if (n === undefined) {
			n = namedUnits(text, host, names)
			named.set(key, n)
		}
		return n
	}
	const known = new Set(
		discovery.pages.filter((p) => p.from !== "link").map((p) => normaliseUrl(p.url))
	)
	const byKey = new Map<string, { url: string; orgs: Set<string>; front: boolean; deep: boolean }>()
	const hosts = new Map<string, boolean>()
	let linksKept = 0
	const add = (url: string, orgs: readonly string[], asFront: boolean) => {
		const key = normaliseUrl(url)
		if (known.has(key)) return
		const seen = byKey.get(key) ?? { url, orgs: new Set<string>(), front: false, deep: false }
		if (url < seen.url) seen.url = url
		for (const o of orgs) seen.orgs.add(o)
		if (asFront) seen.front = true
		else seen.deep = true
		byKey.set(key, seen)
	}
	for (const page of cached) {
		if (siteHost(page.finalUrl) !== own) continue
		const $ = load(page.html)
		$("a[href]").each((_, el) => {
			let link: URL
			try {
				link = new URL($(el).attr("href") ?? "", page.finalUrl)
			} catch {
				return
			}
			if (link.protocol !== "https:" && link.protocol !== "http:") return
			link.protocol = "https:"
			link.hash = ""
			// The allow list's own test: no port, no user info, no IP address, a registrable domain.
			// Anything else the crawler refuses, and a credential in it must not reach a file.
			const host = httpsHost(link.href)
			if (host === undefined || isDropped(host)) return
			const text = $(el).text().replace(/\s+/g, " ").trim()
			const { orgs, byHost } = namedBy(text, host)
			if (orgs.length === 0) return
			linksKept++
			add(link.href, orgs, false)
			add(`https://${host}/`, orgs, true)
			hosts.set(host, (hosts.get(host) ?? true) && !byHost)
		})
	}
	const entries = [...byKey.values()]
	return {
		// URLs are unique here (keyed by normaliseUrl), so sortPages only sorts.
		pages: sortPages(
			entries.map(
				(e): DiscoveredPage => ({ url: e.url, from: "link", linkedUnits: [...e.orgs].sort() })
			)
		),
		hosts: [...hosts]
			.map(([host, anchorOnly]) => ({ host, anchorOnly }))
			.sort((x, y) => (x.host < y.host ? -1 : 1)),
		linksKept,
		frontOnly: entries
			.filter((e) => e.front && !e.deep)
			.map((e) => e.url)
			.sort(),
	}
}

// The kommune's discovery with any earlier link pages swapped for these, sorted as discover
// sorts its pages, so a second run on the same cache writes the same file.
export function mergeLinkPages(
	discovery: KommuneDiscovery,
	pages: readonly DiscoveredPage[]
): KommuneDiscovery {
	return {
		...discovery,
		pages: sortPages([...discovery.pages.filter((p) => p.from !== "link"), ...pages]),
	}
}

export function countLinkPages(kommuner: readonly KommuneDiscovery[]): number {
	return kommuner.reduce((n, k) => n + k.pages.filter((p) => p.from === "link").length, 0)
}

// Every host a link page sits on, with its www twin: the names the public PR body leaves out.
export function linkHostsOf(kommuner: readonly KommuneDiscovery[]): Set<string> {
	const out = new Set<string>()
	for (const k of kommuner)
		for (const p of k.pages) {
			const h = p.from === "link" ? siteHost(p.url) : undefined
			if (h !== undefined) for (const x of [h, wwwTwin(h)]) out.add(x)
		}
	return out
}
