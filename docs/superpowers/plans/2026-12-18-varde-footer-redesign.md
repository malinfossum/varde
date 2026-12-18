# Varde footer redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the one-row footer with four labeled groups (brand, Om nettstedet, Personvern,
toolbar) that link `/kilder` and the history guide, and make a press on a link to the page you
are on an arrival in the router instead of a per-link workaround.

**Architecture:** The router change comes first: `NavigateOptions` gains `sameUrl: "arrive"`,
which only `Link` passes; `navigate` then compares the parsed target with the parsed address and,
when they show the same page, bumps `arrival` with `via: "push"` and writes no history entry.
With that in place `services/pageTop.ts` and the `onCurrent` / `onNavigate` workarounds go.
`Footer.tsx` is rebuilt as a CSS grid of four groups in one DOM order, laid out mobile-first in
`main.css` at 768, 1024 and 1600 px. The e2e guards are rewritten to pin the new heights, rows,
tooltips and wide alignment.

**Tech Stack:** React 19 + TypeScript, Tailwind v4 plus `web/src/styles/main.css` components,
Vitest + Testing Library, Playwright, Biome.

**Spec:** `docs/superpowers/specs/2026-12-18-varde-footer-redesign-design.md` (read it whole
before Task 1; every task argues from it).

## Global Constraints

- Build in a fresh worktree on branch `feat/footer-redesign`, created from `origin/docs/footer-spec`
  (so the spec and this plan ship in the same PR). All commands run from `web/` unless a step says
  otherwise. A fresh worktree needs `npm ci` in `web/` before anything runs.
- Before any local `npm run e2e`: `mkdir -p public/data && cp e2e/fixtures/data/*.json public/data/`
  (prerender reads `public/data`, as CI does). If port 4173 is held by another project's server,
  never kill it: run Playwright through a scratch config on 4174 and delete it afterwards.
- Web only: no API, database or PostgreSQL needed.
- Every footer link and control is a 44 px row. Controls on one row share one bottom edge.
- Copy: the only new key is `footer.history`: «Slik sletter du historikken» / "How to clear your
  history". It must equal `privacy.historyHeading` in both languages. No other new copy.
- In Norwegian text the person using the service is «bruker», never «innbygger». Uppercase only
  through CSS `text-transform`, never in strings.
- Fragment links (`/om#meld-feil`, `/personvern#slett-historikk`) are plain `<a>`, never `Link`
  (`Link` drops the hash).
- No em dashes anywhere (code, comments, strings, commits). US spelling in new comments and
  strings. Times with a colon, dates with periods (`18.12.2026`) in anything a person reads.
- Comments in my first-person voice where they speak about decisions, matching the existing ones.
  Every comment that becomes false in a touched file changes in the same commit.
- Biome formatting (tabs, double quotes, no semicolons). Run `npm run check` before each commit.
- Commit messages: `feat(web):` / `test(web):` / `refactor(web):` as in `git log`; no AI
  attribution, no `Co-Authored-By`.
- Stage explicit paths only, never `git commit -a`.

## Review Focus

1. **The same path in the other language** (on `/en/om`, a `Link` to `/om` with `lang: "nb"`):
   that is a language switch, so it must push, not count as an arrival on the page shown. Pinned
   in Task 1 (unit test "another language is another page").
2. **Enter instead of a click** on the footer link to the current page: keyboard users get the
   same top-of-page focus and no new entry. Pinned in Task 4 (the `Enter` case of the footer
   same-page test).
3. **«Slik sletter du historikken» pressed on `/personvern` itself**: a same-page fragment jump
   that must land on the guide heading and leave Back able to return to the spot, through the
   router's existing capture listener, not the new same-URL rule. Pinned in Task 4.
4. **Light theme** as well as dark: the one-row height and the 44 px rows hold in both themes (a
   theme changes no metrics today, and the guard keeps it that way). Pinned in Task 4 (height test
   loops `THEMES`).
5. **The Meny link to the page shown**: the Meny closes and focus lands on the page heading, not
   on the trigger (the old comment promised the trigger). Pinned in Task 2 (`samePage.spec.ts`,
   Meny case asserts the h1 is focused and the Meny is closed).

---

### Task 1: A press on a link to the page shown is an arrival (router)

**Files:**
- Modify: `web/src/navigation.ts` (the `NavigateOptions` type and its comment)
- Modify: `web/src/hooks/useUrlState.ts` (imports, a `showsPage` helper, the start of `navigate`)
- Modify: `web/src/components/Link.tsx` (pass `sameUrl: "arrive"`)
- Test: `web/tests/useUrlState.test.tsx`, `web/tests/link.test.tsx`, `web/tests/list.test.tsx`,
  `web/tests/aboutNav.test.tsx` (one expectation)

**Interfaces:**
- Consumes: `parseUrl`, `pathFor` (`services/urlState.ts`); `parseFilters`, `buildSearch`
  (`services/filters.ts`); `clearPress` (`services/returnFocus.ts`).
- Produces: `NavigateOptions = { replace?: boolean; lang?: Lang; href?: string; sameUrl?: "arrive" }`.
  `Link` always calls `navigate(pathname, search, { lang, href, sameUrl: "arrive" })`. Task 2
  relies on this to delete `focusPageTop`.

- [ ] **Step 1: Write the failing router tests**

Append to `web/tests/useUrlState.test.tsx`:

```tsx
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
```

- [ ] **Step 2: Run them to see them fail**

Run: `npx vitest run tests/useUrlState.test.tsx`
Expected: the first three new tests FAIL (history grows by one, arrival unchanged); the last
three PASS already (they pin behavior that must not change). A TypeScript complaint about
`sameUrl` not existing on `NavigateOptions` is fine at this point (Vitest does not type-check).

- [ ] **Step 3: Add the option to `NavigateOptions`**

In `web/src/navigation.ts`, replace the `NavigateOptions` comment and type with:

```ts
// href: the link that was followed, saved on the entry being left so Back can focus it again
// (spec: Focus and scroll). sameUrl "arrive": a press on a link to the page already shown is an
// arrival, with no new entry (spec 2026-12-18, Pressing a link to the page you are on). Only Link
// passes either.
export type NavigateOptions = {
	replace?: boolean
	lang?: Lang
	href?: string
	sameUrl?: "arrive"
}
```

- [ ] **Step 4: Handle it in `navigate`**

In `web/src/hooks/useUrlState.ts`, change the filters import to:

```ts
import { buildSearch, type Filters, parseFilters } from "../services/filters.ts"
```

Add this helper right after `read`:

```ts
// Whether a target URL shows the page already on screen: the same language, route and filters,
// read by the router's own parser on both sides, so a query that differs only in encoding (%20
// against +) or order still matches. The hash is ignored.
function showsPage(target: string): boolean {
	const url = new URL(target, window.location.origin)
	const here = read(window.location.pathname, window.location.search)
	const there = read(url.pathname, url.search)
	return (
		here.lang === there.lang &&
		sameRoute(here.route, there.route) &&
		buildSearch(here.filters) === buildSearch(there.filters)
	)
}
```

In `navigate`, right after `const target = ...`, insert:

```ts
			// A press on a link to the page already shown (spec 2026-12-18): no new entry, nothing
			// saved on this one, so Back's return to the followed link and the entries ahead stay as
			// they were. It counts as an arrival by push, so the page shows from its top with focus on
			// its heading. A hash left by a full load of /personvern#slett-historikk goes.
			if (options?.sameUrl === "arrive" && showsPage(target)) {
				clearPress()
				if (window.location.hash !== "") {
					window.history.replaceState(window.history.state, "", target)
				}
				setState((prev) => ({ ...prev, arrival: prev.arrival + 1, via: "push" }))
				return
			}
```

Replace the comment above `sync` (the block starting "`arrival` counts route changes") so it
stays true:

```ts
	// `arrival` counts route changes (not filter changes on the same route) and presses on a link
	// to the page already shown (navigate's sameUrl). Pages use it to move focus to their heading;
	// the first load stays 0 so the browser's own focus is kept. `via` says whether the arrival
	// was a push or Back/Forward, and `restore` counts Back/Forward that stayed on the same route
	// (spec: Focus and scroll). A same-route change keeps `via`: a page still loading after a push
	// reads it when it mounts, and must see that push, not the Back that followed it.
```

- [ ] **Step 5: Run the router tests**

Run: `npx vitest run tests/useUrlState.test.tsx`
Expected: all PASS.

- [ ] **Step 6: Make `Link` opt in, test first**

