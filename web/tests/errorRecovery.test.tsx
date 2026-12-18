import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, expect, test, vi } from "vitest"
import { App } from "../src/App.tsx"
import { ErrorState } from "../src/components/ErrorState.tsx"
import { LanguageProvider } from "../src/i18n/LanguageProvider.tsx"
import { makeResource, stubDataFiles } from "./stubData.ts"

afterEach(() => {
	vi.restoreAllMocks()
	window.history.replaceState(null, "", "/")
})

// Every request fails — the state the API's cold start or an outage puts the app in.
function stubApiDown() {
	return vi
		.spyOn(globalThis, "fetch")
		.mockImplementation(() => Promise.reject(new TypeError("Failed to fetch")))
}

test("error state carries only the Legevakt fallback as a tel link and a working retry", async () => {
	const onRetry = vi.fn()
	const user = userEvent.setup()
	render(
		<LanguageProvider lang="nb">
			<ErrorState onRetry={onRetry} />
		</LanguageProvider>
	)
	// The other national lines (110/112/113) already sit in the strip above every page —
	// repeating them here would be noise. Legevakt is the one number worth repeating.
	expect(screen.queryByRole("link", { name: /116 123/ })).not.toBeInTheDocument()
	expect(screen.getByRole("link", { name: /116 117/ })).toHaveAttribute("href", "tel:116117")
	expect(screen.queryByRole("link", { name: /116 111/ })).not.toBeInTheDocument()
	await user.click(screen.getByRole("button", { name: "Prøv igjen" }))
	expect(onRetry).toHaveBeenCalledTimes(1)
})

test("catalog and resources both failing shows one error state whose retry refetches", async () => {
	// Both hooks load the same JSON index now, so a failure fails them together and a retry
	// refetches the same one set of files, not two independent endpoints.
	const fetchMock = stubApiDown()
	const user = userEvent.setup()
	// "/" is the landing now, which loads no data — exercise the list at /sok instead.
	window.history.pushState(null, "", "/sok")
	render(<App />)
	await waitFor(() =>
		expect(screen.getAllByRole("heading", { name: "Noe gikk galt" })).toHaveLength(1)
	)
	const before = fetchMock.mock.calls.length
	await user.click(screen.getByRole("button", { name: "Prøv igjen" }))
	await waitFor(() => expect(fetchMock.mock.calls.length).toBeGreaterThan(before))
	const after = fetchMock.mock.calls.slice(before).map((call) => String(call[0]))
	expect(after.some((url) => url.includes("/data/municipalities.json"))).toBe(true)
	expect(after.some((url) => url.includes("/data/resources.nb.json"))).toBe(true)
})

// Retry removes the button that has focus. Once the page loads, its heading takes focus, so a
// keyboard or screen reader user isn't left on <body>.
test("a retry that succeeds moves focus to the page's heading", async () => {
	stubApiDown()
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	const user = userEvent.setup()
	window.history.pushState(null, "", "/resources/1")
	render(<App />)
	await screen.findByRole("heading", { name: "Noe gikk galt" })
	vi.mocked(globalThis.fetch).mockRestore()
	stubDataFiles({ resources: [makeResource({ id: 1, name: "NAV Hamar" })] })
	await user.click(screen.getByRole("button", { name: "Prøv igjen" }))
	const heading = await screen.findByRole("heading", { level: 1, name: "NAV Hamar" })
	await waitFor(() => expect(heading).toHaveFocus())
	// It starts from its top, as the arrival the failed load used up would have.
	expect(scrollTo).toHaveBeenLastCalledWith({ top: 0 })
})

test("a failed fetch is announced in the live region instead of leaving 'Laster …' standing", async () => {
	stubApiDown()
	// "/" is the landing now, which loads no data — exercise the list at /sok instead.
	window.history.pushState(null, "", "/sok")
	render(<App />)
	const region = document.querySelector("[data-live-announcer]")
	expect(region).not.toBeNull()
	await waitFor(() => expect(region).toHaveTextContent("Noe gikk galt"))
})

// A Retry that fails again shows the error a second time. The page goes through loading in
// between, so the arrival Retry asked for lands on the new error heading instead of waiting.
test.each(["/kommune/hamar", "/kommune"])(
	"a retry on %s that fails again focuses the error heading",
	async (path) => {
		const fetchMock = stubApiDown()
		vi.spyOn(window, "scrollTo").mockImplementation(() => {})
		const user = userEvent.setup()
		window.history.pushState(null, "", path)
		render(<App />)
		await screen.findByRole("heading", { name: "Noe gikk galt" })
		const before = fetchMock.mock.calls.length
		await user.click(screen.getByRole("button", { name: "Prøv igjen" }))
		await waitFor(() => expect(fetchMock.mock.calls.length).toBeGreaterThan(before))
		await waitFor(() =>
			expect(screen.getByRole("heading", { name: "Noe gikk galt" })).toHaveFocus()
		)
	}
)

// Back onto a detail or kommune page whose load fails, then a Retry that finds the id or slug
// gone. NotFoundState mounts with that Back's arrival; it must not take it as a new Back and
// focus the followed link.
test.each(["/resources/999", "/kommune/nope"])(
	"a retry after Back that ends on the not-found page at %s focuses its heading",
	async (path) => {
		vi.spyOn(window, "scrollTo").mockImplementation(() => {})
		stubApiDown()
		const user = userEvent.setup()
		window.history.replaceState({ idx: 0, href: "/sok" }, "", path)
		window.history.pushState({ idx: 1 }, "", "/om")
		render(<App />)
		await screen.findByRole("heading", { level: 1, name: "Om Varde og ansvar" })
		act(() => window.history.back())
		await screen.findByRole("heading", { name: "Noe gikk galt" })
		vi.mocked(globalThis.fetch).mockRestore()
		stubDataFiles({ resources: [makeResource({ id: 1, name: "NAV Hamar" })] })
		await user.click(screen.getByRole("button", { name: "Prøv igjen" }))
		const heading = await screen.findByRole("heading", { level: 1, name: "Fant ikke tjenesten" })
		await waitFor(() => expect(heading).toHaveFocus())
	}
)
