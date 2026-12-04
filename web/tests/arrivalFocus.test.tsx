import { act, render, screen } from "@testing-library/react"
import { type ReactNode, useState } from "react"
import { afterEach, expect, test, vi } from "vitest"
import { PageHead } from "../src/components/PageHead.tsx"
import { useArrivalFocus } from "../src/hooks/useArrivalFocus.ts"
import { LanguageProvider } from "../src/i18n/LanguageProvider.tsx"
import { ArrivalContext } from "../src/navigation.ts"
import { clearPress, notePress, takeDisabledPress } from "../src/services/returnFocus.ts"

// Controls a test adds outside the rendered tree (the header search box, a history button), removed
// even when an assertion fails so they never reach a later test.
const outside: HTMLElement[] = []
function addOutside<K extends keyof HTMLElementTagNameMap>(tag: K): HTMLElementTagNameMap[K] {
	const element = document.body.appendChild(document.createElement(tag))
	outside.push(element)
	return element
}

afterEach(() => {
	document.title = ""
	clearPress()
	vi.restoreAllMocks()
	for (const element of outside.splice(0)) element.remove()
})

function Probe({ arrival, ready }: { arrival: number; ready: boolean }) {
	const { ref } = useArrivalFocus<HTMLHeadingElement>(arrival, ready)
	return ready ? (
		<h1 ref={ref} tabIndex={-1}>
			Heading
		</h1>
	) : (
		<p>loading</p>
	)
}

test("first load never steals focus", () => {
	render(<Probe arrival={0} ready={true} />)
	expect(screen.getByRole("heading")).not.toHaveFocus()
})

test("an arrival focuses the heading once it is ready, and only once", () => {
	const { rerender } = render(<Probe arrival={1} ready={false} />)
	rerender(<Probe arrival={1} ready={true} />)
	expect(screen.getByRole("heading")).toHaveFocus()
	screen.getByRole("heading").blur()
	rerender(<Probe arrival={1} ready={true} />)
	expect(screen.getByRole("heading")).not.toHaveFocus()
})

// Arriving on a page must show the page from its top — the acute strip, header and (on /sok)
// the search box included. Scrolling the heading itself into view put all of that above the
// fold, so a category chip or the "Varde" link appeared to land mid-page. Only the pager
// (requestFocus) wants the results heading pinned to the top, because the pager sits far
// below it and the user just pressed a button down there.
test("an arrival scrolls the window to the top and focuses without a second scroll", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	const scrollIntoView = vi.spyOn(Element.prototype, "scrollIntoView")
	const { rerender } = render(<Probe arrival={1} ready={false} />)
	rerender(<Probe arrival={1} ready={true} />)
	expect(screen.getByRole("heading")).toHaveFocus()
	expect(scrollTo).toHaveBeenCalledWith({ top: 0 })
	expect(scrollIntoView).not.toHaveBeenCalled()
})

test("requestFocus scrolls the heading itself into view, not the window", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	const scrollIntoView = vi.spyOn(Element.prototype, "scrollIntoView")
	let request: () => void = () => {}
	function Pager({ ready }: { ready: boolean }) {
		const { ref, requestFocus } = useArrivalFocus<HTMLHeadingElement>(0, ready)
		request = requestFocus
		return ready ? (
			<h2 ref={ref} tabIndex={-1}>
				Results
			</h2>
		) : (
			<p>loading</p>
		)
	}
	const { rerender } = render(<Pager ready={true} />)
	act(() => request())
	rerender(<Pager ready={false} />)
	rerender(<Pager ready={true} />)
	expect(scrollIntoView).toHaveBeenCalledWith({ block: "start" })
	expect(scrollTo).not.toHaveBeenCalled()
})

test("requestFocus moves focus on the next ready render", () => {
	let request: () => void = () => {}
	function Pager({ ready }: { ready: boolean }) {
		const { ref, requestFocus } = useArrivalFocus<HTMLHeadingElement>(0, ready)
		request = requestFocus
		return ready ? (
			<h2 ref={ref} tabIndex={-1}>
				Results
			</h2>
		) : (
			<p>loading</p>
		)
	}
	const { rerender } = render(<Pager ready={true} />)
	act(() => request())
	rerender(<Pager ready={false} />)
	rerender(<Pager ready={true} />)
	expect(screen.getByRole("heading")).toHaveFocus()
})

