import { act, fireEvent, render, renderHook, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, expect, test, vi } from "vitest"
import { App } from "../src/App.tsx"
import { EmptyState } from "../src/components/EmptyState.tsx"
import { LoadingState } from "../src/components/LoadingState.tsx"
import { Pagination } from "../src/components/Pagination.tsx"
import { ResourceCard } from "../src/components/ResourceCard.tsx"
import { useResources } from "../src/hooks/useResources.ts"
import { LanguageProvider } from "../src/i18n/LanguageProvider.tsx"
import { EMPTY_FILTERS, type Filters } from "../src/services/filters.ts"
import type { ResourceDto } from "../src/types/api.ts"
import { desktopTools } from "./scope.ts"
import { stubDataFiles } from "./stubData.ts"

const resource: ResourceDto = {
	id: 12,
	name: "Krisesenteret i Hamar",
	description: "Hjelp ved vold i nære relasjoner.",
	isFallbackTranslation: false,
	openingHours: "Døgnåpent",
	isNational: false,
	isAlwaysOpen: true,
	isLowThreshold: false,
	cost: null,
	costNote: null,
	municipalityId: 1,
	municipalityName: "Hamar",
	address: null,
	phone: "62 00 00 00",
	email: null,
	website: "https://example.test",
	chatUrl: null,
	lastVerified: "2026-08-13",
	categories: [{ id: 9, slug: "nodtjenester", name: "Nødtjenester", isFallbackTranslation: false }],
	servedMunicipalityIds: [],
	parentId: null,
	phoneMenuOption: null,
}

function withLang(ui: React.ReactNode) {
	return render(<LanguageProvider lang="nb">{ui}</LanguageProvider>)
}

afterEach(() => {
	vi.restoreAllMocks()
	window.history.replaceState(null, "", "/")
})

test("card renders badges from data, hours text and tel link", () => {
	withLang(<ResourceCard resource={resource} />)
	expect(screen.getByText("Akutt")).toBeInTheDocument()
	expect(screen.getByText("Døgnåpent", { selector: ".badge" })).toBeInTheDocument()
	expect(screen.queryByText("Nasjonal")).not.toBeInTheDocument()
	expect(screen.getByText(/Åpningstider/)).toBeInTheDocument()
	const tel = screen.getByRole("link", { name: /62 00 00 00/ })
	expect(tel).toHaveAttribute("href", "tel:62000000")
})

test("card order: name, badges in order, description, hours, Ring as a tel anchor, details, verified", () => {
	withLang(<ResourceCard resource={{ ...resource, isNational: true }} />)
	// Scoped to .badge: the fixture's openingHours text is itself "Døgnåpent", which would
	// otherwise collide with the alwaysOpen badge under an unscoped text match.
	const badges = screen
		.getAllByText(/^(Akutt|Nasjonal|Døgnåpent)$/, { selector: ".badge" })
		.map((el) => el.textContent)
	expect(badges).toEqual(["Akutt", "Nasjonal", "Døgnåpent"])
	const call = screen.getByRole("link", { name: /Ring 62 00 00 00/ })
	expect(call).toHaveAttribute("href", "tel:62000000")
	expect(screen.getByRole("link", { name: "Detaljer" })).toHaveAttribute("href", "/resources/12")
	expect(screen.getByText("Hjelp ved vold i nære relasjoner.")).toBeInTheDocument()
})

test("a card without a phone shows only Detaljer and the no-phone line", () => {
	withLang(<ResourceCard resource={{ ...resource, phone: null }} />)
	expect(screen.queryByRole("link", { name: /Ring/ })).not.toBeInTheDocument()
	expect(screen.getByText("Ingen telefon – se nettsiden")).toBeInTheDocument()
})

test("municipality name links to the kommune page when a slug is given", () => {
	withLang(<ResourceCard resource={resource} kommuneSlug="hamar" />)
	expect(screen.getByRole("link", { name: "Hamar" })).toHaveAttribute("href", "/kommune/hamar")
})

