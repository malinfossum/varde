import { act, renderHook } from "@testing-library/react"
import { useEffect } from "react"
import { afterEach, expect, test, vi } from "vitest"
import { useUrlState } from "../src/hooks/useUrlState.ts"
import { notePress, takeDisabledPress } from "../src/services/returnFocus.ts"

// jsdom's scrollY is a plain writable property; tests set it and this puts it back.
const setScrollY = (y: number) =>
	Object.defineProperty(window, "scrollY", { value: y, configurable: true, writable: true })

afterEach(() => {
	vi.restoreAllMocks()
	setScrollY(0)
})

const popTo = (state: unknown, url: string) =>
	act(() => {
		window.history.replaceState(state, "", url)
		window.dispatchEvent(new PopStateEvent("popstate", { state }))
	})

// The list route lives at /sok now (was "/" before this task) — a filter navigation targets
// /sok directly rather than relying on the legacy-redirect coincidence.
test("push navigation grows history, replace navigation does not", () => {
	window.history.pushState(null, "", "/sok")
	const { result } = renderHook(() => useUrlState())

	const lengthBeforePush = window.history.length
	act(() => {
		result.current.navigate("/sok", "?search=a")
	})
	expect(window.history.length).toBe(lengthBeforePush + 1)

	const lengthBeforeReplace = window.history.length
	act(() => {
		result.current.navigate("/sok", "?search=ab", { replace: true })
	})
	expect(window.history.length).toBe(lengthBeforeReplace)
	expect(window.location.search).toBe("?search=ab")
})

test("/?lang=en stays on the landing", () => {
	window.history.pushState(null, "", "/?lang=en")
	const { result } = renderHook(() => useUrlState())
	expect(window.location.pathname).toBe("/")
	expect(result.current.route).toEqual({ kind: "landing" })
})

test("arrival increments on route changes only, and leaving /sok records from=sok", () => {
	window.history.pushState(null, "", "/sok")
	const { result } = renderHook(() => useUrlState())
	expect(result.current.arrival).toBe(0)
	act(() => result.current.navigate("/sok", "?search=rus"))
	expect(result.current.arrival).toBe(0) // filter change, same route
	act(() => result.current.navigate("/resources/12", ""))
	expect(result.current.arrival).toBe(1)
	expect(window.history.state).toMatchObject({ from: "sok", idx: 2 })
	act(() => result.current.navigate("/", ""))
	expect(result.current.arrival).toBe(2)
	expect(window.history.state).not.toHaveProperty("from")
})

test("arrival treats same-slug kommune navigation as the same route", () => {
	window.history.pushState(null, "", "/kommune/hamar")
	const { result } = renderHook(() => useUrlState())
	expect(result.current.arrival).toBe(0)
	act(() => result.current.navigate("/kommune/hamar", "?search=rus"))
	expect(result.current.arrival).toBe(0) // same kommune, filter change only
	act(() => result.current.navigate("/kommune/gjovik", ""))
	expect(result.current.arrival).toBe(1) // different kommune slug
})

test("lang reflects the path prefix, and navigate prefixes with the current language unless told otherwise", () => {
	window.history.pushState(null, "", "/en/sok")
	const { result } = renderHook(() => useUrlState())
	expect(result.current.lang).toBe("en")
	act(() => result.current.navigate("/resources/9", ""))
	expect(window.location.pathname).toBe("/en/resources/9")
	expect(result.current.lang).toBe("en")
	act(() => result.current.navigate("/", "", { lang: "nb" }))
	expect(window.location.pathname).toBe("/")
	expect(result.current.lang).toBe("nb")
})

test("the router restores scroll itself, and a load without router state becomes entry 0", () => {
	window.history.replaceState({ from: "sok" }, "", "/resources/12")
	renderHook(() => useUrlState())
	expect(window.history.scrollRestoration).toBe("manual")
	expect(window.history.state).toEqual({ from: "sok", idx: 0 })
})

test("scroll restoration is the browser's while the page is hidden, and manual again on return", () => {
	window.history.replaceState(null, "", "/om")
	renderHook(() => useUrlState())
	window.dispatchEvent(new PageTransitionEvent("pagehide"))
	expect(window.history.scrollRestoration).toBe("auto")
	window.dispatchEvent(new PageTransitionEvent("pageshow"))
	expect(window.history.scrollRestoration).toBe("manual")
})

