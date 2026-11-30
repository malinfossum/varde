import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { describe, expect, it } from "vitest"
import { LockFile } from "../src/schema/lock.ts"
import {
	BLOCKED_HEADER,
	formatSweep,
	runSweep,
	SWEEP_HEADER,
	sweepLocks,
	sweepPlaces,
} from "../src/score/sweep.ts"
import { isKnownWord } from "../src/text/names.ts"
import { acceptedField, allGatesPass, T, testInputs } from "./helpers.ts"
import { discovery } from "./pilotFixture.ts"

const URL = "https://www.eksempel.kommune.no/helsestasjon/"
const ID = "org:999990001"

// A fictional lock: a name left in a phone quote, one after a [navn] marker, a sentence opener,
// a day, a role word and a place, and a dropped field.
const LOCK = LockFile.parse({
	kommune: "3405",
	inputs: testInputs(),
	units: [
		{
			unitId: ID,
			sources: [{ kind: "page", ref: URL }],
			fields: {
				name: acceptedField({
					value: "Eksempel Helsestasjon",
					sourceUrl: URL,
					evidence: { kind: "quote", quotes: ["Eksempel Helsestasjon"] },
				}),
				phone: acceptedField({
					sourceUrl: URL,
					role: "Avdelingsleder",
					evidence: {
						kind: "quote",
						quotes: [
							"Ring Kari Nordmann på 62 00 00 00, eller Kari på sms. Helsestasjonen er åpen.",
							"kontakt Avdelingsleder på 62 00 00 00",
						],
					},
				}),
				openingHours: acceptedField({
					value: "Åpent hver Mandag i Eksempelby",
					sourceUrl: URL,
					evidence: { kind: "quote", quotes: ["Åpent hver Mandag i Eksempelby"] },
				}),
				email: acceptedField({
					value: "post@eksempel.kommune.no",
					sourceUrl: URL,
					evidence: {
						kind: "quote",
						quotes: ["E-post til [navn] Nordmann: post@eksempel.kommune.no"],
					},
				}),
				phoneHours: {
					status: "dropped",
					sourceUrl: URL,
					fetchedAt: T,
					verifiedAt: T,
					gates: allGatesPass(),
					reason: "safety: person name left after redaction",
				},
			},
		},
	],
})

const line = (field: string, where: "value" | "role" | "quote", word: string, blocked = false) => ({
	kommune: "3405",
	unitId: ID,
	field,
	where,
	word,
	blocked,
})
// 3405 allows ClaudeBot. The fictional blocked site is another host than the unit's page.
const BLOCKED = { kommuner: ["3403"], hosts: ["proveby.eksempel.kommune.no"] }
const BLOCKED_URL = "https://www.proveby.eksempel.kommune.no/tilbud/"

describe("isKnownWord", () => {
	it("knows days, months, labels, roles, bodies and places, and not a name", () => {
		const places = ["Eksempelby", "Nord-Eksempel"]
		for (const word of [
			"Mandag",
			"Januar",
			"Telefonnummer",
			"Avdelingsleder",
			"Nav",
			"NAV",
			"Navs",
			"Eksempelby",
			"Nord-Eksempel",
			"Eksempel",
		]) {
			expect(isKnownWord(word, places), word).toBe(true)
		}
		for (const word of ["Kari", "Nordmann", "Tor", "Helsestasjon"]) {
			expect(isKnownWord(word, places), word).toBe(false)
		}
	})
})

