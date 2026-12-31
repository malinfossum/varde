# Om Varde Split Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Split the single Om Varde page into three short pages (`/om`, `/personvern`, `/kilder`) with a side nav from 1024 px, then add the history guide to `/personvern` in a second PR.

**Architecture:** Two new route kinds (`privacy`, `sources`) in `urlState.ts`, three lazy page components that share one `AboutLayout` (head, side nav, h1 with arrival focus, bottom lines, date). Each page reads its own text-key prefix (`about.`, `privacy.`, `sources.`), so each page gets its own date and hash pin. The footer note becomes the interim link to `/personvern`. The pipeline's user agent points at `/kilder#vardebot`.

**Tech Stack:** React 19 + TypeScript (Vite, Tailwind 4, prerender to static HTML), Vitest + Testing Library + vitest-axe, Playwright (Chromium) against `vite preview` of the prerendered build. Pipeline: Node + TypeScript with its own Vitest suite.

**Spec:** `docs/superpowers/specs/2026-12-16-varde-om-varde-split-design.md` (approved 16.12.2026). Read it before any task; this plan argues from it.

## Global Constraints

- Paths: `/om`, `/personvern`, `/kilder`; English `/en/om`, `/en/personvern`, `/en/kilder`.
- Route kinds: `about`, `privacy`, `sources`. Components: `AboutPage.tsx` (slimmed), `PrivacyPage.tsx`, `SourcesPage.tsx`, shared `AboutLayout.tsx`, side nav `AboutNav.tsx`.
- Text-key prefixes: `about.*` for `/om`, `privacy.*` for `/personvern`, `sources.*` for `/kilder`. A page may also read `footer.*` (side nav links), `aboutNav.label` and `about.updated`. Nothing else.
- Moved strings keep their text word for word. New copy is exactly the spec's table (`## Text keys and copy`).
- Dates: `ABOUT_UPDATED`, `PRIVACY_UPDATED`, `SOURCES_UPDATED`, ISO `yyyy-mm-dd`, shown as `dd.mm.yyyy`. On split day all three are the merge day.
- Each hash covers its prefix in nb and en minus `about.updated`, plus `REPORT_ADDRESS`; the `/kilder` hash also covers each credit's line and link.
- Side nav: label «Sider om Varde» / "Pages about Varde", 15rem wide, 48 px gap, text at most 65ch, 44 px rows, 3 px start border (gray, accent on the current link), bold + `aria-current="page"` on the current link, sticky at header height plus 24 px, `display: none` below 1024 px. From 1600 px (`min-[100rem]` / `@media (min-width: 1600px)`): four columns with 16 px gaps, nav in column 1, text from column 2.
- Rhythm: 48 px between sections, 12 px between paragraphs, a heading 8 px above its text.
- A link with a fragment is a plain `<a href={`${pathFor(lang, path)}#id`}>`; a link without one uses `Link`.
- User agent: `VardeBot/1.0 (+https://varde.pages.dev/kilder#vardebot)`.
- Footer heights stay 265 px at 320 and 375, 245 at 768, 69 from 1024.
- Repo rules: all code and comments in English, US spelling, no em dashes, times `13:20`, dates `16.12.2026` in UI text. Commit messages without any AI attribution or `Co-Authored-By`. Stage named files only, never `git commit -a`.
- Mobile-first CSS: base styles for the smallest screen, `min-width` queries only.

## Review Focus

1. **A key that was renamed or typed wrong shows as raw text.** `translate()` returns the key itself when a string is missing, so a missed rename prints `about.botHeading` on the page. Expected: no text on any of the six pages looks like a key. Test: Task 2, `tests/aboutKeys.test.tsx`.
2. **The language picker on a new page.** A visitor on `/personvern` who switches to English expects `/en/personvern`, not the landing page. Test: Task 1, `switchLangPath` both ways for both new pages.
3. **An old bookmark with an anchor** (`/om#vardebot`, `/om#kilder-og-lisenser`). Expected: `/om` loads at its top, no error, and the VardeBot line and the sources link are on the page. Test: Task 3, `e2e/aboutPages.spec.ts`.
4. **Back after a side-nav move.** Expected: Back returns to the page you left, with focus on a visible link to the page you came from (the router's return-to-link rule), not on `<body>`. Test: Task 4, `e2e/aboutNav.spec.ts`.
5. **Enter on the current side-nav link.** A keyboard user pressing Enter on the current page's link expects the same as a click: no new history entry, scroll to top, focus on the h1. Test: Task 4, `e2e/aboutNav.spec.ts`.

---

## Setup (before Task 1)

- [ ] **Step 1: Worktree from main**

```bash
cd C:/Users/Nugget/Documents/Development/GitHub/repos/varde
git fetch origin
git worktree add ../../worktrees/varde/om-varde-split -b feat/om-varde-split origin/main
cd ../../worktrees/varde/om-varde-split
```

- [ ] **Step 2: Spec and plan in the worktree**

If `docs/om-varde-split-spec` has merged, both files are on main. If not, recreate them as local copies git ignores:

```bash
mkdir -p docs/superpowers/specs docs/superpowers/plans
git show origin/docs/om-varde-split-spec:docs/superpowers/specs/2026-12-16-varde-om-varde-split-design.md > docs/superpowers/specs/2026-12-16-varde-om-varde-split-design.md
git show origin/docs/om-varde-split-spec:docs/superpowers/plans/2026-12-16-varde-om-varde-split.md > docs/superpowers/plans/2026-12-16-varde-om-varde-split.md
printf '%s\n' docs/superpowers/specs/2026-12-16-varde-om-varde-split-design.md docs/superpowers/plans/2026-12-16-varde-om-varde-split.md >> "$(git rev-parse --git-path info/exclude)"
```

- [ ] **Step 3: Dependencies and e2e data**

```bash
cd web && npm ci && mkdir -p public/data && cp e2e/fixtures/data/*.json public/data/ && cd ..
cd pipeline && npm ci && cd ..
```

- [ ] **Step 4: Baseline is green**

Run: `cd web && npm test && npm run typecheck && npm run lint`
Expected: all pass. A red baseline is reported before any change.

**Port trap for every e2e run in this plan:** `npm run e2e` starts `vite preview` on 4173 with `--strictPort`. If another project holds 4173, never stop it. Make a scratch config instead and delete it after the run:

```bash
cd web
sed 's/4173/4174/g' playwright.config.ts > playwright.scratch.config.ts
npm run build:site && npx playwright test -c playwright.scratch.config.ts
rm playwright.scratch.config.ts
```

`vite preview` serves the last `dist`. After any source change, rebuild (`npm run build:site`) before an e2e run.

---

# Part 1: the split PR

### Task 1: Two new route kinds

**Files:**
- Modify: `web/src/services/urlState.ts:3-10` (Route type), `:20-30` (parseRoute), `:47-64` (routePath)
- Test: `web/tests/urlState.test.ts` (after the `/om` test at line 134)

**Interfaces:**
- Produces: `Route` gains `{ kind: "privacy" }` and `{ kind: "sources" }`. `parseRoute("/personvern")` and `parseRoute("/kilder")` return them; `routePath` prints `/personvern` and `/kilder`. Tasks 2 to 5 rely on these kind names.

- [ ] **Step 1: Write the failing tests**

Add after the `/om is the About page in both languages` test in `web/tests/urlState.test.ts`:

```ts
test("/personvern and /kilder are the privacy and sources pages in both languages", () => {
	expect(parseRoute("/personvern")).toEqual({ kind: "privacy" })
	expect(parseRoute("/kilder")).toEqual({ kind: "sources" })
	expect(parseUrl("/en/personvern")).toEqual({ lang: "en", route: { kind: "privacy" } })
	expect(parseUrl("/en/kilder")).toEqual({ lang: "en", route: { kind: "sources" } })
	expect(routePath({ kind: "privacy" })).toBe("/personvern")
	expect(routePath({ kind: "sources" })).toBe("/kilder")
})

// Review Focus 2: the language picker keeps the visitor on the page they are reading.
test("a language switch on the privacy and sources pages stays on the page", () => {
	expect(switchLangPath("/personvern", "en")).toBe("/en/personvern")
	expect(switchLangPath("/en/personvern", "nb")).toBe("/personvern")
	expect(switchLangPath("/kilder", "en")).toBe("/en/kilder")
	expect(switchLangPath("/en/kilder", "nb")).toBe("/kilder")
})
```

`switchLangPath` is already imported in this file (the `/kommune` test uses it).

- [ ] **Step 2: Run them to verify they fail**

Run: `cd web && npx vitest run tests/urlState.test.ts`
Expected: FAIL. `parseRoute("/personvern")` returns `{ kind: "notFound" }`.

- [ ] **Step 3: Implement**

In `web/src/services/urlState.ts`, extend the type:

```ts
export type Route =
	| { kind: "landing" }
	| { kind: "list" }
	| { kind: "about" }
	| { kind: "privacy" }
	| { kind: "sources" }
	| { kind: "kommuneIndex" }
	| { kind: "detail"; id: number }
	| { kind: "kommune"; slug: string }
	| { kind: "notFound" }
```

In `parseRoute`, after the `/om` line:

```ts
	if (pathname === "/personvern") return { kind: "privacy" }
	if (pathname === "/kilder") return { kind: "sources" }
```

In `routePath`, after `case "about"`:

```ts
		case "privacy":
			return "/personvern"
		case "sources":
			return "/kilder"
```

- [ ] **Step 4: Run the tests and the type check**

Run: `cd web && npx vitest run tests/urlState.test.ts && npm run typecheck`
Expected: PASS, no type errors.

- [ ] **Step 5: Commit**

```bash
git add web/src/services/urlState.ts web/tests/urlState.test.ts
git commit -m "feat(web): /personvern and /kilder route kinds, both languages"
```

---

### Task 2: Three pages, their keys, dates and pins

The split itself: the keys move to their page's prefix, the new copy lands, `AboutLayout` holds what the three pages share, and each page has its own test file, date and pin. The side nav and the layout CSS follow in Task 4; this task already uses their class names.

**Files:**
- Create: `web/src/components/AboutLayout.tsx`, `web/src/components/PrivacyPage.tsx`, `web/src/components/SourcesPage.tsx`
- Create: `web/tests/aboutPages.tsx` (shared test helpers), `web/tests/privacy.test.tsx`, `web/tests/sources.test.tsx`, `web/tests/aboutKeys.test.tsx`
- Modify: `web/src/components/AboutPage.tsx` (whole file), `web/src/components/CreditsSection.tsx`, `web/src/components/VardeBotSection.tsx`, `web/src/components/ManagerNotice.tsx`, `web/src/App.tsx:43-45` and `:115`
- Modify: `web/src/i18n/nb.json`, `web/src/i18n/en.json` (by script, Step 1)
- Modify (rewrite): `web/tests/about.test.tsx`
- Modify: `web/tests/axe.test.tsx:68`, `web/tests/hydration.test.tsx:107-108`, `web/tests/errorRecovery.test.tsx:117`, `web/tests/historyButtons.test.tsx:217`, `web/tests/lazyRestoreFocus.test.tsx:48,52`

**Interfaces:**
- Consumes: route kinds `privacy`, `sources` (Task 1).
- Produces:
  - `AboutLayout({ arrival, current, path, title, description, heading, updated, notes?, children })` where `current: AboutPageId`, `updated: string` (ISO), `notes?: ReactNode`.
  - `export type AboutPageId = "about" | "privacy" | "sources"` (in `AboutLayout.tsx` for now; Task 4 moves it to `AboutNav.tsx` and re-exports nothing, see Task 4).
  - `export const ABOUT_UPDATED`, `PRIVACY_UPDATED`, `SOURCES_UPDATED` from their page files.
  - `export function AboutPage / PrivacyPage / SourcesPage({ arrival }: { arrival: number })`.
  - Class names Task 4 styles: `about-layout` (wrapper div), `about-article` (the article, also keeps `about`), `about-foot` (bottom lines).
  - Test helpers in `tests/aboutPages.tsx`: `type Lang`, `text(lang, key)`, `renderAt(path)`, `h2sIn(main)`, `pageTextHash(prefix, extra?)`.

- [ ] **Step 1: Move and add the keys by script**

Create the scratch script `web/rename-keys.mjs` (deleted in Step 3):

```js
import { readFileSync, writeFileSync } from "node:fs"

const RENAMES = {
	"about.privacyUseHeading": "privacy.useHeading",
	"about.privacyBody": "privacy.useBody",
	"about.sourceHeading": "sources.codeHeading",
	"about.sourceBody": "sources.codeBody",
}
const DROPPED = new Set(["about.creditsHeading", "about.privacyHeading"])
const toPrivacy = /^about\.(managers|notice|datatilsynet)/
const toSources = /^about\.(credits|nlod|ccBy|bot)/

// New and changed copy, word for word from the spec's table.
const NEW = {
	nb: {
		after: {
			"footer.report": {
				"footer.privacy": "Personvern",
				"footer.sources": "Kilder og lisenser",
			},
			"about.updated": {
				"about.sourcesLink": "Se alle kilder og lisenser",
				"about.vardeBotLine": "Har VardeBot besøkt nettstedet ditt? {link}",
				"about.vardeBotLink": "Les om VardeBot",
				"about.privacyLine": "Slik behandler Varde personopplysninger: {link}",
				"about.privacyLink": "Personvern",
				"aboutNav.label": "Sider om Varde",
				"privacy.pageTitle": "Personvern – Varde",
				"privacy.heading": "Personvern",
				"privacy.description":
					"Ingen sporing og ingen informasjonskapsler. Hvem som er ansvarlig, og hvordan Varde viser telefonnumre til ledere.",
				"sources.pageTitle": "Kilder og lisenser – Varde",
				"sources.heading": "Kilder og lisenser",
				"sources.description":
					"Kildene Varde bruker, lisensene deres, programmet VardeBot og hvor du finner kildekoden.",
			},
		},
		changed: {
			"about.heading": "Om Varde og ansvar",
			"about.description":
				"Hva Varde er og ikke er, hvor opplysningene kommer fra, hvordan du melder feil og hvem som har ansvaret.",
		},
	},
	en: {
		after: {
			"footer.report": {
				"footer.privacy": "Privacy",
				"footer.sources": "Sources and licenses",
			},
			"about.updated": {
				"about.sourcesLink": "See all sources and licenses",
				"about.vardeBotLine": "Has VardeBot visited your website? {link}",
				"about.vardeBotLink": "Read about VardeBot",
				"about.privacyLine": "How Varde handles personal data: {link}",
				"about.privacyLink": "Privacy",
				"aboutNav.label": "Pages about Varde",
				"privacy.pageTitle": "Privacy – Varde",
				"privacy.heading": "Privacy",
				"privacy.description":
					"No tracking and no cookies. Who is responsible, and how Varde shows managers' phone numbers.",
				"sources.pageTitle": "Sources and licenses – Varde",
				"sources.heading": "Sources and licenses",
				"sources.description":
					"The sources Varde uses, their licenses, the VardeBot program and where to find the source code.",
			},
		},
		changed: {
			"about.heading": "About Varde and liability",
			"about.description":
				"What Varde is and is not, where the information comes from, how to report an error and who is responsible.",
		},
	},
}

function rename(key) {
	if (RENAMES[key]) return RENAMES[key]
	if (toPrivacy.test(key)) return key.replace("about.", "privacy.")
	if (toSources.test(key)) return key.replace("about.", "sources.")
	return key
}

for (const lang of ["nb", "en"]) {
	const file = `src/i18n/${lang}.json`
	const strings = JSON.parse(readFileSync(file, "utf8"))
	const out = {}
	let moved = 0
	for (const [key, value] of Object.entries(strings)) {
		if (DROPPED.has(key)) continue
		const next = rename(key)
		if (next !== key) moved++
		out[next] = NEW[lang].changed[key] ?? value
		for (const [k, v] of Object.entries(NEW[lang].after[key] ?? {})) out[k] = v
	}
	if (lang === "en") {
		const before = "with a link to Om Varde."
		if (!out["sources.botWhat"].endsWith(before)) throw new Error("en botWhat changed upstream")
		out["sources.botWhat"] = out["sources.botWhat"].replace(before, "with a link here.")
	}
	// JSON.stringify would turn the soft hyphens and no-break spaces into invisible literals.
	const json = JSON.stringify(out, null, "\t").replace(/\u00AD/g, "\\u00AD").replace(/\u00A0/g, "\\u00a0")
	writeFileSync(file, `${json}\n`)
	console.log(lang, "keys", Object.keys(strings).length, "->", Object.keys(out).length, "moved", moved)
}
```

Run: `cd web && node rename-keys.mjs`
Expected output, exactly:

```
nb keys 220 -> 232 moved 42
en keys 220 -> 232 moved 42
```

(220 keys, 2 dropped, 14 added; 28 keys move to `privacy.`, 14 to `sources.`.)

Then: `grep -c '\\u' src/i18n/nb.json src/i18n/en.json` still prints 4 and 2 (the soft hyphens and no-break spaces stay escaped), `git diff --stat src/i18n` shows only the two JSON files, and `npx biome format src/i18n` reports no changes needed. Read the diff of `en.json` around `sources.botWhat`: it now ends "VardeBot/1.0, with a link here." The nb `sources.botWhat` is unchanged («med lenke hit» stays).

- [ ] **Step 2: Shared test helpers**

Create `web/tests/aboutPages.tsx` (`.tsx`: `renderAt` holds JSX):

```tsx
import { createHash } from "node:crypto"
import { render, within } from "@testing-library/react"
import { App } from "../src/App.tsx"
import en from "../src/i18n/en.json"
import nb from "../src/i18n/nb.json"
import { REPORT_ADDRESS } from "../src/services/contactActions.ts"
import { stubDataFiles } from "./stubData.ts"

export type Lang = "nb" | "en"

// A string as the page shows it in one language.
export function text(lang: Lang, key: string): string {
	const strings: Record<string, string> = lang === "nb" ? nb : en
	const value = strings[key]
	if (value === undefined) throw new Error(`no ${key} in ${lang}.json`)
	return value
}

export function renderAt(path: string) {
	stubDataFiles()
	window.history.replaceState(null, "", path)
	render(<App />)
}

// The page's h2s, once the lazy page has mounted. The loading fallback has an h1 of its own,
// so waiting for an h2 proves the real page is there.
export async function h2sIn(main: HTMLElement): Promise<HTMLElement[]> {
	return within(main).findAllByRole("heading", { level: 2 })
}

// One page's text in both languages: every key with the page's prefix except the shared
// date line, plus REPORT_ADDRESS (all three pages show it) and anything page-specific in
// `extra` (the credits on /kilder). Any change moves the page's date.
export function pageTextHash(prefix: string, extra: Record<string, unknown> = {}): string {
	const strings = { nb, en } as Record<Lang, Record<string, string>>
	const byLang = Object.fromEntries(
		(["nb", "en"] as const).map((lang) => [
			lang,
			Object.keys(strings[lang])
				.filter((key) => key.startsWith(prefix) && key !== "about.updated")
				.sort()
				.map((key) => [key, strings[lang][key]]),
		])
	)
	return createHash("sha256")
		.update(JSON.stringify({ ...byLang, ...extra, address: REPORT_ADDRESS }))
		.digest("hex")
}
```

- [ ] **Step 3: Write the failing page tests**

Delete the scratch script first: `rm web/rename-keys.mjs`.

Replace `web/tests/about.test.tsx` with:

```tsx
import { screen, within } from "@testing-library/react"
import { afterEach, expect, test } from "vitest"
import { ABOUT_UPDATED } from "../src/components/AboutPage.tsx"
import { REPORT_ADDRESS } from "../src/services/contactActions.ts"
import { h2sIn, pageTextHash, renderAt, text } from "./aboutPages.tsx"

afterEach(() => {
	window.history.replaceState(null, "", "/")
})

const pathOf = { nb: "/om", en: "/en/om" } as const
const prefixOf = { nb: "", en: "/en" } as const

test.each(["nb", "en"] as const)("/om (%s) has its sections in order, with their ids", async (lang) => {
	renderAt(pathOf[lang])
	const h2s = await h2sIn(screen.getByRole("main"))
	expect(h2s.map((h) => h.textContent)).toEqual(
		[
			"about.whatHeading",
			"about.notHeading",
			"about.sourcesHeading",
			"about.reportHeading",
			"about.liabilityHeading",
		].map((key) => text(lang, key))
	)
	expect(h2s.map((h) => h.id)).toEqual([
		"about-what",
		"about-not",
		"about-sources",
		"meld-feil",
		"about-liability",
	])
	expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(text(lang, "about.heading"))
})

test.each(["nb", "en"] as const)(
	"/om (%s) ends its sources section with a link to /kilder",
	async (lang) => {
		renderAt(pathOf[lang])
		const heading = await screen.findByRole("heading", {
			level: 2,
			name: text(lang, "about.sourcesHeading"),
		})
		const section = heading.closest("section") as HTMLElement
		const link = within(section).getByRole("link", { name: text(lang, "about.sourcesLink") })
		expect(link).toHaveAttribute("href", `${prefixOf[lang]}/kilder`)
		expect(section.lastElementChild).toContainElement(link)
	}
)

test.each(["nb", "en"] as const)(
	"/om (%s) bottom lines link VardeBot on /kilder and the privacy page, then give the date",
	async (lang) => {
		renderAt(pathOf[lang])
		await h2sIn(screen.getByRole("main"))
		const article = screen.getByRole("article")
		const bot = within(article).getByRole("link", { name: text(lang, "about.vardeBotLink") })
		expect(bot).toHaveAttribute("href", `${prefixOf[lang]}/kilder#vardebot`)
		const privacy = within(article).getByRole("link", { name: text(lang, "about.privacyLink") })
		expect(privacy).toHaveAttribute("href", `${prefixOf[lang]}/personvern`)
		const foot = article.querySelector(".about-foot") as HTMLElement
		const lines = [...foot.querySelectorAll("p")]
		expect(lines).toHaveLength(3)
		expect(lines[0]).toContainElement(bot)
		expect(lines[1]).toContainElement(privacy)
		const [year, month, day] = ABOUT_UPDATED.split("-")
		expect(lines[2]).toHaveTextContent(`${day}.${month}.${year}`)
	}
)