test("a same-page fragment link saves scrollY on the entry it leaves; other links do not", () => {
	window.history.replaceState({ from: "sok", idx: 3 }, "", "/om")
	renderHook(() => useUrlState())
	setScrollY(900)
	const replace = vi.spyOn(window.history, "replaceState")
	const link = (href: string) => {
		const a = document.createElement("a")
		a.href = href
		a.append(Object.assign(document.createElement("span"), { textContent: "Meld feil" }))
		a.addEventListener("click", (event) => event.preventDefault())
		document.body.append(a)
		return a
	}
	const other = link("/sok#main")
	other.querySelector("span")?.click()
	expect(replace).not.toHaveBeenCalled()
	link("/om#meld-feil").querySelector("span")?.click()
	expect(replace).toHaveBeenCalledWith({ from: "sok", idx: 3, scrollY: 900 }, "")
	document.body.replaceChildren()
})

test("a push saves scrollY and the followed link on the entry it leaves, then writes idx", () => {
	window.history.replaceState(null, "", "/sok")
	const { result } = renderHook(() => useUrlState())
	setScrollY(640)
	const replace = vi.spyOn(window.history, "replaceState")
	act(() => result.current.navigate("/resources/12", "", { href: "/resources/12", occurrence: 1 }))
	expect(replace).toHaveBeenCalledWith(
		{ idx: 0, scrollY: 640, href: "/resources/12", occurrence: 1 },
		""
	)
	expect(window.history.state).toEqual({ from: "sok", idx: 1 })
})

test("a navigation without a link saves no href and clears one saved earlier", () => {
	window.history.replaceState({ idx: 0, href: "/old", occurrence: 1 }, "", "/resources/12")
	const { result } = renderHook(() => useUrlState())
	const replace = vi.spyOn(window.history, "replaceState")
	act(() => result.current.navigate("/", ""))
	expect(replace).toHaveBeenCalledWith({ idx: 0, scrollY: 0 }, "")
})

// Typing in the /sok search box replaces the entry, so the results change under a saved link. Which
// occurrence it was belongs to the old results; the href stays, as before #211.
test("a replace clears the followed link's occurrence and keeps its href", () => {
	window.history.replaceState({ idx: 1, href: "/kommune/oslo", occurrence: 2 }, "", "/sok?search=a")
	const { result } = renderHook(() => useUrlState())
	act(() => result.current.navigate("/sok", "?search=ab", { replace: true }))
	expect(window.history.state).toEqual({ idx: 1, href: "/kommune/oslo" })
})

test("saving the focus values keeps from: sok and idx", () => {
	window.history.replaceState({ from: "sok", idx: 4 }, "", "/resources/12")
	const { result } = renderHook(() => useUrlState())
	const replace = vi.spyOn(window.history, "replaceState")
	act(() => result.current.navigate("/", ""))
	expect(replace).toHaveBeenCalledWith({ from: "sok", idx: 4, scrollY: 0 }, "")
})

test("a replace navigation keeps idx and the saved values", () => {
	window.history.replaceState({ idx: 2, scrollY: 300, href: "/resources/9" }, "", "/sok?search=a")
	const { result } = renderHook(() => useUrlState())
	act(() => result.current.navigate("/sok", "?search=ab", { replace: true }))
	expect(window.history.state).toEqual({ idx: 2, scrollY: 300, href: "/resources/9" })
})

test("subscribers hear every push and every traversal", () => {
	window.history.replaceState(null, "", "/sok")
	const { result } = renderHook(() => useUrlState())
	const listener = vi.fn()
	const unsubscribe = result.current.historyEvents.subscribe(listener)
	act(() => result.current.navigate("/resources/12", ""))
	expect(listener).toHaveBeenCalledTimes(1)
	popTo({ idx: 0 }, "/sok")
	expect(listener).toHaveBeenCalledTimes(2)
	unsubscribe()
	act(() => result.current.navigate("/om", ""))
	expect(listener).toHaveBeenCalledTimes(2)
})

