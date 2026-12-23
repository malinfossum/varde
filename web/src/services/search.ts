import kommuneNames from "../../data/kommune-names.json"
import towns from "../../data/towns.json"
import type { MunicipalityDto, ResourceDto } from "../types/api.ts"

// The free-text search. A kommune name in the search is read as one unit: the row has to be there,
// serve it or name it in full, so "nordre follo" never finds a row in Nordre Land. With two kommuner
// either one is enough, as in Sted. The names are all of Norway's kommuner, not only the ones Varde
// covers, or an uncovered one would match in pieces. They are SSB's (KLASS 131, CC BY 4.0, read
// 23.12.2026), in Norwegian and without the fylke that tells the two Herøy and the two Våler apart.
//
// A town (tettsted) counts as its kommune, so "dokka" finds what "nordre land" finds, and also a row
// that names the town. The towns are SSB's too, written by scripts/towns.mjs.
//
// A national service names no kommune. It is found next to a place only when the other words stand in
// its name: "legevakt hamar" finds Legevakt, and "hamar" alone finds no national service.
//
// Every other word has to be somewhere in the name, the description or a kommune, in any order. It is
// a case-insensitive substring, because Norwegian joins words: "vakt" finds barnevernvakt. In a
// kommune it has to start a word, so "ringsak" finds Ringsaker, but "aker" in "nordre aker" doesn't.

export type TextSearch = {
	matches: (r: ResourceDto) => boolean
	// True when the whole search, two words or more, stands in the service's name.
	named: (r: ResourceDto) => boolean
}

// Bokmål writes both "vei" and "veg", so the two spellings count as one: "Gamleveien" finds
// Gamlevegen. NFC joins a letter and a separate mark (a + ring) into one, so pasted text matches
// typed text. Phone keyboards write a curly apostrophe and the data has en dashes, so both become the
// plain one. Letters are never folded (å stays å).
function searchable(text: string): string {
	return text
		.normalize("NFC")
		.toLocaleLowerCase("nb")
		.replaceAll("’", "'")
		.replaceAll("–", "-")
		.replaceAll("vei", "veg")
}

// Only the words, one space between and around them, so " os " is in it only as a word of its own.
function spaced(text: string): string {
	return ` ${(searchable(text).match(/[\p{L}\p{N}]+/gu) ?? []).join(" ")} `
}

// "time" is also Norwegian for appointment, so Time is searched as an ordinary word.
const ORDINARY_WORDS = new Set(["Time"].map(spaced))

// Towns that are also everyday words. Such a name is the town only when it is the whole search, so
// "gata" finds Stange but "hjelp på gata" doesn't.
const EVERYDAY_TOWNS = new Set(
	[
		...["Bru", "Bud", "Drag", "Gata", "Herre", "Hylla", "Li", "Reine", "Roa", "Rød", "Tau", "Tomb"],
		...["Torget", "Tretten", "Våge"],
	].map(spaced)
)

// Each place a user can type, and the names a row can carry to be there: its own and its kommuner.
const PLACES = new Map<string, string[]>([
	...kommuneNames.map((name): [string, string[]] => [spaced(name), [spaced(name)]]),
	...Object.entries(towns).map(([name, kommuner]): [string, string[]] => [
		spaced(name),
		[name, ...kommuner].map(spaced),
	]),
])
const PLACE_NAMES = [...kommuneNames, ...Object.keys(towns)].filter(
	(name) => !ORDINARY_WORDS.has(spaced(name)) && !EVERYDAY_TOWNS.has(spaced(name))
)

// The longest name first, so a name that holds another one wins. A hyphen may be typed as a space.
// A name joined to more text by a period or a hyphen ("hamar.no") is part of that word instead. No
// lookbehind: one that an older phone can't parse would take the whole site down.
const PLACE = new RegExp(
	`(^|[^\\p{L}\\p{N}.'-])[.'-]*(${PLACE_NAMES.map((name) =>
		searchable(name).replace(/[\s-]+/g, "[\\s-]+")
	)
		.sort((a, b) => b.length - a.length)
		.join("|")})(?=[.'-]*(?:[^\\p{L}\\p{N}.'-]|$))`,
	"gu"
)

// A word is letters and digits. A period, hyphen or apostrophe inside one belongs to it, so "ung.no"
// and "drop-in" stay whole, and so do "24/7" and "18+". Everything else only separates words.
const WORD = /\p{N}+\/\p{N}+|\p{N}+\+|[\p{L}\p{N}]+(?:[.'-][\p{L}\p{N}]+)*/gu

// Words that only join the others ("nav på hamar"). They say nothing about the service, and a row
// often lacks them, so search skips them unless they are all there is.
const SMALL_WORDS = new Set([
	...["i", "på", "ved", "for", "og", "til", "fra", "med", "av", "om", "hos", "eller", "mot"],
	...["som", "er", "mellom", "nær", "å", "en", "et", "ei"],
	...["in", "on", "at", "and", "the", "of", "to", "from", "with", "near", "or", "by", "a", "an"],
])

// After a place name these say nothing more: "hamar kommune" is everything in Hamar.
const KOMMUNE_WORDS = new Set(["kommune", "kommuner", "municipality", "municipalities"])

const EVERY_ROW: TextSearch = { matches: () => true, named: () => false }
const NO_ROW: TextSearch = { matches: () => false, named: () => false }

// Reads the search once and returns the checks for each row.
export function textSearch(term: string, municipalities: readonly MunicipalityDto[]): TextSearch {
	const typed = searchable(term)
	if (!typed.trim()) return EVERY_ROW

	const wanted: string[] = []
	const rest = typed.replace(PLACE, (_, before: string, name: string) => {
		wanted.push(...(PLACES.get(spaced(name)) ?? []))
		return `${before} `
	})
	const others = rest.match(WORD) ?? []
	const telling = others.filter(
		(word) => !SMALL_WORDS.has(word) && !(wanted.length > 0 && KOMMUNE_WORDS.has(word))
	)
	if (others.length === 0 && wanted.length === 0) return NO_ROW
	// Only small words ("av og til"): one by one they are in almost any text, so they are one phrase.
	const words = telling.length === 0 && wanted.length === 0 ? [others.join(" ")] : telling

	const phrase = spaced(term)
	const everyday = EVERYDAY_TOWNS.has(phrase) ? (PLACES.get(phrase) ?? []) : []
	const names = new Map(municipalities.map((m) => [m.id, m.name]))
	const isPhrase = phrase.trim().includes(" ")
	return {
		matches: (r) => {
			const texts = [r.name, r.description]
			const places = [r.municipalityName, ...r.servedMunicipalityIds.map((id) => names.get(id))]
				.filter((name) => name != null)
				.map(spaced)
			const spacedTexts = texts.map(spaced)
			const isIn = (names: string[]) =>
				names.some(
					(name) =>
						places.some((place) => place.includes(name)) ||
						(!ORDINARY_WORDS.has(name) && spacedTexts.some((text) => text.includes(name)))
				)
			if (isIn(everyday)) return true

			const nationalByName =
				r.isNational && words.length > 0 && words.every((word) => searchable(r.name).includes(word))
			const inPlace = wanted.length === 0 || isIn(wanted) || nationalByName
			return (
				inPlace &&
				words.every(
					(word) =>
						texts.some((text) => searchable(text).includes(word)) ||
						places.some((place) => place.includes(spaced(word).trimEnd()))
				)
			)
		},
		named: (r) => isPhrase && spaced(r.name).includes(phrase),
	}
}
