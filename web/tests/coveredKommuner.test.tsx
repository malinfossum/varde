import { render, screen } from "@testing-library/react"
import { describe, expect, test } from "vitest"
import { ResourceCard } from "../src/components/ResourceCard.tsx"
import { ResourceDetail } from "../src/components/ResourceDetail.tsx"
import { LanguageProvider } from "../src/i18n/LanguageProvider.tsx"
import { PageDataContext } from "../src/pageData.ts"
import type { Lang } from "../src/services/urlState.ts"
import type { ResourceDto } from "../src/types/api.ts"
import { makeResource } from "./stubData.ts"

// The ids are the real ones in web/data/places.json: 1 Hamar, 2 Lillehammer, 3 Gjøvik.
const krisesenter = (over: Partial<ResourceDto> = {}) =>
	makeResource({
		id: 21,
		name: "Gjøvik Krisesenter",
		isNational: false,
		municipalityId: 3,
		municipalityName: "Gjøvik",
		servedMunicipalityIds: [2, 1],
		...over,
	})
const show = (resource: ResourceDto, lang: Lang = "nb") =>
	render(
		<LanguageProvider lang={lang}>
			<ResourceCard resource={resource} />
		</LanguageProvider>
	)

describe("the other kommuner a service covers", () => {
	test("stand under its own kommune, in alphabetical order", () => {
		show(krisesenter())
		expect(screen.getByText("Gjøvik")).toBeInTheDocument()
		expect(screen.getByText("Dekker blant annet Hamar og Lillehammer")).toBeInTheDocument()
	})
	test("are written in English on the English site", () => {
		show(krisesenter(), "en")
		expect(screen.getByText("Covers Hamar and Lillehammer, among others")).toBeInTheDocument()
	})
	test("leave out its own kommune, and the line goes when nothing is left", () => {
		show(krisesenter({ servedMunicipalityIds: [3] }))
		expect(screen.queryByText(/Dekker/)).toBeNull()
	})
	test("an id that is not in the place file is skipped", () => {
		show(krisesenter({ servedMunicipalityIds: [1, 9999] }))
		expect(screen.getByText("Dekker blant annet Hamar")).toBeInTheDocument()
	})
	test("never stand on a national service, which covers them all", () => {
		render(
			<LanguageProvider lang="nb">
				<PageDataContext.Provider
					value={{ lang: "nb", resource: krisesenter({ isNational: true }) }}
				>
					<ResourceDetail id={21} />
				</PageDataContext.Provider>
			</LanguageProvider>
		)
		expect(screen.queryByText(/Dekker/)).toBeNull()
	})
	test("stand on the service's own page too", () => {
		render(
			<LanguageProvider lang="nb">
				<PageDataContext.Provider value={{ lang: "nb", resource: krisesenter() }}>
					<ResourceDetail id={21} />
				</PageDataContext.Provider>
			</LanguageProvider>
		)
		expect(screen.getByText("Dekker blant annet Hamar og Lillehammer")).toBeInTheDocument()
	})
})
