import { describe, expect, test } from "vitest"
import kommuneNames from "../data/kommune-names.json"
import places from "../data/places.json"
import towns from "../data/towns.json"
import { textSearch } from "../src/services/search.ts"
import type { MunicipalityDto, ResourceDto } from "../src/types/api.ts"
import { makeResource } from "./stubData.ts"

const kommune = (id: number, name: string): MunicipalityDto => ({
	id,
	name,
	county: "Innlandet",
	number: "3400",
	countyNumber: "34",
})
const kommuner = [kommune(1, "Hamar"), kommune(2, "Nordre Land"), kommune(3, "Sør-Odal")]

const row = (over: Partial<ResourceDto>): ResourceDto =>
	makeResource({
		id: 1,
		name: "NAV Hamar",
		description: "Økonomisk rådgivning",
		isNational: false,
		municipalityId: 1,
		municipalityName: "Hamar",
		servedMunicipalityIds: [],
		...over,
	})
const finds = (term: string, over: Partial<ResourceDto> = {}) =>
	textSearch(term, kommuner).matches(row(over))

const krisesenter = {
	name: "Gjøvik Krisesenter",
	description: "Hjelp døgnet rundt",
	municipalityName: "Gjøvik",
	servedMunicipalityIds: [2],
}
const gamlevegen = {
	name: "Lavterskeltilbud Gamlevegen 101",
	description: "Drop-in-tilbud i Gamlevegen 101",
	municipalityName: "Lillehammer",
}

describe("words", () => {
	test("a word is a trimmed case-insensitive substring, and å is not folded", () => {
		expect(finds("  hamar ")).toBe(true)
		expect(finds("RÅDGIV")).toBe(true)
		expect(finds("radgivning")).toBe(false)
	})
	test("every word has to match, in any field and any order", () => {
		expect(finds("rådgivning nav")).toBe(true)
		expect(finds("nav bolig")).toBe(false)
	})
	test("the vei and veg spellings count as one, so Gamleveien finds Gamlevegen", () => {
		expect(finds("gamleveien", gamlevegen)).toBe(true)
		expect(finds("Gamlevei", gamlevegen)).toBe(true)
		expect(finds("gamleveien", { name: "Storgata 9B" })).toBe(false)
		expect(finds("veiledning", { description: "veiledning" })).toBe(true)
	})
	test.each([
		"nav på hamar",
		"nav til hamar",
		"et nav nær hamar",
		"nav som er i hamar",
		"NAV near the Hamar",
		"an nav hamar",
	])("small words are skipped in %j", (term) => {
		expect(finds(term)).toBe(true)
	})
	test("small words alone are read as one phrase", () => {
		expect(finds("på")).toBe(false)
		expect(finds("på", { description: "Hjelp på dagtid" })).toBe(true)
		expect(finds("av og til", { description: "Avtale og tilbud" })).toBe(false)
		expect(finds("av og  til?", { description: "Åpent av og til" })).toBe(true)
	})
	test.each([
		"nav, hamar?",
		"nav (hamar).",
		"nav/hamar",
		"nav - hamar",
		"nav+hamar",
		"«nav» hamar",
	])("punctuation is ignored in %j", (term) => {
		expect(finds(term)).toBe(true)
		expect(finds(term, { name: "Krisesenter" })).toBe(false)
	})
	test("a web address, a hyphenated name, 18+ and 24/7 stay whole", () => {
		expect(finds("ung.no", { description: "Ungdom og noen til" })).toBe(false)
		expect(finds("ung.no", { description: "Chat på ung.no" })).toBe(true)
		expect(finds("drop-in", { description: "Drop-in" })).toBe(true)
		expect(finds("18+", { description: "Åpent til 18:00" })).toBe(false)
		expect(finds("24/7", { description: "Kl. 07:00, 24 plasser" })).toBe(false)
		expect(finds("24/7", { description: "Open 24/7" })).toBe(true)
	})
	test("a letter and its split-up form are the same letter", () => {
		expect(finds("rådgivning".normalize("NFD"))).toBe(true)
		expect(finds("på".normalize("NFD"), { name: "Pakke" })).toBe(false)
	})
	test("curly apostrophes and en dashes read as the plain ones", () => {
		expect(finds("men’s", { description: "A men's group" })).toBe(true)
		expect(finds("00-15", { description: "Åpent 08:00–15:00" })).toBe(true)
	})
	test("a blank search finds every row, and one with only punctuation finds none", () => {
		expect(finds("  ")).toBe(true)
		expect(finds("?")).toBe(false)
		expect(finds(".", { description: "Ring oss." })).toBe(false)
	})
})

