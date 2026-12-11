import { describe, expect, it } from "vitest"
import { foldParents, matchUnits } from "../src/curate/include.ts"
import type { DiscoveredUnit } from "../src/discover/types.ts"
import type { ExtractedPage } from "../src/schema/extraction.ts"

const K = "https://www.eksempel.kommune.no"
const LINK_NO_UNIT = "found only through a kommune link, and no register unit matches the page"
const LINK_LOST =
	"found only through a kommune link, and it matched only a Nav office, which a link page never ties to"
const unit = (over: Partial<DiscoveredUnit> = {}): DiscoveredUnit => ({
	orgNumber: "999999991",
	name: "EKSEMPEL KOMMUNE BARNEVERNTJENESTE",
	orgForm: "BEDR",
	naeringskode: "88.991",
	address: "Storgata 1, 2609 LILLEHAMMER",
	kommune: "3405",
	website: `${K}/barnevern/`,
	register: "underenheter",
	...over,
})
const page = (
	url: string,
	over: Partial<ExtractedPage> = {},
	h1 = "Eksempel barneverntjeneste"
): ExtractedPage => ({
	url,
	finalUrl: url,
	fetchedAt: "2026-11-06T09:00:00Z",
	adapter: "acos",
	fallback: false,
	blocks: [],
	candidates: [
		{ field: "name", value: h1, evidence: { kind: "quote", quotes: [h1] }, origin: "unitPage" },
		{
			field: "address",
			value: "Storgata 1, 2609 Lillehammer",
			evidence: { kind: "quote", quotes: ["Storgata 1, 2609 Lillehammer"] },
			origin: "unitContact",
		},
	],
	lavterskelQuotes: [],
	...over,
})
const base = {
	national: new Set<string>(),
	addressId: (a: string) => (/storgata 1,/i.test(a) ? "adr-1" : undefined),
	kommuneHost: "www.eksempel.kommune.no",
	nklmLegevakt: () => false,
}