test("municipality name renders as plain text without a slug", () => {
	withLang(<ResourceCard resource={resource} />)
	expect(screen.getByText("Hamar")).toBeInTheDocument()
	expect(screen.queryByRole("link", { name: "Hamar" })).not.toBeInTheDocument()
})

test("loading renders skeletons under a busy status region", () => {
	withLang(<LoadingState />)
	expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true")
	// Visible, not visually-hidden: the loading heading reserves the same vertical space the
	// ready-state heading takes once results arrive (see LoadingState.tsx for why).
	expect(screen.getByRole("heading", { level: 1, name: "Laster …" })).not.toHaveClass(
		"visually-hidden"
	)
})

test("pagination disables at the edges and reports page changes", async () => {
	const { rerender } = withLang(
		<Pagination page={1} pageSize={20} totalCount={45} onPage={() => {}} />
	)
	expect(screen.getByRole("button", { name: "Forrige" })).toBeDisabled()
	expect(screen.getByText("Side 1 av 3")).toBeInTheDocument()
	rerender(
		<LanguageProvider lang="nb">
			<Pagination page={3} pageSize={20} totalCount={45} onPage={() => {}} />
		</LanguageProvider>
	)
	expect(screen.getByRole("button", { name: "Neste" })).toBeDisabled()
})

test("empty state offers national fallbacks as tel links", () => {
	withLang(<EmptyState onClearFilters={() => {}} suggestions={[]} onPick={() => {}} />)
	expect(screen.getByRole("link", { name: /116 123/ })).toHaveAttribute("href", "tel:116123")
	expect(screen.getByRole("link", { name: /116 117/ })).toHaveAttribute("href", "tel:116117")
	expect(screen.getByRole("button", { name: "Fjern alle filtre" })).toBeInTheDocument()
})

const municipalities = [
	{ id: 1, name: "Hamar", county: "Innlandet", number: "3403", countyNumber: "34" },
	{ id: 8, name: "Oslo", county: "Oslo", number: "0301", countyNumber: "03" },
]

function stubCatalogAndResources() {
	stubDataFiles({ municipalities, categories: [] })
}

test("a page beyond the last page shows EmptyState instead of a blank list", async () => {
	// Real results exist (totalCount > 0), but page 99 is past the last one — applyQuery slices
	// an empty page rather than a stale API response, distinct from the genuine zero-results case.
	const manyResources = Array.from({ length: 45 }, (_, i) => ({
		...resource,
		id: i + 1,
		name: `Treff ${i + 1}`,
	}))
	stubDataFiles({ resources: manyResources, municipalities, categories: [] })
	// "/" is the landing now — the list lives at /sok.
	window.history.pushState(null, "", "/sok?page=99")
	render(<App />)
	expect(await screen.findByRole("heading", { name: "Ingen treff" })).toBeInTheDocument()
})

test("an unknown ?municipality= value doesn't crash the app and the list renders unfiltered", async () => {
	stubDataFiles({ resources: [resource], municipalities, categories: [] })
	// "/" is the landing now — the list lives at /sok.
	window.history.pushState(null, "", "/sok?municipality=abc")
	render(<App />)

	// A value that is neither an old id nor a kommunenummer fails parseFilters' shape check, so
	// no place is picked and the list renders unfiltered rather than scoped to a municipality
	// that doesn't exist.
	expect(await screen.findByText("Krisesenteret i Hamar")).toBeInTheDocument()
	// No phantom pick either: no chip names some kommune that doesn't exist.
	expect(screen.queryByRole("grid", { name: "Sted" })).not.toBeInTheDocument()
})