describe("kommune names", () => {
	test("a row is found by its kommune, even when name and description don't say it", () => {
		expect(finds("lillehammer", gamlevegen)).toBe(true)
		expect(finds("lillehammer", { municipalityName: null })).toBe(false)
	})
	test("a shared service is found by a kommune it serves, alone or with other words", () => {
		expect(finds("nordre land", krisesenter)).toBe(true)
		expect(finds("krisesenter nordre  land", krisesenter)).toBe(true)
		expect(finds("nordre land krisesenter", krisesenter)).toBe(true)
		expect(finds("krisesenter lillehammer", krisesenter)).toBe(false)
		expect(finds("nordre land", { servedMunicipalityIds: [99] })).toBe(false)
	})
	test("a kommune Varde does not cover never matches on parts of its name", () => {
		const nordreLand = { name: "Helsestasjon, Nordre Land", description: "We offer follow-up" }
		for (const term of [
			"nordre follo",
			"'nordre follo'",
			"-nordre follo",
			"nordre follo kommune",
		]) {
			expect(finds(term, nordreLand)).toBe(false)
		}
		expect(finds("nordre follo", { description: "For brukere i Nordre Follo" })).toBe(true)
	})
	test("a short kommune name matches whole words only", () => {
		expect(finds("nav gran", { description: "Kvalifiseringsprogrammet" })).toBe(false)
		expect(finds("nav gran", { description: "For deg som bor i Gran" })).toBe(true)
		expect(finds("nav os", { municipalityName: "Oslo", description: "Ring oss" })).toBe(false)
	})
	test("a name with a hyphen is found with a space, and next to another kommune", () => {
		expect(finds("nav sør odal", { servedMunicipalityIds: [3] })).toBe(true)
		expect(finds("sør-odal", { servedMunicipalityIds: [3] })).toBe(true)
		expect(finds("elverum-hamar", { name: "DPS Elverum-Hamar" })).toBe(true)
	})
	test("a loose word matches a kommune name only from the start of a word in it", () => {
		const shared = {
			name: "Fontenehuset",
			municipalityName: "Ringsaker",
			servedMunicipalityIds: [2],
		}
		expect(finds("nordre aker", shared)).toBe(false)
		expect(finds("ringsak", shared)).toBe(true)
		expect(finds("fontenehuset land", shared)).toBe(true)
	})
	test("the word kommune after a name adds nothing to it", () => {
		expect(finds("hamar kommune")).toBe(true)
		expect(finds("nav hamar municipality")).toBe(true)
		expect(finds("hamar og gjøvik kommuner")).toBe(true)
		expect(finds("kommune", { description: "Rådgivning" })).toBe(false)
	})
	test("a word may carry an ending that the service's name lacks", () => {
		expect(finds("krisesenteret nordre land", krisesenter)).toBe(true)
		expect(finds("krisesenterleder nordre land", krisesenter)).toBe(false)
	})
	test("two kommuner find the services in either one, as in Sted", () => {
		expect(finds("nav hamar og gjøvik")).toBe(true)
		expect(finds("nav gjøvik eller hamar")).toBe(true)
		expect(finds("nav gjøvik og lillehammer")).toBe(false)
	})
	test("a web address or a hyphenated word that holds a kommune name stays one word", () => {
		expect(finds("hamar.no", { description: "Noen å snakke med" })).toBe(false)
		expect(finds("hamar.kommune.no", { description: "Se hamar.kommune.no" })).toBe(true)
		expect(finds("nav i hamar.")).toBe(true)
	})
	test("time is read as an ordinary word, since it means appointment", () => {
		expect(finds("bestille time", { description: "Bestille timeavtale" })).toBe(true)
		expect(finds("part-time", { description: "Take part, book a time" })).toBe(false)
	})
	test("the list holds every kommune Varde covers", () => {
		for (const place of places) expect(kommuneNames).toContain(place.name)
	})
})

