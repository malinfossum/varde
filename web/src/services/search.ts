import kommuneNames from "../../data/kommune-names.json"
import type { MunicipalityDto, ResourceDto } from "../types/api.ts"

// The free-text search. A kommune name in the search is read as one unit: the row has to be there,
// serve it or name it in full, so "nordre follo" never finds a row in Nordre Land. The names are all
// of Norway's kommuner, not only the ones Varde covers, or an uncovered one would match in pieces.
// Source: Kartverket, ws.geonorge.no/kommuneinfo (CC BY 4.0), read 23.12.2026.
//
// Every other word has to be somewhere in the name, the description or a kommune, in any order. It is
// a case-insensitive substring, because Norwegian joins words: "vakt" finds barnevernvakt.

export type TextSearch = {
	matches: (r: ResourceDto) => boolean
	// True when the whole search, as typed, stands in the service's name.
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

// The longest name first, so a name that holds another one wins. A hyphen may be typed as a space.
// No lookbehind: one that an older phone can't parse would take the whole site down.
const KOMMUNE = new RegExp(
	`(^|[^\\p{L}\\p{N}])(${kommuneNames
		.map((name) => searchable(name).replace(/[\s-]+/g, "[\\s-]+"))
		.sort((a, b) => b.length - a.length)
		.join("|")})(?=[^\\p{L}\\p{N}]|$)`,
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

const EVERY_ROW: TextSearch = { matches: () => true, named: () => false }

// Reads the search once and returns the checks for each row.
export function textSearch(term: string, municipalities: readonly MunicipalityDto[]): TextSearch {
	const typed = searchable(term).trim().replace(/\s+/g, " ")
	if (!typed) return EVERY_ROW

	const kommuner: string[] = []
	const rest = typed.replace(KOMMUNE, (_, before: string, name: string) => {
		kommuner.push(spaced(name))
		return `${before} `
	})
	const telling = (rest.match(WORD) ?? []).filter((word) => !SMALL_WORDS.has(word))
	// Only small words ("av og til"): one by one they are in almost any text, so they are one phrase.
	const words = telling.length === 0 && kommuner.length === 0 ? [typed] : telling

	const names = new Map(municipalities.map((m) => [m.id, m.name]))
	return {
		matches: (r) => {
			const served = r.servedMunicipalityIds.map((id) => names.get(id) ?? "")
			const texts = [r.name, r.description, r.municipalityName ?? "", ...served]
			return (
				kommuner.every((kommune) => texts.some((text) => spaced(text).includes(kommune))) &&
				words.every((word) => texts.some((text) => searchable(text).includes(word)))
			)
		},
		named: (r) => typed.includes(" ") && searchable(r.name).includes(typed),
	}
}
