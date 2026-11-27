import { describe, expect, it } from "vitest"
import type { UnitGroup } from "../src/curate/include.ts"
import type { ExtractedCandidate, ExtractedPage } from "../src/schema/extraction.ts"
import { switchboardPhone, unitCandidates, withCost } from "../src/verify/candidates.ts"

const URL_A = "https://www.eksempel.kommune.no/helsestasjon/"
const phone = (value: string, rank: 1 | 2 | 3, block = 0, role?: string): ExtractedCandidate => ({
	field: "phone",
	value,
	evidence: { kind: "quote", quotes: [value] },
	origin: "unitContact",
	rank,
	block,
	...(role === undefined ? {} : { role }),
})
const page = (
	candidates: ExtractedCandidate[],
	blocks: ExtractedPage["blocks"] = [{ source: "heading", lines: [] }]
): ExtractedPage => ({
	url: URL_A,
	finalUrl: URL_A,
	fetchedAt: "2026-11-06T09:00:00Z",
	adapter: "acos",
	fallback: false,
	blocks,
	candidates,
	lavterskelQuotes: [],
})
const group = (p: ExtractedPage, over: Partial<UnitGroup> = {}): UnitGroup => ({
	unitId: "org:999999991",
	pages: [p],
	name: "Eksempel helsestasjon",
	matchName: "EKSEMPEL HELSESTASJON",
	categories: ["familie-og-barn"],
	isKrisesenter: false,
	inclusion: {
		status: "auto",
		reason: "x",
		suggestedCategories: ["familie-og-barn"],
		providerType: "offentlig",
	},
	...over,
})
const base = { kommune: "3405", sharers: new Map(), kommunePages: [], places: ["Lillehammer"] }

describe("unitCandidates: the phone order", () => {
	it("picks rank 1 over rank 2, and compares only rank 1 numbers as peers", () => {
		const p = page([phone("62 00 00 00", 1), phone("900 00 000", 2, 0, "Avdelingsleder")])
		const { chosen, peers } = unitCandidates({ ...base, group: group(p) })
		expect(chosen.find((c) => c.candidate.field === "phone")?.candidate.value).toBe("62 00 00 00")
		expect(peers.filter((c) => c.field === "phone").map((c) => c.value)).toEqual(["62 00 00 00"])
	})

	it("takes the Brreg switchboard before a page's rank 3", () => {
		const p = page([phone("62 00 00 07", 3, 0, "Sentralbord")])
		const { chosen } = unitCandidates({
			...base,
			group: group(p),
			switchboard: { phone: "62 00 00 05", orgNumber: "999999981" },
			kommunePages: [p],
		})
		expect(chosen.find((c) => c.candidate.field === "phone")?.candidate).toMatchObject({
			value: "62 00 00 05",
			role: "Sentralbord",
		})
	})

	it("writes Brreg's raw switchboard the way a page writes a landline", () => {
		const p = page([])
		const { chosen } = unitCandidates({
			...base,
			group: group(p),
			switchboard: { phone: "+47 62000005", orgNumber: "999999981" },
			kommunePages: [p],
		})
		expect(chosen.find((c) => c.candidate.field === "phone")?.candidate.value).toBe("62 00 00 05")
		expect(switchboardPhone("0047 62 00 00 05")).toBe("62 00 00 05")
	})
})

