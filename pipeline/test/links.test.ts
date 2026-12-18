import { readFileSync } from "node:fs"
import { getDomain } from "tldts"
import { describe, expect, it } from "vitest"
import {
	type CachedPage,
	countLinkPages,
	findLinkPages,
	linkHostsOf,
	mergeLinkPages,
} from "../src/discover/links.ts"
import {
	DiscoveredPage,
	type DiscoveredUnit,
	type KommuneDiscovery,
} from "../src/discover/types.ts"
import { isNotOwnSite, NOT_OWN_SITE_DOMAINS } from "../src/sources/hosts.ts"

describe("DiscoveredPage", () => {
	it("takes a link page with the org numbers its link named", () => {
		const page = { url: "https://www.annet-navn.no/", from: "link", linkedUnits: ["999999992"] }
		expect(DiscoveredPage.safeParse(page).success).toBe(true)
	})

	it("still takes a page written before Recall Fix 2, with no linkedUnits", () => {
		expect(
			DiscoveredPage.safeParse({ url: "https://www.annet-navn.no/", from: "sitemap" }).success
		).toBe(true)
	})

	it("refuses an org number that is not 9 digits", () => {
		const page = { url: "https://www.annet-navn.no/", from: "link", linkedUnits: ["12345"] }
		expect(DiscoveredPage.safeParse(page).success).toBe(false)
	})
})

describe("NOT_OWN_SITE_DOMAINS", () => {
	// National rows (helsenorge.no, skatteetaten.no) are left out: Rule 3 scores only kommune
	// rows (src/score/pilot.ts:477-479), and no kommune link is ever their way in.
	it("holds no domain a kommune answer-key row has as its website", () => {
		const key = JSON.parse(readFileSync(new URL("./answer-key.json", import.meta.url), "utf8")) as {
			rows: { id: number; national: boolean; fields: { website: string | null } }[]
		}
		const hits = key.rows.filter((r) => {
			if (r.national || r.fields.website === null) return false
			const domain = getDomain(new URL(r.fields.website).hostname)
			return domain !== null && NOT_OWN_SITE_DOMAINS.includes(domain)
		})
		expect(hits.map((r) => r.id)).toEqual([])
	})

	it("holds registrable domains only, lowercase, each once", () => {
		for (const d of NOT_OWN_SITE_DOMAINS) expect(getDomain(d)).toBe(d)
		expect(new Set(NOT_OWN_SITE_DOMAINS).size).toBe(NOT_OWN_SITE_DOMAINS.length)
	})
})

describe("isNotOwnSite", () => {
	it("matches a listed domain with any subdomain, and an exact host on a shared platform alone", () => {
		expect(isNotOwnSite("www.helsenorge.no")).toBe(true)
		expect(isNotOwnSite("helsenorge.no")).toBe(true)
		const struck = ["eksempelkatalog.wixsite.com"]
		expect(isNotOwnSite("eksempelkatalog.wixsite.com", struck)).toBe(true)
		expect(isNotOwnSite("www.eksempelkatalog.wixsite.com", struck)).toBe(true)
		expect(isNotOwnSite("eksempelhjelp.wixsite.com", struck)).toBe(false)
	})
})

const OWN = "https://www.eksempel.kommune.no"
const hjelp = (over: Partial<DiscoveredUnit> = {}): DiscoveredUnit => ({
	orgNumber: "999999992",
	name: "EKSEMPEL HJELPESENTER",
	orgForm: "FLI",
	register: "enheter",
	...over,
})
const disc = (over: Partial<KommuneDiscovery> = {}): KommuneDiscovery => ({
	kommune: "3405",
	name: "Lillehammer",
	discoveredAt: "2026-12-04T09:00:00Z",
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
	units: [hjelp()],
	pages: [{ url: `${OWN}/helse/`, from: "sitemap" }],
	...over,
})
const own = (body: string, url = `${OWN}/helse/`): CachedPage => ({
	url,
	finalUrl: url,
	html: `<html><body><main>${body}</main></body></html>`,
})
const a = (href: string, text: string) => `<a href="${href}">${text}</a>`
const urls = (r: ReturnType<typeof findLinkPages>) => r.pages.map((p) => p.url)

