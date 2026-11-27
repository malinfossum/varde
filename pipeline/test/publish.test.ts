import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { checkData } from "../src/check/dataCheck.ts"
import { acceptedField, curatedUnit, lockUnit, testInputs } from "./helpers.ts"

const write = (path: string, data: unknown) =>
	writeFileSync(path, typeof data === "string" ? data : JSON.stringify(data))

// A repo root with data/ and, when given, pipeline/test/known-wrong.json. data/credits.json holds
// no lines unless credits is given (null leaves the file out). files go under data/ by their path.
function repo(
	knownWrong?: unknown,
	{
		credits = { credits: [] },
		locks = {},
		files = {},
	}: { credits?: unknown; locks?: Record<string, unknown>; files?: Record<string, unknown> } = {}
): string {
	const root = mkdtempSync(join(tmpdir(), "varde-publish-"))
	mkdirSync(join(root, "data", "curated"), { recursive: true })
	mkdirSync(join(root, "data", "lock"), { recursive: true })
	if (knownWrong !== undefined) {
		mkdirSync(join(root, "pipeline", "test"), { recursive: true })
		write(join(root, "pipeline", "test", "known-wrong.json"), knownWrong)
	}
	if (credits !== null) write(join(root, "data", "credits.json"), credits)
	for (const [file, lock] of Object.entries(locks)) write(join(root, "data", "lock", file), lock)
	for (const [path, data] of Object.entries(files)) write(join(root, "data", path), data)
	return root
}
const ENTRY = { kind: "disagreement", keyId: 12, unitId: "org:999999999", field: "phone" }
const NONE = { entries: [] }

const lockOf = (kommune: string, units: unknown[]) => ({ kommune, inputs: testInputs(), units })
// A kommune page value, a Brreg value and a Kirkens Bymisjon value with a Kartverket address id.
const brregName = acceptedField({
	value: "Rusteamet Hamar",
	sourceUrl: "https://data.brreg.no/enhetsregisteret/api/enheter/999999999",
	evidence: { kind: "register", register: "brreg", recordId: "999999999" },
	origin: "register",
})
const bymisjonAddress = (host: string) =>
	acceptedField({
		value: "Storgata 1",
		sourceUrl: `https://${host}/tilbud/varmestua/`,
		evidence: { kind: "quote", quotes: ["Storgata 1"] },
		addressId: "285668947",
	})
const kommunePageOnly = lockOf("3403", [lockUnit()])
const owingLocks = {
	"0301.json": lockOf("0301", [
		lockUnit({
			unitId: "org:944384448",
			fields: { address: bymisjonAddress("kirkensbymisjon.no") },
		}),
		lockUnit({
			unitId: "org:944384449",
			fields: { address: bymisjonAddress("www.kirkensbymisjon.no") },
		}),
	]),
	"3403.json": lockOf("3403", [lockUnit({ fields: { name: brregName, phone: acceptedField() } })]),
}
// An included unit whose curated file holds Brreg's org number, Nav's office id and a Kirkens
// Bymisjon page, beside a lock that holds only a kommune page value.
const curatedOslo = (units: unknown[]) => ({ kommune: "0301", name: "Oslo", units })
const owingUnit = curatedUnit({
	unitId: "org:944384448",
	sources: {
		orgNumber: "944384448",
		navOfficeId: "0314",
		pages: ["https://kirkensbymisjon.no/tilbud/varmestua/", "https://kirkensbymisjon.no/om/"],
	},
})
const line = (hosts: string[]) => ({ hosts, line: "Kreditert kilde", link: "https://example.no/" })

describe("data:check --publish", () => {
	it("fails while known-wrong.json has an entry", () => {
		expect(checkData(repo({ entries: [ENTRY] }), { publish: true })).toEqual([
			"known-wrong.json lists 1 value: nothing may be published while it has an entry",
		])
		const two = { entries: [ENTRY, { ...ENTRY, keyId: 13 }] }
		expect(checkData(repo(two), { publish: true })).toEqual([
			"known-wrong.json lists 2 values: nothing may be published while it has an entry",
		])
	})

	it("passes with an empty list", () => {
		expect(checkData(repo(NONE), { publish: true })).toEqual([])
	})

	it("changes nothing without --publish", () => {
		expect(checkData(repo({ entries: [ENTRY] }))).toEqual([])
		expect(checkData(repo({ entries: [ENTRY] }), { publish: false })).toEqual([])
	})

	it("fails on a missing or broken list, naming the file and never its text", () => {
		expect(checkData(repo(), { publish: true })).toEqual(["known-wrong.json is missing"])
		const problems = checkData(repo("{ Kari Nordmann"), { publish: true })
		expect(problems).toEqual(["known-wrong.json is not valid JSON"])
	})
})