describe("unitCandidates: the switchboard goes to the kommune's own units only", () => {
	const SWITCHBOARD = { phone: "62 00 00 05", orgNumber: "999999981" }
	const brregUnit = (over: Partial<NonNullable<UnitGroup["unit"]>> = {}) => ({
		orgNumber: "999999991",
		name: "EKSEMPEL HELSESTASJON",
		orgForm: "BEDR",
		register: "underenheter" as const,
		...over,
	})
	const phoneOf = (input: Parameters<typeof unitCandidates>[0]) =>
		unitCandidates(input).chosen.find((c) => c.candidate.field === "phone")?.candidate.value

	it("gives it to a Brreg unit under the kommune's own unit", () => {
		const p = page([])
		const g = group(p, { unit: brregUnit({ parent: "999999981" }) })
		expect(phoneOf({ ...base, group: g, switchboard: SWITCHBOARD })).toBe("62 00 00 05")
	})

	it("gives it to a Brreg unit under one of the kommune's departments, and the department itself", () => {
		const p = page([])
		const departments = ["999999970"]
		const under = group(p, { unit: brregUnit({ parent: "999999970" }) })
		const department = group(p, { unit: brregUnit({ orgNumber: "999999970", orgForm: "ORGL" }) })
		const input = { ...base, switchboard: SWITCHBOARD, departments }
		expect(phoneOf({ ...input, group: under })).toBe("62 00 00 05")
		expect(phoneOf({ ...input, group: department })).toBe("62 00 00 05")
		// Without the department list the parent cannot be shown to be the kommune's.
		expect(phoneOf({ ...base, group: under, switchboard: SWITCHBOARD })).toBe(undefined)
	})

	it("gives a kommune page's switchboard to the kommune's Brreg units when its record has no phone", () => {
		const p = page([phone("62 00 00 07", 3, 0, "Sentralbord")])
		const under = group(p, { unit: brregUnit({ parent: "999999970" }) })
		const input = {
			...base,
			kommuneOrg: "999999981",
			departments: ["999999970"],
			kommunePages: [p],
		}
		expect(phoneOf({ ...input, group: under })).toBe("62 00 00 07")
		const other = group(p, { unit: brregUnit({ parent: "999999982" }) })
		expect(phoneOf({ ...input, group: other })).toBe(undefined)
	})

	it("never gives it to a Nav office, even one Brreg lists under the kommune", () => {
		const p = page([])
		const byName = group(p, {
			name: "NAV Eksempel",
			unit: brregUnit({ name: "NAV EKSEMPEL", parent: "999999981" }),
		})
		const byPage = group(
			{ ...p, navOfficeId: "0999" },
			{
				unit: brregUnit({ parent: "999999981" }),
			}
		)
		const onSite = group(p, { name: "Nav Eksempel" })
		const input = { ...base, switchboard: SWITCHBOARD, kommunePages: [p] }
		expect(phoneOf({ ...input, group: byName })).toBe(undefined)
		expect(phoneOf({ ...input, group: byPage })).toBe(undefined)
		expect(phoneOf({ ...input, group: onSite })).toBe(undefined)
	})

	it("gives none to a Brreg unit under anyone else, or under no one, wherever its page is", () => {
		const p = page([])
		for (const unit of [brregUnit({ parent: "999999982" }), brregUnit({ orgForm: "FLI" })]) {
			const g = group(p, { unit })
			expect(phoneOf({ ...base, group: g, switchboard: SWITCHBOARD, kommunePages: [p] })).toBe(
				undefined
			)
		}
	})

	it("gives it to a unit with no Brreg record only when every page is on the kommune's site", () => {
		const own = page([])
		const other = {
			...page([]),
			url: "https://www.eksempel.no/",
			finalUrl: "https://www.eksempel.no/",
		}
		const onSite = group(own)
		const offSite = group(own, { pages: [own, other] })
		const input = { ...base, switchboard: SWITCHBOARD, kommunePages: [own] }
		expect(phoneOf({ ...input, group: onSite })).toBe("62 00 00 05")
		expect(phoneOf({ ...input, group: offSite })).toBe(undefined)
	})

	it("never gives it, or a page's Sentralbord line, to an acute unit", () => {
		const p = page([])
		const board = page([phone("62 00 00 07", 3, 0, "Sentralbord")])
		const acute = group(p, {
			unit: brregUnit({ parent: "999999981" }),
			categories: ["nodtjenester"],
		})
		expect(phoneOf({ ...base, group: acute, switchboard: SWITCHBOARD })).toBe(undefined)
		expect(phoneOf({ ...base, group: acute, kommunePages: [board] })).toBe(undefined)
		// My answer's categories are the unit's categories.
		const mine = group(p, { unit: brregUnit({ parent: "999999981" }) })
		const input = { ...base, group: mine, switchboard: SWITCHBOARD }
		expect(phoneOf({ ...input, categories: ["nodtjenester"] })).toBe(undefined)
	})

	it("gives a page's Sentralbord line, with no Brreg switchboard, to a unit with no Brreg record on the kommune's site only", () => {
		const board = page([phone("62 00 00 07", 3, 0, "Sentralbord")])
		const p = page([])
		const input = { ...base, kommunePages: [board, p] }
		expect(phoneOf({ ...input, group: group(p) })).toBe("62 00 00 07")
		// Without the kommune's Brreg record, no Brreg unit can be shown to be the kommune's.
		const g = group(p, { unit: brregUnit({ parent: "999999981" }) })
		expect(phoneOf({ ...input, group: g })).toBe(undefined)
	})
})

