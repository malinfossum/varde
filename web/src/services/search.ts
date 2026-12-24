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
// that names the town. Most towns are SSB's too, written by scripts/towns.mjs.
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

// Towns whose name mostly means something else: an everyday word, or a part of a bigger city that SSB
// doesn't list ("nordstrand" is Oslo to most, the town is in Giske). Such a name is the town only when
// it is the whole search, so "gata" finds Stange but "hjelp på gata" doesn't. Time is a
// kommune, and also the word for appointment.
const UNSURE_TOWNS = new Set(
	[
		...[
			"Drag",
			"Fjell",
			"Gata",
			"Grov",
			"Herre",
			"Strømmen",
			"Tretten",
			"Rød",
			"Ski",
			"Time",
			"Torget",
			"Våge",
			"Øye",
		],
		...["Bekkelaget", "Ekeberg", "Frogner", "Hasle", "Hellerud", "Hovin", "Lindeberg"],
		...["Nordstrand", "Rustad", "Sandvika", "Smestad", "Sofienberg"],
	].map(spaced)
)

// Ålgård is partly in Time, but a text that says "time" is not about that kommune.
const TIME = spaced("Time")

// Each place a user can type, and the names a row can carry to be there: its own and its kommuner.
const PLACES = new Map<string, string[]>([
	...kommuneNames.map((name): [string, string[]] => [spaced(name), [spaced(name)]]),
	...Object.entries(towns).map(([name, kommuner]): [string, string[]] => [
		spaced(name),
		[name, ...kommuner].map(spaced),
	]),
])
const PLACE_NAMES = [...kommuneNames, ...Object.keys(towns)].filter(
	(name) => !UNSURE_TOWNS.has(spaced(name))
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

// "krisesenteret" names a krisesenter too: a word may carry a Norwegian ending on a word in the name.
const ENDING = /^(?:e|en|et|a|er|ene|r|n|ne|s)$/
function inName(word: string, name: string): boolean {
	return (
		searchable(name).includes(word) ||
		spaced(name)
			.split(" ")
			.some(
				(part) => part.length > 3 && word.startsWith(part) && ENDING.test(word.slice(part.length))
			)
	)
}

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
	// "i bekkelaget" and "ski kommune" are the whole search too. "på gata" is not: it means the street.
	const alone = phrase.replace(/^ (?:i|in) /, " ").replace(/ (?:kommune|municipality) $/, " ")
	const unsure = UNSURE_TOWNS.has(alone) ? (PLACES.get(alone) ?? []) : []
	// What a national service's name has to hold: every word but the places, since it can't name them.
	const unsureTyped = words.some((word) => UNSURE_TOWNS.has(spaced(word)))
	const service = words.filter(
		(word) => !UNSURE_TOWNS.has(spaced(word)) && !(unsureTyped && KOMMUNE_WORDS.has(word))
	)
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
						(name !== TIME && spacedTexts.some((text) => text.includes(name)))
				)
			if (isIn(unsure)) return true

			if (r.isNational && service.length > 0 && service.every((word) => inName(word, r.name)))
				return true

			const inPlace = wanted.length === 0 || isIn(wanted)
			return (
				inPlace &&
				words.every(
					(word) =>
						inName(word, r.name) ||
						searchable(r.description).includes(word) ||
						places.some((place) => place.includes(spaced(word).trimEnd()))
				)
			)
		},
		named: (r) => isPhrase && spaced(r.name).includes(phrase),
	}
}