test("a traversal to another route is an arrival via traverse; on the same route it is a restore", () => {
	window.history.replaceState(null, "", "/sok")
	const { result } = renderHook(() => useUrlState())
	act(() => result.current.navigate("/sok", "?category=rus"))
	act(() => result.current.navigate("/resources/12", ""))
	expect(result.current).toMatchObject({ arrival: 1, via: "push", restore: 0 })
	popTo({ idx: 1 }, "/sok?category=rus")
	expect(result.current).toMatchObject({ arrival: 2, via: "traverse", restore: 0 })
	popTo({ idx: 0 }, "/sok")
	expect(result.current).toMatchObject({ arrival: 2, via: "traverse", restore: 1 })
})

// A page still loading after a push reads `via` when it mounts. A Back on the same route in the
// meantime must not turn that push into a return.
test("a same-route traversal keeps the via of the route change before it", () => {
	window.history.replaceState(null, "", "/")
	const { result } = renderHook(() => useUrlState())
	act(() => result.current.navigate("/om", ""))
	popTo({ idx: 1 }, "/om")
	expect(result.current).toMatchObject({ arrival: 1, via: "push", restore: 1 })
})

test("any navigation clears a press that is still waiting, a replace too", () => {
	window.history.replaceState(null, "", "/sok")
	const { result } = renderHook(() => useUrlState())
	const button = document.createElement("button")
	notePress(button)
	act(() => result.current.navigate("/sok", "?search=a", { replace: true }))
	button.disabled = true
	expect(takeDisabledPress()).toBeNull()
	notePress(button)
	act(() => result.current.navigate("/om", ""))
	expect(takeDisabledPress()).toBeNull()
})

// The skip link makes a new entry without the router and drops the ones ahead.
test("a same-page fragment link clears a press that is still waiting", () => {
	window.history.replaceState(null, "", "/om")
	renderHook(() => useUrlState())
	const link = document.createElement("a")
	link.href = "#main"
	document.body.append(link)
	const button = document.createElement("button")
	notePress(button)
	link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }))
	link.remove()
	button.disabled = true
	expect(takeDisabledPress()).toBeNull()
})

test("without the Navigation API the counter follows pushes and traversals", () => {
	window.history.replaceState(null, "", "/")
	const { result } = renderHook(() => useUrlState())
	const status = () => result.current.historyEvents.counter.status()
	expect(status()).toEqual({ canGoBack: false, canGoForward: false })
	act(() => result.current.navigate("/om", ""))
	expect(status()).toEqual({ canGoBack: true, canGoForward: false })
	popTo({ idx: 0 }, "/")
	expect(status()).toEqual({ canGoBack: false, canGoForward: true })
	act(() => result.current.navigate("/sok", ""))
	expect(status()).toEqual({ canGoBack: true, canGoForward: false })
})

test("an entry with no state reached by popstate or hashchange (a fragment link) gets the next idx", () => {
	window.history.replaceState(null, "", "/om")
	const { result } = renderHook(() => useUrlState())
	popTo(null, "/om#meld-feil")
	expect(window.history.state).toEqual({ idx: 1 })
	act(() => {
		window.history.replaceState(null, "", "/om#main")
		window.dispatchEvent(new HashChangeEvent("hashchange"))
	})
	expect(window.history.state).toEqual({ idx: 2 })
	expect(result.current.historyEvents.counter.status()).toEqual({
		canGoBack: true,
		canGoForward: false,
	})
})

// Spec 2026-12-18 (Pressing a link to the page you are on). Each test starts from a traversal
// so `via` is "traverse" and the flip to "push" can fail.
test("a same-URL press with sameUrl arrive adds no entry and is an arrival by push", () => {
	window.history.replaceState(null, "", "/")
	const { result } = renderHook(() => useUrlState())
	act(() => result.current.navigate("/om", ""))
	popTo({ idx: 0 }, "/")
	popTo({ idx: 1 }, "/om")
	expect(result.current).toMatchObject({ via: "traverse" })
	const arrival = result.current.arrival
	const length = window.history.length
	const state = structuredClone(window.history.state)
	act(() => result.current.navigate("/om", "", { href: "/om", sameUrl: "arrive" }))
	expect(window.history.length).toBe(length)
	expect(window.history.state).toEqual(state)
	expect(result.current.arrival).toBe(arrival + 1)
	expect(result.current.via).toBe("push")
	expect(window.location.pathname).toBe("/om")
})