describe("findLinkPages", () => {
	it("follows a link whose text names a unit: the URL and the host's front page", () => {
		const r = findLinkPages(disc(), [
			own(a("https://www.annet-navn.no/tilbud/", "Eksempel hjelpesenter")),
		])
		expect(r.pages).toEqual([
			{ url: "https://www.annet-navn.no/", from: "link", linkedUnits: ["999999992"] },
			{ url: "https://www.annet-navn.no/tilbud/", from: "link", linkedUnits: ["999999992"] },
		])
		expect(r.hosts).toEqual([{ host: "www.annet-navn.no", anchorOnly: true }])
		expect(r.linksKept).toBe(1)
		expect(r.frontOnly).toEqual(["https://www.annet-navn.no/"])
	})

	it("follows a link whose host label names a unit, whatever its text", () => {
		const r = findLinkPages(disc(), [own(a("https://www.eksempelhjelpesenter.no/", "Les mer"))])
		expect(urls(r)).toEqual(["https://www.eksempelhjelpesenter.no/"])
		expect(r.hosts).toEqual([{ host: "www.eksempelhjelpesenter.no", anchorOnly: false }])
		expect(r.frontOnly).toEqual([])
	})

	// "Lillehammer SV" keeps only "lillehammer" once 2-letter words drop, and that word is in
	// every link about the town.
	it("does not tie by text a unit whose name is only the kommune's place words", () => {
		const r = findLinkPages(disc({ units: [hjelp({ name: "LILLEHAMMER SV" })] }), [
			own(a("https://www.annet-navn.no/bup/", "BUP Lillehammer")),
		])
		expect(r.pages).toEqual([])
	})

	it("does not tie by text a link whose text is only the kommune's place words", () => {
		const r = findLinkPages(disc({ units: [hjelp({ name: "LILLEHAMMER FRIVILLIGSENTRAL" })] }), [
			own(a("https://www.annet-navn.no/", "Lillehammer kommune")),
		])
		expect(r.pages).toEqual([])
	})

	// A tourist or town site such as lillehammer.com: its label is in every unit named after the
	// town, so it says nothing about which unit the link is for.
	it("does not tie by host label when the label is only the kommune's place", () => {
		const r = findLinkPages(disc({ units: [hjelp({ name: "LILLEHAMMER FRIVILLIGSENTRAL" })] }), [
			own(a("https://www.lillehammer.com/", "Les mer")),
		])
		expect(r.pages).toEqual([])
	})

	it("does not tie by host label when the label is a place name of two words run together", () => {
		const r = findLinkPages(
			disc({ name: "Nord-Fron", units: [hjelp({ name: "NORD-FRON FRIVILLIGSENTRAL" })] }),
			[own(a("https://www.nordfron.com/", "Les mer"))]
		)
		expect(r.pages).toEqual([])
	})

	it("still ties by text when the host label is only the place", () => {
		const r = findLinkPages(disc({ units: [hjelp({ name: "LILLEHAMMER FRIVILLIGSENTRAL" })] }), [
			own(a("https://www.lillehammer.com/frivillig/", "Lillehammer frivilligsentral")),
		])
		expect(urls(r)).toEqual([
			"https://www.lillehammer.com/",
			"https://www.lillehammer.com/frivillig/",
		])
		expect(r.hosts).toEqual([{ host: "www.lillehammer.com", anchorOnly: true }])
	})

	it("still ties by text when the shared words hold more than the place", () => {
		const r = findLinkPages(disc({ units: [hjelp({ name: "LILLEHAMMER FRIVILLIGSENTRAL" })] }), [
			own(a("https://www.annet-navn.no/", "Frivilligsentralen i Lillehammer")),
		])
		expect(urls(r)).toEqual(["https://www.annet-navn.no/"])
	})

	it("follows nothing for generic text beside a 4-letter host label", () => {
		const r = findLinkPages(disc({ units: [hjelp({ name: "EKSEMPEL HJEM" })] }), [
			own(a("https://www.hjem.no/", "Les mer") + a("https://www.hjem.no/b", "Klikk her")),
		])
		expect(r.pages).toEqual([])
	})

	it("drops every host class that is never a provider's own site", () => {
		const text = "Eksempel hjelpesenter"
		const body = [
			"https://innsyn.eksempel.kommune.no/sak",
			"https://www.annen.kommune.no/hjelp",
			"https://www.nav.no/kontor",
			"https://www.facebook.com/eksempel",
			"https://www.helsenorge.no/hjelp",
			"https://moderne.no/",
			"https://www.dinutvei.no/hjelp",
			"https://kirkensbymisjon.no/hjelp",
		]
			.map((href) => a(href, text))
			.join("")
		expect(findLinkPages(disc(), [own(body)]).pages).toEqual([])
	})

	it("drops a link to the kommune's own registrable domain, when that is not under kommune.no", () => {
		const base = disc({
			site: {
				host: "www.eksempelby.no",
				sitemap: "probe",
				sitemapUrls: 1,
				servicePages: 1,
				kept: 1,
				truncated: false,
			},
			pages: [{ url: "https://www.eksempelby.no/helse/", from: "sitemap" }],
		})
		const page = own(
			a("https://tjenester.eksempelby.no/hjelp", "Eksempel hjelpesenter"),
			"https://www.eksempelby.no/helse/"
		)
		expect(findLinkPages(base, [page]).pages).toEqual([])
	})

	it("drops a link to any unit's Brreg website host", () => {
		const units = [
			hjelp(),
			hjelp({
				orgNumber: "999999993",
				name: "EKSEMPEL VENNER",
				website: "https://www.annet-navn.no/",
			}),
		]
		const r = findLinkPages(disc({ units }), [
			own(a("https://annet-navn.no/tilbud/", "Eksempel hjelpesenter")),
		])
		expect(r.pages).toEqual([])
	})

	it("skips links that are not http(s) or do not parse, without throwing", () => {
		const text = "Eksempel hjelpesenter"
		const body = [
			"mailto:post@annet-navn.no",
			"tel:61000000",
			"javascript:void(0)",
			"",
			"https://[nope",
		]
			.map((href) => a(href, text))
			.join("")
		expect(findLinkPages(disc(), [own(body)]).pages).toEqual([])
	})

	it("skips a link with a port, user info or an IP address, as the crawler would refuse it", () => {
		const text = "Eksempel hjelpesenter"
		const body = [
			"https://bruker:hemmelig@www.annet-navn.no/",
			"https://192.0.2.10/",
			"https://www.annet-navn.no:8443/x",
		]
			.map((href) => a(href, text))
			.join("")
		const r = findLinkPages(disc(), [own(body)])
		expect(r.pages).toEqual([])
		expect(r.hosts).toEqual([])
	})

	it("drops the fragment of a single link", () => {
		const r = findLinkPages(disc(), [
			own(a("https://www.annet-navn.no/x#kontakt", "Eksempel hjelpesenter")),
		])
		expect(urls(r)).toEqual(["https://www.annet-navn.no/", "https://www.annet-navn.no/x"])
	})

	it("reads a host label with æ, ø or å as letters, not punycode", () => {
		const r = findLinkPages(disc({ units: [hjelp({ name: "HJELP PÅ NETT" })] }), [
			own(a("https://www.hjelp-på-nett.no/", "Les mer")),
		])
		expect(r.pages).toHaveLength(1)
		expect(r.hosts[0]?.anchorOnly).toBe(false)
	})

	it("stores http as https without the fragment, and makes two spellings one page", () => {
		const body =
			a("http://www.annet-navn.no/tilbud/#kontakt", "Eksempel hjelpesenter") +
			a("https://annet-navn.no/tilbud", "Eksempel hjelpesenter")
		expect(urls(findLinkPages(disc(), [own(body)]))).toEqual([
			"https://annet-navn.no/",
			"https://annet-navn.no/tilbud",
		])
	})

	it("merges the org numbers of two links to one URL", () => {
		const units = [hjelp(), hjelp({ orgNumber: "999999993", name: "EKSEMPEL VENNETJENESTE" })]
		const body =
			a("https://www.annet-navn.no/x", "Eksempel vennetjeneste") +
			a("https://www.annet-navn.no/x", "Eksempel hjelpesenter")
		const r = findLinkPages(disc({ units }), [own(body)])
		expect(r.pages.map((p) => p.linkedUnits)).toEqual([
			["999999992", "999999993"],
			["999999992", "999999993"],
		])
	})

	it("does not add a page the kommune's discovery already lists", () => {
		const pages = [
			{ url: `${OWN}/helse/`, from: "sitemap" as const },
			{ url: "https://www.annet-navn.no/", from: "brreg" as const },
		]
		const r = findLinkPages(disc({ pages }), [
			own(a("https://annet-navn.no", "Eksempel hjelpesenter")),
		])
		expect(r.pages).toEqual([])
	})

	it("reads only the kommune's own pages", () => {
		const other = own(
			a("https://www.annet-navn.no/x", "Eksempel hjelpesenter"),
			"https://www.tredje.no/side"
		)
		expect(findLinkPages(disc(), [other]).pages).toEqual([])
		expect(
			findLinkPages(disc({ site: undefined }), [
				own(a("https://www.annet-navn.no/x", "Eksempel hjelpesenter")),
			]).pages
		).toEqual([])
	})

	it("gives the same result for the same pages in any order", () => {
		const p1 = own(a("https://www.annet-navn.no/x", "Eksempel hjelpesenter"))
		const p2 = own(a("https://www.eksempelhjelpesenter.no/y", "Les mer"), `${OWN}/annet/`)
		expect(findLinkPages(disc(), [p1, p2])).toEqual(findLinkPages(disc(), [p2, p1]))
	})
})

describe("mergeLinkPages and countLinkPages", () => {
	it("replaces earlier link pages, keeps the rest and sorts them as discover does", () => {
		const old = { url: "https://www.gammel.no/", from: "link" as const, linkedUnits: ["999999992"] }
		const fresh = {
			url: "https://www.annet-navn.no/",
			from: "link" as const,
			linkedUnits: ["999999992"],
		}
		const k = mergeLinkPages(disc({ pages: [{ url: `${OWN}/helse/`, from: "sitemap" }, old] }), [
			fresh,
		])
		expect(k.pages.map((p) => p.url)).toEqual(["https://www.annet-navn.no/", `${OWN}/helse/`])
		expect(mergeLinkPages(k, [fresh])).toEqual(k)
		expect(countLinkPages([k, disc()])).toBe(1)
	})

	it("lists the link pages' hosts with their www twins", () => {
		const k = disc({
			pages: [{ url: "https://annet-navn.no/x", from: "link", linkedUnits: ["999999992"] }],
		})
		expect(linkHostsOf([k])).toEqual(new Set(["annet-navn.no", "www.annet-navn.no"]))
	})
})