test("Nullstill alt clears places and the national choice from the URL", async () => {
	stubCatalogAndResources()
	window.history.pushState(null, "", "/sok?municipality=1&national=exclude")
	const user = userEvent.setup()
	render(<App />)
	await screen.findByRole("grid", { name: "Valgte filtre" })
	await user.click(screen.getByRole("button", { name: "Nullstill alt" }))
	await waitFor(() => expect(window.location.search).toBe(""))
})

test("a category suggestion adds to the ticked categories instead of replacing them", async () => {
	stubDataFiles({
		resources: [resource],
		municipalities,
		categories: [
			{ id: 4, slug: "rus", name: "Rus", isFallbackTranslation: false },
			{ id: 2, slug: "bolig", name: "Bolig", isFallbackTranslation: false },
		],
	})
	window.history.pushState(null, "", "/sok?category=rus&search=bol")
	const user = userEvent.setup()
	render(<App />)
	const lists = await screen.findAllByRole("list", { name: "Forslag" })
	await user.click(within(lists[0] as HTMLElement).getByRole("button", { name: /Bolig/ }))
	await waitFor(() => expect(window.location.search).toContain("category=bolig&category=rus"))
})

test("list page heading levels never skip: h1 results heading, h2 cards", async () => {
	stubDataFiles({ resources: [resource], municipalities, categories: [] })
	// "/" is the landing now — the list lives at /sok.
	window.history.pushState(null, "", "/sok")
	render(<App />)
	await screen.findByRole("heading", { level: 2, name: "Krisesenteret i Hamar" })
	expect(screen.getByRole("heading", { level: 1, name: "1 treff" })).toBeInTheDocument()

	// The results heading is /sok's own <h1> (it doubles as the arrival-focus target), and
	// each card name sits one level under it. This guards against any level being skipped
	// among whatever headings the page renders.
	const levels = screen.getAllByRole("heading").map((h) => Number(h.tagName.slice(1)))
	for (const [i, level] of levels.entries()) {
		const previous = levels[i - 1]
		if (previous !== undefined) expect(level - previous).toBeLessThanOrEqual(1)
	}
})

// Migration note: the three "catalog error alongside X" tests that lived here (a catalog
// failure independent of the resources outcome) tested a divergence that the JSON index layer
// makes structurally impossible — useCatalog and useResources both call the same loadIndex(lang)
// promise (services/data.ts's per-language cache), so they always settle together, never one
// erroring while the other loads or succeeds. The "exactly one h1" invariant they guarded stays
// covered: axe.test.tsx asserts it across all six page/mode combinations in both themes, and
// errorRecovery.test.tsx's "catalog and resources both failing" test covers the one shared-failure
// case that can still happen.

test("paging moves focus to the results heading; typing in search does not", async () => {
	// pageSize is fixed at 20 by query.ts now (the API's pageSize:1 stub had no equivalent) —
	// 21 rows makes a genuine second page. Zero-padded names keep collator (name) order the same
	// as numeric order, so page 2 predictably holds the highest-numbered row. None contain "k",
	// so the search below narrows to zero matches, which still proves typing doesn't steal focus.
	const many = Array.from({ length: 21 }, (_, i) => ({
		...resource,
		id: i + 1,
		name: `Treff ${String(i + 1).padStart(2, "0")}`,
	}))
	stubDataFiles({ resources: many, municipalities, categories: [] })
	const scrollIntoView = vi.spyOn(Element.prototype, "scrollIntoView")
	const user = userEvent.setup()
	// "/" is the landing now — the list lives at /sok.
	window.history.pushState(null, "", "/sok")
	render(<App />)
	const heading = await screen.findByRole("heading", { level: 1, name: "21 treff" })
	// Initial load leaves focus and scroll alone — nothing was interacted with yet.
	expect(heading).not.toHaveFocus()
	expect(scrollIntoView).not.toHaveBeenCalled()

	// The pager sits below a long list; after paging, the user would otherwise be left staring
	// at the (now stale-looking) pager with focus stranded on the button they pressed.
	await user.click(screen.getByRole("button", { name: "Neste" }))
	await screen.findByText("Treff 21")
	await waitFor(() =>
		expect(screen.getByRole("heading", { level: 1, name: "21 treff" })).toHaveFocus()
	)
	expect(scrollIntoView).toHaveBeenCalledWith({ block: "start" })

	// Filtering must never steal focus from the search box mid-typing.
	const search = screen.getByLabelText("Søk etter tjeneste, kommune eller tema")
	await user.type(search, "k")
	await screen.findByRole("heading", { name: "Ingen treff" })
	expect(search).toHaveFocus()
})