test("a request that settles without becoming ready clears pending; a later unrelated ready render does not steal focus", () => {
	let request: () => void = () => {}
	function Pager({ ready, settled }: { ready: boolean; settled: boolean }) {
		const { ref, requestFocus } = useArrivalFocus<HTMLHeadingElement>(0, ready, settled)
		request = requestFocus
		return ready ? (
			<h2 ref={ref} tabIndex={-1}>
				Results
			</h2>
		) : (
			<p>loading</p>
		)
	}
	const { rerender } = render(<Pager ready={true} settled={true} />)
	act(() => request())
	// The request the pager triggered settles into an error (or an empty result) — it never
	// becomes ready, but it does settle. The pending flag must not survive that.
	rerender(<Pager ready={false} settled={true} />)
	// A later, unrelated load starts (e.g. the user typing a new search) and becomes ready.
	rerender(<Pager ready={false} settled={false} />)
	rerender(<Pager ready={true} settled={true} />)
	expect(screen.getByRole("heading")).not.toHaveFocus()
})

test("PageHead sets and updates the title", () => {
	const { rerender } = render(
		<LanguageProvider lang="nb">
			<PageHead title="Søk – Varde" description="d" path="/sok" />
		</LanguageProvider>
	)
	expect(document.title).toBe("Søk – Varde")
	rerender(
		<LanguageProvider lang="nb">
			<PageHead title="Varde" description="d" path="/sok" />
		</LanguageProvider>
	)
	expect(document.title).toBe("Varde")
})

function ReturnProbe({
	arrival,
	ready,
	via = "traverse",
	restore = 0,
	handled: handledAtMount = restore,
	settled,
	token,
	children,
}: {
	arrival: number
	ready: boolean
	settled?: boolean
	via?: "push" | "traverse"
	restore?: number
	// The last restore an earlier page saw. Defaults to `restore`: nothing was missed.
	handled?: number
	token?: unknown
	children?: ReactNode
}) {
	const [handled] = useState(() => ({ restore: handledAtMount }))
	return (
		<ArrivalContext.Provider value={{ via, restore, handled }}>
			<ReturnPage arrival={arrival} ready={ready} settled={settled} token={token}>
				{children}
			</ReturnPage>
		</ArrivalContext.Provider>
	)
}

function ReturnPage({
	arrival,
	ready,
	settled = ready,
	token,
	children,
}: {
	arrival: number
	ready: boolean
	settled?: boolean
	token?: unknown
	children?: ReactNode
}) {
	// No token given means the default (token === settled): a page with no content of its own
	// that changes on the same route.
	const { ref } = useArrivalFocus<HTMLHeadingElement>(arrival, ready, settled, token ?? settled)
	return (
		<>
			<h1 ref={ref} tabIndex={-1}>
				Treff
			</h1>
			{children}
		</>
	)
}

test("Back to another route scrolls to the saved spot and focuses the followed link", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0, scrollY: 480, href: "/resources/12" }, "", "/sok")
	render(
		<ReturnProbe arrival={1} ready={true}>
			<a href="/resources/12">NAV Hamar</a>
		</ReturnProbe>
	)
	expect(screen.getByRole("link", { name: "NAV Hamar" })).toHaveFocus()
	expect(scrollTo).toHaveBeenCalledWith({ top: 480, behavior: "instant" })
})

// The second press stays on the same route as the first lands on, so `arrival` does not move.
// It bumps `restore` while the return is still pending, on a page with its own token (the results
// list). The pending return must survive that and read the entry it ends on when the page is
// ready, not turn into a plain restore or read the entry current when it was set.
test("two quick presses keep the pending return and restore the entry you end on", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	const links = (
		<>
			<a href="/resources/1">Første</a>
			<a href="/resources/2">Andre</a>
		</>
	)
	window.history.replaceState({ idx: 1, scrollY: 100, href: "/resources/1" }, "", "/sok")
	const { rerender } = render(
		<ReturnProbe arrival={2} ready={false} restore={0} token={{ page: 1 }}>
			{links}
		</ReturnProbe>
	)
	window.history.replaceState({ idx: 0, scrollY: 900, href: "/resources/2" }, "", "/sok")
	rerender(
		<ReturnProbe arrival={2} ready={false} restore={1} token={{ page: 2 }}>
			{links}
		</ReturnProbe>
	)
	expect(scrollTo).not.toHaveBeenCalled()
	rerender(
		<ReturnProbe arrival={2} ready={true} restore={1} token={{ page: 3 }}>
			{links}
		</ReturnProbe>
	)
	expect(screen.getByRole("link", { name: "Andre" })).toHaveFocus()
	expect(scrollTo).toHaveBeenLastCalledWith({ top: 900, behavior: "instant" })
})

