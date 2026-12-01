import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import {
	brregRecordUrl,
	departmentsQuery,
	kommuneRecords,
	kommuneSites,
	kommuneSitesQuery,
	kommuneSwitchboards,
	namedQuery,
	parseBrregPage,
	readBrreg,
	readDepartments,
	unitsQuery,
} from "../src/registers/brreg.ts"
import { fakeGet } from "./netHelpers.ts"

const fixture = (name: string): unknown =>
	JSON.parse(readFileSync(new URL(`./fixtures/brreg/${name}`, import.meta.url), "utf8"))

describe("parseBrregPage", () => {
	it("reads a service unit: org number, name, form, code, address, kommune, site, parent", () => {
		const page = parseBrregPage(fixture("units.json"), "underenheter")
		expect(page?.units).toEqual([
			{
				orgNumber: "999999991",
				name: "LILLEHAMMER KOMMUNE HELSESTASJON",
				orgForm: "BEDR",
				naeringskode: "86.942",
				address: "Storgata 1, 2609 LILLEHAMMER",
				kommune: "3405",
				website: "https://www.lillehammer.kommune.no/helsestasjon/",
				parent: "999999981",
				register: "underenheter",
			},
		])
		expect(page?.totalPages).toBe(1)
	})

	it("drops a sole proprietor, a closed unit and an invalid one, and keeps no phone or email", () => {
		const page = parseBrregPage(fixture("units.json"), "underenheter")
		expect(page?.skipped).toBe(3)
		const kept = JSON.stringify(page)
		for (const personal of [
			"KARI NORDMANN",
			"999999992",
			"62 00 00 00",
			"900 00 000",
			"kari.nordmann",
		]) {
			expect(kept).not.toContain(personal)
		}
	})

	it("keeps a unit but drops a website on an unsafe domain", () => {
		const body = fixture("units.json") as {
			_embedded: { underenheter: { hjemmeside?: string }[] }
		}
		for (const u of body._embedded.underenheter) u.hjemmeside = "www.moderne.no"
		const page = parseBrregPage(body, "underenheter")
		expect(page?.units.map((u) => u.orgNumber)).toEqual(["999999991"])
		expect(page?.units[0]?.website).toBeUndefined()
	})

	it.each([
		["a c/o line", ["c/o Kari Nordmann", "Storgata 1"]],
		["a v/ line", ["Storgata 1 v/ Kari Nordmann"]],
	])("keeps a unit but no address when Brreg lists %s", (_what, adresse) => {
		const body = fixture("units.json") as {
			_embedded: { underenheter: { beliggenhetsadresse?: { adresse: string[] } }[] }
		}
		const first = body._embedded.underenheter[0]?.beliggenhetsadresse
		if (first !== undefined) first.adresse = adresse
		const page = parseBrregPage(body, "underenheter")
		expect(page?.units.map((u) => u.orgNumber)).toEqual(["999999991"])
		expect(page?.units[0]?.address).toBeUndefined()
		expect(page?.units[0]?.kommune).toBe("3405")
		expect(JSON.stringify(page)).not.toContain("Kari Nordmann")
	})

	it("refuses a body that is not a Brreg page", () => {
		expect(parseBrregPage({ feil: "x" }, "enheter")).toBeUndefined()
	})

	it("maps each kommune to its own site", () => {
		const page = parseBrregPage(fixture("komm.json"), "enheter")
		expect(kommuneSites(page?.units ?? [])).toEqual(
			new Map([
				["3405", "https://www.lillehammer.kommune.no/"],
				["0301", "https://www.oslo.kommune.no/"],
			])
		)
	})
})

describe("Brreg queries", () => {
	it("asks for exactly what discover needs", () => {
		expect(kommuneSitesQuery(0)).toBe(
			"https://data.brreg.no/enhetsregisteret/api/enheter?organisasjonsform=KOMM&size=100&page=0"
		)
		expect(unitsQuery("underenheter", "3405", ["88.995", "86.942"])(2)).toBe(
			"https://data.brreg.no/enhetsregisteret/api/underenheter?kommunenummer=3405&naeringskode=88.995,86.942&size=100&page=2"
		)
		expect(departmentsQuery("999999981")(1)).toBe(
			"https://data.brreg.no/enhetsregisteret/api/enheter?overordnetEnhet=999999981&organisasjonsform=ORGL&size=100&page=1"
		)
		expect(namedQuery("3405", "legevakt")(0)).toBe(
			"https://data.brreg.no/enhetsregisteret/api/underenheter?kommunenummer=3405&navn=legevakt&size=100&page=0"
		)
	})
})