test("the report section shows the address as text and a mailto link with a subject", async () => {
	renderAt("/om")
	const heading = await screen.findByRole("heading", {
		level: 2,
		name: text("nb", "about.reportHeading"),
	})
	const section = heading.closest("section") as HTMLElement
	expect(within(section).getByText(REPORT_ADDRESS).tagName).toBe("STRONG")
	const link = within(section).getByRole("link", { name: text("nb", "about.reportLink") })
	expect(link).toHaveAttribute("href", `mailto:${REPORT_ADDRESS}?subject=Varde%3A%20feil`)
})

test("the new alias replaces the old one, and /om says when its text last changed", async () => {
	// Built from fragments so the retired address never appears in the repo as one string.
	expect(REPORT_ADDRESS).not.toBe(["varde.implic", "ate775@passmail.com"].join(""))
	expect(REPORT_ADDRESS).toMatch(/^[^\s@]+@[^\s@]+\.[a-z]+$/)
	expect(ABOUT_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/)
	renderAt("/om")
	const [year, month, day] = ABOUT_UPDATED.split("-")
	expect(
		await screen.findByText(`Teksten ble sist endret ${day}.${month}.${year}.`)
	).toBeInTheDocument()
})

// The /om text and its date move together. Edit any about.* string or REPORT_ADDRESS and this
// fails: set ABOUT_UPDATED in AboutPage.tsx to today, then copy the new hash and that date here.
const ABOUT_TEXT_PIN = {
	hash: "pending",
	date: "pending",
}

test("the /om date was bumped with the last change to its text", () => {
	expect(
		pageTextHash("about."),
		"/om text changed: bump ABOUT_UPDATED and update ABOUT_TEXT_PIN (hash + date)"
	).toBe(ABOUT_TEXT_PIN.hash)
	expect(ABOUT_UPDATED, "ABOUT_UPDATED must match the date pinned with the hash").toBe(
		ABOUT_TEXT_PIN.date
	)
})
```

Create `web/tests/privacy.test.tsx`:

```tsx
import { screen, within } from "@testing-library/react"
import { afterEach, expect, test } from "vitest"
import { PRIVACY_UPDATED } from "../src/components/PrivacyPage.tsx"
import { REPORT_ADDRESS } from "../src/services/contactActions.ts"
import { h2sIn, pageTextHash, renderAt, text } from "./aboutPages.tsx"

afterEach(() => {
	window.history.replaceState(null, "", "/")
})

const pathOf = { nb: "/personvern", en: "/en/personvern" } as const

test.each(["nb", "en"] as const)(
	"/personvern (%s) has its sections in order, with their ids",
	async (lang) => {
		renderAt(pathOf[lang])
		const h2s = await h2sIn(screen.getByRole("main"))
		expect(h2s.map((h) => h.textContent)).toEqual(
			["privacy.useHeading", "privacy.managersHeading"].map((key) => text(lang, key))
		)
		expect(h2s.map((h) => h.id)).toEqual(["personvern-bruk", "personvern-ledere"])
		expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
			text(lang, "privacy.heading")
		)
	}
)

// Datatilsynet's front page in the page's own language.
const datatilsynetHref = {
	nb: "https://www.datatilsynet.no/",
	en: "https://www.datatilsynet.no/en/",
}

test.each(["nb", "en"] as const)(
	"/personvern (%s) gives the managers' notice with its ten pairs",
	async (lang) => {
		renderAt(pathOf[lang])
		const heading = await screen.findByRole("heading", {
			level: 2,
			name: text(lang, "privacy.managersHeading"),
		})
		const section = heading.closest("section") as HTMLElement
		const dl = section.querySelector("dl") as HTMLDListElement
		const pairs = [...dl.querySelectorAll(":scope > div")]
		expect(pairs).toHaveLength(10)
		for (const pair of pairs) {
			expect(pair.querySelectorAll("dt")).toHaveLength(1)
			expect(pair.querySelectorAll("dd")).toHaveLength(1)
		}
		// The three pairs whose text holds {address}.
		for (const pairName of ["Controller", "Object", "Removal"]) {
			const term = text(lang, `privacy.notice${pairName}Term`)
			const pair = pairs.find((p) => p.querySelector("dt")?.textContent === term) as HTMLElement
			expect(within(pair).getByText(REPORT_ADDRESS).tagName).toBe("STRONG")
		}
		const role = within(section).getByText(text(lang, "privacy.managersRoleExample"))
		expect(role).toHaveAttribute("lang", "nb")
		const datatilsynet = within(dl).getByRole("link", {
			name: text(lang, "privacy.datatilsynetName"),
		})
		expect(datatilsynet).toHaveAttribute("href", datatilsynetHref[lang])
	}
)

test("/personvern says when its text last changed", async () => {
	expect(PRIVACY_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/)
	renderAt("/personvern")
	const [year, month, day] = PRIVACY_UPDATED.split("-")
	expect(
		await screen.findByText(`Teksten ble sist endret ${day}.${month}.${year}.`)
	).toBeInTheDocument()
})

// Edit any privacy.* string or REPORT_ADDRESS and this fails: set PRIVACY_UPDATED in
// PrivacyPage.tsx to today, then copy the new hash and that date here.
const PRIVACY_TEXT_PIN = {
	hash: "pending",
	date: "pending",
}

test("the /personvern date was bumped with the last change to its text", () => {
	expect(
		pageTextHash("privacy."),
		"/personvern text changed: bump PRIVACY_UPDATED and update PRIVACY_TEXT_PIN (hash + date)"
	).toBe(PRIVACY_TEXT_PIN.hash)
	expect(PRIVACY_UPDATED, "PRIVACY_UPDATED must match the date pinned with the hash").toBe(
		PRIVACY_TEXT_PIN.date
	)
})
```

Create `web/tests/sources.test.tsx`:

```tsx
import { render, screen, within } from "@testing-library/react"
import { afterEach, expect, test } from "vitest"
import { CreditsSection } from "../src/components/CreditsSection.tsx"
import { SOURCES_UPDATED } from "../src/components/SourcesPage.tsx"
import { LanguageProvider } from "../src/i18n/LanguageProvider.tsx"
import { REPORT_ADDRESS } from "../src/services/contactActions.ts"
import { CREDITS, type Credit } from "../src/services/credits.ts"
import { h2sIn, pageTextHash, renderAt, text } from "./aboutPages.tsx"

afterEach(() => {
	window.history.replaceState(null, "", "/")
})

const pathOf = { nb: "/kilder", en: "/en/kilder" } as const