const baseFilters: Filters = EMPTY_FILTERS

test("once the index is cached, filtering (e.g. two keystrokes in the search box) never re-enters loading", async () => {
	const many = Array.from({ length: 5 }, (_, i) => ({ ...resource, id: i + 1, name: `Treff ${i}` }))
	stubDataFiles({ resources: many, municipalities, categories: [] })
	const { result, rerender } = renderHook(
		({ filters }: { filters: Filters }) => useResources(filters, "nb"),
		{
			initialProps: { filters: baseFilters },
		}
	)
	await waitFor(() => expect(result.current.state.kind).toBe("ready"))

	// Two keystrokes worth of filter changes, applied to an index that's already settled — the
	// hook must answer both synchronously from cache rather than dropping into "loading" for a
	// fetch that never happens.
	rerender({ filters: { ...baseFilters, search: "t" } })
	expect(result.current.state.kind).toBe("ready")
	rerender({ filters: { ...baseFilters, search: "tr" } })
	expect(result.current.state.kind).toBe("ready")
})

test("the ready state carries the facet counts and the kommuner that have rows", async () => {
	stubDataFiles({ resources: [resource], municipalities, categories: [] })
	const { result } = renderHook(() => useResources(EMPTY_FILTERS, "nb"))
	await waitFor(() => expect(result.current.state.kind).toBe("ready"))
	const state = result.current.state
	if (state.kind !== "ready") throw new Error("not ready")
	// The one row is a local Hamar Nødtjenester row.
	expect(state.counts.categories.nodtjenester).toBe(1)
	expect(state.counts.national).toEqual({ include: 1, exclude: 1, only: 0 })
	expect([...state.withRows]).toEqual([1])
})

test("typing debounces the announced result count instead of announcing every keystroke", async () => {
	const many = Array.from({ length: 3 }, (_, i) => ({
		...resource,
		id: i + 1,
		name: `Krisesenter ${i}`,
	}))
	stubDataFiles({ resources: many, municipalities, categories: [] })
	window.history.pushState(null, "", "/sok")
	render(<App />)
	await screen.findByRole("heading", { level: 1, name: "3 treff" })
	// A chips grid carries aria-live too (react-aria's TagGroup), so find the status region itself.
	const region = document.querySelector("[data-live-announcer]") as HTMLElement
	const search = screen.getByLabelText("Søk etter tjeneste, kommune eller tema")

	vi.useFakeTimers()
	try {
		// "k" still matches all three (case-insensitive substring of "Krisesenter"); "kz" matches
		// none. The second keystroke lands well inside the first one's 300ms debounce window, so
		// the intermediate "3 treff" must never reach the live region.
		fireEvent.change(search, { target: { value: "k" } })
		act(() => vi.advanceTimersByTime(200))
		fireEvent.change(search, { target: { value: "kz" } })
		act(() => vi.advanceTimersByTime(200))
		expect(region.textContent).not.toContain("3 treff")
		expect(region.textContent).not.toContain("0 treff")
		act(() => vi.advanceTimersByTime(150))
		expect(region.textContent).toContain("0 treff")
	} finally {
		vi.useRealTimers()
	}
})

const BADGES = /^(Akutt|Nasjonal|Døgnåpent|Lavterskel|Gratis|Delvis gratis|Koster penger)$/

