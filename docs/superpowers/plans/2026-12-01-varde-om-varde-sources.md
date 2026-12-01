# Om Varde sources, VardeBot and the Art. 14 notice: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Om Varde shows «Kilder og lisenser» from `data/credits.json`, a «VardeBot» section, and the managers' phone number notice under «Personvern», in nb and en, before the first pipeline row goes live.

**Architecture:** Three new section components (`CreditsSection`, `VardeBotSection`, `ManagerNotice`) keep `AboutPage.tsx` short. The page imports `data/credits.json` at build time through `web/src/services/credits.ts`, so the page and the publish gate read one file. Every visible string and URL lives in `about.*` keys, and the about text pin also hashes each credit's `line` and `link`, so the "last changed" date stays true.

**Tech Stack:** React 19 + TypeScript, Vite 8, Tailwind 4, Vitest + Testing Library, Playwright, Biome. Pipeline side: Node + Zod (`npm run data:check`), no code change.

**Spec:** `docs/superpowers/specs/2026-12-01-varde-om-varde-sources-design.md` (branch `docs/om-varde-sources-spec`, its head). Read it beside this plan: its "Copy" section is the source of truth for every string.

## Global Constraints

- Build branch `feat/om-varde-sources`, cut from `origin/main` in its own worktree. The spec and this plan stay on `docs/om-varde-sources-spec`; read them there.
- Copy is final as the spec gives it. Copy strings character for character from the spec, never retype from memory. «» quotes stay «».
- No em dashes anywhere (code, comments, copy, commits, PR). US spelling in English, except the license's own name "Norwegian Licence for Open Government Data (NLOD) 2.0".
- Dates in UI text as `01.12.2026`; ISO only where code reads them (`ABOUT_UPDATED`).
- Anchor ids are Norwegian in both languages: `kilder-og-lisenser`, `vardebot`, `personvern-ledere`. Existing ids (`meld-feil`, `about-privacy`, `about-*`) do not change.
- Links open in the same tab with `rel="noopener noreferrer"`.
- `{address}` renders `REPORT_ADDRESS` as `<strong className="select-all">`.
- Colors only from `tokens.css` through the Tailwind names `border-border`, `bg-surface`, `text-muted`.
- Every `<ul>` carries `role="list"` with the house comment: `// biome-ignore lint/a11y/noRedundantRoles: VoiceOver drops it when list-style is none`.
- One reading column (`max-w-prose`) at every width. Mobile first from 320 px.
- `ABOUT_UPDATED` is the build day (the day Task 1 runs), as ISO. Every task that changes an `about.*` key or a credit line ends by updating `ABOUT_TEXT_PIN.hash` (and its date, if the day moved).
- PostgreSQL is not needed: these are web and data-file tests only.
- Before every `npx biome ci .`, run `npx biome check --write .`: the snippets here are not import-sorted or wrapped to 100 columns, and Biome fixes both.
- Commit author is the repo's configured git identity. No `Co-Authored-By`, no AI attribution.

## Review Focus

1. **A credit line changes and the date does not.** A later PR edits a `line` or `link` in `data/credits.json`. Expected: the web tests fail until `ABOUT_UPDATED` and the pin move. Pinned in Task 1 (pin covers credits; a changed line gives a new hash).
2. **An empty credits file.** Someone empties `credits` to pull the lines. Expected: no «Kilder og lisenser» heading and no intro pointing at nothing. Pinned in Task 1 (empty-list test). Emptying the file on purpose also means changing the deliberate `> 0` guard in `about.test.tsx`; typecheck still passes, because the tests iterate the typed `CREDITS`.
3. **The robots.txt block at 200 % text on a phone.** Expected: the lines wrap inside the column, nothing scrolls sideways, and a copy of the block is still valid robots.txt. Pinned in Task 4 (e2e `pre` scroll check) and Task 7, Step 3 (measuring).
4. **The English page shows Norwegian credit lines.** Expected: the list is `lang="nb"` on both pages, so a screen reader reads them in Norwegian, and the en intro says so. Pinned in Task 1 (lang test on `/en/om`).
5. **A `{slot}` in a translated string with no node.** A typo in a key like `{adress}` must not crash or vanish silently. Expected: the placeholder stays visible as text, so a review spots it. Pinned in Task 1 (`fillNodes` test).

---

### Task 0: Worktree

**Files:** none.

- [ ] **Step 1: Create the build worktree from `origin/main`**

```bash
cd C:/Users/Nugget/Documents/Development/GitHub/repos/varde
git fetch origin
git worktree add -b feat/om-varde-sources ../../worktrees/varde/om-varde-build origin/main
cd ../../worktrees/varde/om-varde-build/web && npm ci
cd ../pipeline && npm ci
```

- [ ] **Step 2: Baseline**

Run: `cd web && npm test`
Expected: PASS (all files). If anything fails before a change, stop and report it.

Run: `cd pipeline && npm run data:check`
Expected: exit 0.

---

### Task 1: «Kilder og lisenser» from `data/credits.json`

**Files:**
- Modify: `data/credits.json`
- Create: `web/src/services/credits.ts`
- Create: `web/src/components/CreditsSection.tsx`
- Modify: `web/src/i18n/fill.ts` (add `fillNodes`)
- Modify: `web/src/components/AboutPage.tsx`
- Modify: `web/src/i18n/nb.json`, `web/src/i18n/en.json`
- Test: `web/tests/about.test.tsx`, `web/tests/fill.test.tsx` (new)

**Interfaces:**
- Produces: `type Credit = { line: string; link: string; hosts: readonly string[] }` and `const CREDITS: readonly Credit[]` in `web/src/services/credits.ts`.
- Produces: `fillNodes(template: string, nodes: Record<string, ReactNode>): ReactNode` in `web/src/i18n/fill.ts`.
- Produces: `CreditsSection({ credits }: { credits: readonly Credit[] })` in `web/src/components/CreditsSection.tsx`.
- Produces: `PlainSection({ id, heading, body })` (local to `AboutPage.tsx`), used again in Task 2.

- [ ] **Step 1: Write the six credit lines**

`data/credits.json` (tabs, as the file has now):

```json
{
	"credits": [
		{
			"line": "Inneholder data under Norsk lisens for offentlige data (NLOD) tilgjengeliggjort av Brønnøysundregistrene.",
			"link": "https://data.brreg.no/enhetsregisteret/api/dokumentasjon/no/index.html",
			"hosts": ["data.brreg.no"]
		},
		{
			"line": "Adresser: ©Kartverket (CC BY 4.0).",
			"link": "https://www.kartverket.no/",
			"hosts": ["api.kartverket.no"]
		},
		{
			"line": "Kommunenumre og kommunenavn: Statistisk sentralbyrå (SSB), CC BY 4.0.",
			"link": "https://www.ssb.no/",
			"hosts": ["data.ssb.no"]
		},
		{
			"line": "Oversikt over legevakter i Norge, NKLM (NORCE), per 01.01.2026",
			"link": "https://nklm.norceresearch.no/prosjekter/nasjonalt-legevaktregister",
			"hosts": ["nklm.norceresearch.no"]
		},
		{
			"line": "Opplysninger om Nav-kontorene kommer fra Navs egne sider på nav.no.",
			"link": "https://www.nav.no/finn-nav-kontor",
			"hosts": ["www.nav.no"]
		},
		{
			"line": "Opplysninger om Kirkens Bymisjons tilbud kommer fra nettsiden deres, kirkensbymisjon.no.",
			"link": "https://kirkensbymisjon.no/",
			"hosts": ["kirkensbymisjon.no"]
		}
	]
}
```