test.each(["nb", "en"] as const)(
	"/kilder (%s) has its sections in order, with their ids",
	async (lang) => {
		renderAt(pathOf[lang])
		const h2s = await h2sIn(screen.getByRole("main"))
		expect(h2s.map((h) => h.textContent)).toEqual(
			["sources.botHeading", "sources.codeHeading"].map((key) => text(lang, key))
		)
		expect(h2s.map((h) => h.id)).toEqual(["vardebot", "kildekode"])
		expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
			text(lang, "sources.heading")
		)
	}
)

test.each(["nb", "en"] as const)(
	"/kilder (%s) explains VardeBot and gives the robots.txt lines",
	async (lang) => {
		renderAt(pathOf[lang])
		const heading = await screen.findByRole("heading", {
			level: 2,
			name: text(lang, "sources.botHeading"),
		})
		const section = heading.closest("section") as HTMLElement
		const pre = section.querySelector("pre") as HTMLPreElement
		expect(pre).toHaveAttribute("lang", "en")
		expect(pre.textContent).toBe("User-agent: VardeBot\nDisallow: /")
		expect(within(section).getByText(REPORT_ADDRESS).tagName).toBe("STRONG")
	}
)

test("the English VardeBot text says the link points here, not at Om Varde", () => {
	expect(text("en", "sources.botWhat")).toMatch(/VardeBot\/1\.0, with a link here\.$/)
	expect(text("nb", "sources.botWhat")).toMatch(/VardeBot\/1\.0, med lenke hit\.$/)
})

// Each license links to its deed in the page's own language.
const licenseHrefs = {
	nb: {
		nlod: "https://data.norge.no/nlod/no/2.0",
		ccBy: "https://creativecommons.org/licenses/by/4.0/deed.no",
	},
	en: {
		nlod: "https://data.norge.no/nlod/en/2.0",
		ccBy: "https://creativecommons.org/licenses/by/4.0/deed.en",
	},
}