test("card badges run Akutt, Nasjonal, Døgnåpent, Lavterskel, then the cost badge", () => {
	withLang(
		<ResourceCard
			resource={{
				...resource,
				isNational: true,
				isLowThreshold: true,
				cost: "partly",
				costNote: "Kaffe 20 kr",
			}}
		/>
	)
	const badges = screen.getAllByText(BADGES, { selector: ".badge" }).map((el) => el.textContent)
	expect(badges).toEqual(["Akutt", "Nasjonal", "Døgnåpent", "Lavterskel", "Delvis gratis"])
	// The price wording belongs to the detail page; the card shows only the badge.
	expect(screen.queryByText("Kaffe 20 kr")).not.toBeInTheDocument()
})

test("each cost has its own badge in nb and en, and no cost shows no cost badge", () => {
	for (const [cost, nb, en] of [
		["free", "Gratis", "Free"],
		["partly", "Delvis gratis", "Partly free"],
		["paid", "Koster penger", "Costs money"],
	] as const) {
		const { unmount } = render(
			<LanguageProvider lang="nb">
				<ResourceCard resource={{ ...resource, cost }} />
			</LanguageProvider>
		)
		expect(screen.getByText(nb, { selector: ".badge" })).toBeInTheDocument()
		unmount()
		const english = render(
			<LanguageProvider lang="en">
				<ResourceCard resource={{ ...resource, cost }} />
			</LanguageProvider>
		)
		expect(screen.getByText(en, { selector: ".badge" })).toBeInTheDocument()
		english.unmount()
	}
	withLang(<ResourceCard resource={{ ...resource, cost: null }} />)
	expect(screen.queryByText(/^(Gratis|Delvis gratis|Koster penger)$/)).not.toBeInTheDocument()
})

test("the Lavterskel badge reads No referral in English", () => {
	render(
		<LanguageProvider lang="en">
			<ResourceCard resource={{ ...resource, isLowThreshold: true }} />
		</LanguageProvider>
	)
	expect(screen.getByText("No referral", { selector: ".badge" })).toBeInTheDocument()
})

test("data from before the new fields shows no new badge and no raw key", () => {
	// Review Focus 1: a cached export from before the deploy has none of the three fields.
	const { isLowThreshold: _badge, cost: _cost, costNote: _note, ...old } = resource
	withLang(<ResourceCard resource={old as ResourceDto} />)
	expect(
		screen.queryByText(/^(Lavterskel|Gratis|Delvis gratis|Koster penger)$/)
	).not.toBeInTheDocument()
	expect(screen.queryByText(/badge\./)).not.toBeInTheDocument()
})

test("card badges are the items of a list, so a screen reader reads each one in order", () => {
	withLang(
		<ResourceCard
			resource={{ ...resource, isLowThreshold: true, cost: "paid", costNote: "350 kr" }}
		/>
	)
	// A <p> with display: flex loses its paragraph role in Chromium, and NVDA skipped the badges.
	const badges = screen.getByRole("list")
	expect(
		within(badges)
			.getAllByRole("listitem")
			.map((el) => el.textContent)
	).toEqual(["Akutt", "Døgnåpent", "Lavterskel", "Koster penger"])
})

test("an old link is rewritten to its canonical URL once the catalog loads, keeping the entry's state", async () => {
	stubDataFiles({ resources: [resource], municipalities, categories: [] })
	window.history.pushState(
		{ idx: 4, scrollY: 120 },
		"",
		"/sok?category=lavterskeltilbud&municipality=1&national=yes"
	)
	const length = window.history.length
	render(<App />)
	await waitFor(() => expect(window.location.search).toBe("?municipality=3403&feature=lavterskel"))
	expect(window.history.length).toBe(length)
	expect(window.history.state).toMatchObject({ idx: 4, scrollY: 120 })
	const chips = await screen.findByRole("grid", { name: "Valgte filtre" })
	expect(within(chips).getByText("Hamar")).toBeInTheDocument()
})

