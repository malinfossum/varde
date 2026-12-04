import { type RefObject, useEffect, useRef } from "react"
import { useArrival } from "../navigation.ts"
import {
	clearPress,
	isPressed,
	isVisible,
	restoreSameRoute,
	returnToLink,
	takeDisabledPress,
} from "../services/returnFocus.ts"

// Every heading a ready hook holds. A page that settled without its content falls back to the
// focusable <h1> on screen; when that is another hook's heading (NotFoundState's, inside a detail
// or kommune page), that hook mounted with the same route arrival and handled it first. A ready
// page always finds its own heading, so only a fallback can ever meet another hook's.
const ownHeadings = new WeakSet<HTMLElement>()

// Focus the user moved while an answer loaded. Focus on <body> fell there with the control that
// asked for the answer. A disabled control (a history button at the end of its stack) counts as
// lost too: Chromium moves its focus to <body> a moment later, and the press that would have
// picked it up is cleared by the answer that runs this check. So does a hidden one (an item in
// a panel that closed): Firefox and Safari keep focus on it.
function focusMoved(): boolean {
	const active = document.activeElement
	return !!active && active !== document.body && !active.matches(":disabled") && isVisible(active)
}

// Moves focus to a page's heading after a route change (arrival > 0) once the page is ready,
// and on demand (requestFocus) for the pager. Scroll first, then focus without a second
// scroll: focus() alone centers the element in Chromium.
//
// The two cases scroll differently. An arrival shows the page from its top: acute strip,
// header and (on /sok) the search box included. Scrolling the heading itself into view put
// all of that above the fold, so a category chip or the "Varde" link seemed to land mid-page.
// The pager pins the results heading to the top instead: it sits far below that heading and
// the user just pressed a button down there.
//
// `settled` (defaults to `ready`) must go true whenever the consumer's request finishes, ready
// or not. Without that distinction a `pending` flag set by an arrival or a requestFocus() call
// would survive an error or an empty result forever, waiting for the next `ready` render to
// consume it. That next `ready` render can be a later, unrelated load (say, the user typing a
// new search after a retry), which would then steal focus out from under them. A page that
// settles without being ready (an error, a not-found page) gives focus to the focusable <h1>
// it shows instead, if any. NotFoundState's heading is the exception for a route arrival: it has
// its own hook, which took that arrival (and its return to the followed link) when it mounted.
//
// `token` (defaults to `settled`) is what the second effect actually keys its re-run on. A
// request answered from an already-settled cache (services/data.ts's peekIndex) can leave
// `ready`/`settled` at the exact same value across the whole request (a page-2 click never
// passes through "loading" when the index is already in memory), so requestFocus() would have
// nothing left to re-trigger the effect with. Passing the freshly computed result object as
// `token` gives every distinct answer its own identity even when its ready/settled booleans
// don't change; a caller that never has this problem can leave it out.
//
// Back and Forward (spec: Focus and scroll). An arrival by a traversal is a "return": once the
// page is ready, the scroll goes back to the saved spot and focus lands on the link that was
// followed, read from history.state at that moment so two quick presses restore the last entry.
// No saved link, or no visible one, falls back to the ordinary arrival. A traversal that stays
// on the same route is a "restore": the scroll comes back and focus stays. A page whose `token`
// is its own (the results list) waits for its next answer before restoring; any other page
// restores once it has settled, so the scroll lands on the real layout and the heading exists.
// A restore made while the page's chunk was still loading reaches no page; the page finds it
// newer than the app's `handled` count when it mounts and restores it then. A pending arrival,
// return or Retry outranks a restore made while it waits: that restore's saved scroll is dropped
// and the page starts from its top (a Retry whose user moved focus is the exception, below).
//
// focusAfterAnswer() is for a filter change that removes the control holding focus (the last
// chip, Nullstill alt, the empty state's own clear button). Focusing the heading right away would
// hit the old one: the new answer lands a render later, and when "Ingen treff" turns into a list,
// that old heading unmounts and focus falls to <body>. So it waits for the answer like the pager,
// then focuses whichever heading is on screen without moving the scroll. A user who has moved
// focus somewhere else meanwhile (typed in the search box) keeps it: only focus that fell to
// <body> with the removed control is picked up. A Back or Forward on the same route made during
// that wait is newer, so its restore wins the scroll, and the focus request rides along: once the
// restore has run, focus still on <body> lands on the heading on screen, again without a scroll.
// Focus the restore itself moved (off a disabled history button) or left with the user (an
// enabled history button, the search box) stays. Retry (arriveAfterAnswer) follows the same rule,
// and also leaves the scroll alone then, so the control the user moved to stays in view. The one
// exception is a Back or Forward the Retry outranked, pressed on the in-app history button that
// still has focus when the answer lands: that restore's saved scroll was dropped, so the page
// still starts from its top, and focus stays on the button. The button is fixed or in the header,
// so it stays in view. Focus anywhere else (a browser gesture's Back, or Safari, which doesn't
// focus a clicked button) is the user's, and the scroll stays.
//
// The pager's requestFocus() rides along a restore the same way as focusAfterAnswer(). Today its
// answer comes from the cached index, set by useResources' effect right after the navigation
// commit, so no restore can land in between; the rule covers a page change that ever has to load. The pager unmounts then and focus falls to
// <body>, so a Back or Forward made during that wait restores its scroll instead of pinning the
// heading to the top, then lands focus still on <body> on the heading without a scroll. That
// saved scroll is usually the pager's, far below the heading, so the heading can take focus above
// the viewport; it still beats <body> for a screen reader. Focus the user moved stays. Without a
// restore, the pager's request takes focus as before, moved or not.
export function useArrivalFocus<T extends HTMLElement>(
	arrival: number,
	ready: boolean,
	settled: boolean = ready,
	token: unknown = settled
): {
	ref: RefObject<T | null>
	requestFocus: () => void
	focusAfterAnswer: () => void
	arriveAfterAnswer: () => void
} {
	const ref = useRef<T>(null)
	const { via, restore, handled } = useArrival()
	// "restoreFocus" is a restore made while a "focus" or "request" waited: it also picks up focus
	// that fell to <body>.
	const pending = useRef<
		"arrival" | "return" | "retry" | "restore" | "restoreFocus" | "request" | "focus" | null
	>(null)
	// The restore count this page has already seen, so a page mounted later never replays one.
	const restoreSeen = useRef(restore)
	// The pressed history button that had focus when a restore made while an arrival, return or
	// Retry waited was dropped for it; null otherwise.
	const droppedAt = useRef<Element | null>(null)

	// The page's heading. A page that settled without its content has no heading behind the ref,
	// so the focusable <h1> it shows instead (the error or not-found heading) stands in.
	const shownHeading = () =>
		(ready ? ref.current : null) ?? document.querySelector<HTMLElement>("main h1[tabindex='-1']")

	// The scroll comes back; focus moves only when the pressed button is now disabled. With no
	// heading at all the press keeps waiting rather than being spent. A restore that replaced a
	// focusAfterAnswer() or requestFocus() request (pickUpFocus) then also takes focus that is
	// still on <body>.
	const restoreHere = (pickUpFocus = false) => {
		const heading = shownHeading()
		restoreSameRoute(window.history.state, heading, heading ? takeDisabledPress() : null)
		if (pickUpFocus && heading && !focusMoved()) heading.focus({ preventScroll: true })
	}

	useEffect(() => {
		if (ready && ref.current) ownHeadings.add(ref.current)
	})

	// biome-ignore lint/correctness/useExhaustiveDependencies: via is read at the arrival, not a trigger
	useEffect(() => {
		if (arrival > 0) pending.current = via === "traverse" ? "return" : "arrival"
	}, [arrival])

	// A restore no page has seen happened while this page was still loading. An arrival
	// outranks it, as it does in the effect below.
	// biome-ignore lint/correctness/useExhaustiveDependencies: runs once, at mount
	useEffect(() => {
		if (restore > handled.restore && !pending.current) pending.current = "restore"
		handled.restore = Math.max(handled.restore, restore)
	}, [])

	// biome-ignore lint/correctness/useExhaustiveDependencies: restore is the trigger; token and settled are read
	useEffect(() => {
		if (restore === restoreSeen.current) return
		restoreSeen.current = restore
		handled.restore = Math.max(handled.restore, restore)
		const waiting = pending.current
		if (waiting === "arrival" || waiting === "return" || waiting === "retry") {
			const active = document.activeElement
			droppedAt.current = isPressed(active) ? active : null
			return
		}
		const carriesFocus = waiting === "focus" || waiting === "request" || waiting === "restoreFocus"
		if (token !== settled || !settled) {
			pending.current = carriesFocus ? "restoreFocus" : "restore"
			return
		}
		if (carriesFocus) pending.current = null
		restoreHere(carriesFocus)
	}, [restore])

	// arrival isn't read in the body, but a page that's ready from its very first render (the
	// landing placeholder, NotFoundState) never toggles `ready`. Without arrival as a trigger
	// too, a later arrival on such a page would set `pending` and nothing would ever consume it.
	// biome-ignore lint/correctness/useExhaustiveDependencies: arrival and token are deliberate triggers
	useEffect(() => {
		if (!pending.current || !settled) return
		const reason = pending.current
		pending.current = null
		const dropped = droppedAt.current
		droppedAt.current = null
		if (reason === "restore" || reason === "restoreFocus") {
			restoreHere(reason === "restoreFocus")
			return
		}
		// Any other reason is a route change or the page's own control; a press waiting for its
		// button to be disabled belongs to the entries it moved between, not to this page.
		clearPress()
		const heading = shownHeading()
		if (!heading) return
		// NotFoundState took the route arrival itself when it mounted with it (its effects run
		// first). A Retry is this page's own: the page gives NotFoundState no arrival after one,
		// so this page starts from its top at the heading.
		const routeArrival = reason === "arrival" || reason === "return"
		if (routeArrival && heading !== ref.current && ownHeadings.has(heading)) return
		if (reason === "return" && ready && returnToLink(window.history.state)) return
		if ((reason === "focus" || reason === "retry") && focusMoved()) {
			if (reason === "retry" && dropped === document.activeElement) window.scrollTo({ top: 0 })
			return
		}
		if (reason === "request") heading.scrollIntoView({ block: "start" })
		else if (reason !== "focus") window.scrollTo({ top: 0 })
		heading.focus({ preventScroll: true })
	}, [ready, settled, arrival, token])

	return {
		ref,
		requestFocus: () => {
			pending.current = "request"
		},
		focusAfterAnswer: () => {
			pending.current = "focus"
		},
		// For Retry on a page that failed as a whole: once it loads, it starts from its top with
		// the heading focused, as the arrival the failure used up would have.
		arriveAfterAnswer: () => {
			pending.current = "retry"
		},
	}
}