test.each(["nb", "en"] as const)(
	"/kilder (%s) renders every line of data/credits.json in file order, in Norwegian, then links the licenses, all before the first h2",
	async (lang) => {
		expect(CREDITS.length).toBeGreaterThan(0)
		renderAt(pathOf[lang])
		const [firstH2] = await h2sIn(screen.getByRole("main"))
		const article = screen.getByRole("article")
		const list = within(article).getByRole("list")
		expect(list).toHaveAttribute("lang", "nb")
		expect(list).toHaveAttribute("role", "list")
		// The credits sit under the h1, before VardeBot.
		expect(list.compareDocumentPosition(firstH2 as Node) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
		const items = within(list).getAllByRole("listitem")
		expect(items).toHaveLength(CREDITS.length)
		CREDITS.forEach((credit, i) => {
			const item = items[i] as HTMLElement
			expect(within(item).getByText(credit.line).tagName).toBe("P")
			expect(within(item).getByRole("link")).toHaveAttribute("href", credit.link)
		})
		for (const license of ["nlod", "ccBy"] as const) {
			const name = text(lang, `sources.${license}Name`)
			expect(within(article).getByRole("link", { name })).toHaveAttribute(
				"href",
				licenseHrefs[lang][license]
			)
		}
	}
)

test("with no credit lines the whole credits block is left out", () => {
	const { container } = render(
		<LanguageProvider lang="nb">
			<CreditsSection credits={[]} />
		</LanguageProvider>
	)
	expect(container).toBeEmptyDOMElement()
})

test("/kilder says when its text last changed", async () => {
	expect(SOURCES_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/)
	renderAt("/kilder")
	const [year, month, day] = SOURCES_UPDATED.split("-")
	expect(
		await screen.findByText(`Teksten ble sist endret ${day}.${month}.${year}.`)
	).toBeInTheDocument()
})

// A credit's hosts never show, so they don't move the date; its line and link do.
function sourcesTextHash(credits: readonly Credit[]): string {
	return pageTextHash("sources.", { credits: credits.map(({ line, link }) => [line, link]) })
}

// Edit any sources.* string, a credit's line or link in data/credits.json, or REPORT_ADDRESS and
// this fails: set SOURCES_UPDATED in SourcesPage.tsx to today, then copy the new hash and that
// date here.
const SOURCES_TEXT_PIN = {
	hash: "pending",
	date: "pending",
}

test("the /kilder date was bumped with the last change to its text", () => {
	expect(
		sourcesTextHash(CREDITS),
		"/kilder text changed: bump SOURCES_UPDATED and update SOURCES_TEXT_PIN (hash + date)"
	).toBe(SOURCES_TEXT_PIN.hash)
	expect(SOURCES_UPDATED, "SOURCES_UPDATED must match the date pinned with the hash").toBe(
		SOURCES_TEXT_PIN.date
	)
})

test("a credit's hosts don't move the /kilder date, its line does", () => {
	const hash = sourcesTextHash(CREDITS)
	const otherHosts = CREDITS.map((c) => ({ ...c, hosts: ["example.no"] }))
	expect(sourcesTextHash(otherHosts)).toBe(hash)
	const otherLine = CREDITS.map((c, i) => (i === 0 ? { ...c, line: `${c.line} ` } : c))
	expect(sourcesTextHash(otherLine)).not.toBe(hash)
})
```

Create `web/tests/aboutKeys.test.tsx` (its own file: the mock covers every test in it):

```tsx
import { render } from "@testing-library/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { AboutPage } from "../src/components/AboutPage.tsx"
import { PrivacyPage } from "../src/components/PrivacyPage.tsx"
import { SourcesPage } from "../src/components/SourcesPage.tsx"
import { LanguageProvider, useTranslation } from "../src/i18n/LanguageProvider.tsx"

// Every key t() is called with while a page renders. Template-literal keys arrive resolved,
// which a scan of the source would miss.
const seen = vi.hoisted(() => new Set<string>())

vi.mock("../src/i18n/LanguageProvider.tsx", async (importOriginal) => {
	const real = await importOriginal<typeof import("../src/i18n/LanguageProvider.tsx")>()
	return {
		...real,
		useTranslation: () => {
			const t = real.useTranslation()
			return (key: string) => {
				seen.add(key)
				return t(key)
			}
		},
	}
})

beforeEach(() => {
	seen.clear()
})

afterEach(() => {
	window.history.replaceState(null, "", "/")
})

// The keys a page may read besides its own prefix: the side nav (footer.* links and its label)
// and the shared date line.
const SHARED = new Set(["aboutNav.label", "about.updated"])

function strayKeys(keys: Iterable<string>, prefix: string): string[] {
	return [...keys].filter(
		(key) => !key.startsWith(prefix) && !key.startsWith("footer.") && !SHARED.has(key)
	)
}

function renderIn(lang: "nb" | "en", page: ReactNode) {
	return render(<LanguageProvider lang={lang}>{page}</LanguageProvider>)
}

const pages = [
	["about.", () => <AboutPage arrival={0} />],
	["privacy.", () => <PrivacyPage arrival={0} />],
	["sources.", () => <SourcesPage arrival={0} />],
] as const

test.each(pages)("the %s page reads only its own keys", (prefix, page) => {
	for (const lang of ["nb", "en"] as const) {
		const { unmount } = renderIn(lang, page())
		unmount()
	}
	expect(seen.size).toBeGreaterThan(3)
	expect(strayKeys(seen, prefix)).toEqual([])
})

function Fixture() {
	const t = useTranslation()
	return (
		<p>
			{t("about.heading")} {t("sources.heading")}
		</p>
	)
}

test("a page that reads another page's key fails the guard", () => {
	renderIn("nb", <Fixture />)
	expect(strayKeys(seen, "about.")).toEqual(["sources.heading"])
})

// Review Focus 1: translate() falls back to the key itself, so a missed rename would print it.
const KEY_SHAPED = /\b(?:about|privacy|sources|footer|aboutNav)\.[a-zA-Z]/

test.each(pages)("the %s page shows no raw key in either language", (_prefix, page) => {
	for (const lang of ["nb", "en"] as const) {
		const { container, unmount } = renderIn(lang, page())
		expect(container.textContent ?? "").not.toMatch(KEY_SHAPED)
		unmount()
	}
})
```

- [ ] **Step 4: Run them to verify they fail**

Run: `cd web && npx vitest run tests/about.test.tsx tests/privacy.test.tsx tests/sources.test.tsx tests/aboutKeys.test.tsx`
Expected: FAIL. `PrivacyPage.tsx` and `SourcesPage.tsx` don't exist (import errors), and the about tests find the old headings.

- [ ] **Step 5: AboutLayout**

Create `web/src/components/AboutLayout.tsx`:

```tsx
import type { ReactNode } from "react"
import { useArrivalFocus } from "../hooks/useArrivalFocus.ts"
import { fill } from "../i18n/fill.ts"
import { useTranslation } from "../i18n/LanguageProvider.tsx"
import { PageHead } from "./PageHead.tsx"

export type AboutPageId = "about" | "privacy" | "sources"

// 2026-11-04 → 04.11.2026, the date style the rest of Varde's UI uses.
function displayDate(iso: string): string {
	const [year, month, day] = iso.split("-")
	return `${day}.${month}.${year}`
}

// What /om, /personvern and /kilder share (spec 2026-12-16, Routes and pages): the head, the
// h1 that takes focus on arrival, the page's sections, then its bottom lines and its own date.
// The side nav joins in Task 4 of the plan.
export function AboutLayout({
	arrival,
	current: _current,
	path,
	title,
	description,
	heading,
	updated,
	notes,
	children,
}: {
	arrival: number
	current: AboutPageId
	path: string
	title: string
	description: string
	heading: string
	updated: string
	notes?: ReactNode
	children: ReactNode
}) {
	const t = useTranslation()
	const { ref } = useArrivalFocus<HTMLHeadingElement>(arrival, true)
	return (
		<div className="about-layout">
			<PageHead title={title} description={description} path={path} />
			<article className="about about-article grid gap-12 wrap-anywhere">
				<h1 ref={ref} tabIndex={-1} className="text-4xl">
					{heading}
				</h1>
				{children}
				<div className="about-foot grid gap-3">
					{notes}
					<p className="text-sm text-muted">{fill(t("about.updated"), { date: displayDate(updated) })}</p>
				</div>
			</article>
		</div>
	)
}
```

(`current` is unused until Task 4 wires the side nav; the underscore keeps Biome quiet. Task 4 removes the underscore.)

- [ ] **Step 6: The three pages**

Replace `web/src/components/AboutPage.tsx` with:

```tsx
import type { ReactNode } from "react"
import { fillNodes } from "../i18n/fill.ts"
import { useLanguage, useTranslation } from "../i18n/LanguageProvider.tsx"
import { generalReportHref } from "../services/contactActions.ts"
import { pathFor } from "../services/urlState.ts"
import { AboutLayout } from "./AboutLayout.tsx"
import { Link } from "./Link.tsx"
import { ReportAddress } from "./ReportAddress.tsx"

// The day the /om text last changed, as ISO. Bump it in the same commit as any edit to the
// about.* strings (in both languages) or to REPORT_ADDRESS. tests/about.test.tsx pins a hash of
// both and fails until the date and the hash are updated together.
export const ABOUT_UPDATED = "2026-12-16"

// A heading and one paragraph, read from about.<id>Heading and about.<id>Body, for example
// about.whatHeading. `children` adds paragraphs after the body.
type PlainId = "what" | "not" | "sources" | "liability"

function PlainSection({ id, children }: { id: PlainId; children?: ReactNode }) {
	const t = useTranslation()
	return (
		<section aria-labelledby={`about-${id}`} className="grid gap-3">
			<h2 id={`about-${id}`} className="text-2xl">
				{t(`about.${id}Heading`)}
			</h2>
			<p>{t(`about.${id}Body`)}</p>
			{children}
		</section>
	)
}

export function AboutPage({ arrival }: { arrival: number }) {
	const t = useTranslation()
	const { lang } = useLanguage()
	return (
		<AboutLayout
			arrival={arrival}
			current="about"
			path="/om"
			title={t("about.pageTitle")}
			description={t("about.description")}
			heading={t("about.heading")}
			updated={ABOUT_UPDATED}
			notes={
				<>
					{/* A plain anchor, not <Link>: Link drops the hash. A full load of the prerendered
					    /kilder page lets the browser scroll to the heading itself. */}
					<p className="text-sm text-muted">
						{fillNodes(t("about.vardeBotLine"), {
							link: <a href={`${pathFor(lang, "/kilder")}#vardebot`}>{t("about.vardeBotLink")}</a>,
						})}
					</p>
					{/* Keeps «Personvern» visible on phones, where the side nav is hidden. */}
					<p className="text-sm text-muted">
						{fillNodes(t("about.privacyLine"), {
							link: <Link to="/personvern">{t("about.privacyLink")}</Link>,
						})}
					</p>
				</>
			}
		>
			<PlainSection id="what" />
			<PlainSection id="not" />
			<PlainSection id="sources">
				<p>
					<Link to="/kilder" className="inline-flex min-h-11 items-center">
						{t("about.sourcesLink")}
					</Link>
				</p>
			</PlainSection>
			{/* The footer's "Meld feil" link lands here. */}
			<section aria-labelledby="meld-feil" className="grid gap-3">
				<h2 id="meld-feil" className="text-2xl">
					{t("about.reportHeading")}
				</h2>
				<p>{fillNodes(t("about.reportBody"), { address: <ReportAddress /> })}</p>
				<p>
					<a
						href={generalReportHref(t("about.reportSubject"))}
						className="inline-flex min-h-11 items-center"
					>
						{t("about.reportLink")}
					</a>
				</p>
			</section>
			<PlainSection id="liability" />
		</AboutLayout>
	)
}
```

Create `web/src/components/PrivacyPage.tsx`:

```tsx
import { useTranslation } from "../i18n/LanguageProvider.tsx"
import { AboutLayout } from "./AboutLayout.tsx"
import { ManagerNotice } from "./ManagerNotice.tsx"

// The day the /personvern text last changed, as ISO. Bump it in the same commit as any edit to
// the privacy.* strings (in both languages) or to REPORT_ADDRESS. tests/privacy.test.tsx pins a
// hash of both and fails until the date and the hash are updated together.
export const PRIVACY_UPDATED = "2026-12-16"

export function PrivacyPage({ arrival }: { arrival: number }) {
	const t = useTranslation()
	return (
		<AboutLayout
			arrival={arrival}
			current="privacy"
			path="/personvern"
			title={t("privacy.pageTitle")}
			description={t("privacy.description")}
			heading={t("privacy.heading")}
			updated={PRIVACY_UPDATED}
		>
			<section aria-labelledby="personvern-bruk" className="grid gap-3">
				<h2 id="personvern-bruk" className="text-2xl">
					{t("privacy.useHeading")}
				</h2>
				<p>{t("privacy.useBody")}</p>
			</section>
			<ManagerNotice />
		</AboutLayout>
	)
}
```

Create `web/src/components/SourcesPage.tsx`:

```tsx
import { useTranslation } from "../i18n/LanguageProvider.tsx"
import { CREDITS } from "../services/credits.ts"
import { AboutLayout } from "./AboutLayout.tsx"
import { CreditsSection } from "./CreditsSection.tsx"
import { VardeBotSection } from "./VardeBotSection.tsx"

// The day the /kilder text last changed, as ISO. Bump it in the same commit as any edit to the
// sources.* strings (in both languages), to a credit's line or link in data/credits.json, or to
// REPORT_ADDRESS. tests/sources.test.tsx pins a hash of all three and fails until the date and
// the hash are updated together.
export const SOURCES_UPDATED = "2026-12-16"

export function SourcesPage({ arrival }: { arrival: number }) {
	const t = useTranslation()
	return (
		<AboutLayout
			arrival={arrival}
			current="sources"
			path="/kilder"
			title={t("sources.pageTitle")}
			description={t("sources.description")}
			heading={t("sources.heading")}
			updated={SOURCES_UPDATED}
		>
			<CreditsSection credits={CREDITS} />
			<VardeBotSection />
			<section aria-labelledby="kildekode" className="grid gap-3">
				<h2 id="kildekode" className="text-2xl">
					{t("sources.codeHeading")}
				</h2>
				<p>{t("sources.codeBody")}</p>
				<p>
					<a
						href="https://github.com/malinfossum/varde"
						rel="noopener noreferrer"
						className="inline-flex min-h-11 items-center"
					>
						{t("footer.source")}
					</a>
				</p>
			</section>
		</AboutLayout>
	)
}
```

(The date constants are today's date, `2026-12-16`, from `date +%F` on the day of the build. Use the real build day if it differs. Task 7 moves all three to the merge day.)

- [ ] **Step 7: The moved parts read their new keys**

`web/src/components/CreditsSection.tsx`: replace the comment and the returned markup so the block has no heading and reads `sources.*`:

```tsx
// The credits on /kilder: the lines from data/credits.json in file order, then the two licenses
// and the changes note, directly under the h1 (an h2 would repeat the page name). The lines are
// Norwegian on both language pages, so the list is lang="nb". With no lines the block is left
// out, so no intro points at an empty list.
export function CreditsSection({ credits }: { credits: readonly Credit[] }) {
	const t = useTranslation()
	if (credits.length === 0) return null
	const license = (name: string, url: string) => (
		<a href={t(url)} rel="noopener noreferrer">
			{t(name)}
		</a>
	)
	return (
		<div className="grid gap-3">
			<p>{t("sources.creditsIntro")}</p>
			<ul
				// biome-ignore lint/a11y/noRedundantRoles: VoiceOver drops it when list-style is none
				role="list"
				lang="nb"
				className="grid border-t border-border"
			>
				{credits.map((credit) => (
					<li
						key={`${credit.line} ${credit.link}`}
						className="grid justify-items-start gap-1 border-b border-border py-3"
					>
						<p>{credit.line}</p>
						<a
							href={credit.link}
							rel="noopener noreferrer"
							// min-w-11 keeps a short host like ssb.no a 44 px target.
							className="inline-flex min-h-11 min-w-11 items-center"
						>
							{linkText(credit.link)}
						</a>
					</li>
				))}
			</ul>
			<p>
				{fillNodes(t("sources.creditsLicenses"), {
					nlod: license("sources.nlodName", "sources.nlodUrl"),
					ccBy: license("sources.ccByName", "sources.ccByUrl"),
				})}
			</p>
			<p>{t("sources.creditsChanges")}</p>
		</div>
	)
}
```

`web/src/components/VardeBotSection.tsx`: every `about.bot` becomes `sources.bot`, the section gets `className="grid gap-3"`, and the comment reads:

```tsx
// The pipeline's user agent points here (VardeBot/1.0, +https://varde.pages.dev/kilder#vardebot).
// The block wraps instead of scrolling, so it fits a 320 px column at 200 % text: pre-wrap here,
// and wrap-anywhere inherited from the About article. The wrap is visual only: the text holds
// just its own line breaks (pinned in sources.test.tsx), so a copy stays valid robots.txt.
```

`web/src/components/ManagerNotice.tsx`: the notice becomes its own section with an h2, and every key moves to `privacy.`:

```tsx
// The Art. 14 notice for managers' phone numbers, the only personal data Varde collects about
// anyone else. The term in each pair is set apart from its value: smaller, bolder, muted. Each
// pair reads the keys privacy.notice<Pair>Term and privacy.notice<Pair>Text, for example
// privacy.noticeControllerTerm.
```

and the returned markup:

```tsx
	return (
		<section aria-labelledby="personvern-ledere" className="grid gap-3">
			<h2 id="personvern-ledere" className="text-2xl">
				{t("privacy.managersHeading")}
			</h2>
			{/* The role word is Norwegian on both pages, so a screen reader says it in Norwegian. */}
			<p>
				{fillNodes(t("privacy.managersBody"), {
					role: <span lang="nb">{t("privacy.managersRoleExample")}</span>,
				})}
			</p>
			<p>{t("privacy.managersNames")}</p>
			<dl className="grid gap-4">
				{pairs.map((pair) => (
					<div key={pair} className="grid gap-1">
						<dt className="text-sm font-semibold text-muted">{t(`privacy.notice${pair}Term`)}</dt>
						<dd>{fillNodes(t(`privacy.notice${pair}Text`), nodes)}</dd>
					</div>
				))}
			</dl>
		</section>
	)
```

with `nodes.datatilsynet` reading `privacy.datatilsynetUrl` and `privacy.datatilsynetName`.

- [ ] **Step 8: Wire the pages into App**

In `web/src/App.tsx`, after the `AboutPage` lazy import:

```tsx
const PrivacyPage = lazy(() =>
	import("./components/PrivacyPage.tsx").then((m) => ({ default: m.PrivacyPage }))
)
const SourcesPage = lazy(() =>
	import("./components/SourcesPage.tsx").then((m) => ({ default: m.SourcesPage }))
)
```

and in `Page`, after the `about` line:

```tsx
			{route.kind === "privacy" && <PrivacyPage arrival={arrival} />}
			{route.kind === "sources" && <SourcesPage arrival={arrival} />}
```

- [ ] **Step 9: Run the page tests, then fill the pins**

Run: `cd web && npx vitest run tests/about.test.tsx tests/privacy.test.tsx tests/sources.test.tsx tests/aboutKeys.test.tsx`
Expected: everything passes except the three pin tests, which fail with `expected '<64 hex>' to be 'pending'`. For each, copy the received 64-character hash into its `*_TEXT_PIN.hash` and the page's date constant into `*_TEXT_PIN.date`. Run again.
Expected: PASS, all four files.

- [ ] **Step 10: Existing tests that name the page**

- `web/tests/errorRecovery.test.tsx:117`, `web/tests/historyButtons.test.tsx:217`, `web/tests/lazyRestoreFocus.test.tsx:48` and `:52`: `name: "Om Varde"` becomes `name: "Om Varde og ansvar"` (the h1 changed, and Testing Library matches names exactly).
- `web/tests/axe.test.tsx`, after the `about` row:

```ts
	["privacy", "/personvern", "ok", /^Personvern$/],
	["sources", "/kilder", "ok", /^Kilder og lisenser$/],
```

- `web/tests/hydration.test.tsx`, after `["/en/om", {}]`:

```ts
	["/personvern", {}],
	["/en/personvern", {}],
	["/kilder", {}],
	["/en/kilder", {}],
```

- [ ] **Step 11: Full unit suite, types, lint**

Run: `cd web && npm test && npm run typecheck && npm run lint`
Expected: all pass. A failure that names an `about.*` key means a component still reads an old key: fix the component, never the test.

- [ ] **Step 12: Commit**

```bash
git add web/src/i18n/nb.json web/src/i18n/en.json web/src/components/AboutLayout.tsx web/src/components/AboutPage.tsx web/src/components/PrivacyPage.tsx web/src/components/SourcesPage.tsx web/src/components/CreditsSection.tsx web/src/components/VardeBotSection.tsx web/src/components/ManagerNotice.tsx web/src/App.tsx web/tests/aboutPages.tsx web/tests/about.test.tsx web/tests/privacy.test.tsx web/tests/sources.test.tsx web/tests/aboutKeys.test.tsx web/tests/axe.test.tsx web/tests/hydration.test.tsx web/tests/errorRecovery.test.tsx web/tests/historyButtons.test.tsx web/tests/lazyRestoreFocus.test.tsx
git commit -m "feat(web): split Om Varde into /om, /personvern and /kilder, one date and pin per page"
```

---

### Task 3: Prerender the new pages, and the e2e path lists

**Files:**
- Modify: `web/scripts/prerender.mjs:66-72` (CHUNKS), `:100` (urlList)
- Test: `web/tests/prerender.test.ts:69-85`, `:113`, `:132-136`
- Modify: `web/e2e/hydration.spec.ts:8-17`, `web/e2e/installed.spec.ts:6`, `web/e2e/reflow.spec.ts:4-15` and `:36`, `web/e2e/anchor.spec.ts`
- Create: `web/e2e/aboutPages.spec.ts`

**Interfaces:**
- Consumes: `PrivacyPage.tsx`, `SourcesPage.tsx` (Task 2).
- Produces: `dist/personvern.html`, `dist/kilder.html`, `dist/en/personvern.html`, `dist/en/kilder.html`, with sitemap entries. Task 4 and Task 5's e2e load these.

- [ ] **Step 1: Write the failing prerender expectations**

In `web/tests/prerender.test.ts`, the `urlList covers ...` test expects:

```ts
	expect(urls).toEqual([
		"/",
		"/sok",
		"/om",
		"/personvern",
		"/kilder",
		"/kommune",
		"/resources/5",
		"/kommune/hamar",
		"/en/",
		"/en/sok",
		"/en/om",
		"/en/personvern",
		"/en/kilder",
		"/en/kommune",
		"/en/resources/5",
		"/en/kommune/hamar",
	])
```

In `writes every page as a file ...`: `expect(result.pages).toHaveLength(16)`, and after the `om.html` checks:

```ts
	for (const file of ["personvern.html", "kilder.html", "en/personvern.html", "en/kilder.html"])
		expect(existsSync(join(distDir, file)), file).toBe(true)
	for (const path of ["/personvern", "/kilder", "/en/personvern", "/en/kilder"])
		expect(sitemap).toContain(`<loc>https://varde.pages.dev${path}</loc>`)
```

- [ ] **Step 2: Run to verify it fails**

Run: `cd web && npx vitest run tests/prerender.test.ts`
Expected: FAIL on the url list and the page count (12, not 16).

- [ ] **Step 3: Implement**

In `web/scripts/prerender.mjs`, `CHUNKS` gains:

```js
	privacy: "src/components/PrivacyPage.tsx",
	sources: "src/components/SourcesPage.tsx",
```

and `urlList`, after the `/om` line:

```js
		out.push({ url: `${p}/personvern`, data: {}, lang, chunk: CHUNKS.privacy })
		out.push({ url: `${p}/kilder`, data: {}, lang, chunk: CHUNKS.sources })
```

- [ ] **Step 4: Run the prerender test**

Run: `cd web && npx vitest run tests/prerender.test.ts`
Expected: PASS.

- [ ] **Step 5: Add the new paths to the e2e checks that already run on every page**

- `web/e2e/hydration.spec.ts`: add `"/personvern"`, `"/en/personvern"`, `"/kilder"`, `"/en/kilder"` after `"/en/om"`.
- `web/e2e/installed.spec.ts:6`: `const paths = ["/", "/en/", "/sok", "/resources/1", "/om", "/personvern", "/kilder"]`.
- `web/e2e/reflow.spec.ts`: add the four paths after `"/en/om"` in `paths`, and in the 200 % loop at line 36 use `["/", "/en/", "/om", "/en/om", "/personvern", "/en/personvern", "/kilder", "/en/kilder", "/resources/1", "/en/resources/1"]`. Update its comment: the robots.txt block now sits on /kilder.
- `web/e2e/anchor.spec.ts`: the comment gains "and the VardeBot line on /om points at /kilder#vardebot", `paths` becomes `["/om#meld-feil", "/en/om#meld-feil", "/kilder#vardebot", "/en/kilder#vardebot"]`, and the heading locator reads the id from the path:

```ts
			const heading = await page.locator(path.slice(path.indexOf("#"))).boundingBox()
```

- [ ] **Step 6: The fragment click and the old bookmark**

Create `web/e2e/aboutPages.spec.ts`:

```ts
import { expect, test } from "@playwright/test"
import { hydrated, settle } from "./helpers.ts"

// The VardeBot line on /om is a plain anchor with a fragment (spec: Routes and pages), so a
// click is a full load of /kilder that lands on the heading, below the sticky header.
test("the VardeBot line on /om lands on the VardeBot heading on /kilder", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 720 })
	await page.goto("/om")
	await hydrated(page)
	await page.getByRole("article").getByRole("link", { name: "Les om VardeBot" }).click()
	await expect(page).toHaveURL(/\/kilder#vardebot$/)
	await page.evaluate(() => document.fonts.ready)
	const header = await page.getByRole("banner").boundingBox()
	const heading = await page.locator("#vardebot").boundingBox()
	if (!header || !heading) throw new Error("no box")
	expect(heading.y).toBeGreaterThanOrEqual(header.y + header.height)
	expect(heading.y).toBeLessThan(720)
})