test("search text the browser encoded differently is rewritten once, with no new entry", async () => {
	stubDataFiles({ resources: [resource], municipalities, categories: [] })
	window.history.pushState({ idx: 0 }, "", "/sok?search=krise%20hamar")
	const length = window.history.length
	render(<App />)
	await waitFor(() => expect(window.location.search).toBe("?search=krise+hamar"))
	expect(window.history.length).toBe(length)
})

test("an English old link stays English after the rewrite", async () => {
	stubDataFiles({ resources: [resource], municipalities, categories: [] })
	window.history.pushState({ idx: 0 }, "", "/en/sok?municipality=1")
	render(<App />)
	await waitFor(() =>
		expect(window.location.pathname + window.location.search).toBe("/en/sok?municipality=3403")
	)
})

test("a canonical URL is left alone", async () => {
	stubDataFiles({ resources: [resource], municipalities, categories: [] })
	window.history.pushState({ idx: 0 }, "", "/sok?municipality=3403")
	const replace = vi.spyOn(window.history, "replaceState")
	render(<App />)
	expect(await screen.findByText("Krisesenteret i Hamar")).toBeInTheDocument()
	// The router's own state merges pass no URL; the rewrite passes one.
	expect(replace.mock.calls.filter((call) => call.length > 2)).toEqual([])
})

test("with the catalog down, an old link stays exactly as typed", async () => {
	vi.stubGlobal(
		"fetch",
		vi.fn(async () => new Response("down", { status: 503 }))
	)
	window.history.pushState({ idx: 0 }, "", "/sok?municipality=1")
	render(<App />)
	expect(await screen.findByRole("heading", { name: "Noe gikk galt" })).toBeInTheDocument()
	expect(window.location.search).toBe("?municipality=1")
})

// Review Focus 1: Back restores the chip and the tick, because both read the URL.
test("Back after removing a chip brings the chip and its box back", async () => {
	stubDataFiles({ resources: [resource], municipalities, categories: [] })
	window.history.pushState(null, "", "/sok?municipality=3403&category=nodtjenester")
	const user = userEvent.setup()
	render(<App />)
	const chips = await screen.findByRole("grid", { name: "Valgte filtre" })
	await user.click(within(chips).getByRole("button", { name: "Fjern Nødtjenester" }))
	await waitFor(() => expect(window.location.search).toBe("?municipality=3403"))
	expect(screen.getByRole("checkbox", { name: /^Nødtjenester/ })).not.toBeChecked()
	act(() => window.history.back())
	await waitFor(() =>
		expect(window.location.search).toBe("?municipality=3403&category=nodtjenester")
	)
	await waitFor(() => expect(screen.getByRole("checkbox", { name: /^Nødtjenester/ })).toBeChecked())
	expect(
		within(screen.getByRole("grid", { name: "Valgte filtre" })).getByText("Nødtjenester")
	).toBeInTheDocument()
})

// Review Focus 2.
test("removing the last chip on an empty list puts focus on the empty state's heading", async () => {
	stubDataFiles({ resources: [resource], municipalities, categories: [] })
	window.history.pushState(null, "", "/sok?search=zzz&category=nodtjenester")
	const user = userEvent.setup()
	render(<App />)
	await screen.findByRole("heading", { level: 1, name: "Ingen treff" })
	await user.click(screen.getByRole("button", { name: "Fjern Nødtjenester" }))
	await waitFor(() =>
		expect(screen.getByRole("heading", { level: 1, name: "Ingen treff" })).toHaveFocus()
	)
	expect(document.body).not.toHaveFocus()
})