In `web/tests/link.test.tsx`, change the expectation in "a plain click navigates client-side" to:

```tsx
	expect(onNavigate).toHaveBeenCalledWith("/resources/1", "", {
		lang: "nb",
		href: "/resources/1",
		sameUrl: "arrive",
	})
```

In `web/tests/aboutNav.test.tsx`, change the expectation in "pressing another page's link
navigates there" to:

```tsx
	expect(navigate).toHaveBeenCalledWith("/kilder", "", {
		lang: "nb",
		href: "/kilder",
		sameUrl: "arrive",
	})
```

Run: `npx vitest run tests/link.test.tsx tests/aboutNav.test.tsx`
Expected: both changed tests FAIL (the options object lacks `sameUrl`).

In `web/src/components/Link.tsx`, change the navigate call to:

```ts
		navigate(url.pathname, url.search, { lang: target, href, sameUrl: "arrive" })
```

Run: `npx vitest run tests/link.test.tsx tests/aboutNav.test.tsx`
Expected: PASS.

- [ ] **Step 7: Pin that the /sok filter controls never opt in**

The filter controls go through `ListPage`'s `apply`, which calls `navigate` without `sameUrl`. The
place field's no-match button sets «Bare nasjonale», so pressed on `/sok?national=only` it rebuilds
the URL already shown. Append to `web/tests/list.test.tsx`:

```tsx
// Spec 2026-12-18: only Link opts into the same-URL arrival. A filter control that rebuilds the
// URL already shown must never pull focus to the heading or scroll the page.
test("a filter control that rebuilds the URL already shown keeps focus off the heading", async () => {
	stubCatalogAndResources()
	window.history.pushState(null, "", "/sok?national=only")
	const user = userEvent.setup()
	render(<App />)
	const heading = await screen.findByRole("heading", { level: 1, name: /treff$/ })
	const scrollTo = vi.spyOn(window, "scrollTo")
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
```

If `stubCatalogAndResources` does not give the place field a catalog with zero matches for
"zzzz", use the same stub the test "Nullstill alt clears places and the national choice from the
URL" uses; the point is the no-match button, so check it renders before changing anything else.
If the combobox's accessible name is not exactly "Sted", read it from `PlaceField.tsx`
(`filter.place`) rather than guessing.

Run: `npx vitest run tests/list.test.tsx -t "rebuilds the URL already shown"`
Expected: PASS (this pins today's behavior; it fails only if a later change routes filter
controls through the same-URL rule). To prove the test can fail, temporarily add
`sameUrl: "arrive"` to the `navigate` call in `ListPage.tsx`'s `apply`, run it, see it FAIL on
`heading not to have focus` or `scrollTo`, and revert.

- [ ] **Step 8: Run the whole unit suite and commit**

Run: `npx tsc --noEmit && npm test`
Expected: PASS. (`AboutNav` and `Footer` still return `false` from `onNavigate` before `navigate`
runs, so their behavior is unchanged until Task 2.)

```bash
npm run check
git add src/navigation.ts src/hooks/useUrlState.ts src/components/Link.tsx tests/useUrlState.test.tsx tests/link.test.tsx tests/aboutNav.test.tsx tests/list.test.tsx
git commit -m "feat(web): a press on a link to the page shown is an arrival, with no new entry"
```

---

### Task 2: Retire the per-link workarounds

**Files:**
- Delete: `web/src/services/pageTop.ts`
- Modify: `web/src/components/AboutNav.tsx` (drop `onCurrent`, its comment)
- Modify: `web/src/components/AboutLayout.tsx` (stop passing it)
- Modify: `web/src/components/Footer.tsx` (the interim note link drops `onNavigate`; the footer
  itself is rebuilt in Task 3)
- Modify comments: `web/src/components/HeaderMenu.tsx`, `web/src/components/HeaderLinks.tsx`,
  `web/src/components/LanguageRows.tsx`, `web/src/navigation.ts` (the `ArrivalVia` comment),
  `web/src/components/AboutNav.tsx:5` (footer.privacy is now a column label, not one of "the
  same three links") and `AboutNav.tsx:15-16` (the footer has two navs now, «Om nettstedet» and
  «Personvern»; both names differ from «Sider om Varde»)
- Test: `web/tests/aboutNav.test.tsx`; Create: `web/e2e/samePage.spec.ts`

**Interfaces:**
- Consumes: Task 1's `sameUrl: "arrive"` from `Link`.
- Produces: `AboutNav({ current }: { current: AboutPageId })`. `AboutPageId` stays exported; Task 3
  uses it for the footer's `current` prop.

- [ ] **Step 1: Update the AboutNav unit test**

In `web/tests/aboutNav.test.tsx`: `renderNav` stops creating `onCurrent` and renders
`<AboutNav current={current} />`, returning `{ navigate }`. Replace the test "pressing the current
page's link calls onCurrent and navigates nowhere" with:

```tsx
// The router turns this press into an arrival with no new entry (spec 2026-12-18), so the nav
// only has to navigate.
test("pressing the current page's link navigates to it like any other link", () => {
	const { navigate } = renderNav("nb", "privacy")
	fireEvent.click(screen.getByRole("link", { name: "Personvern" }))
	expect(navigate).toHaveBeenCalledWith("/personvern", "", {
		lang: "nb",
		href: "/personvern",
		sameUrl: "arrive",
	})
})
```

In "pressing another page's link navigates there", drop the `onCurrent` lines.

Run: `npx vitest run tests/aboutNav.test.tsx`
Expected: the new test FAILS (`onCurrent` still cancels the navigation).

- [ ] **Step 2: Remove `onCurrent` and `pageTop.ts`**

