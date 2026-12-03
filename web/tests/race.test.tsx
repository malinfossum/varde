import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, expect, test, vi } from "vitest"
import { App } from "../src/App.tsx"
import { loadIndex } from "../src/services/data.ts"
import type { ResourceDto } from "../src/types/api.ts"
import { desktopTools } from "./scope.ts"

const resourceFor = (lang: "nb" | "en"): ResourceDto[] => [
	{
		id: 1,
		name: lang === "en" ? "Crisis Centre" : "Krisesenteret",
		description: "d",
		isFallbackTranslation: false,
		openingHours: null,
		isNational: false,
		isAlwaysOpen: false,
		isLowThreshold: false,
		cost: null,
		costNote: null,
		municipalityId: null,
		municipalityName: null,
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
	},
]

// Deferred per language, so the test controls exactly when each language's index resolves.
// municipalities.json, kommuner.json, counties.json and aliases.json are shared across
// languages and resolve immediately.
function stubIndexByLang() {
	const deferred = { nb: Promise.withResolvers<void>(), en: Promise.withResolvers<void>() }
	const requested: string[] = []
	vi.stubGlobal(
		"fetch",
		vi.fn(async (input: RequestInfo | URL) => {
			const path = new URL(String(input), "http://localhost").pathname
			requested.push(path)
			if (
				path === "/data/municipalities.json" ||
				path === "/data/kommuner.json" ||
				path === "/data/counties.json" ||
				path === "/data/aliases.json"
			) {
				return new Response(JSON.stringify([]), { status: 200 })
			}
			const lang = path.includes(".en.json") ? "en" : "nb"
			await deferred[lang].promise
			const body = path.startsWith("/data/resources.") ? resourceFor(lang) : []
			return new Response(JSON.stringify(body), { status: 200 })
		})
	)
	return { deferred, requested }
}

afterEach(() => {
	vi.restoreAllMocks()
	window.history.replaceState(null, "", "/")
})

test("a language switch during load never applies the stale language's data", async () => {
	const { deferred, requested } = stubIndexByLang()
	const user = userEvent.setup()
	window.history.pushState(null, "", "/sok")
	render(<App />)

	// Still loading nb. Switch to English before its fetch resolves. The results page is a lazy
	// chunk, so wait until it has asked for nb: a click before that leaves no nb load to race.
	await waitFor(() => expect(requested).toContain("/data/resources.nb.json"))
	await desktopTools().findByRole("link", { name: "English" })
	await user.click(desktopTools().getByRole("link", { name: "English" }))

	// The new (current) language's response lands first…
	deferred.en.resolve()
	await screen.findByText("Crisis Centre")

	// …then the superseded nb response tries to land. It must change nothing.
	// Awaiting the cached nb load lets the page's own handler (attached first) run and render
	// before the check; a waitFor here would pass on its first look, before nb had landed.
	deferred.nb.resolve()
	await act(() => loadIndex("nb"))
	expect(screen.queryByText("Krisesenteret")).not.toBeInTheDocument()
	expect(screen.getByText("Crisis Centre")).toBeInTheDocument()
})