test("Back with no saved link, or a link inside a closed menu, arrives at the top and the heading", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0, scrollY: 480 }, "", "/")
	const noHref = render(
		<ReturnProbe arrival={1} ready={true}>
			<a href="/resources/12">NAV Hamar</a>
		</ReturnProbe>
	)
	expect(screen.getByRole("heading")).toHaveFocus()
	expect(scrollTo).toHaveBeenCalledWith({ top: 0 })
	noHref.unmount()
	scrollTo.mockClear()
	window.history.replaceState({ idx: 0, scrollY: 480, href: "/resources/12" }, "", "/")
	render(
		<ReturnProbe arrival={1} ready={true}>
			<div hidden>
				<a href="/resources/12">I menyen</a>
			</div>
		</ReturnProbe>
	)
	expect(screen.getByRole("heading")).toHaveFocus()
	expect(scrollTo).toHaveBeenCalledWith({ top: 0 })
})

test("a new navigation (push) keeps today's arrival even when the entry has a saved link", () => {
	vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 1, scrollY: 480, href: "/resources/12" }, "", "/sok")
	render(
		<ReturnProbe arrival={1} ready={true} via="push">
			<a href="/resources/12">NAV Hamar</a>
		</ReturnProbe>
	)
	expect(screen.getByRole("heading")).toHaveFocus()
})

test("a same-route restore on a page without its own token scrolls at once", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0, scrollY: 700 }, "", "/om")
	const { rerender } = render(<ReturnProbe arrival={0} ready={true} restore={0} />)
	expect(scrollTo).not.toHaveBeenCalled()
	rerender(<ReturnProbe arrival={0} ready={true} restore={1} />)
	expect(scrollTo).toHaveBeenCalledWith({ top: 700, behavior: "instant" })
	expect(screen.getByRole("heading")).not.toHaveFocus()
})

test("a same-route restore on a page with a token waits for that page's next answer", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0, scrollY: 700 }, "", "/sok")
	const first = { page: 1 }
	const { rerender } = render(<ReturnProbe arrival={0} ready={true} restore={0} token={first} />)
	rerender(<ReturnProbe arrival={0} ready={true} restore={1} token={first} />)
	expect(scrollTo).not.toHaveBeenCalled()
	rerender(<ReturnProbe arrival={0} ready={true} restore={1} token={{ page: 2 }} />)
	expect(scrollTo).toHaveBeenCalledWith({ top: 700, behavior: "instant" })
})

test("a page mounted after earlier restores does not replay them", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0, scrollY: 700 }, "", "/om")
	render(<ReturnProbe arrival={0} ready={true} restore={3} />)
	expect(scrollTo).not.toHaveBeenCalled()
})

// The chunk was still loading when Back or Forward stayed on the route: no page saw that
// restore, so the page restores it once it mounts.
test("a restore made while the page was loading is restored when the page mounts", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0, scrollY: 700 }, "", "/om")
	render(<ReturnProbe arrival={0} ready={true} restore={1} handled={0} />)
	expect(scrollTo).toHaveBeenCalledWith({ top: 700, behavior: "instant" })
	expect(screen.getByRole("heading")).not.toHaveFocus()
})

test("a push arrival outranks a restore made while the page was loading", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 1, scrollY: 700 }, "", "/om")
	render(<ReturnProbe arrival={1} ready={true} via="push" restore={1} handled={0} />)
	expect(scrollTo).toHaveBeenCalledWith({ top: 0 })
	expect(scrollTo).not.toHaveBeenCalledWith({ top: 700, behavior: "instant" })
	expect(screen.getByRole("heading")).toHaveFocus()
})