Line 4 has no closing period on purpose: it is NKLM's wording exactly.

Run: `cd pipeline && npm run data:check && npm run data:check -- --publish`
Expected: `data:check` exits 0. Note the `--publish` result in the ledger as it is (it may fail on gates unrelated to credits; the credit messages "data/credits.json has no line for …" must be gone).

- [ ] **Step 2: Write the failing tests**

New file `web/tests/fill.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react"
import { expect, test } from "vitest"
import { fillNodes } from "../src/i18n/fill.ts"

test("fillNodes puts each node where its placeholder was", () => {
	render(<p>{fillNodes("Skriv til {address} i dag.", { address: <strong>a@b.no</strong> })}</p>)
	expect(screen.getByText("a@b.no").tagName).toBe("STRONG")
	expect(screen.getByText(/Skriv til/).textContent).toBe("Skriv til a@b.no i dag.")
})

test("a placeholder with no node stays visible as text, so a typo in a key shows", () => {
	render(<p>{fillNodes("Skriv til {adress}.", { address: <strong>a@b.no</strong> })}</p>)
	expect(screen.getByText("Skriv til {adress}.")).toBeInTheDocument()
})
```

In `web/tests/about.test.tsx`, add imports at the top:

```tsx
import { LanguageProvider } from "../src/i18n/LanguageProvider.tsx"
import { CreditsSection } from "../src/components/CreditsSection.tsx"
import { CREDITS } from "../src/services/credits.ts"
```

The tests iterate `CREDITS` (typed `readonly Credit[]`), never the raw JSON: an empty file infers `never[]` and would break typecheck.

Change the section lists:

```tsx
const sections = {
	nb: [
		"Hva Varde er",
		"Hva Varde ikke er",
		"Hvor opplysningene kommer fra",
		"Kilder og lisenser",
		"Ansvar",
		"Meld feil",
		"Personvern",
		"Kildekode",
	],
	en: [
		"What Varde is",
		"What Varde is not",
		"Where the information comes from",
		"Sources and licenses",
		"Liability",
		"Report an error",
		"Privacy",
		"Source code",
	],
}
```

Add these tests:

```tsx
const creditsHeading = { nb: "Kilder og lisenser", en: "Sources and licenses" }

test.each([
	["/om", "nb"],
	["/en/om", "en"],
] as const)("%s renders every line of data/credits.json in file order, in Norwegian", async (path, lang) => {
	expect(CREDITS.length).toBeGreaterThan(0)
	stubDataFiles()
	window.history.replaceState(null, "", path)
	render(<App />)
	const heading = await screen.findByRole("heading", { level: 2, name: creditsHeading[lang] })
	expect(heading).toHaveAttribute("id", "kilder-og-lisenser")
	const section = heading.closest("section") as HTMLElement
	const list = within(section).getByRole("list")
	expect(list).toHaveAttribute("lang", "nb")
	expect(list).toHaveAttribute("role", "list")
	const items = within(list).getAllByRole("listitem")
	expect(items).toHaveLength(CREDITS.length)
	CREDITS.forEach((credit, i) => {
		const item = items[i] as HTMLElement
		expect(within(item).getByText(credit.line).tagName).toBe("P")
		expect(within(item).getByRole("link")).toHaveAttribute("href", credit.link)
	})
})

test.each([
	[
		"/om",
		"Kilder og lisenser",
		["Norsk lisens for offentlige data (NLOD) 2.0", "https://data.norge.no/nlod/no/2.0"],
		[
			"Creative Commons Navngivelse 4.0 (CC BY 4.0)",
			"https://creativecommons.org/licenses/by/4.0/deed.no",
		],
	],
	[
		"/en/om",
		"Sources and licenses",
		["Norwegian Licence for Open Government Data (NLOD) 2.0", "https://data.norge.no/nlod/en/2.0"],
		[
			"Creative Commons Attribution 4.0 (CC BY 4.0)",
			"https://creativecommons.org/licenses/by/4.0/deed.en",
		],
	],
] as const)("%s links the licenses in its own language", async (path, name, nlod, ccBy) => {
	stubDataFiles()
	window.history.replaceState(null, "", path)
	render(<App />)
	const section = (await screen.findByRole("heading", { level: 2, name })).closest(
		"section"
	) as HTMLElement
	for (const [text, href] of [nlod, ccBy]) {
		expect(within(section).getByRole("link", { name: text })).toHaveAttribute("href", href)
	}
})

test("with no credit lines the whole section is left out", () => {
	render(
		<LanguageProvider lang="nb">
			<CreditsSection credits={[]} />
		</LanguageProvider>
	)
	expect(document.getElementById("kilder-og-lisenser")).toBeNull()
	expect(screen.queryByRole("heading")).toBeNull()
})
```

Replace the pin test's hash code with a function that also covers the credits, and add the pin-scope test:

```tsx
type CreditText = { line: string; link: string; hosts: readonly string[] }

// The about.* strings in both languages, plus each credit's line and link in file order: all of
// it shows on the page, so any change moves the date, and so does REPORT_ADDRESS, the notice's
// contact. A credit's hosts never show, so they don't.
function aboutTextHash(credits: readonly CreditText[]): string {
	const text = Object.fromEntries(
		Object.entries({ nb, en }).map(([lang, strings]) => [
			lang,
			Object.keys(strings)
				.filter((key) => key.startsWith("about.") && key !== "about.updated")
				.sort()
				.map((key) => [key, strings[key as keyof typeof strings]]),
		])
	)
	const lines = credits.map(({ line, link }) => [line, link])
	return createHash("sha256")
		.update(JSON.stringify({ ...text, credits: lines, address: REPORT_ADDRESS }))
		.digest("hex")
}

test("the About date was bumped with the last change to the About text", () => {
	expect(
		aboutTextHash(CREDITS),
		"About text changed: bump ABOUT_UPDATED and update ABOUT_TEXT_PIN (hash + date)"
	).toBe(ABOUT_TEXT_PIN.hash)
	expect(ABOUT_UPDATED, "ABOUT_UPDATED must match the date pinned with the hash").toBe(
		ABOUT_TEXT_PIN.date
	)
})

test("a credit's hosts don't move the date, its line does", () => {
	const hash = aboutTextHash(CREDITS)
	const otherHosts = CREDITS.map((c) => ({ ...c, hosts: ["example.no"] }))
	expect(aboutTextHash(otherHosts)).toBe(hash)
	const otherLine = CREDITS.map((c, i) => (i === 0 ? { ...c, line: `${c.line} ` } : c))
	expect(aboutTextHash(otherLine)).not.toBe(hash)
})
```

- [ ] **Step 3: Run the tests to see them fail**

Run: `cd web && npx vitest run tests/about.test.tsx tests/fill.test.tsx`
Expected: FAIL. `fillNodes` and `CreditsSection` do not exist, and the heading lists lack «Kilder og lisenser».

- [ ] **Step 4: `fillNodes`**

