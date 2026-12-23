import places from "../../data/places.json"
import { fill } from "../i18n/fill.ts"
import { useLanguage, useTranslation } from "../i18n/LanguageProvider.tsx"
import type { ResourceDto } from "../types/api.ts"

// The place file is the one list with every covered kommune's name that the prerendered pages can
// read without a fetch. The export stops if it differs from the API.
const NAMES = new Map(places.map((place) => [place.id, place.name]))
const collator = new Intl.Collator("nb")

// The other kommuner a shared service covers. Without it, a search for Nordre Land shows a
// krisesenter in Gjøvik and doesn't say why.
export function AlsoCovers({ resource }: { resource: ResourceDto }) {
	const t = useTranslation()
	const { lang } = useLanguage()
	const names = resource.servedMunicipalityIds
		.filter((id) => id !== resource.municipalityId)
		.map((id) => NAMES.get(id))
		.filter((name) => name !== undefined)
		.sort(collator.compare)
	if (names.length === 0) return null
	const list = new Intl.ListFormat(lang).format(names)
	return <p className="text-sm text-muted">{fill(t("card.alsoCovers"), { names: list })}</p>
}