// A page whose data is still loading (a kommune page) has no heading and no layout yet.
test("a same-route restore on a page that is still loading waits until it settles", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0, scrollY: 700 }, "", "/kommune/hamar")
	const { rerender } = render(<ReturnProbe arrival={0} ready={false} restore={0} />)
	rerender(<ReturnProbe arrival={0} ready={false} restore={1} />)
	expect(scrollTo).not.toHaveBeenCalled()
	rerender(<ReturnProbe arrival={0} ready={true} restore={1} />)
	expect(scrollTo).toHaveBeenCalledWith({ top: 700, behavior: "instant" })
})

// A failed load settles without becoming ready. The parked restore runs then, so a later Retry
// that succeeds doesn't jump the page back to a spot the user has since left.
test("a restore parked while loading runs when the load fails, not after a later retry", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0, scrollY: 700 }, "", "/kommune/hamar")
	const { rerender } = render(<ReturnProbe arrival={0} ready={false} settled={false} restore={0} />)
	rerender(<ReturnProbe arrival={0} ready={false} settled={false} restore={1} />)
	rerender(<ReturnProbe arrival={0} ready={false} settled={true} restore={1} />)
	expect(scrollTo).toHaveBeenCalledTimes(1)
	rerender(<ReturnProbe arrival={0} ready={true} settled={true} restore={1} />)
	expect(scrollTo).toHaveBeenCalledTimes(1)
})

test("an arrival clears a press that is still waiting", () => {
	vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 1 }, "", "/om")
	const button = document.createElement("button")
	notePress(button)
	render(<ReturnProbe arrival={1} ready={true} via="push" />)
	button.disabled = true
	expect(takeDisabledPress()).toBeNull()
})

// The load failed: the page shows the error heading instead of its own. A Forward that disabled
// itself lands focus there, not on <body>.
test("a restore on a page that failed to load focuses the error heading", () => {
	vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 1 }, "", "/kommune/hamar")
	const errorPage = (
		<main>
			<h1 tabIndex={-1}>Noe gikk galt</h1>
		</main>
	)
	const { rerender } = render(
		<ReturnProbe arrival={0} ready={false} settled={true} restore={0}>
			{errorPage}
		</ReturnProbe>
	)
	const button = document.createElement("button")
	notePress(button)
	button.disabled = true
	rerender(
		<ReturnProbe arrival={0} ready={false} settled={true} restore={1}>
			{errorPage}
		</ReturnProbe>
	)
	expect(screen.getByRole("heading", { name: "Noe gikk galt" })).toHaveFocus()
})

test("a restore with no heading to focus leaves the press waiting", () => {
	vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 1 }, "", "/kommune/hamar")
	const { rerender } = render(<ReturnProbe arrival={0} ready={false} settled={true} restore={0} />)
	const button = document.createElement("button")
	notePress(button)
	button.disabled = true
	rerender(<ReturnProbe arrival={0} ready={false} settled={true} restore={1} />)
	expect(takeDisabledPress()).toBe(button)
})

// The page failed to load: the arrival lands on the error heading, not on <body>.
test("an arrival on a page that failed to load focuses the error heading", () => {
	vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 1 }, "", "/kommune/hamar")
	render(
		<ReturnProbe arrival={1} ready={false} settled={true} via="push">
			<main>
				<h1 tabIndex={-1}>Noe gikk galt</h1>
			</main>
		</ReturnProbe>
	)
	expect(screen.getByRole("heading", { name: "Noe gikk galt" })).toHaveFocus()
})

// A detail or kommune page that matches nothing shows NotFoundState, which has its own hook and
// gets the page's arrival when it mounts. The page's hook falls back to the same heading; it must
// leave that arrival to NotFoundState, or it overrides the return to the followed link.
function NotFoundChild({ arrival }: { arrival: number }) {
	const { ref } = useArrivalFocus<HTMLHeadingElement>(arrival, true)
	return (
		<main>
			<h1 ref={ref} tabIndex={-1}>
				Fant ikke siden
			</h1>
			<a href="/sok">Tilbake til søk</a>
		</main>
	)
}