describe("matchUnits", () => {
	it("includes one unit with one page and a known category, automatically", () => {
		const result = matchUnits({ ...base, units: [unit()], pages: [page(`${K}/barnevern/`)] })
		expect(result.groups).toMatchObject([
			{
				unitId: "org:999999991",
				name: "Eksempel barneverntjeneste",
				categories: ["familie-og-barn"],
				providerType: "offentlig",
				inclusion: { status: "auto", reason: "one register unit, one page, a known category" },
			},
		])
	})

	it("matches by name and Kartverket address id when the unit lists no website", () => {
		const result = matchUnits({
			...base,
			units: [unit({ website: undefined })],
			pages: [page(`${K}/familie/bv/`)],
		})
		expect(result.groups[0]?.unitId).toBe("org:999999991")
	})

	it("never includes a page that two register units match: both are review questions", () => {
		const two = [unit(), unit({ orgNumber: "999999992", name: "EKSEMPEL BARNEVERNTJENESTE NORD" })]
		const result = matchUnits({ ...base, units: two, pages: [page(`${K}/barnevern/`)] })
		expect(result.groups.map((g) => [g.unitId, g.inclusion.status, g.inclusion.reason])).toEqual([
			["org:999999991", "review", "two or more register units share the page"],
			["org:999999992", "review", "two or more register units share the page"],
		])
		expect(result.groups[1]?.name).toBe("EKSEMPEL BARNEVERNTJENESTE NORD")
	})

	it("lets a website match leave out a unit that matches by name and address only", () => {
		const twin = unit({ orgNumber: "999999992", website: undefined })
		const result = matchUnits({ ...base, units: [unit(), twin], pages: [page(`${K}/barnevern/`)] })
		expect(result.groups.map((g) => [g.unitId, g.inclusion.status])).toEqual([
			["org:999999991", "auto"],
		])
		expect(result.unitsWithoutPage).toBe(1)
	})

	it("folds a main unit and its only sub-unit into one, so their page is one auto include", () => {
		const parent = unit({
			orgNumber: "999999990",
			orgForm: "FLI",
			register: "enheter",
			website: "https://www.eksempel-forening.no/",
		})
		const child = unit({
			orgNumber: "999999991",
			orgForm: "BEDR",
			website: undefined,
			parent: "999999990",
		})
		const result = matchUnits({
			...base,
			units: [parent, child],
			pages: [page("https://www.eksempel-forening.no/")],
		})
		expect(result.foldedParents).toBe(1)
		expect(result.groups).toMatchObject([
			{ unitId: "org:999999991", providerType: "frivillig", inclusion: { status: "auto" } },
		])
	})

	it("keeps a main unit with two sub-units apart from them", () => {
		const parent = unit({ orgNumber: "999999990", orgForm: "FLI", register: "enheter" })
		const kids = [
			unit({ orgNumber: "999999991", parent: "999999990" }),
			unit({ orgNumber: "999999992", parent: "999999990" }),
		]
		expect(foldParents([parent, ...kids])).toMatchObject({ folded: 0, units: [parent, ...kids] })
	})

	it("sends a unit to review when its page's heading does not name it, and shows the Brreg name", () => {
		const hub = matchUnits({
			...base,
			units: [unit({ website: `${K}/familie/` })],
			pages: [page(`${K}/familie/`, {}, "Familie og oppvekst")],
		})
		expect(hub.groups[0]).toMatchObject({
			name: "EKSEMPEL KOMMUNE BARNEVERNTJENESTE",
			inclusion: { status: "review", reason: "the page heading does not name the unit" },
		})
	})

	it("asks about a unit with two pages, about a unit with no known category, and about a helsestasjon", () => {
		const twoPages = matchUnits({
			...base,
			units: [unit({ website: undefined })],
			pages: [page(`${K}/a/`), page(`${K}/b/`)],
		})
		expect(twoPages.groups[0]?.inclusion).toMatchObject({
			status: "review",
			reason: "the unit has two or more pages",
		})
		const unknown = matchUnits({
			...base,
			units: [unit({ naeringskode: "88.995", website: `${K}/tjenester/` })],
			pages: [page(`${K}/tjenester/`)],
		})
		expect(unknown.groups[0]?.inclusion).toMatchObject({
			status: "review",
			reason: "no known category",
		})
		const hs = matchUnits({
			...base,
			units: [
				unit({
					name: "EKSEMPEL HELSESTASJON",
					naeringskode: "86.942",
					website: `${K}/helsestasjon/`,
				}),
			],
			pages: [page(`${K}/helsestasjon/`, {}, "Eksempel helsestasjon")],
		})
		expect(hs.groups[0]?.inclusion).toEqual({
			status: "review",
			reason: "no known category",
			suggestedCategories: ["familie-og-barn"],
			providerType: "offentlig",
		})
	})

	it("gives a page with no unit an address id, and counts a page it cannot name", () => {
		const result = matchUnits({
			...base,
			units: [],
			pages: [page(`${K}/x/`), page(`${K}/y/`, { candidates: [] })],
		})
		expect(result.groups.map((g) => [g.unitId, g.inclusion.reason])).toEqual([
			["adr:adr-1:eksempel-barneverntjeneste", "no register unit matches the page"],
		])
		expect(result.noUnitId).toBe(1)
	})

	it("gives a page with no unit and no address a URL id when it carries its own contact details or a known category, never the switchboard or an email outside a contact block", () => {
		const heading = (h1: string) => ({
			field: "name" as const,
			value: h1,
			evidence: { kind: "quote" as const, quotes: [h1] },
			origin: "unitPage" as const,
		})
		const own = (field: "phone" | "email" | "openingHours", value: string) => ({
			field,
			value,
			evidence: { kind: "quote" as const, quotes: [value] },
			origin: "unitContact" as const,
		})
		const fromRegister = {
			field: "phone" as const,
			value: "61 00 00 00",
			evidence: { kind: "register" as const, register: "brreg" as const, recordId: "x" },
			origin: "register" as const,
		}
		const result = matchUnits({
			...base,
			units: [],
			pages: [
				page(`${K}/rusteam/`, { candidates: [heading("Rusteamet"), own("phone", "61 00 00 01")] }),
				page(`${K}/samtale/`, { candidates: [heading("Samtaletilbud"), own("email", "a@b.no")] }),
				page(`${K}/kafe/`, {
					candidates: [heading("Kafé"), own("openingHours", "Mandag kl. 10:00–14:00")],
				}),
				page(`${K}/barnevern/`, { candidates: [heading("Barnevernet")] }),
				page(`${K}/nyheter/`, { candidates: [heading("Nyheter")] }),
				page(`${K}/brreg/`, { candidates: [heading("Kontoret"), fromRegister] }),
				page(`${K}/sentralbord/`, {
					candidates: [
						heading("Om kommunen"),
						{ ...own("phone", "61 00 00 02"), rank: 3, role: "Sentralbord" },
					],
				}),
				page(`${K}/soknad/`, {
					candidates: [
						heading("Søknad"),
						{ ...own("email", "post@b.no"), origin: "unitPage" as const },
					],
				}),
			],
		})
		expect(
			result.groups.map((g) => [g.unitId, g.name, g.inclusion.status, g.inclusion.reason])
		).toEqual([
			[
				"url:eksempel.kommune.no/barnevern",
				"Barnevernet",
				"review",
				"no register unit matches the page",
			],
			["url:eksempel.kommune.no/kafe", "Kafé", "review", "no register unit matches the page"],
			[
				"url:eksempel.kommune.no/rusteam",
				"Rusteamet",
				"review",
				"no register unit matches the page",
			],
			[
				"url:eksempel.kommune.no/samtale",
				"Samtaletilbud",
				"review",
				"no register unit matches the page",
			],
		])
		expect(result.noUnitId).toBe(4)
	})

	it("keeps the address id ahead of the URL id for a page with no unit", () => {
		const result = matchUnits({ ...base, units: [], pages: [page(`${K}/barnevern/`)] })
		expect(result.groups.map((g) => g.unitId)).toEqual(["adr:adr-1:eksempel-barneverntjeneste"])
	})

	it("counts a unit without a page, a page with a problem, and a national page no unit claims", () => {
		const result = matchUnits({
			...base,
			national: new Set(["https://www.nav.no/kontor/nav-eksempel"]),
			units: [unit({ website: undefined, address: undefined })],
			pages: [
				page(`${K}/z/`, { problem: "cacheMismatch", candidates: [] }),
				page("https://www.nav.no/kontor/nav-eksempel", { orgNumber: "999999993" }),
			],
		})
		expect(result).toMatchObject({
			groups: [],
			unitsWithoutPage: 1,
			pagesWithProblem: 1,
			nationalUnmatched: 1,
		})
	})

	it("joins a Nav office page by its org number", () => {
		const nav = unit({
			orgNumber: "999999993",
			naeringskode: "88.995",
			website: undefined,
			address: undefined,
		})
		const result = matchUnits({
			...base,
			national: new Set(["https://www.nav.no/kontor/nav-eksempel"]),
			units: [nav],
			pages: [page("https://www.nav.no/kontor/nav-eksempel", { orgNumber: "999999993" })],
		})
		expect(result.groups[0]).toMatchObject({ unitId: "org:999999993", providerType: "offentlig" })
	})
})