// Kirkens Bymisjon said yes on the condition that Varde shows the information comes from their
// site, and every register under NLOD or CC BY asks for a credit line: none of their values may
// publish before Om Varde shows that line under «Kilder og lisenser».
describe("data:check --publish credit lines", () => {
	const has = (host: string) => `data/credits.json has no line for ${host}`

	it("owes only the KLASS line for values from the kommune's own pages", () => {
		const root = repo(NONE, { locks: { "3403.json": kommunePageOnly } })
		expect(checkData(root, { publish: true })).toEqual([
			`${has("data.ssb.no (KLASS)")}: 1 lock file needs one, first lock/3403.json`,
		])
	})

	it("names each source that owes a line, with a count and the first file, never a value", () => {
		expect(checkData(repo(NONE, { locks: owingLocks }), { publish: true })).toEqual([
			`${has("api.kartverket.no")}: 2 accepted values need one, first lock/0301.json`,
			`${has("data.brreg.no")}: 1 accepted value needs one, first lock/3403.json`,
			`${has("data.ssb.no (KLASS)")}: 2 lock files need one, first lock/0301.json`,
			`${has("kirkensbymisjon.no")}: 2 accepted values need one, first lock/0301.json`,
		])
	})

	it("passes once every source has its line, a www twin on either side included", () => {
		const credits = {
			credits: [
				line(["www.kirkensbymisjon.no"]),
				line(["data.brreg.no"]),
				line(["api.kartverket.no", "data.ssb.no"]),
			],
		}
		expect(checkData(repo(NONE, { credits, locks: owingLocks }), { publish: true })).toEqual([])
	})

	it("owes a line for Nav's office pages, which its license request promised", () => {
		const nav = acceptedField({ sourceUrl: "https://www.nav.no/kontor/nav-hamar" })
		const locks = { "3403.json": lockOf("3403", [lockUnit({ fields: { phone: nav } })]) }
		const credits = { credits: [line(["data.ssb.no"])] }
		expect(checkData(repo(NONE, { credits, locks }), { publish: true })).toEqual([
			`${has("www.nav.no")}: 1 accepted value needs one, first lock/3403.json`,
		])
	})

	// verify keeps the curated name when a page heading is not the unit's name, and the curated
	// file holds Brreg's org number, Nav's office id and the pages a unit was read from, so an
	// included unit owes their lines even with no lock field from them.
	it("owes a line for what an included unit's curated entry holds, and none for a left-out unit", () => {
		const leftOut = curatedUnit({
			unitId: "org:944384449",
			include: false,
			excludeReason: "not a service",
			sources: { orgNumber: "944384449", pages: ["https://kirkensbymisjon.no/om/"] },
		})
		const files = { "curated/0301-oslo.json": curatedOslo([owingUnit, leftOut]) }
		const locks = { "0301.json": lockOf("0301", [lockUnit({ unitId: "org:944384448" })]) }
		expect(checkData(repo(NONE, { files, locks }), { publish: true })).toEqual([
			`${has("data.brreg.no")}: 1 included unit needs one, first curated/0301-oslo.json`,
			`${has("data.ssb.no (KLASS)")}: 1 included unit and 1 lock file need one, first curated/0301-oslo.json`,
			`${has("kirkensbymisjon.no")}: 1 included unit needs one, first curated/0301-oslo.json`,
			`${has("www.nav.no")}: 1 included unit needs one, first curated/0301-oslo.json`,
		])
	})

	// An adr: id is Kartverket's adresseid and an org: id is Brreg's org number, so a unit owes their
	// lines by its id alone, and its kommune number owes KLASS's even with no accepted lock value.
	it("owes the lines a unit's id comes from, and KLASS's for a kommune with only curated units", () => {
		const unit = curatedUnit({ unitId: "adr:285671004:holmen", sources: { pages: [] } })
		const files = { "curated/0301-oslo.json": curatedOslo([unit]) }
		expect(checkData(repo(NONE, { files }), { publish: true })).toEqual([
			`${has("api.kartverket.no")}: 1 included unit needs one, first curated/0301-oslo.json`,
			`${has("data.ssb.no (KLASS)")}: 1 included unit needs one, first curated/0301-oslo.json`,
		])
	})

	it("counts a register's second host as the register, and a field once a host", () => {
		const klass = acceptedField({ sourceUrl: "https://www.ssb.no/klass/klassifikasjoner/131" })
		const address = bymisjonAddress("api.kartverket.no")
		const navPage = curatedUnit({
			unitId: "adr:285671004:holmen",
			sources: { pages: ["https://nav.no/kontor/nav-oslo"] },
		})
		const files = { "curated/0301-oslo.json": curatedOslo([navPage]) }
		const locks = {
			"0301.json": lockOf("0301", [
				lockUnit({ unitId: "adr:285671004:holmen", fields: { address, phone: klass } }),
			]),
		}
		const credits = { credits: [line(["data.ssb.no"])] }
		expect(checkData(repo(NONE, { credits, files, locks }), { publish: true })).toEqual([
			`${has("api.kartverket.no")}: 1 accepted value and 1 included unit need one, first curated/0301-oslo.json`,
			`${has("www.nav.no")}: 1 included unit needs one, first curated/0301-oslo.json`,
		])
	})

	it("adds a source's values and units together", () => {
		const files = { "curated/0301-oslo.json": curatedOslo([owingUnit]) }
		const others = ["data.brreg.no", "data.ssb.no", "api.kartverket.no", "www.nav.no"]
		const credits = { credits: [line(others)] }
		const root = repo(NONE, { credits, files, locks: owingLocks })
		expect(checkData(root, { publish: true })).toEqual([
			`${has("kirkensbymisjon.no")}: 2 accepted values and 1 included unit need one, first curated/0301-oslo.json`,
		])
	})

	// NKLM's file only cross-checks legevakt values, so no value names its host: a lock verified
	// against an NKLM edition owes its line.
	it("owes NKLM's line for a lock verified against its file", () => {
		const verified = { ...kommunePageOnly, inputs: { ...testInputs(), nklm: "2026-01-01" } }
		const credits = { credits: [line(["data.ssb.no"])] }
		const root = repo(NONE, { credits, locks: { "3403.json": verified } })
		expect(checkData(root, { publish: true })).toEqual([
			`${has("nklm.norceresearch.no (NKLM)")}: 1 lock file needs one, first lock/3403.json`,
		])
	})

	it("owes nothing for a value that is not accepted", () => {
		const review = {
			...bymisjonAddress("kirkensbymisjon.no"),
			status: "review" as const,
			reason: "two pages disagree",
		}
		const locks = { "0301.json": lockOf("0301", [lockUnit({ fields: { address: review } })]) }
		expect(checkData(repo(NONE, { locks }), { publish: true })).toEqual([])
	})

	it("fails on a missing, broken or malformed credits file, naming it and never its text", () => {
		expect(checkData(repo(NONE, { credits: null }), { publish: true })).toEqual([
			"data/credits.json is missing",
		])
		expect(checkData(repo(NONE, { credits: "{ Kari Nordmann" }), { publish: true })).toEqual([
			"data/credits.json is not valid JSON",
		])
		const blank = { credits: [{ hosts: [], line: "Kari Nordmann", link: "https://example.no/" }] }
		expect(checkData(repo(NONE, { credits: blank }), { publish: true })).toEqual([
			"data/credits.json credits.0.hosts: Too small: expected array to have >=1 items",
		])
		const url = { credits: [line(["https://kirkensbymisjon.no"])] }
		expect(checkData(repo(NONE, { credits: url }), { publish: true })).toEqual([
			"data/credits.json credits.0.hosts.0: a bare lowercase host name, like data.brreg.no",
		])
	})

	it("changes nothing without --publish", () => {
		expect(checkData(repo(NONE, { credits: null, locks: owingLocks }))).toEqual([])
	})

	// The Om Varde section renders the file, so every PR's check reads its shape, and an unknown
	// key is named by kind, never by its text.
	it("checks the credits file's shape without --publish too", () => {
		const url = { credits: [line(["https://kirkensbymisjon.no"])] }
		expect(checkData(repo(NONE, { credits: url }))).toEqual([
			"data/credits.json credits.0.hosts.0: a bare lowercase host name, like data.brreg.no",
		])
		const extra = { credits: [], "Kari Nordmann": 1 }
		expect(checkData(repo(NONE, { credits: extra }))).toEqual(["data/credits.json: unknown key"])
	})

	it("takes a register's second host in the credits file as the register", () => {
		const credits = { credits: [line(["www.ssb.no"])] }
		const root = repo(NONE, { credits, locks: { "3403.json": kommunePageOnly } })
		expect(checkData(root, { publish: true })).toEqual([])
	})
})