describe("readBrreg", () => {
	const unit = (org: string) => ({
		organisasjonsnummer: org,
		navn: `EKSEMPEL ${org}`,
		organisasjonsform: { kode: "BEDR" },
	})
	const page = (orgs: string[], totalPages: number) =>
		JSON.stringify({ _embedded: { underenheter: orgs.map(unit) }, page: { totalPages } })
	const query = (p: number) => `https://data.brreg.no/x?page=${p}`

	it("reads every page", async () => {
		const get = fakeGet({
			[query(0)]: { body: page(["999999901"], 2) },
			[query(1)]: { body: page(["999999902"], 2) },
		})
		const read = await readBrreg(get, "underenheter", query)
		expect(read.complete).toBe(true)
		expect(read.units.map((u) => u.orgNumber)).toEqual(["999999901", "999999902"])
	})

	it("says so when a page is missing or is not JSON", async () => {
		const missing = await readBrreg(
			fakeGet({ [query(0)]: { body: page(["999999901"], 2) } }),
			"underenheter",
			query
		)
		expect(missing).toMatchObject({ complete: false, units: [{ orgNumber: "999999901" }] })
		const broken = await readBrreg(
			fakeGet({ [query(0)]: { body: "<html>" } }),
			"underenheter",
			query
		)
		expect(broken.complete).toBe(false)
	})

	it("is complete when a kommune has no such unit at all", async () => {
		const empty = JSON.stringify({ page: { totalPages: 0 } })
		expect(
			await readBrreg(fakeGet({ [query(0)]: { body: empty } }), "underenheter", query)
		).toEqual({
			units: [],
			complete: true,
			skipped: 0,
		})
	})
})

describe("readDepartments", () => {
	const orgl = (org: string, parent: string, kode = "ORGL") => ({
		organisasjonsnummer: org,
		navn: `AVDELING ${org}`,
		organisasjonsform: { kode },
		overordnetEnhet: parent,
	})
	const under = (...rows: ReturnType<typeof orgl>[]) => ({
		body: JSON.stringify({ _embedded: { enheter: rows }, page: { totalPages: 1 } }),
	})
	const none = { body: JSON.stringify({ page: { totalPages: 0 } }) }
	const K = "999999981"

	it("walks down from the kommune's record through every level of departments", async () => {
		const get = fakeGet({
			[departmentsQuery(K)(0)]: under(
				orgl("999999972", K),
				orgl("999999971", K),
				orgl("999999978", K, "BEDR"), // not a department
				orgl("999999974", "999999960") // filed under someone else
			),
			[departmentsQuery("999999972")(0)]: under(orgl("999999973", "999999972")),
			[departmentsQuery("999999971")(0)]: none,
			[departmentsQuery("999999973")(0)]: none,
		})
		expect(await readDepartments(get, K)).toEqual({
			departments: ["999999971", "999999972", "999999973"],
			complete: true,
		})
	})

	it("reads each department once, even when Brreg lists one under two parents", async () => {
		const get = fakeGet({
			[departmentsQuery(K)(0)]: under(orgl("999999972", K), orgl("999999971", K)),
			[departmentsQuery("999999972")(0)]: under(orgl("999999973", "999999972")),
			[departmentsQuery("999999971")(0)]: under(orgl("999999973", "999999971")),
			[departmentsQuery("999999973")(0)]: under(orgl("999999972", "999999973")), // a loop
		})
		expect(await readDepartments(get, K)).toEqual({
			departments: ["999999971", "999999972", "999999973"],
			complete: true,
		})
	})

	it("reads every page of a level", async () => {
		const page = (row: ReturnType<typeof orgl>, totalPages: number) => ({
			body: JSON.stringify({ _embedded: { enheter: [row] }, page: { totalPages } }),
		})
		const get = fakeGet({
			[departmentsQuery(K)(0)]: page(orgl("999999972", K), 2),
			[departmentsQuery(K)(1)]: page(orgl("999999971", K), 2),
			[departmentsQuery("999999972")(0)]: none,
			[departmentsQuery("999999971")(0)]: none,
		})
		expect(await readDepartments(get, K)).toEqual({
			departments: ["999999971", "999999972"],
			complete: true,
		})
	})

	it("keeps what it found and says so when a level could not be read", async () => {
		const get = fakeGet({
			[departmentsQuery(K)(0)]: under(orgl("999999972", K), orgl("999999971", K)),
			[departmentsQuery("999999971")(0)]: none,
		})
		expect(await readDepartments(get, K)).toEqual({
			departments: ["999999971", "999999972"],
			complete: false,
		})
	})
})

describe("the kommune switchboard", () => {
	it("reads telefon from the kommune's own record only, never mobil", () => {
		const page = parseBrregPage(fixture("komm.json"), "enheter")
		const units = page?.units ?? []
		expect(units.find((u) => u.kommune === "3405")?.switchboard).toBe("62 00 00 00")
		expect(JSON.stringify(units)).not.toContain("900 00 001")
		expect([...kommuneSwitchboards(units)]).toEqual([
			["3405", { phone: "62 00 00 00", orgNumber: "999999981" }],
		])
	})

	it("refuses a mobile-shaped switchboard", () => {
		const units = parseBrregPage(fixture("komm.json"), "enheter")?.units ?? []
		expect(units.find((u) => u.kommune === "0301")?.switchboard).toBeUndefined()
	})

	it("lists every kommune's own record, with or without a switchboard", () => {
		const units = parseBrregPage(fixture("komm.json"), "enheter")?.units ?? []
		expect([...kommuneRecords(units)]).toEqual([
			["3405", "999999981"],
			["0301", "999999982"],
		])
	})

	it("still reads no telefon for any other unit", () => {
		const page = parseBrregPage(fixture("units.json"), "underenheter")
		expect(page?.units.every((u) => u.switchboard === undefined)).toBe(true)
	})

	it("points a record at Brreg's own API", () => {
		expect(brregRecordUrl("enheter", "999999981")).toBe(
			"https://data.brreg.no/enhetsregisteret/api/enheter/999999981"
		)
	})
})
