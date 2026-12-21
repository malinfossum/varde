// Navigation context. I split it out of App.tsx so components that need it (Link, LanguagePicker)
// don't import App.tsx itself, which would create a circular import (App renders them, they'd
// import back from App).
import { createContext, useContext } from "react"
import { createHistoryCounter, type HistoryCounter } from "./services/historyCounter.ts"
import type { Lang } from "./services/urlState.ts"

// href: the link that was followed, saved on the entry being left so Back can focus it again
// (spec: Focus and scroll). occurrence: which of the links with that href it was (issue #211).
// sameUrl "arrive": a press on a link to the page already shown is an arrival, with no new entry
// (spec 2026-12-18, Pressing a link to the page you are on). Only Link passes them.
export type NavigateOptions = {
	replace?: boolean
	lang?: Lang
	href?: string
	occurrence?: number
	sameUrl?: "arrive"
}

export const NavigationContext = createContext<
	(pathname: string, search: string, options?: NavigateOptions) => void
>(() => {})

export function useNavigate() {
	return useContext(NavigationContext)
}

// How the current route was reached, for useArrivalFocus. "traverse" is Back or Forward (the
// buttons or the browser's own); "push" is everything else, a press on a link to the page
// already shown included. Any other change that stays on the route (a filter, a language
// switch, Back undoing a filter) leaves it as it was. `restore` counts only
// Back and Forward that stay on the route, such as Back undoing a filter change on /sok.
// `handled` is the last restore any page has seen, one per app: a restore made while the page
// was still loading is newer than it, so the page restores it once it mounts.
export type ArrivalVia = "push" | "traverse"

export type Arrival = { via: ArrivalVia; restore: number; handled: { restore: number } }

export const ArrivalContext = createContext<Arrival>({
	via: "push",
	restore: 0,
	handled: { restore: 0 },
})

export function useArrival() {
	return useContext(ArrivalContext)
}

// pushState fires no event, so the router tells subscribers after each push and traversal and
// the history buttons never poll. `counter` is the fallback for browsers without the Navigation
// API.
export type HistoryEvents = {
	subscribe(listener: () => void): () => void
	counter: HistoryCounter
}

export const HistoryEventsContext = createContext<HistoryEvents>({
	subscribe: () => () => {},
	counter: createHistoryCounter(),
})

export function useHistoryEvents() {
	return useContext(HistoryEventsContext)
}

// The current URL, read through a context so components never touch window.location in render
// (window doesn't exist during the server render). Nothing provides UrlContext yet in the
// browser app, so useCurrentUrl falls back to the real window.location there.
export const UrlContext = createContext<{ pathname: string; search: string } | null>(null)

export function useCurrentUrl(): { pathname: string; search: string } {
	const fromContext = useContext(UrlContext)
	if (fromContext) return fromContext
	return { pathname: window.location.pathname, search: window.location.search }
}
