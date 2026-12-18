import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"
import { App } from "../src/App.tsx"
import { clearPress } from "../src/services/returnFocus.ts"

// The About page chunk loads only when the test opens this gate, so Back and Forward can run
// while the loading fallback is on screen. Its own file, because the mock covers every test here.
// The gate opens once and the chunk then stays loaded, so it serves exactly one test.
const gate = vi.hoisted(() => {
	let open = () => {}
	const opened = new Promise<void>((resolve) => {
		open = resolve
	})
	return { opened, open }
})

vi.mock("../src/components/AboutPage.tsx", async (importOriginal) => {
	await gate.opened
	return importOriginal()
})

afterEach(() => {
	// A press waits for its button to be disabled; don't let one reach the next test.
	clearPress()
	// A failed step before the test opens the gate would otherwise hang on the import.
	gate.open()
	vi.restoreAllMocks()
	window.history.replaceState(null, "", "/")
})

// A same-route Forward pressed before the lazy page mounts disables the button that has focus.
// No page was there to restore focus, so once the page mounts its heading takes it, not <body>.
test("Forward pressed while the page chunk loads moves focus to the heading once the page mounts", async () => {
	vi.spyOn(globalThis, "fetch").mockImplementation(() => new Promise(() => {}))
	window.history.replaceState(null, "", "/om")
	render(<App />)
	const [, forward] = screen.getAllByRole("button", { name: "Fremover" })
	if (!forward) throw new Error("missing Forward button")
	// A fragment link makes a second entry on the same route; Back then leaves it ahead.
	fireEvent.click(screen.getByRole("link", { name: "Hopp til innhold" }))
	await waitFor(() => expect(window.location.hash).toBe("#main"))
	act(() => window.history.back())
	await waitFor(() => expect(window.location.hash).toBe(""))
	await waitFor(() => expect(forward).toBeEnabled())
	forward.focus()
	fireEvent.click(forward)
	await waitFor(() => expect(forward).toBeDisabled())
	expect(screen.queryByRole("heading", { level: 1, name: "Om Varde og ansvar" })).toBeNull()
	// Chromium moves focus off a button that has just become disabled; jsdom does not.
	forward.blur()
	gate.open()
	const heading = await screen.findByRole("heading", { level: 1, name: "Om Varde og ansvar" })
	await waitFor(() => expect(heading).toHaveFocus())
})
