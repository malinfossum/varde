import { describe, expect, test } from "vitest"
import {
	applyFilters,
	compareResources,
	matchesMunicipality,
	matchesSearch,
	pickedIds,
} from "../src/services/query.ts"
import type { ResourceDto } from "../src/types/api.ts"
import { f, hamarRus, places, rows } from "./filterFixture.ts"

const row = (over: Partial<ResourceDto>): ResourceDto => ({
	id: 1,
	name: "NAV Hamar",
	description: "Økonomisk rådgivning",
	isFallbackTranslation: false,
	openingHours: null,
	isNational: false,
	isAlwaysOpen: false,
	isLowThreshold: false,
	cost: null,
	costNote: null,
	municipalityId: 1,
	municipalityName: "Hamar",
	address: null,
	phone: null,
	email: null,
	website: null,
	chatUrl: null,
	lastVerified: "2026-08-17",
	categories: [],
	servedMunicipalityIds: [],
	parentId: null,
	phoneMenuOption: null,
	...over,
})

const names = new Map([
	[1, "Hamar"],
	[2, "Nordre Land"],
])

describe("query matchers", () => {
	test("municipality matches own or served", () => {
		expect(matchesMunicipality(row({ municipalityId: 1 }), 1)).toBe(true)
		expect(matchesMunicipality(row({ municipalityId: 9, servedMunicipalityIds: [1] }), 1)).toBe(
			true
		)
		expect(matchesMunicipality(row({ municipalityId: 9 }), 1)).toBe(false)
	})
	test("search is a trimmed case-insensitive substring, and å is not folded", () => {
		expect(matchesSearch(row({}), "  hamar ", names)).toBe(true)
		expect(matchesSearch(row({}), "RÅDGIVNING", names)).toBe(true)
		expect(matchesSearch(row({}), "radgivning", names)).toBe(false)
	})
	test("search finds a row by its kommune, even when name and description don't say it", () => {
		const gamlevegen = row({
			name: "Lavterskeltilbud Gamlevegen 101",
			description: "Drop-in-tilbud i Gamlevegen 101",
			municipalityName: "Lillehammer",
		})
		expect(matchesSearch(gamlevegen, "lillehammer", names)).toBe(true)
		expect(matchesSearch(row({ municipalityName: null }), "lillehammer", names)).toBe(false)
	})
	test("search finds a shared service by a kommune it serves, not only by its home", () => {
		const krisesenter = row({
			name: "Gjøvik Krisesenter",
			municipalityName: "Gjøvik",
			servedMunicipalityIds: [2],
		})
		expect(matchesSearch(krisesenter, "nordre land", names)).toBe(true)
		expect(matchesSearch(krisesenter, "gjøvik", names)).toBe(true)
		expect(matchesSearch(krisesenter, "lillehammer", names)).toBe(false)
		expect(matchesSearch(row({ servedMunicipalityIds: [99] }), "nordre land", names)).toBe(false)
	})
	test("search matches each word on its own, so a service and a served kommune can be combined", () => {
		const krisesenter = row({
			name: "Gjøvik Krisesenter",
			municipalityName: "Gjøvik",
			servedMunicipalityIds: [2],
		})
		expect(matchesSearch(krisesenter, "krisesenter nordre land", names)).toBe(true)
		expect(matchesSearch(krisesenter, "nordre  land krisesenter", names)).toBe(true)
	})
	test("search drops a row when one of the words is nowhere in it", () => {
		expect(matchesSearch(row({}), "nav hamar", names)).toBe(true)
		expect(matchesSearch(row({}), "nav lillehammer", names)).toBe(false)
	})
	test.each([
		"nav på hamar",
		"nav til hamar",
		"et nav nær hamar",
		"NAV near the Hamar",
		"an nav hamar",
	])("search skips the small words in %j", (term) => {
		expect(matchesSearch(row({}), term, names)).toBe(true)
	})
	test("search still looks for a small word when it is all there is", () => {
		expect(matchesSearch(row({}), "på", names)).toBe(false)
		expect(matchesSearch(row({ description: "Hjelp på dagtid" }), "på", names)).toBe(true)
	})
	test.each([
		"nav, hamar?",
		"nav (hamar).",
		"nav/hamar",
		"nav - hamar",
		"nav & hamar",
		"«nav» hamar",
	])("search ignores the punctuation in %j", (term) => {
		expect(matchesSearch(row({}), term, names)).toBe(true)
		expect(matchesSearch(row({ name: "Krisesenter" }), term, names)).toBe(false)
	})
	test("search keeps a web address or a hyphenated name as one word", () => {
		expect(matchesSearch(row({ description: "Ungdom og noen til" }), "ung.no", names)).toBe(false)
		expect(matchesSearch(row({ description: "Chat på ung.no" }), "ung.no", names)).toBe(true)
		expect(matchesSearch(row({ description: "Drop-in" }), "drop-in", names)).toBe(true)
	})
	test("search reads a letter and its split-up form as the same letter", () => {
		expect(matchesSearch(row({}), "rådgivning".normalize("NFD"), names)).toBe(true)
		expect(matchesSearch(row({ name: "Pakke" }), "på".normalize("NFD"), names)).toBe(false)
	})
	test("search reads curly apostrophes and en dashes as the plain ones", () => {
		expect(matchesSearch(row({ description: "A men's group" }), "men’s", names)).toBe(true)
		expect(matchesSearch(row({ description: "Åpent 08:00–15:00" }), "00-15", names)).toBe(true)
	})
	test("a blank search finds every row, and one with only punctuation finds none", () => {
		expect(matchesSearch(row({}), "  ", names)).toBe(true)
		expect(matchesSearch(row({}), "?", names)).toBe(false)
	})
	test("search treats the vei and veg spellings as one, so Gamleveien finds Gamlevegen", () => {
		const gamlevegen = row({ name: "Lavterskeltilbud Gamlevegen 101" })
		expect(matchesSearch(gamlevegen, "gamleveien", names)).toBe(true)
		expect(matchesSearch(gamlevegen, "Gamlevei", names)).toBe(true)
		expect(matchesSearch(row({ name: "Storgata 9B" }), "gamleveien", names)).toBe(false)
		expect(matchesSearch(row({ description: "veiledning" }), "veiledning", names)).toBe(true)
	})
	test("order is local first, then name (nb collation), then id", () => {
		const rows = [
			row({ id: 3, name: "Ørn", isNational: true }),
			row({ id: 2, name: "Åsen" }),
			row({ id: 1, name: "Åsen" }),
			row({ id: 4, name: "Ask" }),
		]
		expect([...rows].sort(compareResources).map((r) => r.id)).toEqual([4, 1, 2, 3])
	})
})