describe("town names", () => {
	const nordreLand = {
		name: "Helsestasjon",
		description: "For barn",
		municipalityName: "Nordre Land",
	}
	test("a town finds what its kommune finds: services in it and services that cover it", () => {
		expect(finds("dokka", nordreLand)).toBe(true)
		expect(finds("Dokka", krisesenter)).toBe(true)
		expect(finds("krisesenter i dokka", krisesenter)).toBe(true)
		expect(finds("dokka", { description: "For brukere i Nordre Land" })).toBe(true)
		expect(finds("dokka")).toBe(false)
		expect(finds("nav dokka", nordreLand)).toBe(false)
	})
	test("a row that names the town is found, wherever it is", () => {
		expect(finds("brumunddal", { description: "Vi møter deg i Brumunddal" })).toBe(true)
		expect(finds("hov", { description: "Etter behov" })).toBe(false)
	})
	test("hamar is the kommune, not the town that reaches into Stange", () => {
		expect(finds("hamar", { name: "NAV", municipalityName: "Stange" })).toBe(false)
	})
	test("a town in several kommuner finds the services in each of them", () => {
		expect(finds("ådalsbruk", { municipalityName: "Løten" })).toBe(true)
		expect(finds("ådalsbruk", { municipalityName: "Stange" })).toBe(true)
	})
	test("a town that shares its name with a kommune finds both places", () => {
		expect(finds("bø", { municipalityName: "Bø" })).toBe(true)
		expect(finds("bø", { municipalityName: "Midt-Telemark" })).toBe(true)
	})
	test("a town whose name mostly means something else is a place only when it is the whole search", () => {
		const stange = { name: "NAV", description: "Hjelp", municipalityName: "Stange" }
		expect(finds("Gata ", stange)).toBe(true)
		expect(finds("i bekkelaget", stange)).toBe(true)
		expect(finds("på gata", stange)).toBe(false)
		expect(finds("hjelp på gata", stange)).toBe(false)
		expect(finds("rød kors", { name: "Røde Kors Hamar" })).toBe(true)
		expect(finds("gata", { description: "Et hus i Storgata" })).toBe(true)
		expect(finds("ski løten", { name: "Frisklivssentral", municipalityName: "Løten" })).toBe(false)
		const nav = { name: "Nav Grorud", municipalityName: "Oslo" }
		expect(finds("nav nordstrand oslo", nav)).toBe(false)
		expect(finds("hjelp med strømmen stange", stange)).toBe(false)
		expect(finds("nav nordstrand oslo", { ...nav, name: "Nav Nordstrand" })).toBe(true)
	})
	test("ålgård is partly in Time, but the word time in a text is not that kommune", () => {
		expect(finds("ålgård", { description: "Book a time" })).toBe(false)
		expect(finds("ålgård", { municipalityName: "Time" })).toBe(true)
	})
	test("every town points to kommuner the search knows", () => {
		for (const kommuner of Object.values(towns)) {
			for (const name of kommuner) expect(kommuneNames).toContain(name)
		}
	})
})

describe("national services", () => {
	const legevakt = {
		name: "Legevakt",
		description: "Nasjonalt nummer, også for hjelp med navn",
		isNational: true,
		municipalityId: null,
		municipalityName: null,
	}
	test("one is found next to a place when the other words stand in its name", () => {
		expect(finds("legevakt hamar", legevakt)).toBe(true)
		expect(finds("legevakt i dokka", legevakt)).toBe(true)
		expect(finds("legevakten i hamar", legevakt)).toBe(true)
		expect(finds("legevakt tretten", legevakt)).toBe(true)
		expect(finds("legevakt ski", legevakt)).toBe(true)
		expect(finds("legevakt i ski kommune", legevakt)).toBe(true)
		expect(finds("legevakt sandvika bærum", legevakt)).toBe(true)
		expect(finds("legevakt ottestad", legevakt)).toBe(true)
		expect(finds("legevakt time", legevakt)).toBe(true)
		expect(finds("legevakten", legevakt)).toBe(true)
	})
	test("a place alone never finds one, and a word in its description is not enough", () => {
		expect(finds("hamar", legevakt)).toBe(false)
		expect(finds("i hamar kommune", legevakt)).toBe(false)
		expect(finds("nav hamar", legevakt)).toBe(false)
		expect(finds("ski", legevakt)).toBe(false)
		expect(finds("legevaktsjef hamar", legevakt)).toBe(false)
	})
	test("a local service next to another place is not found", () => {
		expect(finds("legevakt hamar", { name: "Legevakten i Oslo", municipalityName: "Oslo" })).toBe(
			false
		)
	})
})

describe("named: the whole search stands in the service's name", () => {
	const named = (term: string, name: string) => textSearch(term, kommuner).named(row({ name }))
	test("a phrase in the name counts, words spread over the name do not", () => {
		expect(named("familievernkontoret  oslo nord", "Familievernkontoret Oslo Nord")).toBe(true)
		expect(named("familievernkontoret oslo nord", "Familievernkontoret Nordstrand, Oslo")).toBe(
			false
		)
	})
	test("a hyphen may be typed as a space, and a half word does not count", () => {
		expect(named("nav sør odal", "NAV Sør-Odal")).toBe(true)
		expect(named("senter nord", "Senter Nordstrand")).toBe(false)
	})
	test("one word gives no row a head start, so the usual order stays", () => {
		expect(named("nav", "NAV Hamar")).toBe(false)
	})
})