type Stage = "loading" | "error" | "missing"
let retryMissing: () => void = () => {}
function MissingPage({ arrival, stage }: { arrival: number; stage: Stage }) {
	const { arriveAfterAnswer } = useArrivalFocus<HTMLHeadingElement>(
		arrival,
		false,
		stage !== "loading"
	)
	// As ResourceDetail and KommunePage do: after a Retry, NotFoundState gets no arrival.
	const [retried, setRetried] = useState(false)
	retryMissing = () => {
		arriveAfterAnswer()
		setRetried(true)
	}
	if (stage === "missing") return <NotFoundChild arrival={retried ? 0 : arrival} />
	if (stage === "error")
		return (
			<main>
				<h1 tabIndex={-1}>Noe gikk galt</h1>
			</main>
		)
	return <p>Laster</p>
}

function MissingProbe({
	arrival,
	stage,
	restore = 0,
}: {
	arrival: number
	stage: Stage
	restore?: number
}) {
	const [handled] = useState(() => ({ restore: 0 }))
	return (
		<ArrivalContext.Provider value={{ via: "traverse", restore, handled }}>
			<MissingPage arrival={arrival} stage={stage} />
		</ArrivalContext.Provider>
	)
}

test("Back to a page that turns out missing returns to the followed link on the not-found page", () => {
	vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0, scrollY: 0, href: "/sok" }, "", "/resources/999")
	const { rerender } = render(<MissingProbe arrival={1} stage="loading" />)
	rerender(<MissingProbe arrival={1} stage="missing" />)
	expect(screen.getByRole("link", { name: "Tilbake til søk" })).toHaveFocus()
})

// A direct load has no arrival, so NotFoundState does nothing at mount. A Retry that ends on it
// still lands focus on its heading through the page's own hook.
test("a retry on a direct load that ends on the not-found page focuses its heading", () => {
	vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0 }, "", "/resources/999")
	const { rerender } = render(<MissingProbe arrival={0} stage="loading" />)
	act(() => retryMissing())
	rerender(<MissingProbe arrival={0} stage="missing" />)
	expect(screen.getByRole("heading", { name: "Fant ikke siden" })).toHaveFocus()
})

// Back onto a page whose load failed, then a Retry that ends on the not-found page. After a Retry
// the page gives NotFoundState no arrival, so it can't replay that Back, and the Retry starts
// the page from its top with the heading focused, as it promises.
test("a retry after Back that ends on the not-found page starts from the top at its heading", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0, scrollY: 480, href: "/sok" }, "", "/resources/999")
	const { rerender } = render(<MissingProbe arrival={1} stage="error" />)
	expect(screen.getByRole("heading", { name: "Noe gikk galt" })).toHaveFocus()
	act(() => retryMissing())
	rerender(<MissingProbe arrival={1} stage="loading" />)
	rerender(<MissingProbe arrival={1} stage="missing" />)
	expect(screen.getByRole("heading", { name: "Fant ikke siden" })).toHaveFocus()
	expect(scrollTo).toHaveBeenLastCalledWith({ top: 0 })
})

// A Retry outranks a same-route Back or Forward made while it loads, as a route arrival does:
// the page still starts from its top at the heading.
test("a restore made while a retry loads does not replace the retry", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0, scrollY: 480 }, "", "/resources/999")
	const { rerender } = render(<MissingProbe arrival={0} stage="error" />)
	act(() => retryMissing())
	rerender(<MissingProbe arrival={0} stage="loading" restore={1} />)
	rerender(<MissingProbe arrival={0} stage="missing" restore={1} />)
	expect(screen.getByRole("heading", { name: "Fant ikke siden" })).toHaveFocus()
	expect(scrollTo).toHaveBeenLastCalledWith({ top: 0 })
})

// A user who moves on while a Retry loads (tabs to the header search box) keeps their focus, and
// the page doesn't scroll to its top either: that would carry the control they moved to out of
// view.
test("a retry that lands after the user moved focus leaves focus and scroll alone", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0 }, "", "/resources/999")
	const search = addOutside("input")
	const { rerender } = render(<MissingProbe arrival={0} stage="error" />)
	act(() => retryMissing())
	rerender(<MissingProbe arrival={0} stage="loading" />)
	search.focus()
	rerender(<MissingProbe arrival={0} stage="missing" />)
	expect(search).toHaveFocus()
	expect(scrollTo).not.toHaveBeenCalled()
})