`web/src/components/AboutNav.tsx`: the signature becomes
`export function AboutNav({ current }: { current: AboutPageId })`, the `onNavigate` prop on the
`Link` goes, and the last three lines of the header comment ("Pressing the current page's link
adds no history entry: onCurrent ...") become:

```ts
// Pressing the current page's link is an arrival with no new history entry, as for any Link
// (spec 2026-12-18, the router's sameUrl rule).
```

`web/src/components/AboutLayout.tsx`: drop the `focusPageTop` import and render
`<AboutNav current={current} />`.

`web/src/components/Footer.tsx`: drop the `focusPageTop` import and the
`onNavigate={atPrivacy ? focusPageTop : undefined}` line on the note link.

Delete `web/src/services/pageTop.ts`:

```bash
git rm src/services/pageTop.ts
```

Run: `npx tsc --noEmit && npx vitest run tests/aboutNav.test.tsx tests/footer.test.tsx`
Expected: PASS, and `grep -rn "pageTop\|onCurrent" src tests` prints nothing.

- [ ] **Step 3: Fix the comments that became false**

`web/src/components/HeaderMenu.tsx`, the comment above `<HeaderLinks className="picker-row" ...>`:

```tsx
						{/* Every link closes the Meny and returns focus to the trigger, never into a
						    closed list. The arrival then moves focus on to the page's heading, a link
						    to the page already shown included; a new tab leaves it on the trigger. */}
```

`web/src/components/HeaderLinks.tsx`, the comment above `const current`:

```ts
	// The current page's link says so (aria-current); a press on it shows the page from its top
	// with focus on the heading, with no new history entry (the router's sameUrl rule).
```

`web/src/components/LanguageRows.tsx`, the comment inside `if (isCurrent)`:

```ts
							// The language you are already in: stay on the page as it is, with page kept
							// and no arrival (focus returns to the trigger). The row stays a real link, so
							// without JavaScript it still reloads the page.
```

`web/src/navigation.ts`, the `ArrivalVia` comment's second sentence becomes:

```ts
// How the current route was reached, for useArrivalFocus. "traverse" is Back or Forward (the
// buttons or the browser's own); "push" is everything else, a press on a link to the page
// already shown included. Any other change that stays on the route (a filter, a language
// switch, Back undoing a filter) leaves it as it was. ...
```

Keep the rest of that comment as it is.

- [ ] **Step 4: Write the e2e for every Link to its own page**

Create `web/e2e/samePage.spec.ts`:

```ts
import { expect, type Page, test } from "@playwright/test"
import { forceInstalled, hydrated, settle } from "./helpers.ts"

// Spec 2026-12-18 (Pressing a link to the page you are on): every Link to the page already shown
// adds no history entry, shows the page from its top and focuses its heading.
async function open(page: Page, path: string, width: number, height = 900) {
	await page.setViewportSize({ width, height })
	await page.goto(path)
	await settle(page)
	await hydrated(page)
	await page.evaluate(() => window.scrollTo(0, 600))
}

async function expectArrivalInPlace(page: Page, press: () => Promise<void>, heading: RegExp) {
	// The page must have scrolled, or the scroll-to-top check below proves nothing.
	expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
	const before = await page.evaluate(() => history.length)
	const url = page.url()
	await press()
	await expect(page.getByRole("heading", { level: 1, name: heading })).toBeFocused()
	expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(0)
	expect(await page.evaluate(() => history.length)).toBe(before)
	expect(page.url()).toBe(url)
}

test("the side nav's current link at 1280 px", async ({ page }) => {
	await open(page, "/personvern", 1280)
	const nav = page.getByRole("navigation", { name: "Sider om Varde" })
	await expectArrivalInPlace(
		page,
		() => nav.getByRole("link", { name: "Personvern" }).click(),
		/^Personvern$/
	)
})

for (const [path, heading] of [
	["/", /./],
	["/en/", /./],
] as const) {
	test(`the brand on ${path}`, async ({ page }) => {
		await open(page, path, 1280, 700)
		const brand = page.locator("header .header-row > a").first()
		await expectArrivalInPlace(page, () => brand.click(), heading)
	})
}

test("«Alle tjenester» on /sok", async ({ page }) => {
	await open(page, "/sok", 1280, 700)
	const nav = page.locator(".header-nav")
	await expectArrivalInPlace(
		page,
		() => nav.getByRole("link", { name: "Alle tjenester" }).click(),
		/treff$/
	)
})

test("«Kommuner» on /kommune in the desktop nav", async ({ page }) => {
	await open(page, "/kommune", 1280, 700)
	const nav = page.locator(".header-nav")
	await expectArrivalInPlace(page, () => nav.getByRole("link", { name: "Kommuner" }).click(), /./)
})

// Review Focus 5: the Meny closes and focus lands on the heading, not on the trigger.
test("«Kommuner» on /kommune in the Meny", async ({ page }) => {
	await open(page, "/kommune", 375, 700)
	const menu = page.locator("details.header-menu")
	await menu.locator("summary").click()
	await expectArrivalInPlace(
		page,
		() => menu.getByRole("link", { name: "Kommuner" }).click(),
		/./
	)
	await expect(menu).not.toHaveAttribute("open")
})

test("the acute strip on /sok?category=nodtjenester", async ({ page }) => {
	await open(page, "/sok?category=nodtjenester", 1280, 700)
	await expectArrivalInPlace(
		page,
		() => page.getByRole("link", { name: "Alle nødtjenester" }).click(),
		/treff$/
	)
})

// The press writes nothing on the entry, so the entries ahead survive.
test("on /om after a Back, Forward is still enabled after the press", async ({ page }) => {
	await forceInstalled(page)
	await open(page, "/om", 375, 800)
	const bar = page.locator(".history-bar")
	const menu = page.locator("details.header-menu")
	await menu.locator("summary").click()
	await menu.getByRole("link", { name: "Kommuner" }).click()
	await expect(page).toHaveURL(/\/kommune$/)
	await bar.getByRole("button", { name: "Tilbake" }).click()
	await expect(page).toHaveURL(/\/om$/)
	await page
		.getByRole("contentinfo")
		.getByRole("link", { name: "Om Varde og ansvar" })
		.click()
	await expect(page.getByRole("heading", { level: 1 })).toBeFocused()
	await expect(bar.getByRole("button", { name: "Fremover" })).toBeEnabled()
})
```

Before running, check three names against the code and fix the test, not the app, if one
differs: the kommune index h1 (`KommuneIndexPage.tsx`), the landing h1 (`LandingPage.tsx`), and
that the brand is the first `a` in `.header-row` (`Header.tsx`; the history icons are buttons).
Replace the `/./` heading patterns with the real headings once read.

- [ ] **Step 5: Run the e2e for the router change**

Run (from `web/`, after the `public/data` copy in Global Constraints):
`npm run build:site && npx playwright test e2e/samePage.spec.ts e2e/aboutNav.spec.ts e2e/footer.spec.ts -g "current page|history entry|samePage|brand|Alle|Kommuner|acute|Forward"`
Expected: PASS, including the existing aboutNav "the current page's link (click/Enter) goes to
the top without a new history entry" and footer "on /personvern the note link goes to the top
without a new history entry", which now pass through the router instead of `focusPageTop`.

- [ ] **Step 6: Unit suite and commit**

Run: `npx tsc --noEmit && npm test`
Expected: PASS.

```bash
npm run check
git add src/components/AboutNav.tsx src/components/AboutLayout.tsx src/components/Footer.tsx src/components/HeaderMenu.tsx src/components/HeaderLinks.tsx src/components/LanguageRows.tsx src/navigation.ts tests/aboutNav.test.tsx e2e/samePage.spec.ts
git commit -m "refactor(web): drop the per-link page-top handlers, the router owns same-page presses"
```

(`git rm` already staged the deletion of `src/services/pageTop.ts`.)

---

### Task 3: The new footer (markup, copy, layout)

**Files:**
- Modify: `web/src/components/Footer.tsx` (rewrite)
- Modify: `web/src/App.tsx:96` (`atPrivacy` becomes `current`)
- Modify: `web/src/i18n/nb.json`, `web/src/i18n/en.json` (add `footer.history`)
- Modify: `web/src/styles/main.css` (the footer block around lines 720-780 and the forced-colors
  rules)
- Test: `web/tests/footer.test.tsx` (rewrite)

**Interfaces:**
- Consumes: `AboutPageId` from `AboutNav.tsx`; `BrandMark`; `FlagIcon`, `GitHubIcon` from
  `icons.tsx`; `ThemePill({ theme, onTip })`; `useDismissibleTips()`; `pathFor`.
- Produces: `Footer({ theme, current }: { theme: ThemeApi; current: AboutPageId | null })`, and
  these class names, which Task 4's e2e reads: `.footer-row` (the grid, on the `page-width` box),
  its four children in order `.footer-brand`, `nav.footer-col-about`, `nav.footer-col-privacy`,
  `.footer-bar`; `.footer-liability`; `.footer-link` on every column link; `.footer-tip-host` on
  the five toolbar controls (flag, GitHub, three pill buttons); `.footer-divider`.

- [ ] **Step 1: Write the failing unit tests**

Replace `web/tests/footer.test.tsx` with:

```tsx
import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, expect, test } from "vitest"
import { App } from "../src/App.tsx"
import en from "../src/i18n/en.json"
import nb from "../src/i18n/nb.json"
import { stubDataFiles } from "./stubData.ts"

afterEach(() => {
	window.history.replaceState(null, "", "/")
})

const footer = () => screen.getByRole("contentinfo")

const copy = {
	nb: {
		path: "/",
		prefix: "",
		liability: "Varde er en oversikt, ikke en nødtjeneste. Ved fare for liv og helse, ring 113.",
		about: "Om nettstedet",
		privacy: "Personvern",
		links: {
			about: "Om Varde og ansvar",
			sources: "Kilder og lisenser",
			privacy: /^Ingen sporing\.\s+Ingen informasjonskapsler\.\s*\(personvern\)$/,
			history: "Slik sletter du historikken",
			report: "Meld feil",
			github: "Kildekode på GitHub",
		},
	},
	en: {
		path: "/en/",
		prefix: "/en",
		liability:
			"Varde is a directory, not an emergency service. If life or health is in danger, call 113.",
		about: "About this site",
		privacy: "Privacy",
		links: {
			about: "About Varde and liability",
			sources: "Sources and licenses",
			privacy: /^No tracking\.\s+No cookies\.\s*\(privacy\)$/,
			history: "How to clear your history",
			report: "Report an error",
			github: "Source code on GitHub",
		},
	},
} as const

test.each(["nb", "en"] as const)("the footer (%s): four groups, every target", (lang) => {
	const c = copy[lang]
	stubDataFiles()
	window.history.replaceState(null, "", c.path)
	render(<App />)
	const f = footer()
	const row = f.querySelector(".footer-row") as HTMLElement
	// One DOM order at every width: brand, Om nettstedet, Personvern, toolbar.
	const groups = [...row.children]
	expect(groups.map((g) => g.className.split(" ")[0])).toEqual([
		"footer-brand",
		"footer-col",
		"footer-col",
		"footer-bar",
	])
	const brand = groups[0] as HTMLElement
	expect(brand).toHaveTextContent("© Varde")
	expect(brand).toHaveTextContent(c.liability)
	expect(within(brand).getByRole("link", { name: "113" })).toHaveAttribute("href", "tel:113")
	const about = within(f).getByRole("navigation", { name: c.about })
	const privacy = within(f).getByRole("navigation", { name: c.privacy })
	expect([groups[1], groups[2]]).toEqual([about, privacy])
	const href = (scope: HTMLElement, name: string | RegExp) =>
		within(scope).getByRole("link", { name }).getAttribute("href")
	expect(href(about, c.links.about)).toBe(`${c.prefix}/om`)
	expect(href(about, c.links.sources)).toBe(`${c.prefix}/kilder`)
	expect(href(privacy, c.links.privacy)).toBe(`${c.prefix}/personvern`)
	expect(href(privacy, c.links.history)).toBe(`${c.prefix}/personvern#slett-historikk`)
	const bar = groups[3] as HTMLElement
	expect(href(bar, c.links.report)).toBe(`${c.prefix}/om#meld-feil`)
	const github = within(bar).getByRole("link", { name: c.links.github })
	expect(github).toHaveAttribute("href", "https://github.com/malinfossum/varde")
	expect(github).toHaveAttribute("rel", "noopener noreferrer")
	// The icons are named by hidden text; the tooltip repeats the name and is hidden from readers.
	for (const name of [c.links.report, c.links.github]) {
		const link = within(bar).getByRole("link", { name })
		expect(link.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
		expect(link.querySelector(".footer-tip")).toHaveAttribute("aria-hidden", "true")
	}
	expect(within(bar).getAllByRole("button")).toHaveLength(3)
	// Nothing is the current page on the landing.
	expect(f.querySelector("[aria-current]")).toBeNull()
})