Append to `web/src/i18n/fill.ts` and add the import at the top:

```ts
import { createElement, Fragment, type ReactNode } from "react"

// Fills {key} placeholders with nodes, so a link or the report address can sit inside a
// translated sentence. A placeholder with no node stays as text, so a typo in a key shows on
// the page instead of vanishing. The parts go in as separate children, so they need no keys.
export function fillNodes(template: string, nodes: Record<string, ReactNode>): ReactNode {
	const parts = template.split(/(\{\w+\})/).map((part) => {
		const key = /^\{(\w+)\}$/.exec(part)?.[1]
		return key !== undefined && key in nodes ? nodes[key] : part
	})
	return createElement(Fragment, null, ...parts)
}
```

- [ ] **Step 5: `services/credits.ts`**

```ts
import file from "../../../data/credits.json"

// data/credits.json, the lines Om Varde shows under «Kilder og lisenser». The publish gate in
// pipeline/ reads the same file, and its CreditsFile schema checks it on every PR
// (npm run data:check), so this side trusts the shape and only names it.
export type Credit = { line: string; link: string; hosts: readonly string[] }

export const CREDITS: readonly Credit[] = file.credits
```

- [ ] **Step 6: `CreditsSection.tsx`**

```tsx
import { fillNodes } from "../i18n/fill.ts"
import { useTranslation } from "../i18n/LanguageProvider.tsx"
import type { Credit } from "../services/credits.ts"

// The link text is the host without www., so short hosts like ssb.no get a min-width to stay
// a 44 px target.
function linkText(link: string): string {
	return new URL(link).host.replace(/^www\./, "")
}

// «Kilder og lisenser»: the credit lines from data/credits.json in file order, then the two
// licenses. The lines are Norwegian on both language pages, so the list is lang="nb". With no
// lines the section is left out, heading included, so no intro points at an empty list.
export function CreditsSection({ credits }: { credits: readonly Credit[] }) {
	const t = useTranslation()
	if (credits.length === 0) return null
	const license = (name: string, url: string) => (
		<a href={t(url)} rel="noopener noreferrer">
			{t(name)}
		</a>
	)
	return (
		<section aria-labelledby="kilder-og-lisenser" className="grid gap-2">
			<h2 id="kilder-og-lisenser" className="text-2xl">
				{t("about.creditsHeading")}
			</h2>
			<p>{t("about.creditsIntro")}</p>
			<ul
				// biome-ignore lint/a11y/noRedundantRoles: VoiceOver drops it when list-style is none
				role="list"
				lang="nb"
				className="grid border-t border-border"
			>
				{credits.map((credit) => (
					<li
						key={credit.line}
						className="grid justify-items-start gap-1 border-b border-border py-3"
					>
						<p>{credit.line}</p>
						<a
							href={credit.link}
							rel="noopener noreferrer"
							className="inline-flex min-h-11 min-w-11 items-center"
						>
							{linkText(credit.link)}
						</a>
					</li>
				))}
			</ul>
			<p>
				{fillNodes(t("about.creditsLicenses"), {
					nlod: license("about.nlodName", "about.nlodUrl"),
					ccBy: license("about.ccByName", "about.ccByUrl"),
				})}
			</p>
			<p>{t("about.creditsChanges")}</p>
		</section>
	)
}
```

- [ ] **Step 7: Wire it into `AboutPage.tsx`**

Replace `plainSections` and its `.map` with a `PlainSection` component, so «Ansvar» can sit after the new sections:

```tsx
const introSections = [
	["what", "about.whatHeading", "about.whatBody"],
	["not", "about.notHeading", "about.notBody"],
	["sources", "about.sourcesHeading", "about.sourcesBody"],
] as const

function PlainSection({ id, heading, body }: { id: string; heading: string; body: string }) {
	const t = useTranslation()
	return (
		<section aria-labelledby={`about-${id}`} className="grid gap-2">
			<h2 id={`about-${id}`} className="text-2xl">
				{t(heading)}
			</h2>
			<p>{t(body)}</p>
		</section>
	)
}
```

In the JSX, where the old `.map` was:

```tsx
			{introSections.map(([id, heading, body]) => (
				<PlainSection key={id} id={id} heading={heading} body={body} />
			))}
			<CreditsSection credits={CREDITS} />
			<PlainSection id="liability" heading="about.liabilityHeading" body="about.liabilityBody" />
```

Imports: `import { CREDITS } from "../services/credits.ts"` and `import { CreditsSection } from "./CreditsSection.tsx"`. Set `ABOUT_UPDATED` to the build day (ISO).

- [ ] **Step 8: The strings**

Add to `web/src/i18n/nb.json` after `"about.sourcesBody"`:

```json
	"about.creditsHeading": "Kilder og lisenser",
	"about.creditsIntro": "Varde bruker disse kildene til å finne og sjekke tjenester. Opplysninger fra kommunenes og tjenestenes egne nettsider har lenken til kilden ved siden av seg, på hver tjeneste.",
	"about.creditsLicenses": "Lisensene: {nlod} og {ccBy}.",
	"about.nlodName": "Norsk lisens for offentlige data (NLOD) 2.0",
	"about.nlodUrl": "https://data.norge.no/nlod/no/2.0",
	"about.ccByName": "Creative Commons Navngivelse 4.0 (CC BY 4.0)",
	"about.ccByUrl": "https://creativecommons.org/licenses/by/4.0/deed.no",
	"about.creditsChanges": "Opplysningene fra registrene er endret av meg: jeg slår sammen adresselinjer til én, skriver nettadresser som https-lenker og tar bare med enhetene og feltene Varde bruker.",
```

Add to `web/src/i18n/en.json` after `"about.sourcesBody"`:

```json
	"about.creditsHeading": "Sources and licenses",
	"about.creditsIntro": "Varde uses these sources to find and check services. Details from the kommuner's and services' own websites have a link to their source beside them, on each service. The credit lines are in Norwegian.",
	"about.creditsLicenses": "The licenses: {nlod} and {ccBy}.",
	"about.nlodName": "Norwegian Licence for Open Government Data (NLOD) 2.0",
	"about.nlodUrl": "https://data.norge.no/nlod/en/2.0",
	"about.ccByName": "Creative Commons Attribution 4.0 (CC BY 4.0)",
	"about.ccByUrl": "https://creativecommons.org/licenses/by/4.0/deed.en",
	"about.creditsChanges": "I have changed the register data: I join address lines into one, write web addresses as https links, and keep only the units and fields Varde uses.",
```

- [ ] **Step 9: Run the tests; update the pin**

Run: `cd web && npx vitest run tests/about.test.tsx tests/fill.test.tsx tests/i18n.test.tsx`
Expected: everything passes except the pin test, which prints the received hash. Copy that hash into `ABOUT_TEXT_PIN.hash` and set `ABOUT_TEXT_PIN.date` to `ABOUT_UPDATED`. Run again: PASS.

- [ ] **Step 10: Dev server serves the JSON import**

Start `cd web && npx vite --port 5180 --strictPort` as a background command (the agent shell blocks a foreground `sleep`). When it answers, fetch the module and the JSON it imports:

```bash
mod=$(curl -s http://localhost:5180/src/services/credits.ts | grep -o 'from "[^"]*credits.json[^"]*"' | sed 's/from "//;s/"$//')
curl -s -o /dev/null -w "credits.json $mod %{http_code}\n" "http://localhost:5180$mod"
```

Then stop the server by the PID that holds port 5180 (`netstat -ano | grep :5180`, `taskkill //PID <pid> //F`); `kill %1` can leave the node child on the port. `/` and `/om` always answer 200 (SPA fallback), so only the module URL proves anything.

Expected: `200`. Only if the JSON gives `403`, add to `web/vite.config.ts` (import `searchForWorkspaceRoot` from `"vite"`) and re-run, then also curl one fontsource file from `/node_modules/@fontsource/figtree/` to prove `web/` is not locked out:

```ts
	server: {
		// Om Varde imports ../data/credits.json. A bare list would replace the default and lock
		// web/ out, so the workspace root stays first.
		fs: { allow: [searchForWorkspaceRoot(process.cwd()), "../data/credits.json"] },
	},
```

- [ ] **Step 11: Full web tests, lint, commit**

Run: `cd web && npx biome check --write . && npm test && npx biome ci . && npm run typecheck`
Expected: PASS, no Biome errors, no type errors.

```bash
git add data/credits.json web/src/services/credits.ts web/src/components/CreditsSection.tsx web/src/i18n/fill.ts web/src/components/AboutPage.tsx web/src/i18n/nb.json web/src/i18n/en.json web/tests/about.test.tsx web/tests/fill.test.tsx
git commit -m "feat(web): Kilder og lisenser on Om Varde, rendered from data/credits.json"
```

(Add `web/vite.config.ts` only if Step 10 needed it.)

---

### Task 2: «VardeBot»

**Files:**
- Create: `web/src/components/VardeBotSection.tsx`
- Modify: `web/src/components/AboutPage.tsx`, `web/src/i18n/nb.json`, `web/src/i18n/en.json`
- Test: `web/tests/about.test.tsx`

**Interfaces:**
- Consumes: `fillNodes` from `web/src/i18n/fill.ts`; `REPORT_ADDRESS` from `web/src/services/contactActions.ts`.
- Produces: `VardeBotSection()` in `web/src/components/VardeBotSection.tsx`.

- [ ] **Step 1: Write the failing tests**

In `about.test.tsx`, add `"VardeBot"` to both heading lists, after «Kilder og lisenser» / "Sources and licenses". Add:

```tsx
test.each(["/om", "/en/om"])("%s explains VardeBot and gives the robots.txt lines", async (path) => {
	stubDataFiles()
	window.history.replaceState(null, "", path)
	render(<App />)
	const heading = await screen.findByRole("heading", { level: 2, name: "VardeBot" })
	expect(heading).toHaveAttribute("id", "vardebot")
	const section = heading.closest("section") as HTMLElement
	const pre = section.querySelector("pre") as HTMLPreElement
	expect(pre).toHaveAttribute("lang", "en")
	expect(pre.textContent).toBe("User-agent: VardeBot\nDisallow: /")
	expect(within(section).getByText(REPORT_ADDRESS).tagName).toBe("STRONG")
})
```

- [ ] **Step 2: Run to see it fail**

Run: `cd web && npx vitest run tests/about.test.tsx`
Expected: FAIL, no «VardeBot» heading.

- [ ] **Step 3: `VardeBotSection.tsx`**

```tsx
import { fillNodes } from "../i18n/fill.ts"
import { useTranslation } from "../i18n/LanguageProvider.tsx"
import { REPORT_ADDRESS } from "../services/contactActions.ts"

// The pipeline's user agent points here (VardeBot/1.0, +https://varde.pages.dev/om). The block
// wraps instead of scrolling, so it fits a 320 px column at 200 % text; a soft wrap is not
// copied, so the copied text stays valid robots.txt.
export function VardeBotSection() {
	const t = useTranslation()
	return (
		<section aria-labelledby="vardebot" className="grid gap-2">
			<h2 id="vardebot" className="text-2xl">
				{t("about.botHeading")}
			</h2>
			<p>{t("about.botWhat")}</p>
			<p>{t("about.botRules")}</p>
			<p>
				{fillNodes(t("about.botOptOut"), {
					address: <strong className="select-all">{REPORT_ADDRESS}</strong>,
				})}
			</p>
			<pre
				lang="en"
				className="rounded-lg border border-border bg-surface p-3 font-mono text-sm whitespace-pre-wrap wrap-anywhere"
			>
				<code>{t("about.botRobots")}</code>
			</pre>
		</section>
	)
}
```

In `AboutPage.tsx`, import it and render `<VardeBotSection />` right after `<CreditsSection credits={CREDITS} />`.

- [ ] **Step 4: The strings**

nb, after `"about.creditsChanges"`:

```json
	"about.botHeading": "VardeBot",
	"about.botWhat": "VardeBot er programmet Varde bruker til å lese offentlige nettsider fra kommuner og tjenester, så opplysningene kan sjekkes mot kilden. Den oppgir navnet sitt, VardeBot/1.0, med lenke hit.",
	"about.botRules": "Den følger robots.txt, venter minst fem sekunder mellom hver side den henter fra samme nettsted, og venter lenger hvis nettstedet ber om det. Den kjører ikke JavaScript og sender ingen sidetekst til en KI-tjeneste. Hele sider blir aldri publisert: Varde tar bare vare på korte sitater som viser hvor hver opplysning står.",
	"about.botOptOut": "Vil du ikke at VardeBot skal lese nettstedet ditt, legg inn dette i robots.txt, eller skriv til {address}:",
	"about.botRobots": "User-agent: VardeBot\nDisallow: /",
```

en, after `"about.creditsChanges"`:

```json
	"about.botHeading": "VardeBot",
	"about.botWhat": "VardeBot is the program Varde uses to read public web pages from kommuner and services, so the details can be checked against their source. It gives its name, VardeBot/1.0, with a link to Om Varde.",
	"about.botRules": "It follows robots.txt, waits at least five seconds between pages from the same website, and waits longer if the site asks. It runs no JavaScript and sends no page text to an AI service. Whole pages are never published: Varde keeps only short quotes that show where each detail is written.",
	"about.botOptOut": "To keep VardeBot off your website, add this to robots.txt, or write to {address}:",
	"about.botRobots": "User-agent: VardeBot\nDisallow: /",
```

- [ ] **Step 5: Run the tests; update the pin**

Run: `cd web && npx vitest run tests/about.test.tsx tests/i18n.test.tsx`
Expected: only the pin fails. Copy the received hash into `ABOUT_TEXT_PIN.hash`. Run again: PASS.

- [ ] **Step 6: Full web tests, lint, commit**

Run: `cd web && npx biome check --write . && npm test && npx biome ci . && npm run typecheck`
Expected: PASS.

```bash
git add web/src/components/VardeBotSection.tsx web/src/components/AboutPage.tsx web/src/i18n/nb.json web/src/i18n/en.json web/tests/about.test.tsx
git commit -m "feat(web): VardeBot section on Om Varde, with the robots.txt opt-out"
```

---

### Task 3: «Personvern» subsections and the managers' notice

**Files:**
- Create: `web/src/components/ManagerNotice.tsx`
- Modify: `web/src/components/AboutPage.tsx`, `web/src/i18n/nb.json`, `web/src/i18n/en.json`
- Test: `web/tests/about.test.tsx`