// Review Focus 3: the old anchors on /om are gone. An old bookmark lands at the top of /om,
// whose bottom lines link both new pages.
for (const hash of ["#vardebot", "#kilder-og-lisenser", "#personvern-ledere"]) {
	test(`an old bookmark /om${hash} lands at the top of /om with links to both new pages`, async ({
		page,
	}) => {
		const errors: string[] = []
		page.on("pageerror", (error) => errors.push(error.message))
		await page.setViewportSize({ width: 375, height: 812 })
		await page.goto(`/om${hash}`)
		await settle(page)
		await hydrated(page)
		await expect(page.getByRole("heading", { level: 1, name: "Om Varde og ansvar" })).toBeVisible()
		expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(0)
		const article = page.getByRole("article")
		await expect(article.getByRole("link", { name: "Les om VardeBot" })).toHaveAttribute(
			"href",
			"/kilder#vardebot"
		)
		await expect(article.getByRole("link", { name: "Se alle kilder og lisenser" })).toHaveAttribute(
			"href",
			"/kilder"
		)
		expect(errors).toEqual([])
	})
}
```

- [ ] **Step 7: Build and run the touched e2e specs**

Run (port trap: see Setup):

```bash
cd web && npm run build:site && npx playwright test e2e/hydration.spec.ts e2e/installed.spec.ts e2e/reflow.spec.ts e2e/anchor.spec.ts e2e/aboutPages.spec.ts
```

Expected: PASS. `ls dist/personvern.html dist/kilder.html dist/en/personvern.html dist/en/kilder.html` lists all four.

- [ ] **Step 8: Commit**

```bash
git add web/scripts/prerender.mjs web/tests/prerender.test.ts web/e2e/hydration.spec.ts web/e2e/installed.spec.ts web/e2e/reflow.spec.ts web/e2e/anchor.spec.ts web/e2e/aboutPages.spec.ts
git commit -m "feat(web): prerender /personvern and /kilder in both languages; e2e covers the new paths"
```

---

### Task 4: Side nav and the page layout

**Files:**
- Create: `web/src/components/AboutNav.tsx`, `web/tests/aboutNav.test.tsx`, `web/e2e/aboutNav.spec.ts`
- Modify: `web/src/components/AboutLayout.tsx`, `web/src/styles/main.css` (after the `.about :not(h2) + h3` rule, line 84)

**Interfaces:**
- Consumes: `AboutLayout` (Task 2), the prerendered pages (Task 3), `Link`'s `onNavigate` (returns `false` to cancel; `web/src/components/Link.tsx:20`).
- Produces: `AboutNav({ current, onCurrent }: { current: AboutPageId; onCurrent: () => void })` and `export type AboutPageId` moved into `AboutNav.tsx`; `AboutLayout.tsx` imports it from there and re-exports it (`export type { AboutPageId } from "./AboutNav.tsx"`), so the pages' imports keep working. CSS classes `.about-layout`, `.about-article`, `.about-foot`, `.about-nav`, `.about-nav-label`.

- [ ] **Step 1: Write the failing unit tests**

Create `web/tests/aboutNav.test.tsx`:

```tsx
import { fireEvent, render, screen, within } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { AboutNav } from "../src/components/AboutNav.tsx"
import { LanguageProvider } from "../src/i18n/LanguageProvider.tsx"
import { NavigationContext } from "../src/navigation.ts"
import type { AboutPageId } from "../src/components/AboutNav.tsx"

function renderNav(lang: "nb" | "en", current: AboutPageId) {
	const onCurrent = vi.fn()
	const navigate = vi.fn()
	render(
		<LanguageProvider lang={lang}>
			<NavigationContext.Provider value={navigate}>
				<AboutNav current={current} onCurrent={onCurrent} />
			</NavigationContext.Provider>
		</LanguageProvider>
	)
	return { onCurrent, navigate }
}

const expected = {
	nb: {
		label: "Sider om Varde",
		links: [
			["Om Varde og ansvar", "/om"],
			["Personvern", "/personvern"],
			["Kilder og lisenser", "/kilder"],
		],
	},
	en: {
		label: "Pages about Varde",
		links: [
			["About Varde and liability", "/en/om"],
			["Privacy", "/en/personvern"],
			["Sources and licenses", "/en/kilder"],
		],
	},
} as const

test.each(["nb", "en"] as const)(
	"the side nav (%s) links the three pages and marks only the current one",
	(lang) => {
		renderNav(lang, "privacy")
		const nav = screen.getByRole("navigation", { name: expected[lang].label })
		const links = within(nav).getAllByRole("link")
		expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual(
			expected[lang].links.map((pair) => [...pair])
		)
		expect(links.map((a) => a.getAttribute("aria-current"))).toEqual([null, "page", null])
	}
)

test("pressing the current page's link calls onCurrent and navigates nowhere", () => {
	const { onCurrent, navigate } = renderNav("nb", "privacy")
	fireEvent.click(screen.getByRole("link", { name: "Personvern" }))
	expect(onCurrent).toHaveBeenCalledTimes(1)
	expect(navigate).not.toHaveBeenCalled()
})

test("pressing another page's link navigates there", () => {
	const { onCurrent, navigate } = renderNav("nb", "privacy")
	fireEvent.click(screen.getByRole("link", { name: "Kilder og lisenser" }))
	expect(onCurrent).not.toHaveBeenCalled()
	expect(navigate).toHaveBeenCalledWith("/kilder", "", { lang: "nb", href: "/kilder" })
})
```

- [ ] **Step 2: Run to verify it fails**

Run: `cd web && npx vitest run tests/aboutNav.test.tsx`
Expected: FAIL, `AboutNav.tsx` doesn't exist.

- [ ] **Step 3: AboutNav**

Create `web/src/components/AboutNav.tsx`:

```tsx
import { useId } from "react"
import { useTranslation } from "../i18n/LanguageProvider.tsx"
import { Link } from "./Link.tsx"

export type AboutPageId = "about" | "privacy" | "sources"

// The footer redesign reuses footer.privacy and footer.sources for the same three links.
const pages = [
	{ id: "about", to: "/om", key: "footer.about" },
	{ id: "privacy", to: "/personvern", key: "footer.privacy" },
	{ id: "sources", to: "/kilder", key: "footer.sources" },
] as const

// The side nav on /om, /personvern and /kilder (spec 2026-12-16, Layout). CSS shows it from
// 1024 px only; below that it is display: none, so it is out of the accessibility tree too. Its
// name differs from the footer nav's («Om nettstedet»): two landmarks may not share one.
// Pressing the current page's link adds no history entry; the layout scrolls to the top and
// focuses the h1, as an arrival does (a same-route push is no arrival in useUrlState).
export function AboutNav({
	current,
	onCurrent,
}: {
	current: AboutPageId
	onCurrent: () => void
}) {
	const t = useTranslation()
	const labelId = useId()
	return (
		<nav aria-labelledby={labelId} className="about-nav">
			<p id={labelId} className="about-nav-label">
				{t("aboutNav.label")}
			</p>
			{/* biome-ignore lint/a11y/noRedundantRoles: VoiceOver drops it when list-style is none */}
			<ul role="list">
				{pages.map((page) => {
					const here = page.id === current
					return (
						<li key={page.id}>
							<Link
								to={page.to}
								aria-current={here ? "page" : undefined}
								onNavigate={
									here
										? () => {
												onCurrent()
												return false
											}
										: undefined
								}
							>
								{t(page.key)}
							</Link>
						</li>
					)
				})}
			</ul>
		</nav>
	)
}
```

(If Biome rejects the `biome-ignore` comment placed as JSX, move it onto the `role` line as `CreditsSection.tsx` does.)

- [ ] **Step 4: Wire it into AboutLayout**

In `web/src/components/AboutLayout.tsx`: delete the local `AboutPageId` type, add `import { type AboutPageId, AboutNav } from "./AboutNav.tsx"` and `export type { AboutPageId } from "./AboutNav.tsx"`, rename the prop back from `current: _current` to `current`, replace the "The side nav joins in Task 4" comment line with "The side nav sits beside the article from 1024 px.", and add the scroll-and-focus handler plus the nav before the article:

```tsx
	const { ref } = useArrivalFocus<HTMLHeadingElement>(arrival, true)
	// The current page's side-nav link: back to the top with focus on the h1, as an arrival.
	const toTop = () => {
		window.scrollTo({ top: 0 })
		ref.current?.focus({ preventScroll: true })
	}
	return (
		<div className="about-layout">
			<PageHead title={title} description={description} path={path} />
			<AboutNav current={current} onCurrent={toTop} />
			<article className="about about-article grid gap-12 wrap-anywhere">
```

- [ ] **Step 5: Layout CSS**

In `web/src/styles/main.css`, inside `@layer components`, after the `.about :not(h2) + h3` rule:

```css
	/* The three Om Varde pages (spec 2026-12-16, Layout). One column below 1024 px, its left edge
	   the header brand's (main's padding edge, so no mx-auto). 48 px between sections (gap-12 on
	   the article), 12 px between paragraphs (gap-3 on each section), and a heading 8 px above
	   its text. Text at most 65ch. */
	.about-layout {
		display: grid;
		align-items: start;
	}
	.about-article {
		max-inline-size: 65ch;
		min-inline-size: 0;
	}
	.about-article > section > h2 + * {
		margin-block-start: -0.25rem;
	}
	/* A link inside a sentence differs from the text around it by more than hue: the accent on
	   muted text is about 1.1:1, so without the underline it fails WCAG 1.4.1 (axe
	   link-in-text-block). Tailwind's preflight removes the underline from every link. */
	.about-article p a:not(.inline-flex) {
		text-decoration: underline;
	}
	.about-nav {
		display: none;
	}
	.about-nav-label {
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--muted);
		padding-inline-start: 15px;
	}
	.about-nav ul {
		display: grid;
		margin-block-start: 0.25rem;
	}
	/* The bar is the link's start border, gray on the others and accent on the current one. */
	.about-nav a {
		display: flex;
		min-block-size: 2.75rem;
		align-items: center;
		padding-inline-start: 12px;
		border-inline-start: 3px solid var(--border);
		text-decoration: none;
	}
	.about-nav a:hover {
		text-decoration: underline;
	}
	.about-nav a[aria-current="page"] {
		border-inline-start-color: var(--accent);
		color: var(--text);
		font-weight: 600;
	}
	/* Forced colors paint every border in one system color, so the gray bars would look like the
	   current one. Only the current link keeps its bar there; the others keep their text inset. */
	@media (forced-colors: active) {
		.about-nav a:not([aria-current="page"]) {
			border-inline-start-style: none;
			padding-inline-start: 15px;
		}
	}
	/* From 1024 px: the nav beside the text, 15rem wide with a 48 px gap. It sticks 24 px below
	   the header, whose height is its 44 px controls, 8 px above and below, and a 1 px border. */
	@media (min-width: 1024px) {
		.about-layout {
			grid-template-columns: 15rem minmax(0, 65ch);
			column-gap: 3rem;
		}
		.about-nav {
			display: block;
			position: sticky;
			top: calc(3.75rem + 1px + 1.5rem);
		}
	}
	/* From 1600 px the page uses the four card columns: the nav in column 1, the text from
	   column 2, 16 px gaps (the card grids' gap-4). */
	@media (min-width: 1600px) {
		.about-layout {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			column-gap: 1rem;
		}
		.about-article {
			grid-column: 2 / span 2;
		}
	}
```

- [ ] **Step 6: Run the unit tests**

Run: `cd web && npx vitest run tests/aboutNav.test.tsx tests/about.test.tsx tests/privacy.test.tsx tests/sources.test.tsx tests/aboutKeys.test.tsx tests/axe.test.tsx`
Expected: PASS. (The page tests scope their link queries to the article, so the side nav's own «Personvern» link doesn't collide.)

- [ ] **Step 7: Write the e2e checks**

Create `web/e2e/aboutNav.spec.ts`:

```ts
import { createRequire } from "node:module"
import { expect, type Page, test } from "@playwright/test"
import { hydrated, noHorizontalScroll, setTheme, settle, THEMES } from "./helpers.ts"

const PATHS = ["/om", "/en/om", "/personvern", "/en/personvern", "/kilder", "/en/kilder"]
const nav = (page: Page) => page.getByRole("navigation", { name: "Sider om Varde" })

async function open(page: Page, path: string, width: number, height = 900) {
	await page.setViewportSize({ width, height })
	await page.goto(path)
	await settle(page)
	await hydrated(page)
}

// The nav lines up with the header brand; from 1600 px the text starts at card column 2
// (measured in the brainstorm: 444 px at 1600, 524 px at 1920).
for (const width of [1024, 1280, 1600, 1920]) {
	test(`at ${width} px the side nav starts at the brand's left edge`, async ({ page }) => {
		await open(page, "/personvern", width)
		const m = await page.evaluate(() => {
			const brand = document.querySelector("header .header-row > a") as HTMLElement
			const navEl = document.querySelector(".about-nav") as HTMLElement
			const article = document.querySelector(".about-article") as HTMLElement
			const main = document.querySelector("main") as HTMLElement
			const cs = getComputedStyle(main)
			const padL = Number.parseFloat(cs.paddingLeft)
			const padR = Number.parseFloat(cs.paddingRight)
			const contentLeft = main.getBoundingClientRect().left + padL
			const col = (main.clientWidth - padL - padR - 3 * 16) / 4
			return {
				brand: brand.getBoundingClientRect().left,
				nav: navEl.getBoundingClientRect().left,
				text: article.getBoundingClientRect().left,
				col2: contentLeft + col + 16,
			}
		})
		expect(Math.abs(m.nav - m.brand)).toBeLessThanOrEqual(1)
		if (width >= 1600) {
			expect(Math.abs(m.text - m.col2)).toBeLessThanOrEqual(1)
			expect(Math.round(m.text)).toBe(width === 1600 ? 444 : 524)
		}
	})
}

for (const width of [375, 768]) {
	test(`at ${width} px the side nav is not in the accessibility tree`, async ({ page }) => {
		await open(page, "/personvern", width)
		await expect(nav(page)).toHaveCount(0)
		await expect(page.locator(".about-nav")).toBeHidden()
	})
}

// Rhythm: 48 px between the h1, each section and the bottom lines.
for (const width of [375, 1280]) {
	test(`at ${width} px every section gap on /om is 48 px`, async ({ page }) => {
		await open(page, "/om", width)
		const gaps = await page.evaluate(() => {
			const kids = [...(document.querySelector(".about-article") as HTMLElement).children]
			return kids.slice(1).map((el, i) => {
				const prev = (kids[i] as HTMLElement).getBoundingClientRect()
				return Math.round(el.getBoundingClientRect().top - prev.bottom)
			})
		})
		expect(gaps.length).toBeGreaterThan(4)
		for (const gap of gaps) expect(gap).toBe(48)
	})
}