describe("applyFilters", () => {
	const ids = (over: Parameters<typeof f>[0]) =>
		applyFilters(rows, f(over), places).items.map((r) => r.id)

	test.each([
		["no filter: every row, local first", {}, [1, 2, 3, 4, 5]],
		["a kommune: located there, serving it, or national", { municipalities: ["3403"] }, [1, 4, 5]],
		["a fylke expands to its kommuner", { counties: ["34"] }, [1, 2, 4, 5]],
		["two kommuner are a union", { municipalities: ["0301", "3411"] }, [2, 3, 4, 5]],
		["Skjul drops national rows", { municipalities: ["3403"], national: "exclude" }, [1, 4]],
		["Skjul with no place starts from every row", { national: "exclude" }, [1, 2, 3, 4]],
		["Bare nasjonale", { national: "only" }, [5]],
		["Kategorier are any-of", { categories: ["bolig", "rus"] }, [1, 2, 3, 5]],
		["one Egenskap", { features: ["lavterskel"] }, [3]],
		["Egenskaper are all-of", { features: ["lavterskel", "dognapent"] }, []],
		["Pris drops rows with no stated cost", { costs: ["free"] }, [5]],
		["search narrows", { search: "c" }, [3]],
		["search reaches a kommune the row only serves", { search: "ringsaker" }, [4]],
		[
			"groups AND together",
			{ municipalities: ["0301"], categories: ["rus"], features: ["lavterskel"] },
			[3],
		],
	] as const)("%s", (_, over, expected) => {
		expect(ids(over as Parameters<typeof f>[0])).toEqual(expected)
	})

	test("a local row with no kommune and no served kommuner drops out under any Sted pick", () => {
		const orphan = {
			...hamarRus,
			id: 9,
			name: "F",
			municipalityId: null,
			servedMunicipalityIds: [],
		}
		expect(applyFilters([orphan], f(), places).totalCount).toBe(1)
		expect(applyFilters([orphan], f({ counties: ["34"] }), places).totalCount).toBe(0)
		expect(applyFilters([orphan], f({ municipalities: ["3403"] }), places).totalCount).toBe(0)
	})

	test("pages through the sorted rows", () => {
		const many = Array.from({ length: 25 }, (_, i) => ({
			...hamarRus,
			id: i + 1,
			name: `R${String(i + 1).padStart(2, "0")}`,
		}))
		const page2 = applyFilters(many, f({ page: 2 }), places)
		expect(page2.totalCount).toBe(25)
		expect(page2.items.map((r) => r.id)).toEqual([21, 22, 23, 24, 25])
	})
})

describe("pickedIds", () => {
	test("no pick is null, a fylke and a kommune add up", () => {
		expect(pickedIds(f(), places)).toBeNull()
		expect(
			[...(pickedIds(f({ counties: ["03"], municipalities: ["3411"] }), places) ?? [])].sort()
		).toEqual([4, 8])
	})
})