test.each([
	["/om", "about", "Om Varde og ansvar"],
	["/kilder", "sources", "Kilder og lisenser"],
	["/personvern", "privacy", /^Ingen sporing/],
] as const)("on %s the footer marks its link as the current page", (path, _id, name) => {
	stubDataFiles()
	window.history.replaceState(null, "", path)
	render(<App />)
	const current = footer().querySelectorAll("[aria-current]")
	expect(current).toHaveLength(1)
	expect(within(footer()).getByRole("link", { name })).toHaveAttribute("aria-current", "page")
})

test("on /en/kilder the English link is the current page", () => {
	stubDataFiles()
	window.history.replaceState(null, "", "/en/kilder")
	render(<App />)
	expect(within(footer()).getByRole("link", { name: "Sources and licenses" })).toHaveAttribute(
		"aria-current",
		"page"
	)
})

// Her ruling: the label is the guide's heading, in both languages.
test("footer.history equals privacy.historyHeading in both languages", () => {
	expect(nb["footer.history"]).toBe(nb["privacy.historyHeading"])
	expect(en["footer.history"]).toBe(en["privacy.historyHeading"])
})

test("Escape hides the footer tooltips until focus returns to a footer control", () => {
	stubDataFiles()
	render(<App />)
	const row = footer().querySelector(".footer-row") as HTMLElement
	act(() => {
		fireEvent.keyDown(document, { key: "Escape" })
	})
	expect(row).toHaveAttribute("data-tips", "hidden")
	act(() => {
		within(footer()).getByRole("link", { name: "Meld feil" }).focus()
	})
	expect(row).not.toHaveAttribute("data-tips")
})
```

If `tsconfig` does not allow JSON imports in tests, check how `tests/i18n.test.tsx` reads the
dictionaries and do the same.

Run: `npx vitest run tests/footer.test.tsx`
Expected: FAIL (no `.footer-brand`, no Personvern nav, no `footer.history`).

- [ ] **Step 2: Add the copy**

In `web/src/i18n/nb.json`, after `"footer.sources": "Kilder og lisenser",` add:

```json
	"footer.history": "Slik sletter du historikken",
```

In `web/src/i18n/en.json`, after `"footer.sources": "Sources and licenses",` add:

```json
	"footer.history": "How to clear your history",
```

`footer.noTracking`, `footer.noCookies`, `footer.label`, `footer.privacy`, `footer.report`,
`footer.source`, `footer.about`, `footer.sources` and `footer.liability` are all kept.

- [ ] **Step 3: Rewrite `Footer.tsx`**

Replace `web/src/components/Footer.tsx` with:

```tsx
import { useId } from "react"
import { useDismissibleTips } from "../hooks/useDismissibleTips.ts"
import { useLanguage, useTranslation } from "../i18n/LanguageProvider.tsx"
import { emergencyLines, telHref } from "../services/emergency.ts"
import { pathFor } from "../services/urlState.ts"
import type { AboutPageId } from "./AboutNav.tsx"
import { BrandMark } from "./BrandMark.tsx"
import { FlagIcon, GitHubIcon } from "./icons.tsx"
import { Link } from "./Link.tsx"
import { ThemePill } from "./ThemePill.tsx"
import type { ThemeApi } from "./ThemeRows.tsx"

// 113 comes from emergency.ts, which tests/emergency.test.ts checks against the seed.
const ambulance = emergencyLines.find((line) => line.id === "ambulanse")

// The footer (spec: docs/superpowers/specs/2026-12-18-varde-footer-redesign-design.md). Four
// groups in one DOM order at every width: the brand with the liability line, Om nettstedet,
// Personvern, then the toolbar. main.css lays them out: two columns on a phone, three from
// 768 px, one row from 1024 px, and the card lists' four columns from 1600 px. Every link and
// control is a 44 px row, so the rows of the two link columns line up everywhere.
export function Footer({ theme, current }: { theme: ThemeApi; current: AboutPageId | null }) {
	const t = useTranslation()
	const { lang } = useLanguage()
	const tips = useDismissibleTips()
	const aboutId = useId()
	const privacyId = useId()
	const here = (id: AboutPageId) => (current === id ? "page" : undefined)
	return (
		<footer className="mt-6 border-t border-border lg:mt-4">
			<div
				data-tips={tips.hidden ? "hidden" : undefined}
				className="footer-row mx-auto page-width px-4 text-sm text-muted"
			>
				<div className="footer-brand">
					<p className="footer-mark">
						<BrandMark className="size-6 text-accent" />
						<span className="footer-label">© Varde</span>
					</p>
					{/* The 113 link keeps the text tight (a normal word space each side) and gets its
					    44 x 44 px target from an ::after box centered on the number. */}
					<p className="footer-liability">
						{t("footer.liability")}{" "}
						{ambulance && (
							<a
								href={telHref(ambulance.phone)}
								className="relative inline-block font-semibold after:absolute after:top-1/2 after:left-1/2 after:size-11 after:-translate-x-1/2 after:-translate-y-1/2"
							>
								{ambulance.phone}
							</a>
						)}
						.
					</p>
				</div>
				{/* Each column is its own nav, named by its visible label. Both names differ from the
				    side nav's «Sider om Varde»: two landmarks may not share one. */}
				<nav aria-labelledby={aboutId} className="footer-col footer-col-about">
					<span id={aboutId} className="footer-label">
						{t("footer.label")}
					</span>
					<Link to="/om" className="footer-link" aria-current={here("about")}>
						{t("footer.about")}
					</Link>
					<Link to="/kilder" className="footer-link" aria-current={here("sources")}>
						{t("footer.sources")}
					</Link>
				</nav>
				<nav aria-labelledby={privacyId} className="footer-col footer-col-privacy">
					<span id={privacyId} className="footer-label">
						{t("footer.privacy")}
					</span>
					{/* The visible words never say "personvern", so a hidden suffix names the page and
					    the link list still finds it by name (WCAG 2.5.3). */}
					<Link to="/personvern" className="footer-link" aria-current={here("privacy")}>
						<span>
							{t("footer.noTracking")} {t("footer.noCookies")}
							<span className="visually-hidden"> ({t("footer.privacy").toLowerCase()})</span>
						</span>
					</Link>
					{/* A plain anchor, not <Link>: Link navigates by pathname and search only, so the
					    hash would be lost. A full load of the prerendered page lands on the heading. */}
					<a href={`${pathFor(lang, "/personvern")}#slett-historikk`} className="footer-link">
						{t("footer.history")}
					</a>
				</nav>
				<div className="footer-bar">
					<span className="footer-icons">
						{/* Named by hidden text plus the tooltip, as the GitHub icon is. A plain anchor for
						    the hash; on /om it is a same-page jump, which the router's click listener
						    handles. */}
						<a
							href={`${pathFor(lang, "/om")}#meld-feil`}
							onPointerEnter={tips.show}
							onFocus={tips.show}
							className="footer-tip-host inline-flex size-11 items-center justify-center text-muted hover:text-fg"
						>
							<FlagIcon />
							<span className="visually-hidden">{t("footer.report")}</span>
							<span className="footer-tip footer-tip-start" aria-hidden="true">
								<span className="footer-tip-bubble">{t("footer.report")}</span>
							</span>
						</a>
						<a
							href="https://github.com/malinfossum/varde"
							rel="noopener noreferrer"
							onPointerEnter={tips.show}
							onFocus={tips.show}
							className="footer-tip-host inline-flex size-11 items-center justify-center text-muted hover:text-fg"
						>
							<GitHubIcon />
							<span className="visually-hidden">{t("footer.source")}</span>
							<span className="footer-tip footer-tip-github" aria-hidden="true">
								<span className="footer-tip-bubble">{t("footer.source")}</span>
							</span>
						</a>
					</span>
					<span className="footer-divider" aria-hidden="true" />
					<ThemePill theme={theme} onTip={tips.show} />
				</div>
			</div>
		</footer>
	)
}
```

Check before moving on: `FlagIcon` and `GitHubIcon` set `aria-hidden="true"` on their `svg`
(`icons.tsx`, the shared `Svg` wrapper). If `FlagIcon` does not, the unit test catches it.

- [ ] **Step 4: Pass `current` from the route**

In `web/src/App.tsx`, replace line 96 with:

```tsx
			<Footer
				theme={theme}
				current={
					route.kind === "about" || route.kind === "privacy" || route.kind === "sources"
						? route.kind
						: null
				}
			/>