test("a side-nav click moves focus to the new page's h1", async ({ page }) => {
	await open(page, "/om", 1280)
	await nav(page).getByRole("link", { name: "Personvern" }).click()
	await expect(page).toHaveURL(/\/personvern$/)
	await expect(page.getByRole("heading", { level: 1, name: "Personvern" })).toBeFocused()
})

// Pressing the current page's link adds no history entry, scrolls to the top and focuses the h1.
// Review Focus 5: Enter does the same as a click.
for (const how of ["click", "Enter"] as const) {
	test(`the current page's link (${how}) goes to the top without a new history entry`, async ({
		page,
	}) => {
		await open(page, "/personvern", 1280, 720)
		await page.evaluate(() => window.scrollTo(0, 800))
		await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBeGreaterThan(0)
		const before = await page.evaluate(() => history.length)
		const current = nav(page).getByRole("link", { name: "Personvern" })
		if (how === "click") await current.click()
		else {
			await current.focus()
			await page.keyboard.press("Enter")
		}
		await expect(page.getByRole("heading", { level: 1, name: "Personvern" })).toBeFocused()
		expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(0)
		expect(await page.evaluate(() => history.length)).toBe(before)
		await expect(page).toHaveURL(/\/personvern$/)
	})
}

// Review Focus 4: Back returns to the page left, with focus on a visible link to the page the
// visitor came back from (the router's return-to-link rule), never on <body>.
test("Back after a side-nav move returns to /om with focus on a link to /personvern", async ({
	page,
}) => {
	await open(page, "/om", 1280)
	await nav(page).getByRole("link", { name: "Personvern" }).click()
	await expect(page).toHaveURL(/\/personvern$/)
	await page.goBack()
	await expect(page).toHaveURL(/\/om$/)
	await expect
		.poll(() => page.evaluate(() => document.activeElement?.getAttribute("href")))
		.toBe("/personvern")
})

test("under forced colors only the current link keeps its bar", async ({ page }) => {
	await page.emulateMedia({ forcedColors: "active" })
	await open(page, "/kilder", 1280)
	const bars = await nav(page)
		.getByRole("link")
		.evaluateAll((links) =>
			links.map((a) => {
				const s = getComputedStyle(a)
				return {
					current: a.getAttribute("aria-current") === "page",
					style: s.borderInlineStartStyle,
					width: Number.parseFloat(s.borderInlineStartWidth),
				}
			})
		)
	expect(bars).toEqual([
		{ current: false, style: "none", width: 0 },
		{ current: false, style: "none", width: 0 },
		{ current: true, style: "solid", width: 3 },
	])
})