// One Nav office is two Brreg units: the state part, which Nav's office list names, and the
// kommune part under the kommune, with the same name. The kommune's page about the office is the
// same office (ruled 25.11.2026), so it joins the office's unit instead of making a second one.
describe("matchUnits: the kommune's page about a Nav office", () => {
	const NAV_PAGE = "https://www.nav.no/kontor/nav-eksempel"
	const state = unit({
		orgNumber: "999999993",
		name: "NAV EKSEMPEL",
		naeringskode: "88.995",
		parent: "874652202",
		website: undefined,
		address: undefined,
	})
	const navPage = page(NAV_PAGE, { orgNumber: "999999993" }, "Nav Eksempel")
	const national = new Set([NAV_PAGE])
	const alone = matchUnits({ ...base, national, units: [state], pages: [navPage] }).groups[0]

	it("folds a same-named kommune unit and its page into the office's unit", () => {
		const kommunePart = unit({
			orgNumber: "999999994",
			name: "NAV EKSEMPEL",
			naeringskode: "88.995",
			parent: "999999980",
			website: `${K}/nav/`,
		})
		const result = matchUnits({
			...base,
			national,
			units: [state, kommunePart],
			pages: [navPage, page(`${K}/nav/`, {}, "Nav Eksempel")],
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993"])
		expect(result.groups[0]?.pages.map((p) => p.finalUrl)).toEqual([NAV_PAGE, `${K}/nav/`])
		expect(result.groups[0]?.inclusion).toEqual(alone?.inclusion)
	})

	// A link page is a third party's page, never the office's: its tie to the office's kommune part
	// goes, so the part cannot carry it into the office, and the page stands alone as my question.
	// Its own id comes from its URL, so it never merges into another group by its address.
	const LINK = "https://www.annet-navn.no/nav/"
	const kommunePart = (over: Partial<DiscoveredUnit> = {}) =>
		unit({
			orgNumber: "999999994",
			name: "NAV EKSEMPEL",
			naeringskode: "88.995",
			parent: "999999980",
			website: undefined,
			...over,
		})
	const linkGroup = (result: ReturnType<typeof matchUnits>) =>
		result.groups.find((g) => g.pages.some((p) => p.url === LINK))

	it("ties no link page to the office's kommune part, so the page stands alone in review", () => {
		const result = matchUnits({
			...base,
			national,
			units: [state, kommunePart({ address: undefined })],
			pages: [navPage, page(LINK, {}, "Nav Eksempel")],
			linked: new Map([[LINK, ["999999994"]]]),
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993", "url:annet-navn.no/nav"])
		expect(result.groups[0]?.pages.map((p) => p.finalUrl)).toEqual([NAV_PAGE])
		expect(linkGroup(result)).toMatchObject({
			unitId: expect.stringMatching(/^url:/),
			pages: [{ url: LINK }],
			inclusion: { status: "review", reason: LINK_LOST },
		})
	})

	it("ties no link page to the office by name and address", () => {
		const withAddress = { ...state, address: "Storgata 1, 2609 LILLEHAMMER" }
		const hjelp = unit({
			orgNumber: "999999995",
			name: "EKSEMPEL HJELPESENTER",
			website: undefined,
			address: undefined,
		})
		const result = matchUnits({
			...base,
			national,
			units: [withAddress, hjelp],
			pages: [navPage, page(LINK, {}, "Nav Eksempel")],
			linked: new Map([[LINK, ["999999995"]]]),
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993", "org:999999995"])
		expect(result.groups[0]?.pages.map((p) => p.finalUrl)).toEqual([NAV_PAGE])
		expect(result.groups[1]?.inclusion).toMatchObject({
			status: "review",
			reason: "found only through a kommune link",
		})
	})

	// The kommune part also has the kommune's own page: that page folds into the office, and the link
	// page stays out of it.
	it("folds the kommune part into the office without its link page", () => {
		const linkPage = page(LINK, {}, "Nav Eksempel")
		const result = matchUnits({
			...base,
			national,
			units: [state, kommunePart()],
			pages: [
				navPage,
				page(`${K}/nav/`, {}, "Nav Eksempel"),
				{ ...linkPage, candidates: linkPage.candidates.slice(0, 1) },
			],
			linked: new Map([[LINK, ["999999994"]]]),
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993", "url:annet-navn.no/nav"])
		expect(result.groups[0]?.pages.map((p) => p.finalUrl)).toEqual([NAV_PAGE, `${K}/nav/`])
		expect(linkGroup(result)?.pages.map((p) => p.url)).toEqual([LINK])
	})

	// My no to the office keeps the kommune part apart, and the link page still never joins it.
	it("keeps a link page out of the kommune part of an office I answered no to", () => {
		const result = matchUnits({
			...base,
			national,
			units: [state, kommunePart()],
			pages: [navPage, page(`${K}/nav/`, {}, "Nav Eksempel"), page(LINK, {}, "Nav Eksempel")],
			linked: new Map([[LINK, ["999999994"]]]),
			excluded: new Set(["org:999999993"]),
		})
		const part = result.groups.find((g) => g.unitId === "org:999999994")
		expect(part?.pages.map((p) => p.finalUrl)).toEqual([`${K}/nav/`])
		expect(linkGroup(result)?.unitId).toMatch(/^url:/)
	})

	// A link page with no unit and the kommune's page about the office share a heading and an
	// address. Merged into one group, the link page would keep the kommune's page out of the office.
	it("never merges a link page into the kommune's page group, so that page still folds", () => {
		const result = matchUnits({
			...base,
			national,
			units: [state],
			pages: [navPage, page(`${K}/nav/`, {}, "Nav Eksempel"), page(LINK, {}, "Nav Eksempel")],
			linked: new Map([[LINK, ["999999996"]]]),
		})
		expect(result.groups[0]?.pages.map((p) => p.finalUrl)).toEqual([NAV_PAGE, `${K}/nav/`])
		expect(linkGroup(result)?.pages.map((p) => p.url)).toEqual([LINK])
		expect(linkGroup(result)?.inclusion.reason).toBe(LINK_NO_UNIT)
	})

	// With no heading the page has no name of its own. It takes its host as its name: the unit's
	// name would make verify treat a third party's page as a Nav office. Dropped instead, it would
	// reach no review at all.
	it("keeps a link page with no heading as its own question, named by its host", () => {
		const noHeading = page(LINK, { candidates: [] })
		const result = matchUnits({
			...base,
			national,
			units: [state, kommunePart({ address: undefined })],
			pages: [navPage, noHeading],
			linked: new Map([[LINK, ["999999994"]]]),
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993", "url:annet-navn.no/nav"])
		expect(linkGroup(result)).toMatchObject({
			name: "annet-navn.no",
			matchName: "annet-navn.no",
			pages: [{ url: LINK }],
			inclusion: { status: "review", reason: LINK_LOST },
		})
	})

	// No address, so a page's id comes from its URL; its own opening hours give it one.
	const noAddress = (url: string, over: Partial<ExtractedPage> = {}, h1 = "Nav Eksempel") => {
		const p = page(url, over, h1)
		const hours = "Mandag til fredag 09:00–15:00"
		return {
			...p,
			candidates: [
				...p.candidates.filter((c) => c.field !== "address"),
				{
					field: "openingHours" as const,
					value: hours,
					evidence: { kind: "quote" as const, quotes: [hours] },
					origin: "unitContact" as const,
				},
			],
		}
	}

	// The link lands on the kommune's own page about the office: it is that page, already here, so
	// it adds nothing. Kept, it would share the office's page and send the office's values to review.
	it("drops a link page with no unit that lands on a page the kommune's crawl already has", () => {
		const own = `${K}/nav/`
		const result = matchUnits({
			...base,
			national,
			units: [state],
			pages: [navPage, noAddress(own), noAddress(LINK, { finalUrl: own })],
			linked: new Map([[LINK, ["999999996"]]]),
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993"])
		expect(result.groups[0]?.pages.map((p) => p.url)).toEqual([NAV_PAGE, own])
		expect(result.linkPagesGrouped).toBe(1)
	})

	// The link may be the only way a unit is found, so a link page that ties a unit stays, even when
	// it lands on a page found another way.
	it("keeps a link page that ties a unit, even when it lands on a page already here", () => {
		const target = "https://www.annet-navn.no/hjelp/"
		const hjelp = unit({
			orgNumber: "999999995",
			name: "EKSEMPEL HJELPESENTER",
			website: undefined,
			address: undefined,
		})
		const result = matchUnits({
			...base,
			units: [hjelp],
			pages: [noAddress(target, {}, "Hjelp"), noAddress(LINK, { finalUrl: target }, "Hjelp")],
			linked: new Map([[LINK, ["999999995"]]]),
		})
		const group = result.groups.find((g) => g.unitId === "org:999999995")
		expect(group?.pages.map((p) => p.url)).toEqual([LINK])
		expect(result.linkPagesGrouped).toBe(0)
	})

	// The page it lands on made no group of its own, so the link page is no duplicate: having lost
	// its unit, it still stands alone as my question.
	it("keeps a link page that lost its unit when the page it lands on made no group", () => {
		const own = `${K}/om-oss/`
		const plain = (url: string, over: Partial<ExtractedPage> = {}) => {
			const p = page(url, over, "Om oss")
			return { ...p, candidates: p.candidates.filter((c) => c.field !== "address") }
		}
		const result = matchUnits({
			...base,
			national,
			units: [state, kommunePart({ address: undefined })],
			pages: [navPage, plain(own), plain(LINK, { finalUrl: own })],
			linked: new Map([[LINK, ["999999994"]]]),
		})
		expect(result.groups.map((g) => g.unitId)).toEqual([
			"org:999999993",
			"url:eksempel.kommune.no/om-oss",
		])
		expect(linkGroup(result)?.pages.map((p) => p.url)).toEqual([LINK])
	})

	// A kommune link that lands on a nav.no office page makes no office of the unit it named, so
	// that unit keeps its other link pages.
	it("makes no office of a unit tied only by a link that lands on a nav.no office page", () => {
		const toNav = "https://www.nav.no/eksempel"
		const gjeld = unit({
			orgNumber: "999999995",
			name: "EKSEMPEL GJELDSRÅDGIVNING",
			website: undefined,
			address: undefined,
		})
		const result = matchUnits({
			...base,
			national,
			units: [state, gjeld],
			pages: [
				navPage,
				page(toNav, { finalUrl: NAV_PAGE }, "Nav Eksempel"),
				page(LINK, {}, "Gjeldsrådgivning"),
			],
			linked: new Map([
				[toNav, ["999999995"]],
				[LINK, ["999999995"]],
			]),
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993", "org:999999995"])
		expect(result.groups[1]?.pages.map((p) => p.url)).toContain(LINK)
	})

	// Two links that land on one page are one question, not two.
	it("keeps two link pages that land on one page in one group", () => {
		const target = "https://www.annet-navn.no/tilbud"
		const a = "https://www.annet-navn.no/tilbud?ref=a"
		const b = "https://annet-navn.no/tilbud/"
		const result = matchUnits({
			...base,
			units: [],
			pages: [
				noAddress(a, { finalUrl: target }, "Tilbud"),
				noAddress(b, { finalUrl: target }, "Tilbud"),
			],
			linked: new Map([
				[a, ["999999996"]],
				[b, ["999999996"]],
			]),
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["url:annet-navn.no/tilbud"])
		expect(result.groups[0]?.pages.map((p) => p.url)).toEqual([a, b])
		expect(result.linkPagesGrouped).toBe(0)
	})

	// One of the two links matched only the office's kommune part: the group's question says so,
	// whichever link came first.
	it("says a link page lost its office tie when it joins another link page's group", () => {
		const target = "https://www.annet-navn.no/tilbud"
		const a = "https://www.annet-navn.no/tilbud?ref=a"
		const b = "https://annet-navn.no/tilbud/"
		const result = matchUnits({
			...base,
			national,
			units: [state, kommunePart({ address: undefined })],
			pages: [
				navPage,
				noAddress(a, { finalUrl: target }, "Tilbud"),
				noAddress(b, { finalUrl: target }, "Tilbud"),
			],
			linked: new Map([
				[a, ["999999996"]],
				[b, ["999999994"]],
			]),
		})
		const group = result.groups.find((g) => g.unitId === "url:annet-navn.no/tilbud")
		expect(group?.pages.map((p) => p.url)).toEqual([a, b])
		expect(group?.inclusion.reason).toBe(LINK_LOST)
	})

	// A link page that never had a unit passes the usual gate: an address, its own contact or a
	// known category. A plain info page stays out, as for any other page (ruled 01.12.2026).
	it("stores no link page that never had a unit and looks like no service", () => {
		const info = page(LINK, {}, "Om oss")
		const result = matchUnits({
			...base,
			units: [],
			pages: [{ ...info, candidates: info.candidates.filter((c) => c.field !== "address") }],
			linked: new Map([[LINK, ["999999996"]]]),
		})
		expect(result.groups).toEqual([])
		expect(result.noUnitId).toBe(1)
	})

	// The heading names the office, but the link named another unit: the page must not stand alone,
	// or the fold joins it to the office by its heading.
	it("never lets a link page stand alone by its heading and fold into the office", () => {
		const other = unit({
			orgNumber: "999999995",
			name: "NAV ARBEID OG YTELSER EKSEMPEL",
			naeringskode: "88.995",
			parent: "999999980",
			website: undefined,
			address: undefined,
		})
		const result = matchUnits({
			...base,
			national,
			units: [state, other],
			pages: [navPage, page(LINK, {}, "Nav Eksempel")],
			linked: new Map([[LINK, ["999999995"]]]),
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993", "org:999999995"])
		expect(result.groups[0]?.pages.map((p) => p.finalUrl)).toEqual([NAV_PAGE])
		expect(result.groups[1]?.inclusion).toMatchObject({
			status: "review",
			reason: "found only through a kommune link",
		})
	})

	it("never folds a unit I answered no to include, so its page stays out of the office", () => {
		const kommunePart = unit({
			orgNumber: "999999994",
			name: "NAV EKSEMPEL",
			naeringskode: "88.995",
			parent: "999999980",
			website: `${K}/nav/`,
		})
		const result = matchUnits({
			...base,
			national,
			units: [state, kommunePart],
			pages: [navPage, page(`${K}/nav/`, {}, "Nav Eksempel")],
			excluded: new Set(["org:999999994"]),
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993", "org:999999994"])
		expect(result.groups[0]?.pages.map((p) => p.finalUrl)).toEqual([NAV_PAGE])
	})

	it("never folds a unit into an office I answered no to include, so my yes to the unit survives", () => {
		const kommunePart = unit({
			orgNumber: "999999994",
			name: "NAV EKSEMPEL",
			naeringskode: "88.995",
			parent: "999999980",
			website: `${K}/nav/`,
		})
		const result = matchUnits({
			...base,
			national,
			units: [state, kommunePart],
			pages: [navPage, page(`${K}/nav/`, {}, "Nav Eksempel")],
			excluded: new Set(["org:999999993"]),
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993", "org:999999994"])
		expect(result.groups[1]?.pages.map((p) => p.finalUrl)).toEqual([`${K}/nav/`])
	})

	it("folds a kommune page with no Brreg unit that names the office", () => {
		const result = matchUnits({
			...base,
			national,
			units: [state],
			pages: [navPage, page(`${K}/nav/`, {}, "Nav  eksempel")],
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993"])
		expect(result.groups[0]?.pages).toHaveLength(2)
	})

	it("keeps a unit apart whose name only begins with the office's name", () => {
		const other = unit({
			orgNumber: "999999995",
			name: "NAV EKSEMPEL ARBEID OG YTELSER",
			naeringskode: "84.300",
			website: `${K}/ytelser/`,
		})
		const result = matchUnits({
			...base,
			national,
			units: [state, other],
			pages: [navPage, page(`${K}/ytelser/`, {}, "Nav Eksempel arbeid og ytelser")],
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993", "org:999999995"])
	})

	// Hamar and Kongsvinger, 25.11.2026: "NAV ARBEID OG YTELSER TORGGATA 63 HAMAR" holds every word
	// of the heading "NAV Hamar" and shares the office's address, so the kommune's page about the
	// office made it a second Nav Hamar with no page of its own.
	const atStorgata = { ...state, address: "Storgata 1, 2609 LILLEHAMMER" }
	const wider = unit({
		orgNumber: "999999995",
		name: "NAV EKSEMPEL ARBEID OG YTELSER STORGATA 1",
		naeringskode: "84.300",
		website: undefined,
	})

	it("gives the kommune's page to the office alone when a wider name matches it by name and address too", () => {
		const result = matchUnits({
			...base,
			national,
			units: [atStorgata, wider],
			pages: [navPage, page(`${K}/nav/`, {}, "Nav Eksempel")],
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993"])
		expect(result.groups[0]?.pages.map((p) => p.finalUrl)).toEqual([NAV_PAGE, `${K}/nav/`])
		expect(result.groups[0]?.inclusion.reason).toBe("the unit has two or more pages")
		expect(result.unitsWithoutPage).toBe(1)
	})

	it("gives the page to the same-named kommune part when the office has no matching address", () => {
		const kommunePart = unit({
			orgNumber: "999999994",
			name: "NAV EKSEMPEL",
			naeringskode: "88.995",
			parent: "999999980",
			website: undefined,
		})
		const result = matchUnits({
			...base,
			national,
			units: [state, kommunePart, wider],
			pages: [navPage, page(`${K}/nav/`, {}, "Nav Eksempel")],
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993"])
		expect(result.groups[0]?.pages.map((p) => p.finalUrl)).toEqual([NAV_PAGE, `${K}/nav/`])
	})

	it("folds the page into the office when only the wider name matches it", () => {
		const result = matchUnits({
			...base,
			national,
			units: [state, wider],
			pages: [navPage, page(`${K}/nav/`, {}, "Nav Eksempel")],
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993"])
		expect(result.groups[0]?.pages.map((p) => p.finalUrl)).toEqual([NAV_PAGE, `${K}/nav/`])
	})

	// Ruled 27.11.2026: my no to the office never hands its kommune page to the wider name; the page
	// is its own question.
	it("never gives the page to an office I answered no to include, nor to the wider name", () => {
		const result = matchUnits({
			...base,
			national,
			units: [atStorgata, wider],
			pages: [navPage, page(`${K}/nav/`, {}, "Nav Eksempel")],
			excluded: new Set(["org:999999993"]),
		})
		const office = result.groups.find((g) => g.unitId === "org:999999993")
		const alone = result.groups.find((g) => g.unit === undefined)
		expect(result.groups.some((g) => g.unitId === "org:999999995")).toBe(false)
		expect(office?.pages.map((p) => p.finalUrl)).toEqual([NAV_PAGE])
		expect(alone?.pages.map((p) => p.finalUrl)).toEqual([`${K}/nav/`])
		expect(alone?.inclusion.status).toBe("review")
	})

	it("drops the wider name when the office's two parts share its name on a page with no org number", () => {
		const kommunePart = { ...atStorgata, orgNumber: "999999994", parent: "999999980" }
		const result = matchUnits({
			...base,
			national,
			units: [atStorgata, kommunePart, wider],
			pages: [page(NAV_PAGE, {}, "Nav Eksempel"), page(`${K}/nav/`, {}, "Nav Eksempel")],
		})
		expect(result.groups.some((g) => g.unitId === "org:999999995")).toBe(false)
	})

	it("keeps a same-named kommune part I answered no to apart, with the page", () => {
		const kommunePart = unit({
			orgNumber: "999999994",
			name: "NAV EKSEMPEL",
			naeringskode: "88.995",
			parent: "999999980",
			website: undefined,
		})
		const result = matchUnits({
			...base,
			national,
			units: [atStorgata, kommunePart, wider],
			pages: [navPage, page(`${K}/nav/`, {}, "Nav Eksempel")],
			excluded: new Set(["org:999999994"]),
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993", "org:999999994"])
		expect(result.groups[1]?.pages.map((p) => p.finalUrl)).toEqual([`${K}/nav/`])
	})

	it("knows the office by its nav.no page even when that page carries no org number", () => {
		const result = matchUnits({
			...base,
			national,
			units: [atStorgata, wider],
			pages: [page(NAV_PAGE, {}, "Nav Eksempel"), page(`${K}/nav/`, {}, "Nav Eksempel")],
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993"])
	})

	it("never takes a national page from the only unit that matches it", () => {
		const OTHER = "https://www.eksempel.no/nav-eksempel"
		const result = matchUnits({
			...base,
			national: new Set([NAV_PAGE, OTHER]),
			units: [state, wider],
			pages: [navPage, page(OTHER, {}, "Nav Eksempel")],
		})
		expect(result.nationalUnmatched).toBe(0)
		expect(
			result.groups.find((g) => g.unitId === "org:999999995")?.pages.map((p) => p.url)
		).toEqual([OTHER])
	})

	it("still shares a page whose heading is not exactly the office's name", () => {
		const result = matchUnits({
			...base,
			national,
			units: [atStorgata, wider],
			pages: [navPage, page(`${K}/nav/`, {}, "Nav Eksempel arbeid")],
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993", "org:999999995"])
		expect(result.groups[1]?.inclusion.reason).toBe("two or more register units share the page")
	})

	it("leaves a page a unit's website names with that unit, whatever its heading", () => {
		const result = matchUnits({
			...base,
			national,
			units: [atStorgata, { ...wider, website: `${K}/nav/` }],
			pages: [navPage, page(`${K}/nav/`, {}, "Nav Eksempel")],
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999993", "org:999999995"])
		expect(result.groups[1]?.pages.map((p) => p.finalUrl)).toEqual([`${K}/nav/`])
	})
})

describe("matchUnits: a kommune page's link (Recall Fix 2)", () => {
	const P = "https://www.annet-navn.no/"
	const hjelp = (over: Partial<DiscoveredUnit> = {}) =>
		unit({
			orgNumber: "999999992",
			name: "EKSEMPEL HJELPESENTER",
			website: undefined,
			address: undefined,
			...over,
		})
	const linkedPage = () => page(P, {}, "Eksempel hjelpesenter")

	it("ties a linked page weakly to its unit, and sends the unit to review", () => {
		const result = matchUnits({
			...base,
			units: [hjelp()],
			pages: [linkedPage()],
			linked: new Map([[P, ["999999992"]]]),
		})
		const g = result.groups.find((x) => x.unitId === "org:999999992")
		expect(g?.pages.map((p) => p.url)).toEqual([P])
		expect(g?.inclusion).toMatchObject({
			status: "review",
			reason: "found only through a kommune link",
		})
	})

	it("ties nothing without the link", () => {
		const result = matchUnits({ ...base, units: [hjelp()], pages: [linkedPage()] })
		expect(result.groups.some((x) => x.unitId === "org:999999992")).toBe(false)
	})

	it("lets a strong match to another unit win", () => {
		const owner = unit({ orgNumber: "999999991", website: P })
		const result = matchUnits({
			...base,
			units: [owner, hjelp()],
			pages: [linkedPage()],
			linked: new Map([[P, ["999999992"]]]),
		})
		expect(result.groups.map((x) => x.unitId)).toEqual(["org:999999991"])
	})

	it("shares a page whose link named three units, and the page lends none of them its heading", () => {
		const units = [
			hjelp(),
			hjelp({ orgNumber: "999999993", name: "EKSEMPEL VENNETJENESTE" }),
			hjelp({ orgNumber: "999999994", name: "EKSEMPEL SAMTALETILBUD" }),
		]
		const result = matchUnits({
			...base,
			units,
			pages: [linkedPage()],
			linked: new Map([[P, units.map((u) => u.orgNumber)]]),
		})
		expect(result.groups.map((g) => g.name)).toEqual(units.map((u) => u.name))
	})

	it("ties a folded main unit's link to the sub-unit that stays", () => {
		const main = hjelp({ orgNumber: "999999994", register: "enheter" })
		const sub = hjelp({ orgNumber: "999999995", parent: "999999994" })
		const result = matchUnits({
			...base,
			units: [main, sub],
			pages: [linkedPage()],
			linked: new Map([[P, ["999999994"]]]),
		})
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999995"])
	})

	it("does not call a unit link-only when name and address tie it too", () => {
		const u = hjelp({ address: "Storgata 1, 2609 LILLEHAMMER" })
		const result = matchUnits({
			...base,
			units: [u],
			pages: [linkedPage()],
			linked: new Map([[P, ["999999992"]]]),
		})
		expect(result.groups[0]?.unitId).toBe("org:999999992")
		expect(result.groups[0]?.inclusion.reason).not.toBe("found only through a kommune link")
	})

	it("ignores a link tie on a national page", () => {
		const result = matchUnits({
			...base,
			national: new Set([P]),
			units: [hjelp()],
			pages: [linkedPage()],
			linked: new Map([[P, ["999999992"]]]),
		})
		expect(result.groups.some((x) => x.unitId === "org:999999992")).toBe(false)
	})
})

describe("foldParents: into", () => {
	it("maps a folded main unit to its only sub-unit", () => {
		const main = unit({ orgNumber: "999999994", register: "enheter" })
		const sub = unit({ orgNumber: "999999995", parent: "999999994" })
		expect(foldParents([main, sub]).into).toEqual(new Map([["999999994", "999999995"]]))
	})
})