```

- [ ] **Step 5: Replace the footer CSS**

In `web/src/styles/main.css`, delete the block that starts with the comment "The footer (spec
2026-10-16 footer). The label and the note are small uppercase text" through the end of the
`.footer-note-link` rule (the `.footer-label, .footer-note`, `.footer-note` and
`.footer-note-link` rules). Put this in its place, before the "Footer tooltips open above their
control" comment:

```css
	/* The footer (spec 2026-12-18 footer redesign). The column labels and «© Varde» are small
	   uppercase text, set apart from the links by size and case. */
	.footer-label {
		font-size: 0.75rem;
		line-height: 1rem;
		text-transform: uppercase;
		letter-spacing: 0.14em;
		color: var(--muted);
	}
	/* Mobile first: two columns. The brand and the toolbar take the full width; Om nettstedet and
	   Personvern sit side by side. Heights measured on the approved mockup: 283 px at 320, 291 at
	   375. */
	.footer-row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 16px 20px;
		align-items: start;
		padding-block: 20px 12px;
	}
	.footer-brand,
	.footer-bar {
		grid-column: 1 / -1;
	}
	.footer-mark {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-block-end: 4px;
	}
	.footer-liability {
		max-inline-size: 21rem;
	}
	/* overflow-wrap: anywhere keeps a long word at 200 % text inside its half column instead of
	   running into the other one. */
	.footer-col {
		display: grid;
		align-content: start;
		overflow-wrap: anywhere;
	}
	.footer-col .footer-label {
		margin-block-end: 2px;
	}
	/* Every column link is a 44 px row, the two-line Personvern sentence included. inline-flex and
	   justify-self: start make the hit area and the focus ring hug the text, not the column. */
	.footer-link {
		display: inline-flex;
		align-items: center;
		justify-self: start;
		min-block-size: 44px;
	}
	/* The toolbar: flag and GitHub at the start, the pill at the end. -12 px lines the flag glyph up
	   with the text edge; each 44 px target stays whole. */
	.footer-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-inline-start: -12px;
	}
	.footer-icons {
		display: flex;
		gap: 4px;
	}
	/* A border, not a background, so forced colors keep it. */
	.footer-divider {
		display: none;
		block-size: 24px;
		border-inline-start: 1px solid var(--border);
		margin-inline: 8px;
	}
	/* 768 px: the brand and the toolbar stack in column 1; the link columns span both rows. */
	@media (min-width: 768px) {
		.footer-row {
			grid-template-columns: 1.4fr 1fr 1fr;
			gap: 12px 32px;
			padding-block: 22px 20px;
		}
		.footer-brand {
			grid-column: 1;
			grid-row: 1;
		}
		.footer-col-about {
			grid-column: 2;
			grid-row: 1 / 3;
		}
		.footer-col-privacy {
			grid-column: 3;
			grid-row: 1 / 3;
		}
		.footer-bar {
			grid-column: 1;
			grid-row: 2;
			justify-content: flex-start;
			gap: 4px;
		}
		.footer-divider {
			display: block;
		}
	}
	/* 1024 px: one row, the toolbar at the right edge, pulled up 10 px so its controls sit level
	   with the column labels and the brand mark (the approved mockup). */
	@media (min-width: 1024px) {
		.footer-row {
			grid-template-columns: 1.5fr 1fr 1.2fr auto;
		}
		.footer-brand,
		.footer-col-about,
		.footer-col-privacy,
		.footer-bar {
			grid-column: auto;
			grid-row: auto;
		}
		.footer-bar {
			margin: -10px 0 0;
			justify-content: flex-end;
		}
	}
	/* 1600 px: the page's four columns with 16 px gaps (the card grids' gap-4, and the grid
	   .about-layout uses), so groups 1 to 3 start at columns 1 to 3 and the toolbar ends at the
	   content box's right edge. */
	@media (min-width: 1600px) {
		.footer-row {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			gap: 12px 16px;
		}
	}
```

Change the tooltip alignment rule `.footer-tip-start` (the flag's tip now; the GitHub tip gets its own rule
below) to:

```css
	/* The flag's tip starts at the glyph edge, 12 px into its 44 px box, at every width. */
	.footer-tip-start {
		inset-inline-start: 12px;
		translate: none;
	}
```

Add the GitHub tip's rule right after it (her ruling 18.12, from the plan's stress test: a
centered tip landed 9 px (nb) and 4 px (en) from the screen edge below 1024 px):

```css
	/* The GitHub tip starts at its glyph below 1024 px, as the flag's does, so it stays 15 px or
	   more from the screen edge; from 1024 px it is centered over the icon. */
	.footer-tip-github {
		inset-inline-start: 12px;
		translate: none;
	}
	@media (min-width: 1024px) {
		.footer-tip-github {
			inset-inline-start: 50%;
			translate: -50% 0;
		}
	}
```

Then update the comment above `.footer-tip-host` so its last sentence reads: "The flag's tip
starts at its glyph and the last pill button's ends at its edge, so the tooltips stay on screen
at the page edges."

In the forced-colors block after the theme pill (the one with `.theme-pill { outline: 1px solid
CanvasText; }`), add:

```css
		/* Forced colors paint the accent ring in a system color of their choosing; I set
		   Highlight explicitly, as facet-input does. */
		.footer-row a:focus-visible,
		.footer-row button:focus-visible {
			outline-color: Highlight;
		}