**Interfaces:**
- Consumes: `fillNodes`, `REPORT_ADDRESS`.
- Produces: `ManagerNotice()` in `web/src/components/ManagerNotice.tsx` (renders the h3, two paragraphs and the `dl`, as a fragment inside the Personvern section).

- [ ] **Step 1: Write the failing tests**

```tsx
test.each([
	["/om", "Personvern", ["Når du bruker Varde", "Telefonnumre til ledere"], ["Ansvarlig", "Protestere", "Fjerning"], "https://www.datatilsynet.no/"],
	["/en/om", "Privacy", ["When you use Varde", "Managers' phone numbers"], ["Controller", "Object", "Removal"], "https://www.datatilsynet.no/en/"],
] as const)(
	"%s gives the managers' notice under Personvern",
	async (path, name, subheadings, addressTerms, datatilsynet) => {
		stubDataFiles()
		window.history.replaceState(null, "", path)
		render(<App />)
		const heading = await screen.findByRole("heading", { level: 2, name })
		const section = heading.closest("section") as HTMLElement
		const h3s = within(section).getAllByRole("heading", { level: 3 })
		expect(h3s.map((h) => h.textContent)).toEqual(subheadings)
		expect(h3s[1]).toHaveAttribute("id", "personvern-ledere")
		const dl = section.querySelector("dl") as HTMLDListElement
		const pairs = [...dl.querySelectorAll(":scope > div")]
		expect(pairs).toHaveLength(10)
		for (const pair of pairs) {
			expect(pair.querySelectorAll("dt")).toHaveLength(1)
			expect(pair.querySelectorAll("dd")).toHaveLength(1)
		}
		for (const term of addressTerms) {
			const pair = pairs.find((p) => p.querySelector("dt")?.textContent === term) as HTMLElement
			expect(within(pair).getByText(REPORT_ADDRESS).tagName).toBe("STRONG")
		}
		expect(within(section).getByText("avdelingsleder")).toHaveAttribute("lang", "nb")
		expect(within(dl).getByRole("link", { name: "Datatilsynet" })).toHaveAttribute(
			"href",
			datatilsynet
		)
	}
)
```

- [ ] **Step 2: Run to see it fail**

Run: `cd web && npx vitest run tests/about.test.tsx`
Expected: FAIL, no h3s.

- [ ] **Step 3: `ManagerNotice.tsx`**

```tsx
import { fillNodes } from "../i18n/fill.ts"
import { useTranslation } from "../i18n/LanguageProvider.tsx"
import { REPORT_ADDRESS } from "../services/contactActions.ts"

// The Art. 14 notice for managers' phone numbers, the only personal data Varde collects about
// anyone else. The term in each pair is set apart from its value: smaller, bolder, muted.
const pairs = [
	"Controller",
	"Purpose",
	"Basis",
	"Source",
	"Audience",
	"Storage",
	"Retention",
	"Rights",
	"Object",
	"Removal",
] as const

export function ManagerNotice() {
	const t = useTranslation()
	const nodes = {
		address: <strong className="select-all">{REPORT_ADDRESS}</strong>,
		datatilsynet: (
			<a href={t("about.datatilsynetUrl")} rel="noopener noreferrer">
				{t("about.datatilsynetName")}
			</a>
		),
	}
	return (
		<>
			<h3 id="personvern-ledere" className="mt-2 text-lg font-semibold">
				{t("about.managersHeading")}
			</h3>
			{/* The role word is Norwegian on both pages, so a screen reader says it in Norwegian. */}
			<p>
				{fillNodes(t("about.managersBody"), {
					role: <span lang="nb">{t("about.managersRoleExample")}</span>,
				})}
			</p>
			<p>{t("about.managersNames")}</p>
			<dl className="grid gap-4">
				{pairs.map((pair) => (
					<div key={pair} className="grid gap-1">
						<dt className="text-sm font-semibold text-muted">{t(`about.notice${pair}Term`)}</dt>
						<dd>{fillNodes(t(`about.notice${pair}Text`), nodes)}</dd>
					</div>
				))}
			</dl>
		</>
	)
}
```

In `AboutPage.tsx`, the Personvern section becomes:

```tsx
			<section aria-labelledby="about-privacy" className="grid gap-2">
				<h2 id="about-privacy" className="text-2xl">
					{t("about.privacyHeading")}
				</h2>
				<h3 className="text-lg font-semibold">{t("about.privacyUseHeading")}</h3>
				<p>{t("about.privacyBody")}</p>
				<ManagerNotice />
			</section>
```

- [ ] **Step 4: The strings**

nb, after `"about.privacyBody"`:

```json
	"about.privacyUseHeading": "Når du bruker Varde",
	"about.managersRoleExample": "avdelingsleder",
	"about.managersHeading": "Telefonnumre til ledere",
	"about.managersBody": "Noen tjenester oppgir bare en leders telefonnummer som kontakt. Da viser Varde nummeret med rollen, for eksempel «{role}», aldri navnet. Det er den eneste personopplysningen Varde henter om andre.",
	"about.managersNames": "Navn som står på kildesidene, tas ut av sitatene før de lagres. Finner du et navn likevel, skriv til meg, så fjerner jeg det.",
	"about.noticeControllerTerm": "Ansvarlig",
	"about.noticeControllerText": "Malin Fossum, {address}.",
	"about.noticePurposeTerm": "Formål",
	"about.noticePurposeText": "At brukere skal kunne nå tjenesten som kan hjelpe dem.",
	"about.noticeBasisTerm": "Rettslig grunnlag",
	"about.noticeBasisText": "Berettiget interesse (personvernforordningen artikkel 6 nr. 1 bokstav f). Nummeret er det kommunen eller tjenesten selv oppgir for at folk skal nå tjenesten.",
	"about.noticeSourceTerm": "Kilde",
	"about.noticeSourceText": "Kommunens eller tjenestens egen nettside. Lenken står ved siden av nummeret.",
	"about.noticeAudienceTerm": "Hvem ser det",
	"about.noticeAudienceText": "Alle. Varde og datafilene på GitHub er offentlige.",
	"about.noticeStorageTerm": "Lagring",
	"about.noticeStorageText": "Nettsiden ligger hos Cloudflare, og koden og datafilene hos GitHub. Begge er amerikanske selskaper. Overføringen til USA bygger på EU-kommisjonens beslutning om at Data Privacy Framework gir godt nok vern, og begge selskapene er med i det.",
	"about.noticeRetentionTerm": "Hvor lenge",
	"about.noticeRetentionText": "Så lenge kommunen eller tjenesten oppgir nummeret, og senest en måned etter at de fjerner det.",
	"about.noticeRightsTerm": "Rettighetene dine",
	"about.noticeRightsText": "Du kan be om innsyn, retting, sletting og begrensning av behandlingen. Du kan også klage til {datatilsynet}.",
	"about.noticeObjectTerm": "Protestere",
	"about.noticeObjectText": "Du kan når som helst protestere mot at nummeret ditt står i Varde (artikkel 21). Skriv til {address}.",
	"about.noticeRemovalTerm": "Fjerning",
	"about.noticeRemovalText": "Skriv til {address}. Jeg tar nummeret ut av Varde og av alle senere kjøringer. Eldre versjoner av nettsiden og historikken på GitHub beholder det til jeg sletter dem, og det gjør jeg hvis du ber om det. Kopier andre har tatt, kan jeg ikke fjerne.",
	"about.datatilsynetName": "Datatilsynet",
	"about.datatilsynetUrl": "https://www.datatilsynet.no/",
```