describe("unitCandidates: a shared page", () => {
	it("keeps the block naming the unit, skips a block naming another, and reviews the rest", () => {
		const blocks: ExtractedPage["blocks"] = [
			{ source: "heading", heading: "Eksempel helsestasjon", lines: [] },
			{ source: "heading", heading: "Eksempel familievern", lines: [] },
			{ source: "heading", lines: [] },
		]
		const p = page(
			[phone("62 00 00 01", 1, 0), phone("62 00 00 02", 1, 1), phone("62 00 00 03", 1, 2)],
			blocks
		)
		const me = group(p)
		const other = group(p, { unitId: "org:999999992", matchName: "EKSEMPEL FAMILIEVERN" })
		const sharers = new Map([[URL_A, [me, other]]])
		const { chosen, peers } = unitCandidates({ ...base, group: me, sharers })
		const pick = chosen.find((c) => c.candidate.field === "phone")
		expect(pick?.candidate.value).toBe("62 00 00 01")
		expect(pick?.review).toBeUndefined()
		expect(peers.filter((c) => c.field === "phone").map((c) => c.value)).toEqual([
			"62 00 00 01",
			"62 00 00 03",
		])
	})
})

describe("withCost", () => {
	const lav = {
		candidate: {
			kommune: "3405",
			unitId: "org:999999991",
			field: "lowThreshold" as const,
			value: false,
			sourceUrl: "https://www.eksempel.kommune.no/tilbud/",
			evidence: { kind: "quote" as const, quotes: ["Du trenger ikke henvisning."] },
			origin: "unitPage" as const,
			personNames: [],
			fetchedAt: "2026-11-06T09:00:00Z",
		},
	}

	it("reads the Lavterskel value again under the unit's own accepted cost", () => {
		expect(withCost(lav, "free").candidate.value).toBe(true)
		expect(withCost(lav, "partly").candidate.value).toBe(true)
		expect(withCost(lav, "paid").candidate.value).toBe(false)
		expect(withCost(lav, undefined).candidate.value).toBe(false)
	})

	it("returns any other proposal as it is", () => {
		const phone = { candidate: { ...lav.candidate, field: "phone" as const, value: "62 00 00 00" } }
		expect(withCost(phone, "free")).toBe(phone)
	})
})

describe("unitCandidates: the page heading as the name", () => {
	const heading = (value: string): ExtractedCandidate => ({
		field: "name",
		value,
		evidence: { kind: "quote", quotes: [value] },
		origin: "unitPage",
	})
	const unit = {
		orgNumber: "999999991",
		name: "EKSEMPEL TURLAG",
		orgForm: "FLI",
		register: "enheter" as const,
	}
	const nameOf = (value: string, over: Partial<UnitGroup>) =>
		unitCandidates({ ...base, group: group(page([heading(value)]), over) }).chosen.find(
			(c) => c.candidate.field === "name"
		)?.candidate.value

	it("keeps a heading that names the Brreg unit", () => {
		expect(nameOf("Eksempel turlag", { unit, matchName: unit.name })).toBe("Eksempel turlag")
	})

	// Ruled 23.11.2026: a homepage's top heading is often a news item naming a person.
	it("drops a heading that does not name the Brreg unit", () => {
		expect(nameOf("Pris til Kari Nordmann", { unit, matchName: unit.name })).toBeUndefined()
	})

	// Ruled 24.11.2026: the old check passed when the Brreg name sat anywhere in the heading, even
	// inside a URL, so a news headline and sentences about the unit were stored as its name.
	it("drops a heading with words the Brreg name does not hold, or with a URL", () => {
		for (const value of [
			"Pris til Kari Nordmann deles ut https://www.eksempel-turlag.no/2026/pris/",
			"Velkommen til Eksempel turlag!",
			"Eksempel turlag er en frivillig organisasjon for alle",
			"Eksempel turlag https://www.eksempelturlag.no/",
			"eksempelturlag.no",
		]) {
			expect(nameOf(value, { unit, matchName: unit.name }), value).toBeUndefined()
		}
	})

	it("keeps a heading that is the Brreg name in other case or a shorter form", () => {
		const long = { ...unit, name: "EKSEMPEL TURLAG OG TURISTFORENING" }
		expect(nameOf("EKSEMPEL TURLAG", { unit, matchName: unit.name })).toBe("EKSEMPEL TURLAG")
		expect(nameOf("Eksempel turlag", { unit: long, matchName: long.name })).toBe("Eksempel turlag")
	})

	it("keeps the heading of a unit no register knows", () => {
		expect(nameOf("Pris til Kari Nordmann", {})).toBe("Pris til Kari Nordmann")
	})
})