```

Then `grep -n "footer-note\|footer-liability\|footer-bar" src` must show no use of
`footer-note`, and `.footer-liability` and `.footer-bar` only where defined above and in
`Footer.tsx`.

- [ ] **Step 6: Run the unit tests**

Run: `npx tsc --noEmit && npx vitest run tests/footer.test.tsx tests/axe.test.tsx`
Expected: PASS. If `axe.test.tsx` flags a landmark or name, fix the markup, not the test.

- [ ] **Step 7: Look at it before committing**

Run `npm run build:site` and serve `dist` (`npx vite preview --port 4174`). Open `/`, `/om` and
`/personvern` at 320, 768, 1024 and 1600 px in the browser preview and compare with the spec's
Layout table. Measure the footer height at each width with
`document.querySelector("footer").getBoundingClientRect().height` and write the four numbers into
the commit message body. If any differs from the spec by more than 2 px, stop and report the
numbers instead of tuning paddings by eye. At 1024 px also measure the toolbar's vertical
center against the column labels' and the first `.footer-link`'s: the approved mockup's -10 px
puts it level with the labels and the brand mark (spec, Layout), and the Task 5 screenshots show
it.

- [ ] **Step 8: Unit suite and commit**

Run: `npm test`
Expected: PASS.

```bash
npm run check
git add src/components/Footer.tsx src/App.tsx src/i18n/nb.json src/i18n/en.json src/styles/main.css tests/footer.test.tsx
git commit -m "feat(web): footer with labeled columns, Kilder og lisenser and the history guide"
```

---

### Task 4: Footer guards (e2e)

**Files:**
- Modify: `web/e2e/footer.spec.ts` (rewrite the guards after the 113 test)
- Modify: `web/e2e/landing.spec.ts:184-202` ("fits one 1920 x 950 screen": the test, its title
  and the comment above it, which still say the footer is included)
- Modify: `web/src/styles/main.css:363-367` (the `--air` comment: the landing content, not the
  footer, keeps its one-screen fit at 950)
- Test: both files, plus the full `e2e/history.spec.ts`, `e2e/reflow.spec.ts`,
  `e2e/anchor.spec.ts` and `e2e/aboutNav.spec.ts` as regression

**Interfaces:**
- Consumes: Task 3's class names (`.footer-row` and its four children, `.footer-link`,
  `.footer-liability`, `.footer-tip-host`, `.footer-divider`); `settle`, `hydrated`,
  `noHorizontalScroll`, `setTheme`, `THEMES`, `rowsOf`, `Box` from `e2e/helpers.ts`.
- Produces: nothing later tasks call.

- [ ] **Step 1: Change the landing guard**

In `web/e2e/landing.spec.ts`, replace the body after `await page.locator(".helpline-row").first().waitFor()`
in "the landing page fits one 1920 x 950 screen" with:

```ts
			// Spec 2026-12-18 (Guards): the landing content ends on the first screen and the
			// footer starts on it; the footer itself may run below the fold.
			const m = await page.evaluate(() => ({
				helpBottom: Math.round(
					(document.querySelector(".helpline-groups") as Element).getBoundingClientRect().bottom
				),
				footerTop: Math.round(
					(document.querySelector("footer") as Element).getBoundingClientRect().top
				),
			}))
			expect(m.helpBottom).toBeLessThanOrEqual(950)
			expect(m.footerTop).toBeLessThanOrEqual(950)
```

Rename the test to `the landing content fits one 1920 x 950 screen and the footer starts on it`
and make the comment above the loop say the same. In `main.css`, change the `--air` comment's
"so the page keeps its one-screen fit at 950" to "so the landing content keeps its one-screen fit
at 950 (the footer starts on that screen and may run below it)". Stage `src/styles/main.css` in
this task's commit.

- [ ] **Step 2: Measure the stacked heights, both languages**

With the site built and served as in Task 3 Step 7, write a scratch Playwright script
`web/scratch-heights.spec.ts`:

```ts
import { test } from "@playwright/test"
import { settle } from "./e2e/helpers.ts"

for (const path of ["/", "/en/"]) {
	for (const width of [320, 375, 768, 1024, 1280, 1600, 1920]) {
		test(`${path} ${width}`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 })
			await page.goto(path)
			await settle(page)
			const h = await page.locator("footer").evaluate((f) => f.getBoundingClientRect().height)
			console.log(`HEIGHT ${path} ${width} ${Math.round(h)}`)
		})
	}
}
```

Run: `npx playwright test scratch-heights.spec.ts --reporter=line 2>&1 | grep HEIGHT`
Expected: nb at 320 = 283, 375 = 291, 768 = 168 (spec, within 2 px), and every width from 1024
at or below 152. Note the six stacked numbers (nb and en at 320, 375, 768) for Step 3. If nb
misses the spec by more than 2 px, stop and report. Delete `scratch-heights.spec.ts` afterwards.

- [ ] **Step 3: Rewrite the footer guards**

In `web/e2e/footer.spec.ts`, keep the imports, keep the 113 test loop, and keep the local `Box`
type and the local `rowsOf` (it groups by top within 4 px; the shared helper in `helpers.ts`
groups by center within 22 px, which at 768 px puts the toolbar and the second link row, 18 px
apart at the bottom, into one row). Replace everything after `rowsOf` with the following. Fill `STACKED` with the
six numbers from Step 2.

```ts
// Every footer control except the 113 link (its 44 px target is an ::after box, checked above).
async function footerControls(page: Page): Promise<Box[]> {
	return page.evaluate(() =>
		[...document.querySelectorAll<HTMLElement>("footer a, footer button")]
			.filter((el) => !el.closest(".footer-liability"))
			.map((el) => {
				const r = el.getBoundingClientRect()
				return {
					// biome-ignore lint/performance/useDomNodeTextContent: the label is the rendered text, so innerText is the point
					label: el.innerText.trim() || el.querySelector(".visually-hidden")?.textContent || "",
					top: r.top,
					bottom: r.bottom,
					height: r.height,
				}
			})
	)
}

// Spec 2026-12-18 (Guards, Height): one row of four groups from 1024 px, at most 152 px tall.
// Review Focus 4: both themes.
for (const width of [1024, 1280, 1600, 1920]) {
	for (const theme of THEMES) {
		for (const path of paths) {
			test(`footer ${path} at ${width} px (${theme}): one row, 152 px at most`, async ({
				page,
			}) => {
				await page.setViewportSize({ width, height: 950 })
				await setTheme(page, theme)
				await page.goto(path)
				await settle(page)
				const m = await page.locator(".footer-row").evaluate((row) => ({
					height: (row.closest("footer") as Element).getBoundingClientRect().height,
					tops: [...row.children].map((g) => Math.round(g.getBoundingClientRect().top)),
					lefts: [...row.children].map((g) => g.getBoundingClientRect().left),
				}))
				expect(m.height).toBeLessThanOrEqual(152)
				// Four groups side by side: each starts right of the one before it, and none starts
				// lower than the brand's top plus the toolbar's 10 px pull-up.
				for (let i = 1; i < 4; i++) expect(m.lefts[i]).toBeGreaterThan(m.lefts[i - 1])
				expect(Math.max(...m.tops) - Math.min(...m.tops)).toBeLessThanOrEqual(12)
			})
		}
	}
}

// The stacked heights, measured on the build (Task 4 Step 2), within 2 px.
const STACKED = {
	"/": { 320: 283, 375: 291, 768: 168 },
	"/en/": { 320: 0, 375: 0, 768: 0 },
} as const
for (const path of paths) {
	for (const width of [320, 375, 768] as const) {
		test(`the footer on ${path} is ${STACKED[path][width]} px tall at ${width} px`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height: 900 })
			await page.goto(path)
			await settle(page)
			const h = await page.locator("footer").evaluate((f) => f.getBoundingClientRect().height)
			expect(Math.abs(h - STACKED[path][width])).toBeLessThanOrEqual(2)
		})
	}
}

for (const width of [320, 375, 768, 1024, 1280, 1920]) {
	for (const path of paths) {
		test(`footer ${path} at ${width} px: every control 44 px, one bottom edge per row`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height: 900 })
			await page.goto(path)
			await settle(page)
			for (const row of rowsOf(await footerControls(page))) {
				for (const box of row) expect(box.height, box.label).toBeCloseTo(44, 0)
				const bottoms = row.map((b) => b.bottom)
				expect(Math.max(...bottoms) - Math.min(...bottoms)).toBeLessThan(1)
			}
			// The two link columns' rows share their bottom edges.
			const cols = await page.evaluate(() =>
				[".footer-col-about", ".footer-col-privacy"].map((s) =>
					[...document.querySelectorAll(`${s} .footer-link`)].map(
						(a) => a.getBoundingClientRect().bottom
					)
				)
			)
			for (let i = 0; i < 2; i++) expect(Math.abs(cols[0][i] - cols[1][i])).toBeLessThan(1)
		})
	}
}

for (const width of [320, 375, 768]) {
	test(`at ${width} px the flag glyph lines up with the text edge`, async ({ page }) => {
		await page.setViewportSize({ width, height: 812 })
		await page.goto("/")
		await settle(page)
		const m = await page.evaluate(() => ({
			glyph: (document.querySelector("footer .footer-bar a svg") as Element).getBoundingClientRect()
				.left,
			text: (document.querySelector("footer .footer-liability") as Element).getBoundingClientRect()
				.left,
		}))
		expect(Math.abs(m.glyph - m.text)).toBeLessThanOrEqual(1)
	})
}