// Full axe in a real browser, where contrast and link-in-text-block can be measured. It includes
// landmark-unique: every navigation landmark has its own name (the footer's «Om nettstedet», the
// header's «Hovedmeny», the side nav's «Sider om Varde»).
const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js")
for (const theme of THEMES) {
	for (const width of [375, 1280]) {
		for (const path of PATHS) {
			test(`${path} at ${width} px (${theme}) passes axe`, async ({ page }) => {
				await setTheme(page, theme)
				await open(page, path, width)
				await page.addScriptTag({ path: axePath })
				const violations = await page.evaluate(async () => {
					type Result = { violations: { id: string; nodes: { target: string[] }[] }[] }
					const { axe } = window as unknown as { axe: { run(): Promise<Result> } }
					const result = await axe.run()
					return result.violations.map(
						(v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`
					)
				})
				expect(violations).toEqual([])
			})
		}
	}
}

// 200 % text, not zoom: the 15rem nav takes 480 px, and nothing may scroll sideways.
for (const width of [1024, 1280]) {
	for (const path of PATHS) {
		test(`${path} at ${width} px with a 32 px root font never scrolls sideways`, async ({
			page,
		}) => {
			await open(page, path, width)
			await page.addStyleTag({ content: "html { font-size: 32px }" })
			await page.evaluate(() => document.fonts.ready)
			expect(await noHorizontalScroll(page)).toBe(true)
		})
	}
}
```

(Brand selector check before running: `header .header-row > a` must hit the brand `Link`, not a history icon. In a browser tab the history icons render no `a`; if the selector hits something else, use `page.getByRole("link", { name: <header.home text> })` with the text from `nb.json`'s `header.home`.)

- [ ] **Step 8: Build and run**

Run: `cd web && npm run build:site && npx playwright test e2e/aboutNav.spec.ts e2e/aboutPages.spec.ts e2e/reflow.spec.ts`
Expected: PASS. If a geometry number is off by more than 1 px, measure and report it; never loosen a tolerance to pass.

- [ ] **Step 9: Visual check, two rounds at most**

Screenshot `/om`, `/personvern` and `/kilder` at 320, 375, 768, 1024, 1280, 1600 and 1920 px in one batch (light and dark at 375 and 1280), and compare with the approved mockups' measurements in the spec (`## Layout`, the heights table). Check: no overflow, nothing clipped, nav rows 44 px, the current bar accent, the 1024 px row fits. Fix, re-check once, then stop and report what is left.

- [ ] **Step 10: Commit**

```bash
git add web/src/components/AboutNav.tsx web/src/components/AboutLayout.tsx web/src/styles/main.css web/tests/aboutNav.test.tsx web/e2e/aboutNav.spec.ts
git commit -m "feat(web): side nav and the airier layout on the three Om Varde pages"
```

---

### Task 5: Interim footer: the note links to /personvern

**Files:**
- Modify: `web/src/components/Footer.tsx:18` (props), `:66-73` (the note)
- Modify: `web/src/App.tsx:90` (pass the route fact)
- Modify: `web/src/styles/main.css` (after `.footer-note { overflow-wrap: anywhere; }`)
- Test: `web/tests/footer.test.tsx`, `web/e2e/footer.spec.ts:65-80` (filter) plus new tests

**Interfaces:**
- Consumes: the `privacy` route kind (Task 1), `footer.privacy` key (Task 2).
- Produces: `Footer({ theme, atPrivacy }: { theme: ThemeApi; atPrivacy: boolean })`; CSS class `.footer-note-link`.

- [ ] **Step 1: Pin today's footer heights before changing anything**

Add to `web/e2e/footer.spec.ts`:

```ts
// Spec 2026-12-16 (Interim footer): the note link must not change the footer's height.
const heights = [
	[320, 265],
	[375, 265],
	[768, 245],
	[1024, 69],
	[1280, 69],
] as const
for (const [width, height] of heights) {
	test(`the footer is ${height} px tall at ${width} px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 })
		await page.goto("/")
		await settle(page)
		const h = await page.locator("footer").evaluate((f) => f.getBoundingClientRect().height)
		expect(Math.round(h)).toBe(height)
	})
}
```

Run on today's footer: `cd web && npm run build:site && npx playwright test e2e/footer.spec.ts -g "px tall"`
Expected: PASS before any footer change. If a height differs, stop and report the measured numbers: the spec's numbers are the contract.

- [ ] **Step 2: Write the failing unit tests**

In `web/tests/footer.test.tsx`, replace the two note assertions at the end of the first test (`const note = ...` through the `·` check) with:

```tsx
		const note = f.querySelector(".footer-note") as HTMLElement
		expect(note).toHaveTextContent("© Varde · Ingen sporing. Ingen informasjonskapsler.")
		expect(within(note).getByText("·")).toHaveAttribute("aria-hidden", "true")
		// The visible words start the name, and a hidden suffix names the page (WCAG 2.5.3).
		const privacy = within(note).getByRole("link", {
			name: /^Ingen sporing\.\s+Ingen informasjonskapsler\.\s+\(Personvern\)$/,
		})
		expect(privacy).toHaveAttribute("href", "/personvern")
		expect(privacy).not.toHaveAttribute("aria-current")
```

In the English test, replace its note line with:

```tsx
	const note = f.querySelector(".footer-note") as HTMLElement
	expect(note).toHaveTextContent("© Varde · No tracking. No cookies.")
	expect(
		within(note).getByRole("link", { name: /^No tracking\.\s+No cookies\.\s+\(Privacy\)$/ })
	).toHaveAttribute("href", "/en/personvern")
```

Add:

```tsx
test("on /personvern the note link says it is the current page", async () => {
	stubDataFiles()
	window.history.replaceState(null, "", "/personvern")
	render(<App />)
	const note = footer().querySelector(".footer-note") as HTMLElement
	expect(within(note).getByRole("link")).toHaveAttribute("aria-current", "page")
})
```

- [ ] **Step 3: Run to verify it fails**

Run: `cd web && npx vitest run tests/footer.test.tsx`
Expected: FAIL, the note has no link.

- [ ] **Step 4: Implement**

`web/src/components/Footer.tsx`: the signature becomes `export function Footer({ theme, atPrivacy }: { theme: ThemeApi; atPrivacy: boolean })`, and the note becomes:

```tsx
				{/* Two short lines of small text. The dot is decoration, so readers skip it. Until the
				    footer redesign, the two sentences are the link to /personvern (spec 2026-12-16,
				    Interim footer): inline, with 15 px block padding so each line is a 44 px target
				    and the footer keeps its height. The visible text never says "personvern", so a
				    hidden suffix names the page; the space before <br> keeps the sentences apart in
				    the link's name. */}
				<p className="footer-note lg:flex-none">
					© Varde <span aria-hidden="true">·</span>{" "}
					<Link
						to="/personvern"
						className="footer-note-link"
						aria-current={atPrivacy ? "page" : undefined}
						onNavigate={atPrivacy ? toPageTop : undefined}
					>
						{t("footer.noTracking")} <br />
						{t("footer.noCookies")}
						<span className="visually-hidden"> ({t("footer.privacy")})</span>
					</Link>
				</p>
```

Above the component, the handler for a press on the note while on `/personvern` (the same rule as the side nav's current link: no duplicate history entry, back to the top, focus on the h1):

```tsx
// On /personvern the note is the current page's link: no new history entry (a same-route push
// is no arrival), so it goes back to the top and focuses the page's h1 itself.
function toPageTop(): false {
	window.scrollTo({ top: 0 })
	document.querySelector<HTMLElement>("main h1[tabindex='-1']")?.focus({ preventScroll: true })
	return false
}
```

`web/src/App.tsx`: `<Footer theme={theme} atPrivacy={route.kind === "privacy"} />`.

The suffix reuses `footer.privacy`, so it reads « (Personvern)» with a capital P where the spec wrote « (personvern)». A screen reader says both the same, and it saves a key that would only differ in case.

`web/src/styles/main.css`, after the `.footer-note { overflow-wrap: anywhere; }` rule:

```css
	/* The interim link to /personvern. The padding makes each of its two lines a 44 px target
	   without moving the line boxes, so the footer keeps its measured height. */
	.footer-note-link {
		padding-block: 15px;
		color: var(--accent);
		text-decoration: underline;
	}
```

- [ ] **Step 5: Run the unit tests**

Run: `cd web && npx vitest run tests/footer.test.tsx && npm test`
Expected: PASS.

- [ ] **Step 6: The footer e2e: lines, rows, stolen hits**

In `web/e2e/footer.spec.ts`, `footerControls` skips the note link (its two-line box is checked below), so its filter becomes:

```ts
			.filter((el) => !el.closest(".footer-liability") && !el.closest(".footer-note"))
```

and update the comment above the function: "Every footer control except the 113 link (its 44 px target is an ::after box, checked above) and the note link (two lines, checked below)."

Add:

```ts
// Each line of the note link is a 44 px target (its inline padding), at every width.
for (const width of [320, 375, 768, 1024, 1280, 1920]) {
	test(`the note link's lines are 44 px at ${width} px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 })
		await page.goto("/")
		await settle(page)
		const lines = await page
			.locator("footer .footer-note-link")
			.evaluate((a) => [...a.getClientRects()].map((r) => r.height))
		expect(lines.length).toBeGreaterThanOrEqual(2)
		for (const h of lines) expect(h).toBeCloseTo(44, 0)
	})
}

// On /personvern the note is the current page's link: a press adds no history entry.
test("on /personvern the note link goes to the top without a new history entry", async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 812 })
	await page.goto("/personvern")
	await settle(page)
	await page.locator('.theme-pill [aria-pressed="true"]').waitFor({ state: "attached" })
	const before = await page.evaluate(() => history.length)
	await page.locator("footer .footer-note-link").click()
	await expect(page.getByRole("heading", { level: 1, name: "Personvern" })).toBeFocused()
	expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(0)
	expect(await page.evaluate(() => history.length)).toBe(before)
})

// The padded box must not steal a tap from the controls around it on the stacked layouts.
for (const width of [320, 375, 768]) {
	test(`at ${width} px the note link steals no hits from Meld feil or the GitHub icon`, async ({
		page,
	}) => {
		await page.setViewportSize({ width, height: 900 })
		await page.goto("/")
		await settle(page)
		await page.locator("footer").scrollIntoViewIfNeeded()
		const hits = await page.evaluate(() => {
			const hitsItself = (el: Element) => {
				const r = el.getBoundingClientRect()
				const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
				return !!at && el.contains(at)
			}
			const report = document.querySelector("footer nav a[href$='#meld-feil']") as Element
			const github = document.querySelector("footer .footer-bar a") as Element
			return { report: hitsItself(report), github: hitsItself(github) }
		})
		expect(hits).toEqual({ report: true, github: true })
	})
}
```

- [ ] **Step 7: Build and run the footer specs**

Run: `cd web && npm run build:site && npx playwright test e2e/footer.spec.ts`
Expected: PASS, the height tests included (same numbers as Step 1).

- [ ] **Step 8: Commit**

```bash
git add web/src/components/Footer.tsx web/src/App.tsx web/src/styles/main.css web/tests/footer.test.tsx web/e2e/footer.spec.ts
git commit -m "feat(web): the footer note links to /personvern until the footer redesign"
```

---

### Task 6: VardeBot user agent and the docs that name the old page

**Files:**
- Modify: `pipeline/src/net/types.ts:2`, `pipeline/test/networkBoundary.test.ts:99`, `pipeline/README.md:215`
- Modify: `data/README.md:18-25`, `:53`, `:116-117`
- Modify: `pipeline/src/check/credits.ts:12-13`, `:160`, `:182-183`; `web/src/services/credits.ts:3`; `web/src/services/contactActions.ts:34-36`
- Modify: `docs/licence-requests/README.md` (one dated line after line 35)

**Interfaces:**
- Consumes: nothing from earlier tasks (the `/kilder#vardebot` target exists after Task 2).
- Produces: `USER_AGENT = "VardeBot/1.0 (+https://varde.pages.dev/kilder#vardebot)"`.

- [ ] **Step 1: Write the failing test**

`pipeline/test/networkBoundary.test.ts:99`:

```ts
		expect(USER_AGENT).toBe("VardeBot/1.0 (+https://varde.pages.dev/kilder#vardebot)")
```

- [ ] **Step 2: Run to verify it fails**

Run: `cd pipeline && npx vitest run test/networkBoundary.test.ts`
Expected: FAIL, received `.../om)`.

- [ ] **Step 3: Implement**

`pipeline/src/net/types.ts:2`:

```ts
export const USER_AGENT = "VardeBot/1.0 (+https://varde.pages.dev/kilder#vardebot)"
```

The product token `VardeBot/1.0` and `pipeline/src/net/robots.ts` stay as they are.

`pipeline/README.md:215`: `` It sends `VardeBot/1.0 (+https://varde.pages.dev/kilder#vardebot)`, ``

- [ ] **Step 4: Run the pipeline suite**

Run: `cd pipeline && npm test`
Expected: PASS.

- [ ] **Step 5: Docs and comments**

Edit each line so it names the page the content lives on now. Exact replacements:

- `data/README.md:18`: `` `credits.json` holds the lines the page «Kilder og lisenser» (`/kilder`) shows, each with the hosts ``
- `data/README.md:23-25`: "The Om Varde section renders this file at build time" becomes "The page «Kilder og lisenser» renders this file at build time", and "moving `ABOUT_UPDATED` (`web/src/components/AboutPage.tsx`) and `ABOUT_TEXT_PIN` (`web/tests/about.test.tsx`)" becomes "moving `SOURCES_UPDATED` (`web/src/components/SourcesPage.tsx`) and `SOURCES_TEXT_PIN` (`web/tests/sources.test.tsx`)". Rewrap the paragraph to its 100-column width.
- `data/README.md:53`: "Om Varde gives this notice in nb and en, under «Personvern»," becomes "The page «Personvern» (`/personvern`) gives this notice in nb and en,".
- `data/README.md:116-117`: "the robots.txt lines on Om Varde («VardeBot»)" becomes "the robots.txt lines under «VardeBot» on the page «Kilder og lisenser»".
- `pipeline/src/check/credits.ts:12-13`: `// data/credits.json: the lines the /kilder page shows, each with the hosts whose values it` / `// credits. The publish gate reads it; the /kilder page renders it.`
- `pipeline/src/check/credits.ts:160`: "since the Om Varde section renders it" becomes "since the /kilder page renders it".
- `pipeline/src/check/credits.ts:182-183`: "since Om Varde renders that file under «Kilder og lisenser»" becomes "since the page «Kilder og lisenser» renders that file".
- `web/src/services/credits.ts:3`: `// data/credits.json, the lines the page «Kilder og lisenser» (/kilder) shows. The publish gate in`
- `web/src/services/contactActions.ts:34-36`: `// accounts (spec: Om Varde, Meld feil). It also carries privacy requests and VardeBot opt-outs` / `// (the pages «Personvern» and «Kilder og lisenser»), so it is replaced, never just switched off.`
- `docs/licence-requests/README.md`, a new paragraph after the Kirkens Bymisjon paragraph (run `date +%d.%m.%Y` for the date; it is the PR's build day):

```markdown
<dd.mm.yyyy>: Om Varde is split into three pages. The credits now sit on the page «Kilder og
lisenser» (`/kilder`), linked from `/om` under «Hvor opplysningene kommer fra». The requests above
stay as they were sent.
```

Then: `grep -rn "Om Varde" data/README.md pipeline/src pipeline/README.md web/src/services docs/licence-requests/README.md` lists only lines that mean the `/om` page itself (or the sent requests). Read each hit.

- [ ] **Step 6: Commit**

```bash
git add pipeline/src/net/types.ts pipeline/test/networkBoundary.test.ts pipeline/README.md data/README.md pipeline/src/check/credits.ts web/src/services/credits.ts web/src/services/contactActions.ts docs/licence-requests/README.md
git commit -m "feat(pipeline): VardeBot's user agent points at /kilder#vardebot; docs name the new pages"
```

---

### Task 7: The split PR

**Files:** the three date constants and pins if the merge day differs from the build day; no other code.

- [ ] **Step 1: Full checks**

```bash
cd web && npm test && npm run typecheck && npm run lint && npm run format:check
cd ../pipeline && npm test
cd ../web && npm run e2e
```

Expected: all green. The full e2e run is required before the PR (port trap: Setup). Report any failure with its output.

- [ ] **Step 2: Measured visual pass, two rounds at most**

On the built site: the three pages at 320, 375, 768, 1024, 1280, 1600, 1920 px; the footer at 320, 375, 768, 1024; `/personvern` in forced colors at 1280. Check heights against the spec's table (`/om` 1970 at 375 plus the privacy line; `/personvern` 3127 at 375 before the guide; `/kilder` 2367), the side nav rows (44 px, one left edge), the note link's two 44 px lines. Show the screenshots to Malin before the PR when anything looks off.

- [ ] **Step 3: Review gate**

Push the branch, then run `/code-review high` on the branch diff (the change touches no sign-in, permissions, user data, CI or date logic beyond display; `high` per the loadout rule). Fix every bug or security finding, or show it is a false positive. Three rounds at most.

- [ ] **Step 4: Open the PR**

PR title: `feat(web): split Om Varde into /om, /personvern and /kilder`

PR body (first person, no AI attribution):

```markdown
Om Varde had grown to ten sections in one column. I split it into three short pages, one per reader:

- `/om` «Om Varde og ansvar»: what Varde is and is not, where the information comes from, Meld feil (`#meld-feil` kept), Ansvar.
- `/personvern` «Personvern»: no tracking, who is responsible, the managers' notice.
- `/kilder` «Kilder og lisenser»: the credits and licenses, VardeBot (`#vardebot`), Kildekode.

From 1024 px a side nav («Sider om Varde») links the three pages. Each page has its own date and hash pin. Until the footer redesign, the footer note «Ingen sporing. Ingen informasjonskapsler.» links to `/personvern`; the footer keeps its height. VardeBot's user agent now points at `/kilder#vardebot`.

Spec: `docs/superpowers/specs/2026-12-16-varde-om-varde-split-design.md`.

## What might break

- Old bookmarks with an anchor (`/om#vardebot`) land at the top of `/om`, whose bottom lines link both new pages.
- Search engines see `/om` shrink and two new pages; IndexNow and the sitemap pick them up.

## Review

<the /code-review high outcome: findings fixed or shown false, per round>
```

- [ ] **Step 5: Merge day**

Merging waits for Malin's go. On the merge day, if it differs from the dates in the three page files: set `ABOUT_UPDATED`, `PRIVACY_UPDATED`, `SOURCES_UPDATED` to that day (`date +%F`), re-run the three pin tests, copy the new dates into the pins (the hashes don't change), commit `chore(web): Om Varde pages dated the merge day`, push, wait for green.

---

# Part 2: the history guide PR

Starts after the split PR has merged. Fresh worktree from main:

```bash
cd C:/Users/Nugget/Documents/Development/GitHub/repos/varde
git fetch origin
git worktree add ../../worktrees/varde/history-guide-page -b feat/history-guide-page origin/main
cd ../../worktrees/varde/history-guide-page/web && npm ci && mkdir -p public/data && cp e2e/fixtures/data/*.json public/data/
```

(The old prototype worktree `GitHub/worktrees/varde/history-guide` holds `feat/history-guide`, which is not for merge. Ask Malin before removing it once this PR merges.)

### Task 8: The guide on /personvern

**Files:**
- Create: `web/src/components/HistoryGuide.tsx`
- Modify: `web/src/components/PrivacyPage.tsx` (the guide between the two sections; the date)
- Modify: `web/src/i18n/nb.json`, `web/src/i18n/en.json` (by script, Step 1)
- Modify: `web/src/styles/main.css` (after the `.about-nav` block from Part 1)
- Test: `web/tests/privacy.test.tsx`, `web/tests/historyGuide.test.tsx` (new)

**Interfaces:**
- Consumes: `AboutLayout`, `PrivacyPage`, `PRIVACY_UPDATED`, `PRIVACY_TEXT_PIN` (Part 1).
- Produces: `HistoryGuide()` rendering `<section aria-labelledby="slett-historikk">` with `<h2 id="slett-historikk">`. The footer redesign links `/personvern#slett-historikk` (plain `<a>`).

**Key layout** (35 keys per language from the prototype, plus 1 new line; steps of a list are one string joined with `\n`):

| Key | Content |
|---|---|
| `privacy.historyHeading` | section heading |
| `privacy.historyIntro`, `privacy.historyPrivate` | the two intro paragraphs |
| `privacy.historyHelpPages` | the line the stress test added (spec, The history guide) |
| `privacy.historyOne`, `privacy.historyAll`, `privacy.historyPriv` | the three h3 labels |
| `privacy.historySource`, `privacy.historyNewTab` | «Kilde», «(åpnes i ny fane)» |
| `privacy.historyClosing` | the closing note |
| `privacy.history<B>Title`, `…One`, `…All`, `…Note` (two browsers), `…Priv`, `…Source`, `…Href` | per browser, `<B>` in `ChromeAndroid`, `ChromeDesktop`, `SafariIphone`, `EdgeDesktop` |

- [ ] **Step 1: Copy the approved strings by script, never by hand**

Create the scratch script `web/guide-keys.cjs` (deleted in Step 3). It reads the prototype at `285078b` and writes the keys into both JSON files, after `privacy.useBody`:

```js
const { execFileSync } = require("node:child_process")
const { readFileSync, writeFileSync } = require("node:fs")

const src = execFileSync("git", ["show", "285078b:web/src/components/HistoryTipProto.tsx"], {
	encoding: "utf8",
})
// The two copy objects are plain literals; evaluate just them.
const grab = (name) => {
	const start = src.indexOf(`const ${name}: Copy = `)
	const end = src.indexOf("\n}\n", start)
	return eval(`(${src.slice(src.indexOf("{", start), end + 2)})`)
}
const IDS = ["ChromeAndroid", "ChromeDesktop", "SafariIphone", "EdgeDesktop"]
// The line added in the spec's stress test (16.12.2026), word for word.
const HELP_PAGES = {
	nb: "Hjelpesidene vi lenker til, havner også i historikken. Slett dem på samme måte, og lukk fanen.",
	en: "The help pages we link to also end up in your history. Delete them the same way, and close the tab.",
}
// privacy.description, guide version, word for word from the spec's table.
const DESCRIPTION = {
	nb: "Ingen sporing og ingen informasjonskapsler. Slik sletter du historikken i nettleseren, hvem som er ansvarlig, og hvordan Varde viser telefonnumre til ledere.",
	en: "No tracking and no cookies. How to clear your browser history, who is responsible, and how Varde shows managers' phone numbers.",
}

for (const lang of ["nb", "en"]) {
	const c = grab(lang)
	const guide = {
		"privacy.historyHeading": c.heading,
		"privacy.historyIntro": c.intro,
		"privacy.historyPrivate": c.private,
		"privacy.historyHelpPages": HELP_PAGES[lang],
		"privacy.historyOne": c.labels.one,
		"privacy.historyAll": c.labels.all,
		"privacy.historyPriv": c.labels.priv,
		"privacy.historySource": c.labels.source,
		"privacy.historyNewTab": c.labels.external,
		"privacy.historyClosing": c.closing,
	}
	c.blocks.forEach((b, i) => {
		const p = `privacy.history${IDS[i]}`
		guide[`${p}Title`] = b.title
		guide[`${p}One`] = Array.isArray(b.one) ? b.one.join("\n") : b.one
		guide[`${p}All`] = b.all.join("\n")
		if (b.note) guide[`${p}Note`] = b.note
		guide[`${p}Priv`] = b.priv
		guide[`${p}Source`] = b.source
		guide[`${p}Href`] = b.href
	})
	const file = `src/i18n/${lang}.json`
	const strings = JSON.parse(readFileSync(file, "utf8"))
	const out = {}
	for (const [key, value] of Object.entries(strings)) {
		out[key] = key === "privacy.description" ? DESCRIPTION[lang] : value
		if (key === "privacy.useBody") Object.assign(out, guide)
	}
	// JSON.stringify would turn the soft hyphens and no-break spaces into invisible literals.
	const json = JSON.stringify(out, null, "\t").replace(/\u00AD/g, "\\u00AD").replace(/\u00A0/g, "\\u00a0")
	writeFileSync(file, `${json}\n`)
	console.log(lang, "guide keys", Object.keys(guide).length, "total", Object.keys(out).length)
}
```

Run: `cd web && node guide-keys.cjs`
Expected:

```
nb guide keys 36 total 268
en guide keys 36 total 268
```

(232 after Part 1, plus 36. If Part 1 ended with a different total, the guide count must still be 36.) `npx biome format src/i18n` reports no changes needed. `git diff src/i18n/nb.json` shows 36 added lines and the one changed `privacy.description`.

- [ ] **Step 2: Write the failing tests**

Create `web/tests/historyGuide.test.tsx`:

```tsx
import { screen, within } from "@testing-library/react"
import { afterEach, expect, test } from "vitest"
import { renderAt, text } from "./aboutPages.tsx"

afterEach(() => {
	window.history.replaceState(null, "", "/")
})

const pathOf = { nb: "/personvern", en: "/en/personvern" } as const
const BROWSERS = ["ChromeAndroid", "ChromeDesktop", "SafariIphone", "EdgeDesktop"] as const

async function guide(lang: "nb" | "en"): Promise<HTMLElement> {
	renderAt(pathOf[lang])
	const heading = await screen.findByRole("heading", {
		level: 2,
		name: text(lang, "privacy.historyHeading"),
	})
	expect(heading).toHaveAttribute("id", "slett-historikk")
	return heading.closest("section") as HTMLElement
}

test.each(["nb", "en"] as const)(
	"the guide (%s) has four closed browser blocks with plain-text summaries",
	async (lang) => {
		const section = await guide(lang)
		const blocks = [...section.querySelectorAll("details")]
		expect(blocks).toHaveLength(4)
		blocks.forEach((block, i) => {
			expect(block.open).toBe(false)
			const summary = block.querySelector("summary") as HTMLElement
			expect(summary.textContent).toBe(text(lang, `privacy.history${BROWSERS[i]}Title`))
			expect(summary.querySelector("h1, h2, h3, h4, h5, h6")).toBeNull()
		})
	}
)

test.each(["nb", "en"] as const)(
	"each block (%s) holds the three h3s in order, then a source link that opens a new tab",
	async (lang) => {
		const section = await guide(lang)
		for (const [i, block] of [...section.querySelectorAll("details")].entries()) {
			const h3s = [...block.querySelectorAll("h3")].map((h) => h.textContent)
			expect(h3s).toEqual(
				["privacy.historyOne", "privacy.historyAll", "privacy.historyPriv"].map((k) => text(lang, k))
			)
			const link = block.querySelector("a") as HTMLAnchorElement
			const id = BROWSERS[i]
			expect(link).toHaveAttribute("href", text(lang, `privacy.history${id}Href`))
			expect(link).toHaveAttribute("target", "_blank")
			expect(link).toHaveAttribute("rel", "noopener noreferrer")
			expect(link.querySelector(".visually-hidden")).toHaveTextContent(text(lang, "privacy.historyNewTab"))
			expect(link).toHaveTextContent(text(lang, `privacy.history${id}Source`))
		}
	}
)

test.each(["nb", "en"] as const)(
	"each block (%s) lists every step of the prototype copy",
	async (lang) => {
		const section = await guide(lang)
		for (const [i, block] of [...section.querySelectorAll("details")].entries()) {
			const id = BROWSERS[i]
			const all = text(lang, `privacy.history${id}All`).split("\n")
			const lists = [...block.querySelectorAll("ol")].map((ol) =>
				[...ol.querySelectorAll("li")].map((li) => li.textContent)
			)
			expect(lists.at(-1)).toEqual(all)
			if (id === "EdgeDesktop") {
				// Microsoft describes no way to delete one page, so this block says so in a paragraph.
				expect(lists).toHaveLength(1)
				expect(within(block).getByText(text(lang, "privacy.historyEdgeDesktopOne")).tagName).toBe("P")
			} else {
				expect(lists[0]).toEqual(text(lang, `privacy.history${id}One`).split("\n"))
			}
		}
	}
)

test.each(["nb", "en"] as const)(
	"the help-page line (%s) comes before the first source link",
	async (lang) => {
		const section = await guide(lang)
		const line = within(section).getByText(text(lang, "privacy.historyHelpPages"))
		const firstLink = section.querySelector("details a") as HTMLElement
		expect(line.compareDocumentPosition(firstLink) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
	}
)
```

In `web/tests/privacy.test.tsx`, the order test expects three h2s and ids:

```tsx
		expect(h2s.map((h) => h.textContent)).toEqual(
			["privacy.useHeading", "privacy.historyHeading", "privacy.managersHeading"].map((key) =>
				text(lang, key)
			)
		)
		expect(h2s.map((h) => h.id)).toEqual(["personvern-bruk", "slett-historikk", "personvern-ledere"])
```

and `PRIVACY_TEXT_PIN.hash` is set to `"pending"`.

- [ ] **Step 3: Run to verify they fail**

Delete the scratch script first: `rm web/guide-keys.cjs`.

Run: `cd web && npx vitest run tests/historyGuide.test.tsx tests/privacy.test.tsx`
Expected: FAIL, no guide heading.

- [ ] **Step 4: Implement the guide**

Create `web/src/components/HistoryGuide.tsx`:

```tsx
import { useTranslation } from "../i18n/LanguageProvider.tsx"

// The history guide on /personvern (spec 2026-12-16, The history guide). The copy is the
// approved prototype's (285078b), word for word. A list of steps is one string joined with \n.
// Each browser is a closed <details>: Find in page opens it in Chrome 97+, Firefox 139+ and
// Safari 26.2+. Edge describes no way to delete one page, so its first part is a paragraph.
const BROWSERS = [
	{ id: "ChromeAndroid", oneIsList: true, note: false },
	{ id: "ChromeDesktop", oneIsList: true, note: true },
	{ id: "SafariIphone", oneIsList: true, note: false },
	{ id: "EdgeDesktop", oneIsList: false, note: true },
] as const

function Steps({ steps }: { steps: string }) {
	return (
		<ol className="history-steps">
			{steps.split("\n").map((step) => (
				<li key={step}>{step}</li>
			))}
		</ol>
	)
}

function Chevron() {
	return (
		<svg
			className="history-chevron"
			width="20"
			height="20"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="m6 9 6 6 6-6" />
		</svg>
	)
}

export function HistoryGuide() {
	const t = useTranslation()
	return (
		<section aria-labelledby="slett-historikk" className="grid gap-3">
			<h2 id="slett-historikk" className="text-2xl">
				{t("privacy.historyHeading")}
			</h2>
			<p>{t("privacy.historyIntro")}</p>
			<p>{t("privacy.historyPrivate")}</p>
			{/* A help page opened from here would leave the very trace the guide removes. */}
			<p>{t("privacy.historyHelpPages")}</p>
			<div className="grid border-b border-border">
				{BROWSERS.map(({ id, oneIsList, note }) => {
					const key = (part: string) => t(`privacy.history${id}${part}`)
					return (
						<details key={id} className="history-browser border-t border-border">
							<summary className="history-summary">
								{key("Title")}
								<Chevron />
							</summary>
							<div className="history-body">
								<h3>{t("privacy.historyOne")}</h3>
								{oneIsList ? <Steps steps={key("One")} /> : <p>{key("One")}</p>}
								<h3>{t("privacy.historyAll")}</h3>
								<Steps steps={key("All")} />
								{note && <p>{key("Note")}</p>}
								<h3>{t("privacy.historyPriv")}</h3>
								<p>{key("Priv")}</p>
								<p>
									<a
										href={key("Href")}
										target="_blank"
										rel="noopener noreferrer"
										className="inline-flex min-h-11 items-center"
									>
										{t("privacy.historySource")}: {key("Source")}
										<span aria-hidden="true">&nbsp;↗</span>
										<span className="visually-hidden">{t("privacy.historyNewTab")}</span>
									</a>
								</p>
							</div>
						</details>
					)
				})}
			</div>
			<p className="text-sm text-muted">{t("privacy.historyClosing")}</p>
		</section>
	)
}
```

The prototype gave Edge's first part no «Slett bare Varde» heading. The spec puts the three h3s in every block, so Edge's paragraph sits under that h3 here (it answers the same question: there is no way).

In `web/src/components/PrivacyPage.tsx`: import `HistoryGuide`, place `<HistoryGuide />` between the `personvern-bruk` section and `<ManagerNotice />`, and set `PRIVACY_UPDATED` to the build day (`date +%F`).

CSS in `web/src/styles/main.css`, after the Part 1 `.about-nav` rules (from the approved mockup: browser names 18 px, the h3s 16 px muted):

```css
	/* The history guide on /personvern. Each browser is a 44 px summary row with a chevron; the
	   browser name is 18 px, the h3s inside 16 px in the muted color. */
	.history-summary {
		display: flex;
		min-block-size: 2.75rem;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		font-size: 1.125rem;
		font-weight: 600;
		cursor: pointer;
		list-style: none;
	}
	.history-summary::-webkit-details-marker {
		display: none;
	}
	.history-chevron {
		flex: none;
		transition: transform 0.15s;
	}
	details[open] > .history-summary .history-chevron {
		transform: rotate(180deg);
	}
	@media (prefers-reduced-motion: reduce) {
		.history-chevron {
			transition: none;
		}
	}
	.history-body {
		display: grid;
		gap: 0.75rem;
		padding-block-end: 1.5rem;
	}
	.about .history-body h3 {
		font-size: 1rem;
		color: var(--muted);
	}
	.history-body h3:not(:first-child) {
		margin-block-start: 0.5rem;
	}
	.history-body h3 + * {
		margin-block-start: -0.25rem;
	}
	.history-steps {
		display: grid;
		gap: 0.5rem;
		list-style: decimal;
		padding-inline-start: 1.5rem;
	}
```

(`.about .history-body h3` outranks the page's `.about h3 { text-lg }` rule.)

- [ ] **Step 5: Run, then move the pin**

Run: `cd web && npx vitest run tests/historyGuide.test.tsx tests/privacy.test.tsx tests/aboutKeys.test.tsx`
Expected: all pass except the `/personvern` pin, which fails with the received hash. Copy it and `PRIVACY_UPDATED` into `PRIVACY_TEXT_PIN`. Run again: PASS. Then `npm test && npm run typecheck && npm run lint`: PASS.

- [ ] **Step 6: Commit**

```bash
git add web/src/components/HistoryGuide.tsx web/src/components/PrivacyPage.tsx web/src/i18n/nb.json web/src/i18n/en.json web/src/styles/main.css web/tests/historyGuide.test.tsx web/tests/privacy.test.tsx
git commit -m "feat(web): how to clear your history, on /personvern"
```

---

### Task 9: Guide e2e, link check and the guide PR

**Files:**
- Modify: `web/e2e/aboutNav.spec.ts` (append), `web/e2e/anchor.spec.ts` (paths)

- [ ] **Step 1: Write the e2e checks**

Append to `web/e2e/aboutNav.spec.ts`:

```ts
// The history guide (spec: The history guide).
for (const width of [320, 375, 1280]) {
	test(`at ${width} px every browser row in the guide is at least 44 px tall`, async ({ page }) => {
		await open(page, "/personvern", width)
		const heights = await page
			.locator("section[aria-labelledby='slett-historikk'] summary")
			.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))
		expect(heights).toHaveLength(4)
		for (const h of heights) expect(h).toBeGreaterThanOrEqual(44)
	})
}

test("under reduced motion the guide's chevron does not animate", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" })
	await open(page, "/personvern", 1280)
	const durations = await page
		.locator(".history-chevron")
		.evaluateAll((els) => els.map((el) => getComputedStyle(el).transitionDuration))
	expect(durations).toEqual(["0s", "0s", "0s", "0s"])
})
```

In `web/e2e/anchor.spec.ts`, `paths` gains `"/personvern#slett-historikk"` and `"/en/personvern#slett-historikk"` (the footer redesign's history link lands there).

- [ ] **Step 2: Build and run**

Run: `cd web && npm run build:site && npx playwright test e2e/aboutNav.spec.ts e2e/anchor.spec.ts e2e/reflow.spec.ts e2e/hydration.spec.ts`
Expected: PASS.

- [ ] **Step 3: Read every link the guide ships**

The eight source links (four browsers, two languages) come from the prototype. Check each still answers:

```bash
cd web && node -e 'for (const l of ["nb","en"]) { const s=require("./src/i18n/"+l+".json"); for (const k of Object.keys(s).filter(k=>/^privacy\.history.*Href$/.test(k))) console.log(s[k]) }' | while read -r url; do printf '%s %s\n' "$(curl -s -o /dev/null -w '%{http_code}' -L "$url")" "$url"; done
```

Expected: `200` for all eight. A non-200 is reported to Malin with the URL; never swap in another link without her review.

- [ ] **Step 4: Full checks and the visual pass**

`npm test && npm run typecheck && npm run lint && npm run format:check && npm run e2e`, all green. Screenshots of `/personvern` at 375 and 1280 px with every block closed, one open and all open; compare with the spec's measured heights (375: 3127 / 3682 / 5257; 1280: 2139 / 2574 / 3813, plus the help-page line). Two rounds at most.

- [ ] **Step 5: Review gate and PR**

Push, run `/code-review high`, fix or refute findings (three rounds at most).

PR title: `feat(web): how to clear your history, on /personvern`

PR body:

```markdown
The privacy page gets the history guide: «Forlat siden» only replaces the page you were on, so this section shows how to delete Varde from the browser's history in Chrome on Android, Chrome on a computer, Safari on iPhone and Edge on a computer, and how to browse privately next time.

- Each browser is a closed `<details>` with a 44 px row; Find in page still finds the text in current browsers.
- The copy is the reviewed prototype's, plus one line: the help pages we link to also land in the history.
- Source links open in a new tab and say so to screen readers. All eight answered 200 on <dd.mm.yyyy>.
- The `/personvern` date and pin move; the page description now mentions the guide.

Spec: `docs/superpowers/specs/2026-12-16-varde-om-varde-split-design.md` (The history guide).

## Review

<the /code-review high outcome>
```

Merging waits for Malin's go. The footer redesign (`docs/footer-spec`) comes next; its spec needs the targets from this spec's Order of work written in before its plan runs.

---

## Stress test (16.12.2026)

**Applied**
1. In-text links on the three pages and the footer note link are underlined (`.about-article p a:not(.inline-flex)`, `.footer-note-link`): accent on muted text is about 1.1:1, so hue alone failed WCAG 1.4.1. The e2e axe run on the six paths is now full axe at 375 and 1280 px in both themes, not `landmark-unique` only, so `link-in-text-block` and contrast are measured.
2. The footer note on `/personvern` gets the side nav's current-page rule: no duplicate history entry, back to the top, focus on the h1. Pinned by a footer e2e test.
3. `about.test.tsx` no longer imports an unused `type Lang` (`noUnusedLocals` would fail the typecheck).
4. Both key scripts keep the soft hyphens and no-break spaces escaped (`\u00AD`, `\u00a0`); `JSON.stringify` would have written them as invisible literals. Task 2 checks the escape count.
5. `web/src/services/credits.ts:3` joins Task 6's doc edits and its `git add`.

**Decided by Malin (16.12.2026): both recommendations**
1. **Back focuses the sticky side-nav link, not the link followed.** `returnToLink` focuses the first visible link with the saved href, and the sticky nav comes first in the DOM. Following «Se alle kilder og lisenser» on `/om` at 1280 px and pressing Back lands focus on the nav's «Kilder og lisenser». Recommended: a follow-up issue (the fix changes `Link` and `returnFocus.ts`, router scope). Alternative: fold it into Task 4 (`Link` saves which occurrence was clicked; `returnToLink` tries it first).
2. **"Slett bare Varde" leaves Varde's site data.** The language and theme choice (`varde.lang`, `theme` in local storage) stay after the Chrome and Safari single-site steps. Recommended: accept and record it (the keys exist only after a toggle, and no other site can read them). Alternative: one added line in the guide copy, which reopens the approved copy.

Rulings: (1) Back focus goes to a follow-up issue, outside this plan. (2) The leftover `varde.lang` and `theme` keys are accepted; the guide copy stays as approved.

> Stress-tested 2026-12-16 (skill 963c211): 5 applied, 0 adapted, 2 decided by me (ruled 16.12.2026).