// Review Focus 4.
test("switching to English keeps the filters and shows English chips and options", async () => {
	stubDataFiles({ resources: [resource], municipalities, categories: [] })
	window.history.pushState(null, "", "/sok?category=nodtjenester&municipality=3403")
	const user = userEvent.setup()
	render(<App />)
	await screen.findByRole("grid", { name: "Valgte filtre" })
	await user.click(desktopTools().getByRole("link", { name: "English" }))
	await waitFor(() =>
		expect(window.location.pathname + window.location.search).toBe(
			"/en/sok?municipality=3403&category=nodtjenester"
		)
	)
	const chips = await screen.findByRole("grid", { name: "Selected filters" })
	expect(within(chips).getByText("Emergency services")).toBeInTheDocument()
	expect(within(chips).getByText("Hamar")).toBeInTheDocument()
	expect(screen.getByRole("checkbox", { name: /^Emergency services/ })).toBeChecked()
	expect(screen.getByRole("combobox", { name: "Place" })).toBeInTheDocument()
})

test("with the catalog down, only Søk and the error state show", async () => {
	vi.stubGlobal(
		"fetch",
		vi.fn(async () => new Response("down", { status: 503 }))
	)
	window.history.pushState({ idx: 0 }, "", "/sok")
	render(<App />)
	expect(await screen.findByRole("heading", { name: "Noe gikk galt" })).toBeInTheDocument()
	expect(
		screen.getByRole("searchbox", { name: "Søk etter tjeneste, kommune eller tema" })
	).toBeInTheDocument()
	expect(screen.queryByRole("combobox", { name: "Sted" })).not.toBeInTheDocument()
	expect(screen.queryAllByRole("radio")).toEqual([])
	expect(screen.queryAllByRole("checkbox")).toEqual([])
	expect(screen.queryByRole("button", { name: /^Flere filtre/ })).not.toBeInTheDocument()
	expect(screen.queryByRole("complementary", { name: "Filtre" })).not.toBeInTheDocument()
})

// Final review F1: when a filter change turns "Ingen treff" into a list, the empty state's
// heading unmounts. Focus must land on the new results heading, never on <body>.
const rus = { id: 4, slug: "rus", name: "Rus", isFallbackTranslation: false }

test.each([
	["removing the last chip", /^Fjern Rus/],
	["Nullstill alt", "Nullstill alt"],
	["the empty state's Fjern alle filtre", "Fjern alle filtre"],
])("%s on an empty list that then fills puts focus on the results heading", async (_, name) => {
	stubDataFiles({ resources: [resource], municipalities, categories: [rus] })
	window.history.pushState(null, "", "/sok?category=rus")
	const user = userEvent.setup()
	render(<App />)
	await screen.findByRole("heading", { level: 1, name: "Ingen treff" })
	await user.click(screen.getByRole("button", { name }))
	await waitFor(() =>
		expect(screen.getByRole("heading", { level: 1, name: "1 treff" })).toHaveFocus()
	)
	expect(document.body).not.toHaveFocus()
})

// Spec 2026-12-18: only Link opts into the same-URL arrival. A filter control that rebuilds the
// URL already shown must never pull focus to the heading or scroll the page.
test("a filter control that rebuilds the URL already shown keeps focus off the heading", async () => {
	stubCatalogAndResources()
	window.history.pushState(null, "", "/sok?national=only")
	const user = userEvent.setup()
	render(<App />)
	const heading = await screen.findByRole("heading", { level: 1, name: /treff$/ })
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	await user.type(screen.getByRole("combobox", { name: "Sted" }), "zzzz")
	await user.click(
		await screen.findByRole("button", { name: "Se nasjonale tjenester som gjelder hele landet" })
	)
	expect(window.location.search).toBe("?national=only")
	// Focus stays with the control: the button, or the Sted input if the popover closed on the
	// press (react-aria returns focus there).
	const place = screen.getByRole("combobox", { name: "Sted" })
	const button = screen.queryByRole("button", {
		name: "Se nasjonale tjenester som gjelder hele landet",
	})
	expect(document.activeElement === place || document.activeElement === button).toBe(true)
	expect(heading).not.toHaveFocus()
	expect(scrollTo).not.toHaveBeenCalled()
})