test("a query in another encoding or order still counts as the page shown", () => {
	window.history.replaceState(null, "", "/sok?search=a+b&category=rus&category=bolig")
	const { result } = renderHook(() => useUrlState())
	const length = window.history.length
	act(() =>
		result.current.navigate("/sok", "?category=bolig&category=rus&search=a%20b", {
			sameUrl: "arrive",
		})
	)
	expect(window.history.length).toBe(length)
	expect(result.current.arrival).toBe(1)
})

test("a same-URL press drops a hash in the address and keeps the entry's state", () => {
	window.history.replaceState({ idx: 4, scrollY: 300 }, "", "/personvern#slett-historikk")
	const { result } = renderHook(() => useUrlState())
	act(() => result.current.navigate("/personvern", "", { sameUrl: "arrive" }))
	expect(window.location.hash).toBe("")
	expect(window.location.pathname).toBe("/personvern")
	expect(window.history.state).toEqual({ idx: 4, scrollY: 300 })
	expect(result.current.arrival).toBe(1)
})

// A query the parser throws away (an unknown category, a tracking param) still shows the same
// page, so the press is an arrival in place; the address takes the link's clean URL, as a push did.
test("a same-URL press replaces a query the parser ignores with the link's URL", () => {
	window.history.replaceState({ idx: 2 }, "", "/sok?category=bogus&utm_source=x")
	const { result } = renderHook(() => useUrlState())
	const length = window.history.length
	act(() => result.current.navigate("/sok", "", { sameUrl: "arrive" }))
	expect(window.history.length).toBe(length)
	expect(window.location.pathname + window.location.search).toBe("/sok")
	expect(window.history.state).toEqual({ idx: 2 })
	expect(result.current.arrival).toBe(1)
})

// The same-page arrival waits in a transition. A move to another page that commits first wins:
// the page moved to sees one arrival, not a second one when the waiting arrival lands.
test("a navigation before a pending same-page arrival lands gives the new page one arrival", () => {
	window.history.replaceState(null, "", "/om")
	const committed: string[] = []
	const { result } = renderHook(() => {
		const state = useUrlState()
		useEffect(() => {
			committed.push(`${state.route.kind}:${state.arrival}`)
		})
		return state
	})
	act(() => {
		result.current.navigate("/om", "", { sameUrl: "arrive" })
		result.current.navigate("/kommune", "")
	})
	const onKommune = new Set(committed.filter((c) => c.startsWith("kommuneIndex:")))
	expect(onKommune.size).toBe(1)
	expect(result.current.route).toEqual({ kind: "kommuneIndex" })
})

// Filters only mean something on /sok. Elsewhere a filter-shaped query (a shared /om?search=x)
// is ignored like any other, so the press is an arrival in place and the address is cleaned.
test("a same-URL press off /sok ignores a filter-shaped query", () => {
	window.history.replaceState({ idx: 1 }, "", "/om?search=rus&page=2")
	const { result } = renderHook(() => useUrlState())
	const length = window.history.length
	act(() => result.current.navigate("/om", "", { sameUrl: "arrive" }))
	expect(window.history.length).toBe(length)
	expect(window.location.pathname + window.location.search).toBe("/om")
	expect(result.current.arrival).toBe(1)
})

test("without sameUrl a navigate to the current URL is no arrival", () => {
	window.history.replaceState(null, "", "/om")
	const { result } = renderHook(() => useUrlState())
	act(() => result.current.navigate("/om", ""))
	expect(result.current.arrival).toBe(0)
})

test("with sameUrl a filter change on the same route still pushes without an arrival", () => {
	window.history.replaceState(null, "", "/sok")
	const { result } = renderHook(() => useUrlState())
	const length = window.history.length
	act(() => result.current.navigate("/sok", "?category=rus", { sameUrl: "arrive" }))
	expect(window.history.length).toBe(length + 1)
	expect(result.current.arrival).toBe(0)
})

// Review Focus 1: the same path in the other language is a language switch.
test("with sameUrl another language is another page", () => {
	window.history.replaceState(null, "", "/en/om")
	const { result } = renderHook(() => useUrlState())
	const length = window.history.length
	act(() => result.current.navigate("/om", "", { lang: "nb", sameUrl: "arrive" }))
	expect(window.history.length).toBe(length + 1)
	expect(window.location.pathname).toBe("/om")
	expect(result.current.lang).toBe("nb")
})