describe("sweepLocks", () => {
	it("lists each name left in a value or quote once, sorted, and nothing else", () => {
		expect(sweepLocks([LOCK], ["Eksempelby"], BLOCKED)).toEqual([
			line("email", "quote", "Nordmann"),
			line("name", "quote", "Helsestasjon"),
			line("name", "value", "Eksempel"),
			line("name", "value", "Helsestasjon"),
			line("phone", "quote", "Kari"),
			line("phone", "quote", "Nordmann"),
		])
	})

	it("lists the word that opens a value, so a one-word name shows, and not one that opens a quote", () => {
		const lock = LockFile.parse({
			...LOCK,
			units: [
				{
					...LOCK.units[0],
					fields: {
						openingHours: acceptedField({
							value: "Kari",
							sourceUrl: URL,
							evidence: { kind: "quote", quotes: ["Kari"] },
						}),
					},
				},
			],
		})
		expect(sweepLocks([lock], ["Eksempelby"], BLOCKED)).toEqual([
			line("openingHours", "value", "Kari"),
		])
	})

	it("lists a kommune name when it does not know the place", () => {
		expect(sweepLocks([LOCK], [], BLOCKED)).toContainEqual(
			line("openingHours", "value", "Eksempelby")
		)
	})

	it("prints one line per word, then a count", () => {
		expect(formatSweep(sweepLocks([LOCK], ["Eksempelby"], BLOCKED))).toBe(
			[
				`3405 ${ID} email quote: Nordmann`,
				`3405 ${ID} name quote: Helsestasjon`,
				`3405 ${ID} name value: Eksempel`,
				`3405 ${ID} name value: Helsestasjon`,
				`3405 ${ID} phone quote: Kari`,
				`3405 ${ID} phone quote: Nordmann`,
				BLOCKED_HEADER,
				"6 words to read.",
			].join("\n")
		)
	})

	it("puts a line of an open kommune under the read-yourself heading when its page or field lies on a blocked site", () => {
		const [unit] = LOCK.units
		if (unit === undefined) throw new Error("no unit")
		const onBlockedPage = LockFile.parse({
			...LOCK,
			units: [{ ...unit, sources: [{ kind: "page", ref: BLOCKED_URL }] }],
		})
		const all = sweepLocks([onBlockedPage], ["Eksempelby"], BLOCKED)
		expect(all.length).toBe(6)
		expect(all.every((l) => l.blocked)).toBe(true)
		const fieldOnBlocked = LockFile.parse({
			...LOCK,
			units: [
				{
					...unit,
					fields: {
						...unit.fields,
						openingHours: acceptedField({
							value: "Kari",
							sourceUrl: BLOCKED_URL,
							evidence: { kind: "quote", quotes: ["Kari"] },
						}),
					},
				},
			],
		})
		const lines = sweepLocks([fieldOnBlocked], ["Eksempelby"], BLOCKED)
		expect(lines.filter((l) => l.blocked)).toEqual([line("openingHours", "value", "Kari", true)])
		const out = formatSweep(lines).split("\n")
		const heading = out.indexOf(BLOCKED_HEADER)
		expect(out.indexOf(`3405 ${ID} openingHours value: Kari`)).toBeGreaterThan(heading)
		expect(out.indexOf(`3405 ${ID} phone quote: Kari`)).toBeLessThan(heading)
	})

	it("treats a page on a subdomain of a blocked site as on that site", () => {
		const [unit] = LOCK.units
		if (unit === undefined) throw new Error("no unit")
		const onSubdomain = LockFile.parse({
			...LOCK,
			units: [
				{
					...unit,
					sources: [{ kind: "page", ref: "https://tjenester.proveby.eksempel.kommune.no/x/" }],
				},
			],
		})
		expect(sweepLocks([onSubdomain], ["Eksempelby"], BLOCKED).every((l) => l.blocked)).toBe(true)
		const lookalike = LockFile.parse({
			...LOCK,
			units: [
				{ ...unit, sources: [{ kind: "page", ref: "https://ikkeproveby.eksempel.kommune.no/x/" }] },
			],
		})
		expect(sweepLocks([lookalike], ["Eksempelby"], BLOCKED).some((l) => l.blocked)).toBe(false)
	})

	it("puts every line under the read-yourself heading when the blocked sites are unknown", () => {
		const lines = sweepLocks([LOCK], ["Eksempelby"], { kommuner: ["3403"] })
		expect(lines.length).toBe(6)
		expect(lines.every((l) => l.blocked)).toBe(true)
	})
})

describe("runSweep", () => {
	const write = (path: string, value: unknown) => {
		mkdirSync(dirname(path), { recursive: true })
		writeFileSync(path, `${JSON.stringify(value, null, "\t")}\n`)
	}
	const files = (dir: string) => readdirSync(dir, { recursive: true }).map(String).sort()

	it("reads places from the curated files when there is no discover cache, and writes no file", () => {
		const root = mkdtempSync(join(tmpdir(), "varde-sweep-"))
		write(join(root, "data", "lock", "3405.json"), LOCK)
		write(join(root, "data", "curated", "3405-eksempelby.json"), {
			kommune: "3405",
			name: "Eksempelby",
			units: [],
		})
		const before = files(root)
		const out = runSweep(root, join(root, ".cache"), ["3405"])
		expect(files(root)).toEqual(before)
		expect(out.split("\n")[0]).toBe(SWEEP_HEADER)
		expect(out).not.toContain("Eksempelby")
		expect(out.endsWith("6 words to read.")).toBe(true)
	})

	it("reads places from discover's files when the cache has them, before the curated files", () => {
		const root = mkdtempSync(join(tmpdir(), "varde-sweep-"))
		const cache = join(root, ".cache")
		write(join(root, "data", "lock", "3405.json"), LOCK)
		// The curated file names another place, so only discover's names can hide Eksempelby.
		write(join(root, "data", "curated", "3405-annenby.json"), {
			kommune: "3405",
			name: "Annenby",
			units: [],
		})
		const found = discovery()
		write(join(cache, "discover", "report.json"), found.report)
		write(join(cache, "discover", "hosts.json"), found.hosts)
		write(join(cache, "discover", "national.json"), found.national)
		for (const k of found.kommuner)
			write(join(cache, "discover", "kommuner", `${k.kommune}.json`), k)
		expect(sweepPlaces(root, cache)).toEqual(["Eksempelby", "Prøveby", "Testby"])
		const out = runSweep(root, cache, ["3405"])
		expect(out).not.toContain("Eksempelby")
		expect(out.endsWith("6 words to read.")).toBe(true)
	})

	it("says so when it has no place names", () => {
		const root = mkdtempSync(join(tmpdir(), "varde-sweep-"))
		write(join(root, "data", "lock", "3405.json"), LOCK)
		const out = runSweep(root, join(root, ".cache"), [])
		expect(out.split("\n")[1]).toBe(
			"No place names found (no discover files, no curated files), so kommune names are listed too."
		)
		expect(out).toContain(`3405 ${ID} openingHours value: Eksempelby`)
	})
})