en, after `"about.privacyBody"`:

```json
	"about.privacyUseHeading": "When you use Varde",
	"about.managersRoleExample": "avdelingsleder",
	"about.managersHeading": "Managers' phone numbers",
	"about.managersBody": "Some services give only a manager's phone number as their contact. Varde then shows the number with the role, such as «{role}», never the name. It is the only personal data Varde collects about anyone else.",
	"about.managersNames": "Names on the source pages are taken out of the quotes before they are stored. If you still find a name, write to me and I will remove it.",
	"about.noticeControllerTerm": "Controller",
	"about.noticeControllerText": "Malin Fossum, {address}.",
	"about.noticePurposeTerm": "Purpose",
	"about.noticePurposeText": "So users can reach the service that can help them.",
	"about.noticeBasisTerm": "Legal basis",
	"about.noticeBasisText": "Legitimate interest (GDPR Article 6(1)(f)). The number is the one the kommune or the service itself gives so people can reach the service.",
	"about.noticeSourceTerm": "Source",
	"about.noticeSourceText": "The kommune's or the service's own website, linked beside the number.",
	"about.noticeAudienceTerm": "Who can see it",
	"about.noticeAudienceText": "Everyone. Varde and its data files on GitHub are public.",
	"about.noticeStorageTerm": "Storage",
	"about.noticeStorageText": "The site is hosted by Cloudflare, and the code and data files by GitHub. Both are US companies. The transfer to the US rests on the European Commission's decision that the Data Privacy Framework gives adequate protection, and both companies take part in it.",
	"about.noticeRetentionTerm": "How long",
	"about.noticeRetentionText": "As long as the kommune or the service gives the number, and at most a month after they remove it.",
	"about.noticeRightsTerm": "Your rights",
	"about.noticeRightsText": "You can ask to see, correct or erase it, or to restrict how it is used. You can also complain to {datatilsynet}, the Norwegian Data Protection Authority.",
	"about.noticeObjectTerm": "Object",
	"about.noticeObjectText": "You can object to your number being in Varde at any time (Article 21). Write to {address}.",
	"about.noticeRemovalTerm": "Removal",
	"about.noticeRemovalText": "Write to {address}. I take the number out of Varde and out of every later run. Older versions of the site and the GitHub history keep it until I delete them, which I do if you ask. I cannot remove copies others have made.",
	"about.datatilsynetName": "Datatilsynet",
	"about.datatilsynetUrl": "https://www.datatilsynet.no/en/",
```

- [ ] **Step 5: Run the tests; update the pin**

Run: `cd web && npx vitest run tests/about.test.tsx tests/i18n.test.tsx`
Expected: only the pin fails. Copy the received hash. Run again: PASS.

- [ ] **Step 6: Full web tests, lint, commit**

Run: `cd web && npx biome check --write . && npm test && npx biome ci . && npm run typecheck`
Expected: PASS. `tests/axe.test.tsx` covers `/om` in both themes for `dl` structure (it turns off `color-contrast`; `tests/tokens.test.ts` covers the token pairs).

```bash
git add web/src/components/ManagerNotice.tsx web/src/components/AboutPage.tsx web/src/i18n/nb.json web/src/i18n/en.json web/tests/about.test.tsx
git commit -m "feat(web): the managers' phone number notice under Personvern on Om Varde"
```

---

### Task 4: Description, US spelling, the privacy email clause, the alias comment and the reflow check

**Files:**
- Modify: `web/src/i18n/nb.json`, `web/src/i18n/en.json`
- Modify: `web/src/services/contactActions.ts:34-35`
- Modify: `web/e2e/reflow.spec.ts:35-48`
- Test: `web/tests/about.test.tsx` (pin only)

- [ ] **Step 1: The strings**

- `about.description` nb: `"Hva Varde er og ikke er, hvor opplysningene kommer fra, kilder og lisenser, ansvar, personvern og hvordan du melder feil."`
- `about.description` en: `"What Varde is and is not, where the information comes from, sources and licenses, liability, privacy and how to report an error."`
- en `about.sourcesBody`: `Crisis centres` becomes `Crisis centers`. Nothing else in that string changes.
- en `about.sourceBody`: `(MIT licence)` becomes `(MIT license)`.
- `about.privacyBody` (spec decision 9, copy under "Personvern: Når du bruker Varde"): replace only the last two sentences, nb and en, with the spec's "new" text. Everything before them stays character for character.

- [ ] **Step 2: The alias comment**

In `web/src/services/contactActions.ts`, replace the two comment lines above `REPORT_ADDRESS`:

```ts
// A dedicated forwarding alias for error reports, separate from the one tied to deploy
// accounts (spec: Om Varde, Meld feil). It also carries privacy requests and VardeBot opt-outs
// (Om Varde, «Personvern» and «VardeBot»), so it is replaced, never just switched off.
```

- [ ] **Step 3: The `pre` check at 200 % text**

In `web/e2e/reflow.spec.ts`, inside the `for (const path of ["/", "/en/", "/om", ...])` 200 % test, after `expect(spilled).toEqual([])`:

```ts
		// The robots.txt block wraps instead of scrolling (spec: Om Varde sources, Layout).
		if (path.endsWith("/om")) {
			const pre = page.locator("main pre")
			expect(await pre.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
		}
```

- [ ] **Step 4: Run; update the pin**

Run: `cd web && npx vitest run tests/about.test.tsx`
Expected: only the pin fails. Copy the hash. Run again: PASS.

Run: `cd web && npx biome check --write . && npm test && npx biome ci . && npm run typecheck`
Expected: PASS.

Run (fresh worktree needs the fixtures first): `cd web && mkdir -p public/data && cp e2e/fixtures/data/*.json public/data/ && npx playwright install chromium && npm run e2e -- reflow.spec.ts`
Expected: PASS, including the four `/om` and `/en/om` cases.

- [ ] **Step 5: Commit**

```bash
git add web/src/i18n/nb.json web/src/i18n/en.json web/src/services/contactActions.ts web/e2e/reflow.spec.ts web/tests/about.test.tsx
git commit -m "feat(web): Om Varde description names the new parts; privacy text covers privacy emails; US spelling; reflow check for the robots.txt block"
```

---

### Task 5: `data/README.md` and the license requests note

**Files:**
- Modify: `data/README.md`
- Modify: `docs/licence-requests/README.md`

No tests: docs only. `npm run data:check` must still pass.

- [ ] **Step 1: `data/README.md`, the credits paragraph**

Replace the last two sentences of the `credits.json` paragraph ("The file is empty until the Om Varde section ships, … renders it.") with:

```markdown
The Om Varde section renders this file at build time, so a line here shows on the site after the
next deploy, and a line goes in only when it is ready to show.
```

- [ ] **Step 2: The sources table**