// Spec: Tooltips. Above the control, at least 15 px from both viewport edges, hoverable, and
// Escape hides them. The centered English GitHub tip is the tight one.
for (const width of [320, 375, 768, 1024, 1920]) {
	for (const path of paths) {
		test(`footer tooltips on ${path} at ${width} px sit above their control, on screen`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height: 900 })
			await page.goto(path)
			await settle(page)
			const hosts = page.locator("footer .footer-tip-host")
			await expect(hosts).toHaveCount(5)
			for (let i = 0; i < 5; i++) {
				const host = hosts.nth(i)
				await host.hover()
				const tip = host.locator(".footer-tip")
				await expect(tip).toBeVisible()
				const m = await host.evaluate((el) => {
					const h = el.getBoundingClientRect()
					const b = (el.querySelector(".footer-tip-bubble") as Element).getBoundingClientRect()
					const t = (el.querySelector(".footer-tip") as Element).getBoundingClientRect()
					return {
						hostTop: h.top,
						tipBottom: t.bottom,
						left: b.left,
						right: b.right,
						vw: document.documentElement.clientWidth,
						bubbleX: b.left + b.width / 2,
						bubbleY: b.top + b.height / 2,
					}
				})
				expect(m.tipBottom).toBeLessThanOrEqual(m.hostTop + 1)
				expect(m.left).toBeGreaterThanOrEqual(15)
				expect(m.right).toBeLessThanOrEqual(m.vw - 15)
				await page.mouse.move(m.bubbleX, m.bubbleY, { steps: 5 })
				await expect(tip).toBeVisible()
			}
			await page.keyboard.press("Escape")
			await expect(hosts.nth(4).locator(".footer-tip")).toBeHidden()
		})
	}
}

// Keyboard users get the tooltip on :focus-visible. Shift+Tab from GitHub is a real keyboard move
// onto the flag.
test("the flag tooltip shows on keyboard focus", async ({ page }) => {
	await page.setViewportSize({ width: 1920, height: 950 })
	await page.goto("/")
	await settle(page)
	await page.getByRole("contentinfo").getByRole("link", { name: "Kildekode på GitHub" }).focus()
	await page.keyboard.press("Shift+Tab")
	const flag = page.getByRole("contentinfo").getByRole("link", { name: "Meld feil" })
	await expect(flag).toBeFocused()
	await expect(flag.locator(".footer-tip")).toBeVisible()
})

// A one-line column link's box is as wide as its text; a wrapped one never wider than its column.
for (const width of [320, 1280]) {
	test(`at ${width} px each column link hugs its text`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 })
		await page.goto("/")
		await settle(page)
		const links = await page.evaluate(() =>
			[...document.querySelectorAll<HTMLElement>("footer .footer-link")].map((a) => {
				const range = document.createRange()
				range.selectNodeContents(a)
				const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size
				return {
					// biome-ignore lint/performance/useDomNodeTextContent: the rendered text names it
					label: a.innerText,
					lines,
					box: a.getBoundingClientRect().width,
					text: range.getBoundingClientRect().width,
					col: (a.parentElement as Element).getBoundingClientRect().width,
				}
			})
		)
		for (const l of links) {
			if (l.lines === 1) expect(Math.abs(l.box - l.text), l.label).toBeLessThanOrEqual(1)
			else expect(l.box, l.label).toBeLessThanOrEqual(l.col + 0.5)
		}
	})
}

// From 1600 px the footer uses the page's four 16 px-gap columns, the grid /personvern lays out
// (main.css, .about-layout): groups 1 to 3 start at columns 1 to 3, the toolbar ends at the
// content box's right edge. /sok is not the reference: its cards sit beside a 280 px sidebar.
for (const width of [1600, 1920]) {
	test(`at ${width} px the footer groups line up with the page's four columns`, async ({
		page,
	}) => {
		await page.setViewportSize({ width, height: 900 })
		await page.goto("/personvern")
		await settle(page)
		const m = await page.evaluate(() => {
			const main = document.querySelector("main") as HTMLElement
			const cs = getComputedStyle(main)
			const padL = Number.parseFloat(cs.paddingLeft)
			const padR = Number.parseFloat(cs.paddingRight)
			const left = main.getBoundingClientRect().left + padL
			const col = (main.clientWidth - padL - padR - 3 * 16) / 4
			const groups = [...(document.querySelector(".footer-row") as Element).children].map((g) =>
				g.getBoundingClientRect()
			)
			const bar = (document.querySelector(".footer-bar") as Element).lastElementChild as Element
			return {
				columnLefts: [0, 1, 2].map((i) => left + i * (col + 16)),
				groupLefts: groups.slice(0, 3).map((r) => r.left),
				// The page's own grid agrees: the side nav in column 1, the text from column 2.
				nav: (document.querySelector(".about-nav") as Element).getBoundingClientRect().left,
				article: (document.querySelector(".about-article") as Element).getBoundingClientRect()
					.left,
				contentRight: left + 4 * col + 3 * 16,
				barRight: bar.getBoundingClientRect().right,
			}
		})
		for (let i = 0; i < 3; i++)
			expect(Math.abs(m.groupLefts[i] - m.columnLefts[i])).toBeLessThanOrEqual(1)
		expect(Math.abs(m.groupLefts[0] - m.nav)).toBeLessThanOrEqual(1)
		expect(Math.abs(m.groupLefts[1] - m.article)).toBeLessThanOrEqual(1)
		expect(Math.abs(m.barRight - m.contentRight)).toBeLessThanOrEqual(1)
	})
}

for (const width of [320, 768, 1280]) {
	for (const path of paths) {
		test(`with text at 200 % the footer on ${path} at ${width} px never scrolls sideways`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height: 900 })
			await page.goto(path)
			await settle(page)
			await page.evaluate(() => {
				document.documentElement.style.fontSize = "200%"
			})
			expect(await noHorizontalScroll(page)).toBe(true)
		})
	}
}

// A word spilling into the next column never moves the document's width, so the sideways check
// above cannot see it. Red case: without overflow-wrap on .footer-col the 320 px, 200 % run fails.
for (const width of [320, 375]) {
	for (const path of paths) {
		for (const scale of ["100%", "200%"]) {
			test(`at ${width} px, ${scale} text, ${path}: no footer link overflows its column`, async ({
				page,
			}) => {
				await page.setViewportSize({ width, height: 900 })
				await page.goto(path)
				await settle(page)
				await page.evaluate((s) => {
					document.documentElement.style.fontSize = s
				}, scale)
				// A 1fr track grows to a long word's min-content, so the link never overflows its
				// own box; the defect shows as a link or column running past its container.
				const m = await page.evaluate(() => {
					const row = document.querySelector(".footer-row") as HTMLElement
					const rcs = getComputedStyle(row)
					const rowRight =
						row.getBoundingClientRect().right - Number.parseFloat(rcs.paddingRight)
					const links = [...document.querySelectorAll<HTMLElement>("footer .footer-link")]
					const [a, b] = [".footer-col-about", ".footer-col-privacy"].map((s) =>
						(document.querySelector(s) as Element).getBoundingClientRect()
					)
					return {
						overflowing: links
							.filter(
								(l) =>
									l.scrollWidth > l.clientWidth ||
									l.getBoundingClientRect().right >
										(l.parentElement as Element).getBoundingClientRect().right + 0.5
							)
							// biome-ignore lint/performance/useDomNodeTextContent: the rendered text names it
							.map((l) => l.innerText),
						overlap: a.right > b.left + 0.5 && a.top < b.bottom && b.top < a.bottom,
						pastRow: b.right > rowRight + 0.5,
					}
				})
				expect(m.overflowing).toEqual([])
				expect(m.overlap).toBe(false)
				expect(m.pastRow).toBe(false)
			})
		}
	}
}

test("forced colors: the divider keeps a border, focus is Highlight, the pressed pill stays marked", async ({
	page,
}) => {
	await page.setViewportSize({ width: 1280, height: 900 })
	await page.emulateMedia({ forcedColors: "active" })
	await setTheme(page, "dark")
	await page.goto("/")
	await settle(page)
	const divider = await page.locator("footer .footer-divider").evaluate((el) => {
		const s = getComputedStyle(el)
		return { style: s.borderInlineStartStyle, width: Number.parseFloat(s.borderInlineStartWidth) }
	})
	expect(divider.style).toBe("solid")
	expect(divider.width).toBeGreaterThanOrEqual(1)
	const flag = page.getByRole("contentinfo").getByRole("link", { name: "Meld feil" })
	await page.getByRole("contentinfo").getByRole("link", { name: "Kildekode på GitHub" }).focus()
	await page.keyboard.press("Shift+Tab")
	await expect(flag).toBeFocused()
	const outline = await flag.evaluate((el) => getComputedStyle(el).outlineColor)
	const highlight = await page.evaluate(() => {
		const probe = document.createElement("span")
		probe.style.color = "Highlight"
		document.body.append(probe)
		const color = getComputedStyle(probe).color
		probe.remove()
		return color
	})
	expect(outline).toBe(highlight)
	const pressed = page.locator('footer .theme-pill-btn[aria-pressed="true"]')
	await expect(pressed).toHaveCount(1)
	const border = await pressed.evaluate((el) => {
		const s = getComputedStyle(el)
		return { style: s.borderTopStyle, width: Number.parseFloat(s.borderTopWidth) }
	})
	expect(border.style).toBe("solid")
	expect(border.width).toBeGreaterThanOrEqual(2)
})