// A same-route Back pressed while a Retry loads can disable the history button that has focus
// (the end of the stack); Chromium moves focus to <body> a moment later. The Retry outranks that
// restore and takes the press with it, so nothing else moves focus off the button: the Retry
// still lands it on the heading, from the top.
test("a retry that lands while focus sits on a disabled history button still takes focus", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0, scrollY: 480 }, "", "/resources/999")
	const back = addOutside("button")
	const { rerender } = render(<MissingProbe arrival={0} stage="error" />)
	act(() => retryMissing())
	rerender(<MissingProbe arrival={0} stage="loading" />)
	back.focus()
	notePress(back)
	back.disabled = true
	rerender(<MissingProbe arrival={0} stage="loading" restore={1} />)
	rerender(<MissingProbe arrival={0} stage="missing" restore={1} />)
	expect(screen.getByRole("heading", { name: "Fant ikke siden" })).toHaveFocus()
	expect(scrollTo).toHaveBeenLastCalledWith({ top: 0 })
	expect(takeDisabledPress()).toBeNull()
})

// The same Back with history left keeps its button enabled, so focus stays on it for another
// press. The Retry dropped that restore's saved scroll, so the page still starts from its top
// rather than wherever it happened to be.
test("a retry that outranked a Back leaves focus on the enabled button and starts from the top", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0, scrollY: 480 }, "", "/resources/999")
	const back = addOutside("button")
	const { rerender } = render(<MissingProbe arrival={0} stage="error" />)
	act(() => retryMissing())
	rerender(<MissingProbe arrival={0} stage="loading" />)
	back.focus()
	notePress(back)
	rerender(<MissingProbe arrival={0} stage="loading" restore={1} />)
	rerender(<MissingProbe arrival={0} stage="missing" restore={1} />)
	expect(back).toHaveFocus()
	expect(scrollTo).toHaveBeenLastCalledWith({ top: 0 })
})

// After a Back the Retry outranked, a user who moves on to another control keeps it in view: the
// page starts from its top only while focus stays on the button that was pressed.
test("a retry that outranked a Back leaves the scroll alone once the user moved on", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0, scrollY: 480 }, "", "/resources/999")
	const back = addOutside("button")
	const footerInput = addOutside("input")
	const { rerender } = render(<MissingProbe arrival={0} stage="error" />)
	act(() => retryMissing())
	rerender(<MissingProbe arrival={0} stage="loading" />)
	back.focus()
	notePress(back)
	rerender(<MissingProbe arrival={0} stage="loading" restore={1} />)
	footerInput.focus()
	rerender(<MissingProbe arrival={0} stage="missing" restore={1} />)
	expect(footerInput).toHaveFocus()
	expect(scrollTo).not.toHaveBeenCalled()
})

// A Back made by a browser gesture (Alt+Left) while a Retry loads, with focus on a control lower
// down, leaves that control in view: only the pressed in-app history button earns the top.
test("a retry that outranked a gesture's Back leaves the focused control's scroll alone", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0, scrollY: 480 }, "", "/resources/999")
	const back = addOutside("button")
	const footerInput = addOutside("input")
	const { rerender } = render(<MissingProbe arrival={0} stage="error" />)
	act(() => retryMissing())
	rerender(<MissingProbe arrival={0} stage="loading" />)
	notePress(back)
	footerInput.focus()
	rerender(<MissingProbe arrival={0} stage="loading" restore={1} />)
	rerender(<MissingProbe arrival={0} stage="missing" restore={1} />)
	expect(footerInput).toHaveFocus()
	expect(scrollTo).not.toHaveBeenCalled()
})