- Heading `## Sources and licences` becomes `## Sources and licenses`; the column `Licence` becomes `License`.
- Brreg row, link cell: `https://data.brreg.no/enhetsregisteret/api/docs/index.html` becomes `https://data.brreg.no/enhetsregisteret/api/dokumentasjon/no/index.html`.
- KLASS row, credit cell: `confirm (the API guide names the licence and gives no credit wording)` becomes `«Kommunenumre og kommunenavn: Statistisk sentralbyrå (SSB), CC BY 4.0.» (SSB's license page asks to name SSB, link ssb.no and the license, and say whether changes were made)`; link cell becomes `` `https://data.ssb.no/api/klass/v1/api-guide.html`, `https://www.ssb.no/diverse/lisens` ``.
- Kirkens Bymisjon row, credit cell: `a line saying the information comes from kirkensbymisjon.no, under «Kilder og lisenser» (wording set with the Om Varde section)` becomes `«Opplysninger om Kirkens Bymisjons tilbud kommer fra nettsiden deres, kirkensbymisjon.no.» under «Kilder og lisenser»`.
- Nav row, credit cell: `Nav` becomes `«Opplysninger om Nav-kontorene kommer fra Navs egne sider på nav.no.»`.
- The "own pages" row keeps its quotation-right "confirm": that one stays open.
- Inside table cells, "licence" in running English becomes "license" where it is my own word; license names in Norwegian («lisens») and "Licence" inside the NLOD English name stay.

- [ ] **Step 3: The notice**

Rewrite the `## Personal data (Art. 14 notice)` section to match the page, keeping my dev address as the contact (spec decision 5). Final text:

```markdown
## Personal data (Art. 14 notice)

The lock files, and the pilot report that quotes them, hold one kind of personal data: a phone
number that a kommune or a service publishes as a unit's contact, when it belongs to a manager.
It is stored with the person's role ("avdelingsleder"), never with their name. Names on the
source pages are redacted from every stored quote before a file is written, and I read a list of
the capitalized words left before each commit. A rule can still miss a name; if you find one,
write to me and I remove it. Om Varde gives the same notice in nb and en, under «Personvern».

- **Who is responsible:** Malin Fossum, a private person who runs Varde as a free,
  non-commercial directory. Contact: malinfossum.dev@proton.me.
- **Why:** so people can reach a service that helps them. The number is the one the kommune or
  the service itself gives for that purpose.
- **Legal basis:** legitimate interest (GDPR Art. 6(1)(f)). People need to reach the service,
  and the number is one the kommune or the service already publishes for that purpose.
- **Where it comes from:** the kommune's or the service's own public page, named by the source
  URL beside the value. A role number can come from any site, not only a kommune's
  (`pipeline/src/extract/fields/phone.ts`).
- **Who can see it:** anyone. The repository is public on GitHub.
- **Storage:** the site is hosted by Cloudflare, and the code and data files by GitHub. Both are
  US companies on the EU-US Data Privacy Framework list, and the transfer rests on the
  Commission's adequacy decision (EU) 2023/1795, which applies in Norway through the EEA.
- **How long:** as long as the kommune or the service publishes it, and at most a month after
  they remove it (the monthly quote check). Each run replaces the files.
- **Your rights:** you can ask to see, correct or erase the data, or to restrict how it is used
  (GDPR Art. 18). You can also complain to Datatilsynet.
- **Objecting:** you can object at any time (GDPR Art. 21). Write to the contact address above.
- **Removal:** write to malinfossum.dev@proton.me. I take the value out of the current files and
  out of every later run. Older commits and older site deployments keep it until I delete them,
  which I do on request. I cannot remove copies others have made.

### Removing a number

1. Rebuild without the value and merge. Never record the number itself in a committed file to
   keep it out (a curated `reject` answer stores `value` in `data/curated/`, which is public).
   Until the pipeline has a value-free suppression (go-live check 8), the fallback is
   `include: false` for that unit.
2. Delete older Cloudflare Pages deployments that hold it (`wrangler pages deployment delete`):
   each stays reachable at its own `*.varde.pages.dev` URL.
3. Rewrite the Git history to drop the value.
4. Ask GitHub Support to purge cached views and pull request refs.
5. Edit any PR body that quotes it.

### Working rules

- No lock value, quote or role number is shown in an AI session: scripts that print lock text
  run in my own terminal only, and the seven ClaudeBot-blocking kommuner are checked by
  fingerprint.
- Emails to the report address about privacy (requests, objections, removals) and VardeBot
  opt-outs are deleted when the matter is closed, like error reports.

### VardeBot opt-outs by email

I honor an email opt-out when it comes from an address on the site's own domain, or when an
address on that site confirms it by reply. Otherwise I point the sender to the robots.txt lines
on Om Varde («VardeBot»).
```

- [ ] **Step 4: `docs/licence-requests/README.md`**

Replace the sentence "That section does not exist yet: it ships with the UI follow-up, before the first pipeline row goes live (national data design, "Delivery")." and the "Until it does, …" and "No line goes into that file …" sentences after it with:

```markdown
That section shipped on Om Varde in #PR_NUMBER, with their line in `data/credits.json`. The
publish gate still holds their values back if that line is ever removed: `data:check --publish`
fails while a lock holds an accepted value from kirkensbymisjon.no (or its www twin), or an
included curated unit lists one of their pages, and `data/credits.json` has no line for that host.
```

`#PR_NUMBER` is filled in Task 7, Step 6, once the PR exists.

- [ ] **Step 5: Check and commit**

Run: `cd pipeline && npm run data:check`
Expected: exit 0.

Run: `grep -n -i "licence" data/README.md`
Expected: only the NLOD English name, «lisens» words and the `docs/licence-requests/` path remain.

```bash
git add data/README.md docs/licence-requests/README.md
git commit -m "docs(data): sources table, notice, removal runbook and opt-out rule match Om Varde"
```

---

### Task 6: Go-live checks into the national design

The national design lives only on `docs/national-data-spec` (worktree `.claude/worktrees/pr4-spec`), not on `main`, so this is its own commit there. The build PR links it.

**Files:**
- Modify: `docs/superpowers/specs/2026-10-28-varde-national-data-design.md` on `docs/national-data-spec`, end of `## Delivery`.

- [ ] **Step 1: Check the worktree is clean and current**

```bash
cd C:/Users/Nugget/Documents/Development/GitHub/repos/varde/.claude/worktrees/pr4-spec
git status --short && git fetch origin && git status -sb | head -1
```

Expected: no changes, and not behind `origin/docs/national-data-spec`. If it is behind, `git pull --ff-only`.

- [ ] **Step 2: Append to `## Delivery`, after the paragraph that ends "…from the first published value."**

