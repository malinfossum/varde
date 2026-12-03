import "@testing-library/jest-dom/vitest"
import { cleanup, configure } from "@testing-library/react"
import { afterEach, expect } from "vitest"
import type { AxeMatchers } from "vitest-axe/matchers"
import * as axeMatchers from "vitest-axe/matchers"
import { clearIndexCache } from "../src/services/data.ts"

expect.extend(axeMatchers)

// Every findBy and waitFor gets 5 s instead of Testing Library's 1 s. A page's first render
// waits for its lazy chunk, and React 19 holds a Suspense boundary's content back for 300 ms
// after its fallback showed (FALLBACK_THROTTLE_MS). Under the full parallel run that one wait
// slowed 13x on 03.12.2026 and failed (#176). The budget is spent only by a wait that is
// failing anyway, so a green run is no slower.
configure({ asyncUtilTimeout: 5000 })

// vitest-axe@0.1.0 ships its `toHaveNoViolations` typing against the old `Vi` namespace, so
// its own `vitest-axe/extend-expect` import is a no-op here. Declaring it ourselves is the only
// way tsc sees the matcher we just registered above. Vitest 5 reads custom matchers from
// `Matchers<R, T>` (R is the return type, T the received value) and adds them to both
// `expect(x)` and the asymmetric matchers, so one declaration covers both.
declare module "vitest" {
	interface Matchers<R, T> extends AxeMatchers {}
}

// @testing-library/react's auto-cleanup only registers itself when it finds a global
// `afterEach` (jest-style globals). This project doesn't enable vitest's `test.globals`,
// so without this, render() output accumulates in document.body across tests in the same
// file — the first symptom is a "multiple elements found" query failure once a file calls
// render() more than once (verified: tests/shell.test.tsx's two App renders).
afterEach(() => {
	cleanup()
	// Favourites/language preference live in localStorage; without this a value written by one
	// test (e.g. a language toggle) leaks into the next test file's initial render.
	localStorage.clear()
	// The data index cache is a module-level singleton (shared by the landing and results pages
	// on purpose); without this a fetch mock installed by one test would still be "cached" for
	// the next test in the same file.
	clearIndexCache()
})

// vitest 4.1.10's jsdom environment does not provide localStorage by default (verified: removing this breaks i18n storage tests).
// Minimal in-memory implementation, installed only when missing.
if (typeof window !== "undefined" && typeof window.localStorage === "undefined") {
	const store: Record<string, string> = {}
	const storage: Storage = {
		getItem: (key: string) => store[key] ?? null,
		setItem: (key: string, value: string) => {
			store[key] = value.toString()
		},
		removeItem: (key: string) => {
			delete store[key]
		},
		clear: () => {
			for (const key of Object.keys(store)) {
				delete store[key]
			}
		},
		get length() {
			return Object.keys(store).length
		},
		key: (index: number) => Object.keys(store)[index] ?? null,
	}
	window.localStorage = storage
}

// jsdom does no layout and ships no scrollIntoView. ListPage calls it after paging; a no-op
// keeps that path runnable, and tests spy on it to assert the scroll happened.
Element.prototype.scrollIntoView ??= () => {}

// jsdom has no checkVisibility. A [hidden] ancestor is the one invisibility the tests need: a
// link inside a closed menu must never take focus back (spec: Focus and scroll).
Element.prototype.checkVisibility ??= function (this: Element) {
	return this.closest("[hidden]") === null
}

// react-aria-components' popover positioning observes the trigger's size; jsdom has no
// ResizeObserver at all.
globalThis.ResizeObserver ??= class {
	observe() {}
	unobserve() {}
	disconnect() {}
} as unknown as typeof ResizeObserver