// Each footer control's center hits that control, on the stacked layouts where the 113 box and
// the columns sit closest.
for (const width of [320, 375, 768]) {
	test(`at ${width} px every footer control's center hits that control`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 })
		await page.goto("/")
		await settle(page)
		await page.locator("footer").scrollIntoViewIfNeeded()
		const missed = await page.evaluate(() =>
			[...document.querySelectorAll<HTMLElement>("footer a, footer button")]
				.filter((el) => !el.closest(".footer-liability"))
				.filter((el) => {
					el.scrollIntoView({ block: "center" })
					const r = el.getBoundingClientRect()
					const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
					return !(at && el.contains(at))
				})
				// biome-ignore lint/performance/useDomNodeTextContent: the rendered text names it
				.map((el) => el.innerText || el.getAttribute("href"))
		)
		expect(missed).toEqual([])
	})
}

// Spec 2026-12-18: a press on the footer link to the page shown adds no entry, shows the page
// from its top and focuses the h1. Review Focus 2: Enter does the same as a click.
for (const [path, name, heading] of [
	["/om", "Om Varde og ansvar", /^Om Varde/],
	["/kilder", "Kilder og lisenser", /^Kilder/],
	["/personvern", /^Ingen sporing/, /^Personvern$/],
] as const) {
	for (const how of ["click", "Enter"] as const) {
		test(`on ${path} the footer's own link (${how}) goes to the top without a new entry`, async ({
			page,
		}) => {
			await page.setViewportSize({ width: 375, height: 812 })
			await page.goto(path)
			await settle(page)
			await hydrated(page)
			const before = await page.evaluate(() => history.length)
			const link = page.getByRole("contentinfo").getByRole("link", { name })
			if (how === "click") await link.click()
			else {
				await link.focus()
				await page.keyboard.press("Enter")
			}
			await expect(page.getByRole("heading", { level: 1, name: heading })).toBeFocused()
			expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(0)
			expect(await page.evaluate(() => history.length)).toBe(before)
		})
	}
}

// Review Focus 3: the history link on /personvern itself is a same-page fragment jump. It lands on
// the guide heading, and Back returns to the footer.
test("on /personvern «Slik sletter du historikken» jumps to the guide and Back returns", async ({
	page,
}) => {
	await page.setViewportSize({ width: 375, height: 812 })
	await page.goto("/personvern")
	await settle(page)
	await hydrated(page)
	const link = page.getByRole("contentinfo").getByRole("link", { name: "Slik sletter du historikken" })
	await link.scrollIntoViewIfNeeded()
	const footerY = await page.evaluate(() => Math.round(window.scrollY))
	await link.click()
	await expect(page).toHaveURL(/\/personvern#slett-historikk$/)
	await expect(page.locator("#slett-historikk")).toBeInViewport()
	await page.goBack()
	await expect(page).toHaveURL(/\/personvern$/)
	await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(footerY)
})
```

Check the `/om` and `/kilder` h1 text in `AboutPage.tsx` and `SourcesPage.tsx` (or their
`about.*` / `sources.*` keys) and tighten the `heading` patterns to the exact headings. The old
tests this replaces are: "one row, 69 px at most", the GitHub glyph test, the four-host tooltip
test, "the GitHub tooltip shows on keyboard focus", "the footer is N px tall", "the note link's
lines are 44 px", "on /personvern the note link goes to the top without a new history entry", "the
note link steals no hits" and the separate forced-colors pill test (now folded into the
forced-colors test above).

- [ ] **Step 4: Prove the overflow guard can fail**

Temporarily delete `overflow-wrap: anywhere;` from `.footer-col` in `main.css`, rebuild
(`npm run build:site`), and run:
`npx playwright test e2e/footer.spec.ts -g "no footer link overflows|never scrolls sideways"`
Expected: at least the 320 px, 200 % run FAILS (in the overflow test, the sideways test, or
both). Restore the line, rebuild, run again: PASS.
If nothing fails without it, the guard does not see the defect: report that instead of moving on.

- [ ] **Step 5: Run the footer, landing and neighboring e2e**

Run: `npx playwright test e2e/footer.spec.ts e2e/landing.spec.ts e2e/history.spec.ts e2e/reflow.spec.ts e2e/anchor.spec.ts e2e/aboutNav.spec.ts e2e/samePage.spec.ts`
Expected: PASS. `history.spec.ts` "a focused footer link at 375 px is never under the bar" now
focuses the GitHub link (the last footer link); that is fine. If the landing test fails on
`footerTop`, report the measured numbers (spec: helpline groups end at 822/823, footer starts at
881 before this change).

- [ ] **Step 6: Commit**

```bash
npm run check
git add e2e/footer.spec.ts e2e/landing.spec.ts src/styles/main.css
git commit -m "test(web): footer guards for the labeled columns, wide alignment and same-page presses"
```

---

### Task 5: Visual check, full suite, PR draft

**Files:**
- No source changes expected. A defect found here goes back to the task that owns the code, as
  its own commit.

- [ ] **Step 1: Screenshots for Malin**

With the site built and served, take one batched round of screenshots of the footer on `/` at
320, 375, 768, 1024, 1280, 1600 and 1920 px, dark and light, plus 1280 px with forced colors, and
`/personvern` at 375 px with the Personvern line marked current. Check each against the spec's
Layout section and the visual rules: controls on one row share one height and bottom edge; labels
(«OM NETTSTEDET», «PERSONVERN», «© VARDE») are set apart from links by size and case; nothing
clipped or overflowing. Fix, then confirm in at most one more round. Show her the set (as a
rendered page) with the measured heights beside each width, and flag the one choice the spec left
open: the brand group uses the `BrandMark` ring at 24 px (spec), where the measured mockup drew
the text wordmark «Varde»; the row height is the same 24 px either way.

- [ ] **Step 2: Full suites**

Run: `npm test` then the full `npm run e2e` (both, not a subset).
Expected: PASS. Report any failure with its output; a known flake (`errorRecovery.test.tsx:45`,
the Hamar kommune-page flake) is rerun once and named in the report if it recurs.

- [ ] **Step 3: Check the plan against the spec**

Run the `drift-report` skill on the spec and the branch diff, or read the spec's Content, Layout,
Tooltips, Router and Guards sections against the diff. Every row of the Content table, every row
of the Layout table, and every bullet under Guards and tests must map to code or a test. List any
gap and close it before the PR.

- [ ] **Step 4: Review gate and PR text**

Run `/code-review high` on the branch diff (the change touches the router and focus, not sign-in,
permissions or user data). Fix or disprove every bug finding. Then draft the PR (first person, no
AI attribution, no third-party names):

```markdown
## What

The footer gets four labeled groups: the brand with the liability line, «Om nettstedet» (Om
Varde og ansvar, Kilder og lisenser), «Personvern» (the no-tracking line and «Slik sletter du
historikken») and the toolbar (Meld feil as a flag icon, GitHub, the theme pill). It lays out in
two columns on a phone, three from 768 px, one row from 1024 px and on the card grid from
1600 px.

A press on a link to the page you are on now counts as an arrival in the router: no new history
entry, the page shows from its top and the heading takes focus. That replaces the per-link
`focusPageTop` handlers and covers every `Link`, the header, the Meny and the acute strip
included.

## Why

Since the Om Varde split, /kilder and the history guide had no footer link, and the old footer
was one dense row of small text.

Spec: docs/superpowers/specs/2026-12-18-varde-footer-redesign-design.md
Plan: docs/superpowers/plans/2026-12-18-varde-footer-redesign.md

## Checks

- npm test and the full npm run e2e pass locally.
- Footer heights (nb): <fill from Task 4 Step 2>.
```

Replace the heights line with the measured numbers before opening. Open the PR only after her go
on the screenshots.

> Stress-tested 2026-12-18 (skill 963c211): 6 applied, 1 adapted, 1 decided by me.