describe("unitCandidates: a Nav office page's heading", () => {
	// Ruled 23.11.2026: Brreg names a Nav office by region and street, so its own page's heading
	// never matches the register name, and a nav.no office page holds no news.
	it("keeps the heading as the name though it does not name the Brreg unit", () => {
		const url = "https://www.nav.no/kontor/nav-eksempel"
		const p: ExtractedPage = {
			...page([
				{
					field: "name",
					value: "Nav Eksempel",
					evidence: { kind: "quote", quotes: ["Nav Eksempel"] },
					origin: "unitPage",
				},
			]),
			url,
			finalUrl: url,
		}
		const unit = {
			orgNumber: "999999992",
			name: "NAV INNLANDET EKSEMPELVEGEN 4",
			orgForm: "BEDR",
			register: "underenheter" as const,
		}
		const { chosen } = unitCandidates({ ...base, group: group(p, { unit, matchName: unit.name }) })
		expect(chosen.find((c) => c.candidate.field === "name")?.candidate.value).toBe("Nav Eksempel")
	})
})

// Ruled 25.11.2026: for a Nav office, the nav.no office page wins over the kommune's page about
// the office for website, opening hours and address, whatever the origin.
describe("unitCandidates: a Nav office with the kommune's page as well", () => {
	it("takes website, opening hours and address from the nav.no office page", () => {
		const NAV = "https://www.nav.no/kontor/nav-eksempel"
		const quote = (field: ExtractedCandidate["field"], value: string): ExtractedCandidate => ({
			field,
			value,
			evidence: { kind: "quote", quotes: [value] },
			origin: "unitContact",
		})
		const nav = (field: ExtractedCandidate["field"], value: string): ExtractedCandidate => ({
			field,
			value,
			evidence: { kind: "register", register: "nav", recordId: "0499" },
			origin: "register",
		})
		const kommunePage = page([
			quote("website", URL_A),
			quote("openingHours", "Mandag-fredag 08:00-15:00"),
			quote("address", "Storgata 1, 2609 Lillehammer"),
			quote("email", "nav@eksempel.kommune.no"),
		])
		const navPage: ExtractedPage = {
			...page([
				{ ...quote("website", NAV), origin: "unitPage" },
				nav("openingHours", "Mandag-fredag 10:00-14:00"),
				nav("address", "Storgata 2, 2609 Lillehammer"),
			]),
			url: NAV,
			finalUrl: NAV,
		}
		const { chosen } = unitCandidates({
			...base,
			group: group(kommunePage, { pages: [kommunePage, navPage] }),
		})
		const from = (field: string) => chosen.find((c) => c.candidate.field === field)?.candidate
		expect(from("website")).toMatchObject({ value: NAV, sourceUrl: NAV })
		expect(from("openingHours")).toMatchObject({
			value: "Mandag-fredag 10:00-14:00",
			sourceUrl: NAV,
		})
		expect(from("address")).toMatchObject({ value: "Storgata 2, 2609 Lillehammer", sourceUrl: NAV })
		expect(from("email")?.sourceUrl).toBe(URL_A)
	})

	// Ruled 25.11.2026: the kommune page's value for those fields is a lower source, not a
	// disagreement for me. A register still counts.
	it("leaves the kommune page's values for those fields out of the peers, and keeps Brreg", () => {
		const NAV = "https://www.nav.no/kontor/nav-eksempel"
		const quote = (field: ExtractedCandidate["field"], value: string): ExtractedCandidate => ({
			field,
			value,
			evidence: { kind: "quote", quotes: [value] },
			origin: "unitContact",
		})
		const kommunePage = page([
			quote("website", URL_A),
			quote("openingHours", "Mandag-fredag 08:00-15:00"),
			quote("address", "Storgata 1, 2609 Lillehammer"),
			quote("email", "nav@eksempel.kommune.no"),
		])
		const navPage: ExtractedPage = {
			...page([
				{ ...quote("website", NAV), origin: "unitPage" },
				{
					...quote("openingHours", "Mandag-fredag 10:00-14:00"),
					evidence: { kind: "register", register: "nav", recordId: "0499" },
					origin: "register",
				},
			]),
			url: NAV,
			finalUrl: NAV,
		}
		const unit = {
			orgNumber: "999999991",
			name: "NAV EKSEMPEL",
			orgForm: "BEDR",
			address: "Storgata 3, 2609 Lillehammer",
			register: "underenheter" as const,
		}
		const { peers } = unitCandidates({
			...base,
			group: group(kommunePage, { pages: [kommunePage, navPage], unit }),
		})
		const sources = (field: string) =>
			peers.filter((p) => p.field === field).map((p) => p.sourceUrl)
		expect(sources("website")).toEqual([NAV])
		expect(sources("openingHours")).toEqual([NAV])
		expect(sources("email")).toEqual([URL_A])
		// No nav.no address here, so the kommune page's address stays a peer, beside Brreg's.
		expect(sources("address")).toHaveLength(2)
		expect(sources("address")).toContain(URL_A)
	})
})
