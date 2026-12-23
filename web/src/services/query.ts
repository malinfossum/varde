import type { MunicipalityDto, PagedResult, ResourceDto } from "../types/api.ts"
import type { Feature, Filters, NationalMode } from "./filters.ts"

// Search and filtering run in the browser only. The C# ResourceRepository.SearchAsync is frozen
// as it is and gets none of these filters (filter spec, decision 7).
export const PAGE_SIZE = 20

const collator = new Intl.Collator("nb")

export function matchesMunicipality(r: ResourceDto, id: number): boolean {
	return r.municipalityId === id || r.servedMunicipalityIds.includes(id)
}

export function municipalityNames(
	municipalities: readonly MunicipalityDto[]
): ReadonlyMap<number, string> {
	return new Map(municipalities.map((m) => [m.id, m.name]))
}

// A word is letters and digits. A period, hyphen or apostrophe inside one belongs to it, so "ung.no"
// and "drop-in" stay whole. Everything else only separates words.
const WORD = /[\p{L}\p{N}]+(?:[.'-][\p{L}\p{N}]+)*/gu

// Words that only join the others ("nav på hamar"). They say nothing about the service, and a row
// often lacks them, so search skips them unless they are all there is.
const SMALL_WORDS = new Set([
	...["i", "på", "ved", "for", "og", "til", "fra", "med", "av", "om", "hos", "eller"],
	...["nær", "å", "en", "et", "ei"],
	...["in", "at", "and", "the", "of", "to", "from", "with", "near", "or", "a", "an"],
])

// Every word has to be somewhere in the name, the description, the row's kommune or a kommune it
// serves, in any order, so "krisesenter nordre land" finds the krisesenter in Gjøvik that serves
// Nordre Land. A word is a case-insensitive substring. Bokmål writes both "vei" and "veg", so the
// two spellings count as one: "Gamleveien" finds Gamlevegen. Letters are never folded (å stays å).
export function matchesSearch(
	r: ResourceDto,
	term: string,
	names: ReadonlyMap<number, string>
): boolean {
	if (!term.trim()) return true
	const typed = searchable(term).match(WORD) ?? []
	const telling = typed.filter((word) => !SMALL_WORDS.has(word))
	const words = telling.length > 0 ? telling : typed
	const served = r.servedMunicipalityIds.map((id) => names.get(id) ?? "")
	const texts = [r.name, r.description, r.municipalityName ?? "", ...served].map(searchable)
	return words.length > 0 && words.every((word) => texts.some((text) => text.includes(word)))
}

// NFC joins a letter and a separate mark (a + ring) into one, so pasted text matches typed text.
// Phone keyboards write a curly apostrophe and the data has en dashes, so both become the plain one.
function searchable(text: string): string {
	return text
		.normalize("NFC")
		.toLocaleLowerCase("nb")
		.replaceAll("’", "'")
		.replaceAll("–", "-")
		.replaceAll("vei", "veg")
}

export function compareResources(a: ResourceDto, b: ResourceDto): number {
	if (a.isNational !== b.isNational) return a.isNational ? 1 : -1
	return collator.compare(a.name, b.name) || a.id - b.id
}

// The database ids a Sted pick covers: every picked kommune plus every kommune in a picked fylke.
// null means no pick, so every row passes Sted.
export function pickedIds(
	filters: Filters,
	municipalities: readonly MunicipalityDto[]
): ReadonlySet<number> | null {
	if (filters.counties.length === 0 && filters.municipalities.length === 0) return null
	const ids = new Set<number>()
	for (const m of municipalities) {
		if (filters.municipalities.includes(m.number) || filters.counties.includes(m.countyNumber)) {
			ids.add(m.id)
		}
	}
	return ids
}

function coversPlace(r: ResourceDto, ids: ReadonlySet<number>): boolean {
	return (
		(r.municipalityId !== null && ids.has(r.municipalityId)) ||
		r.servedMunicipalityIds.some((id) => ids.has(id))
	)
}

// Sted and the national choice together (filter spec, How each group matches a row). A row
// matches a picked kommune when it is located there or serves it, so a shared krisesenter shows
// in every kommune it covers.
export function matchesWhere(
	r: ResourceDto,
	national: NationalMode,
	ids: ReadonlySet<number> | null
): boolean {
	if (national === "only") return r.isNational
	if (national === "exclude" && r.isNational) return false
	if (ids === null) return true
	return (national === "include" && r.isNational) || coversPlace(r, ids)
}

export function hasFeature(r: ResourceDto, feature: Feature): boolean {
	return feature === "lavterskel" ? r.isLowThreshold : r.isAlwaysOpen
}

// Groups AND together. Kategorier and Pris are any-of, Egenskaper all-of. A row with no stated
// cost drops out once any Pris box is ticked.
export function matchesFilters(
	r: ResourceDto,
	filters: Filters,
	ids: ReadonlySet<number> | null,
	names: ReadonlyMap<number, string>
): boolean {
	return (
		matchesSearch(r, filters.search, names) &&
		matchesWhere(r, filters.national, ids) &&
		(filters.categories.length === 0 ||
			r.categories.some((c) => filters.categories.includes(c.slug))) &&
		filters.features.every((feature) => hasFeature(r, feature)) &&
		(filters.costs.length === 0 || (r.cost !== null && filters.costs.includes(r.cost)))
	)
}

export function applyFilters(
	resources: readonly ResourceDto[],
	filters: Filters,
	municipalities: readonly MunicipalityDto[]
): PagedResult<ResourceDto> {
	const ids = pickedIds(filters, municipalities)
	const names = municipalityNames(municipalities)
	const sorted = resources
		.filter((r) => matchesFilters(r, filters, ids, names))
		.sort(compareResources)
	const start = (filters.page - 1) * PAGE_SIZE
	return {
		items: sorted.slice(start, start + PAGE_SIZE),
		page: filters.page,
		pageSize: PAGE_SIZE,
		totalCount: sorted.length,
	}
}