// A Retry that fails again settles and spends the Back it outranked. The next Retry belongs to a
// new wait: with focus still on the history button (Safari doesn't focus a clicked Retry), it
// keeps focus and scroll where they are.
test("a restore dropped for a retry that failed again does not scroll the next one", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0, scrollY: 480 }, "", "/resources/999")
	const back = addOutside("button")
	const { rerender } = render(<MissingProbe arrival={0} stage="error" />)
	act(() => retryMissing())
	rerender(<MissingProbe arrival={0} stage="loading" />)
	back.focus()
	notePress(back)
	rerender(<MissingProbe arrival={0} stage="loading" restore={1} />)
	rerender(<MissingProbe arrival={0} stage="error" restore={1} />)
	expect(back).toHaveFocus()
	expect(scrollTo).toHaveBeenCalledTimes(1)
	expect(scrollTo).toHaveBeenLastCalledWith({ top: 0 })
	act(() => retryMissing())
	rerender(<MissingProbe arrival={0} stage="loading" restore={1} />)
	rerender(<MissingProbe arrival={0} stage="missing" restore={1} />)
	expect(back).toHaveFocus()
	expect(scrollTo).toHaveBeenCalledTimes(1)
})

// Focus left on a control that was disabled while a Retry loaded falls to <body> a moment later
// in Chromium, so the Retry takes it.
test("a retry that lands while focus sits on a disabled control still takes focus", () => {
	const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0 }, "", "/resources/999")
	const control = addOutside("button")
	const { rerender } = render(<MissingProbe arrival={0} stage="error" />)
	act(() => retryMissing())
	rerender(<MissingProbe arrival={0} stage="loading" />)
	control.focus()
	control.disabled = true
	rerender(<MissingProbe arrival={0} stage="missing" />)
	expect(screen.getByRole("heading", { name: "Fant ikke siden" })).toHaveFocus()
	expect(scrollTo).toHaveBeenLastCalledWith({ top: 0 })
})

// Firefox and Safari keep focus on a control that was hidden (an item in a panel that closed).
// That focus is lost, so the Retry takes it.
test("a retry that lands while focus sits on a hidden control still takes focus", () => {
	vi.spyOn(window, "scrollTo").mockImplementation(() => {})
	window.history.replaceState({ idx: 0 }, "", "/resources/999")
	const panel = addOutside("div")
	const item = panel.appendChild(document.createElement("button"))
	const { rerender } = render(<MissingProbe arrival={0} stage="error" />)
	act(() => retryMissing())
	rerender(<MissingProbe arrival={0} stage="loading" />)
	item.focus()
	panel.hidden = true
	rerender(<MissingProbe arrival={0} stage="missing" />)
	expect(screen.getByRole("heading", { name: "Fant ikke siden" })).toHaveFocus()
})

// Retry on /sok removes the button with focus and asks the answer to take it. A user who moves
// on before the answer lands (types in the search box) keeps their focus.
test("an answer asked to take focus leaves it where the user moved it meanwhile", () => {
	let focusAfter: () => void = () => {}
	function Results({ ready }: { ready: boolean }) {
		const { ref, focusAfterAnswer } = useArrivalFocus<HTMLHeadingElement>(0, ready)
		focusAfter = focusAfterAnswer
		return (
			<>
				<input aria-label="Søk" />
				{ready ? (
					<h2 ref={ref} tabIndex={-1}>
						Treff
					</h2>
				) : (
					<p>Laster</p>
				)}
			</>
		)
	}
	const { rerender } = render(<Results ready={true} />)
	act(() => focusAfter())
	rerender(<Results ready={false} />)
	screen.getByRole("textbox", { name: "Søk" }).focus()
	rerender(<Results ready={true} />)
	expect(screen.getByRole("textbox", { name: "Søk" })).toHaveFocus()
})

// Focus on a control that has just been disabled (a history button at the end of its stack) is
// about to fall to <body>, so the answer still takes it.
test("an answer asked to take focus picks it up from a disabled button", () => {
	let focusAfter: () => void = () => {}
	function Results({ ready }: { ready: boolean }) {
		const { ref, focusAfterAnswer } = useArrivalFocus<HTMLHeadingElement>(0, ready)
		focusAfter = focusAfterAnswer
		return ready ? (
			<h2 ref={ref} tabIndex={-1}>
				Treff
			</h2>
		) : (
			<p>Laster</p>
		)
	}
	const back = addOutside("button")
	const { rerender } = render(<Results ready={true} />)
	act(() => focusAfter())
	rerender(<Results ready={false} />)
	back.focus()
	back.disabled = true
	rerender(<Results ready={true} />)
	expect(screen.getByRole("heading", { name: "Treff" })).toHaveFocus()
})