```markdown
### Go-live checks (from the Om Varde sources spec, 01.12.2026)

Om Varde's text is true today and must stay true when the first pipeline row publishes, or
change in the PR that would break it. Detail: `docs/superpowers/specs/2026-12-01-varde-om-varde-sources-design.md`, "Go-live checks".

1. «Hvor opplysningene kommer fra» says every entry is checked every six months; this design
   re-verifies ordinary fields after 12 months. One of them changes first.
2. The notice says Varde shows the role beside a manager's number: the UI must show it, and
   review never accepts a rank-2 number without a role label.
3. The VardeBot section says no page text goes to an AI service: the AI fallback (decision 9),
   or any review tooling that shows lock text in an AI session, changes that text in its own PR.
4. NKLM's line is dated 01.01.2026: a new edition needs its permission recorded and a new line.
5. Kirkens Bymisjon's conditions hold only while every value keeps its source link and Varde
   keeps to their tilbud.
6. The notice promises removal at most a month after a number leaves its page: the monthly
   quote check (PR 5) runs before the first row publishes, or the copy changes.
7. The «Lagring» row names Cloudflare and GitHub under the Data Privacy Framework: both stay on
   the DPF list, their data processing terms still apply, and the adequacy decision stands, or
   the row changes.
8. The notice promises a removed number stays out of every later run: a value-free suppression
   (one that never writes the number into a committed file) ships before the first row
   publishes, or the Removal and Object copy changes.
```

- [ ] **Step 3: Commit and push**

```bash
git add docs/superpowers/specs/2026-10-28-varde-national-data-design.md
git commit -m "docs(spec): go-live checks from the Om Varde sources spec"
git push
```

Record the commit hash in the ledger for the PR body.

---

### Task 7: Verify, review, open the PR

**Files:** none committed, except the `#PR_NUMBER` fill in Step 6.

- [ ] **Step 1: Re-check the DPF list**

Open https://www.dataprivacyframework.gov/participant/6174 (GitHub) and https://www.dataprivacyframework.gov/participant/5666 (Cloudflare) in the browser tools (the pages render with JavaScript). Expected: both show the EU-U.S. Data Privacy Framework as Active. Also find each company's data processing terms for this account type (Cloudflare's DPA for self-serve customers; GitHub's Data Protection Agreement, or the terms that cover a free personal account) and add their URLs and the check date to the `data/README.md` Storage bullet. If either is not active, or no processing terms cover the account, stop: the «Lagring» copy goes back to Malin before the PR.

- [ ] **Step 2: Full suites**

```bash
cd web && npm test && npx biome ci . && npm run typecheck && npm run e2e
cd ../pipeline && npm run data:check
```

Expected: all PASS. Report any failure with its output.

- [ ] **Step 3: Measure `/om` at every width, both themes**

Write a throwaway spec `web/e2e/om-measure.tmp.spec.ts` (never committed; delete it after):

```ts
import { expect, test } from "@playwright/test"
import { noHorizontalScroll, setTheme, THEMES } from "./helpers.ts"

for (const theme of THEMES) {
	for (const width of [320, 768, 1024, 1280, 1600, 1920]) {
		for (const path of ["/om", "/en/om"]) {
			test(`${path} at ${width} px (${theme})`, async ({ page }) => {
				await setTheme(page, theme)
				await page.setViewportSize({ width, height: 900 })
				await page.goto(path)
				await page.evaluate(() => document.fonts.ready)
				expect(await noHorizontalScroll(page)).toBe(true)
				const m = await page.evaluate(() => {
					const article = (document.querySelector("main article") as HTMLElement).getBoundingClientRect()
					const pre = (document.querySelector("main pre") as HTMLElement).getBoundingClientRect()
					// Block links only: links inside a sentence are exempt (WCAG 2.5.8, inline).
					const small = [...document.querySelectorAll<HTMLElement>("main a.inline-flex")]
						.map((a) => ({ text: a.textContent, ...a.getBoundingClientRect().toJSON() }))
						.filter((r) => r.width < 44 || r.height < 44)
					const clipped = [...document.querySelectorAll<HTMLElement>("main article *")]
						.filter((el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== "visible")
						.map((el) => el.tagName)
					return { preInside: pre.left >= article.left && pre.right <= article.right, small, clipped }
				})
				console.log(path, width, theme, JSON.stringify(m))
				expect(m.preInside).toBe(true)
				expect(m.small).toEqual([])
				expect(m.clipped).toEqual([])
			})
		}
	}
}
```

Run: `cd web && npx playwright test e2e/om-measure.tmp.spec.ts --reporter=line`
Expected: 24 PASS. Then `rm web/e2e/om-measure.tmp.spec.ts`. One round of fixes at most, then show Malin what is left. Also take one screenshot of `/om` at 320 and 1280 px in dark and light, and check by eye that each `dt` reads as a label next to its `dd`, and that the h3s sit below the Fraunces h2s.

- [ ] **Step 4: Review gate**

Run `/code-review xhigh` on the branch diff (it touches user data: the privacy notice). Fix every bug or security finding, or show it is a false positive. Fallback reviewer and round limit: `~/.claude/loadout/standards/pr-review.md`.

- [ ] **Step 5: Push and open the PR**

From the worktree use `gh pr create` (T3's `pull_request_create` reads the main checkout's branch), then `link_pull_request` with the URL.

Title: `feat(web): Kilder og lisenser, VardeBot and the managers' notice on Om Varde`

Body (fill the bracketed facts from the ledger and tool output; first person):

```markdown
## What

Om Varde gets three parts before the first pipeline row goes live:

- **Kilder og lisenser:** the six credit lines, rendered from `data/credits.json`, the file the publish gate reads. The licenses link in the page's language.
- **VardeBot:** what the crawler does, and the robots.txt lines to keep it out.
- **Personvern:** a new subsection with the Art. 14 notice for managers' phone numbers, including a «Lagring» row that names Cloudflare and GitHub under the Data Privacy Framework.

Also: the meta description names the new parts, two US-spelling fixes in the English text, and `data/README.md` matches the page (sources table, notice, removal runbook, opt-out rule).

Spec: `docs/superpowers/specs/2026-12-01-varde-om-varde-sources-design.md` on `docs/om-varde-sources-spec`.
Go-live checks copied into the national design: [commit on docs/national-data-spec].

## How it stays true

The about text pin now hashes each credit's line and link as well as the `about.*` strings, so a changed credit line fails the web tests until the "last changed" date moves.

## Checks

- `npm test`, Biome, typecheck and the full `npm run e2e`: [result]
- `npm run data:check`: [result]
- `/om` and `/en/om` measured at 320, 768, 1024, 1280, 1600 and 1920 px in both themes: [result]
- DPF list re-checked [date]: GitHub and Cloudflare active.

## Review

[the /code-review xhigh summary, per pr-review.md]
```

- [ ] **Step 6: Fill the PR number**

Replace `#PR_NUMBER` in `docs/licence-requests/README.md` with the real number (then `grep -rn "#PR_NUMBER" docs/` prints nothing), commit `docs: name the PR that shipped Kilder og lisenser`, push. Merging is Malin's.

---

## Notes for the executor

- **Spec deviation, flagged:** the spec puts the credit list in `AboutPage.tsx` and moves it to `CreditList.tsx` only past 200 lines. This plan gives each new part its own component file from the start (`CreditsSection`, `VardeBotSection`, `ManagerNotice`), so `AboutPage.tsx` stays near its current size and each task touches one new file.
- **Spec reading, flagged:** the spec's "every link at least 44 by 44 px" is measured on block links (`a.inline-flex`). The license and Datatilsynet links sit inside sentences, where WCAG 2.5.8's inline exception applies.
- Ledger: `.superpowers/sdd/progress.md` in the build worktree.

> Stress-tested 2026-12-01 (skill 264e9f0): 9 applied, 1 adapted, 0 decided by me.
