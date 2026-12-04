# Recall Fix 2: own sites found through the kommune's links. Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A new `links` command follows the links on a kommune's own cached pages to the providers they name, so a second `fetch --resume` caches those providers' pages and verify ties each one to the Brreg unit the link named.

**Architecture:** `src/discover/links.ts` is pure: one kommune's discovery plus its cached own pages in, link pages (`from: "link"`, `linkedUnits`) and their hosts out. `src/discover/linksRun.ts` reads the cache, writes `hosts.json`, the kommune files, `run.json` and a local anchor-only host list in that order, under the cache lock; `src/cli/links.ts` is a thin wrapper. Verify passes each link page's org numbers to `matchUnits`, where `belongs()` returns a weak tie, and a unit tied only that way always goes to review.

**Tech Stack:** Node 24 with type stripping, TypeScript, zod, cheerio (`cheerio/slim`), tldts, vitest, Biome.

**Spec:** `docs/superpowers/specs/2026-12-04-varde-recall-fix2-own-site-links-design.md` (stress-tested 04.12.2026, rulings 1 to 8). Read it before Task 1.

## Global Constraints

- Work in the `pipeline-pilot` worktree (`.claude/worktrees/pipeline-pilot`): the pilot cache lives only there, in `.cache/`. Never clean that worktree. Branch `feat/recall-fix2-links` from `origin/docs/recall-fix2-spec`, so the PR carries the spec and this plan.
- Every command below runs from `pipeline/` unless it says otherwise.
- Printed output of `links` holds counts and kommune numbers only: never a URL, a host, a unit name or an org number. Actions logs are public.
- Tests use made-up HTML and fictional hosts only (`eksempel.kommune.no`, `annet-navn.no`, `eksempelhjelpesenter.no`). Nothing from a real kommune page.
- `RULES_VERSION` goes from 32 to 33 once, in Task 1. Every later task that touches a file under `RULE_PATHS` (`src/discover/types.ts`, `src/sources/`, `src/curate/`, `src/verify/`, `src/text/` and the rest listed in `src/verify/rules.ts`) refreshes `RULES_FINGERPRINT`: run `npx vitest run test/rules.test.ts`, copy the hash its failure message prints, paste it into `src/verify/rules.ts`, run the test again.
- Scratch scripts never read `data/lock` text or print words from it: ids, fields, statuses and counts only.
- Code comments, docs and commit messages: first person, US spelling in prose, no em dashes. Identifiers that already use British spelling (`normaliseUrl`, `licence`) stay as they are.
- Commits: stage named paths only (never `git add -A` or `commit -a`), Conventional Commits, no `Co-Authored-By` or AI attribution.
- Before each commit: `npm run check` (Biome, writes fixes), `npm run typecheck`, and the task's tests.

## Review Focus

1. **A cached page whose links include `mailto:`, `tel:`, `javascript:`, an empty `href` or one that does not parse.** Expected: skipped, never a throw. Pinned in Task 2.
2. **A link URL with a port, user info or an IP address as its host.** `HttpsUrl` takes all three, but the crawler refuses them (`notAllowListed`), and a credential in a link would land in the discovery file and the crawl report. Expected: skipped by `httpsHost`, the same test the allow list uses. Pinned in Task 2.
3. **Generic anchor text ("Les mer", "Klikk her") beside a short host label.** Expected: names no unit, so nothing is followed. Pinned in Task 2.
4. **`links` run twice, or run after a fresh `discover`, or run again after I strike a host.** Expected: identical files on the second run; earlier link pages are replaced, never stacked; a struck host leaves `hosts.json` too; the new-host count is the same on every run. Pinned in Task 5.
6. **`links` stopped between two of its writes.** Expected: `run.json` already says unfinished before the first kommune file is written, so verify and score refuse until `fetch --resume` has run. A link page the current fetch run already tried and could not store does not flip `run.json` back on a re-run. Pinned in Task 5.
5. **A link page the second fetch could not store (404, refused, timeout).** Expected: verify leaves it out and carries on, as with any uncached page. Pinned in Task 4.

---

### Task 1: Schema, the own-site deny list and the rules bump

**Files:**
- Modify: `pipeline/src/discover/types.ts:24-29` (`DiscoveredPage`)
- Modify: `pipeline/src/sources/hosts.ts` (new `NOT_OWN_SITE_DOMAINS`, `NOT_OWN_SITE_HOSTS` and `isNotOwnSite` after `NOT_PROVIDER_DOMAINS`)
- Modify: `pipeline/src/verify/rules.ts:9,13-14`
- Test: `pipeline/test/links.test.ts` (new)

No JSON schema to regenerate: `npm run schema` exports only the curated, lock, extraction and description schemas (`src/schema/export.ts:6-10`), and `DiscoveredPage` is none of them.

**Interfaces:**
- Produces: `DiscoveredPage.from` includes `"link"`; `DiscoveredPage.linkedUnits?: string[]` (9-digit org numbers); `NOT_OWN_SITE_DOMAINS: readonly string[]`, `NOT_OWN_SITE_HOSTS: readonly string[]` and `isNotOwnSite(host: string): boolean` exported from `src/sources/hosts.ts`.

- [ ] **Step 1: Write the failing tests**

Create `pipeline/test/links.test.ts`:

```ts
import { readFileSync } from "node:fs"
import { getDomain } from "tldts"
import { describe, expect, it } from "vitest"
import { DiscoveredPage } from "../src/discover/types.ts"
import { isNotOwnSite, NOT_OWN_SITE_DOMAINS } from "../src/sources/hosts.ts"

describe("DiscoveredPage", () => {
	it("takes a link page with the org numbers its link named", () => {
		const page = { url: "https://www.annet-navn.no/", from: "link", linkedUnits: ["999999992"] }
		expect(DiscoveredPage.safeParse(page).success).toBe(true)
	})

	it("still takes a page written before Recall Fix 2, with no linkedUnits", () => {
		expect(DiscoveredPage.safeParse({ url: "https://www.annet-navn.no/", from: "sitemap" }).success).toBe(true)
	})

	it("refuses an org number that is not 9 digits", () => {
		const page = { url: "https://www.annet-navn.no/", from: "link", linkedUnits: ["12345"] }
		expect(DiscoveredPage.safeParse(page).success).toBe(false)
	})
})

describe("NOT_OWN_SITE_DOMAINS", () => {
	// National rows (helsenorge.no, skatteetaten.no) are left out: Rule 3 scores only kommune
	// rows (src/score/pilot.ts:477-479), and no kommune link is ever their way in.
	it("holds no domain a kommune answer-key row has as its website", () => {
		const key = JSON.parse(readFileSync(new URL("./answer-key.json", import.meta.url), "utf8")) as {
			rows: { id: number; national: boolean; fields: { website: string | null } }[]
		}
		const hits = key.rows.filter((r) => {
			if (r.national || r.fields.website === null) return false
			const domain = getDomain(new URL(r.fields.website).hostname)
			return domain !== null && NOT_OWN_SITE_DOMAINS.includes(domain)
		})
		expect(hits.map((r) => r.id)).toEqual([])
	})

	it("holds registrable domains only, lowercase, each once", () => {
		for (const d of NOT_OWN_SITE_DOMAINS) expect(getDomain(d)).toBe(d)
		expect(new Set(NOT_OWN_SITE_DOMAINS).size).toBe(NOT_OWN_SITE_DOMAINS.length)
	})
})

describe("isNotOwnSite", () => {
	it("matches a listed domain with any subdomain, and an exact host on a shared platform alone", () => {
		expect(isNotOwnSite("www.helsenorge.no")).toBe(true)
		expect(isNotOwnSite("helsenorge.no")).toBe(true)
		const struck = ["eksempelkatalog.wixsite.com"]
		expect(isNotOwnSite("eksempelkatalog.wixsite.com", struck)).toBe(true)
		expect(isNotOwnSite("www.eksempelkatalog.wixsite.com", struck)).toBe(true)
		expect(isNotOwnSite("eksempelhjelp.wixsite.com", struck)).toBe(false)
	})
})
```

- [ ] **Step 2: Run them and watch them fail**

Run: `npx vitest run test/links.test.ts`
Expected: FAIL. `NOT_OWN_SITE_DOMAINS` is not exported, and the link page does not parse.

- [ ] **Step 3: Extend the schema**

In `src/discover/types.ts`, replace `DiscoveredPage` with:

```ts
export const DiscoveredPage = z.strictObject({
	url: HttpsUrl,
	from: z.enum(["sitemap", "brreg", "nav", "catalogue", "link"]),
	catalogue: z.enum(CATALOGUE_NAMES).optional(),
	lastmod: z.string().optional(),
	// The units a kommune page's link named (from "link" only, Recall Fix 2). Optional, so a
	// discovery file written before it still parses.
	linkedUnits: z.array(z.string().regex(/^\d{9}$/)).optional(),
})
```

- [ ] **Step 4: Add the deny list**

In `src/sources/hosts.ts`, after `NOT_PROVIDER_DOMAINS`:

```ts
// Registrable domains a kommune page links to that list or describe providers but are never a
// provider's own site: directories, link-in-bio, booking, form and file platforms, encyclopedias,
// maps, and state and health portals (Recall Fix 2, ruling 1). The links step drops them. A domain
// that is a kommune answer-key row's website must never go here: test/links.test.ts checks. A
// host I strike from links/anchor-only-hosts.txt goes here too, or into NOT_OWN_SITE_HOSTS when
// it sits on a shared platform.
export const NOT_OWN_SITE_DOMAINS: readonly string[] = [
	"1881.no",
	"altinn.no",
	"bing.com",
	"checkin.no",
	"dropbox.com",
	"eventbrite.com",
	"eventbrite.no",
	"finn.no",
	"fhi.no",
	"flickr.com",
	"forms.gle",
	"gulesider.no",
	"helsedirektoratet.no",
	"helsenorge.no",
	"hoopla.no",
	"issuu.com",
	"ks.no",
	"linkin.bio",
	"linktr.ee",
	"microsoft.com",
	"nettskjema.no",
	"nhi.no",
	"norge.no",
	"office.com",
	"openstreetmap.org",
	"pinterest.com",
	"proff.no",
	"purehelp.no",
	"questback.com",
	"regjeringen.no",
	"sharepoint.com",
	"skatteetaten.no",
	"snl.no",
	"spotify.com",
	"statsforvalteren.no",
	"typeform.com",
	"udir.no",
	"wa.me",
	"wikipedia.org",
]

// One site on a shared platform (wixsite.com, blogspot.com) that is not a provider's own, where
// the registrable domain holds everyone else's sites too: the exact host goes, with its
// subdomains, as in UNSAFE_HOSTS. A host I strike on such a platform goes here, never its domain.
export const NOT_OWN_SITE_HOSTS: readonly string[] = []

// The hosts parameter lets a test give a fictional exact host without shipping it.
export function isNotOwnSite(host: string, hosts: readonly string[] = NOT_OWN_SITE_HOSTS): boolean {
	const lower = host.toLowerCase().replace(/\.$/, "")
	return (
		NOT_OWN_SITE_DOMAINS.includes(getDomain(lower) ?? lower) ||
		hosts.some((h) => lower === h || lower.endsWith(`.${h}`))
	)
}
```

If the answer-key test goes red, remove the domains it names from the list (a kommune key row's site is a provider's own) and note each in the commit message.

- [ ] **Step 5: Bump the rules version**

In `src/verify/rules.ts` set `export const RULES_VERSION = 33`. Run `npx vitest run test/rules.test.ts`, copy the hash from the failure message into `RULES_FINGERPRINT`, and run it again until it passes.

- [ ] **Step 6: Run the tests**

Run: `npx vitest run test/links.test.ts test/rules.test.ts test/schema.test.ts test/discover.test.ts`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
npm run check && npm run typecheck
git add src/discover/types.ts src/sources/hosts.ts src/verify/rules.ts test/links.test.ts
git commit -m "feat(pipeline): link pages in the discovery schema and a deny list for non-provider sites (rules 33)"
```

---

### Task 2: `findLinkPages`, the pure link finder

**Files:**
- Create: `pipeline/src/discover/links.ts`
- Modify: `pipeline/src/discover/discover.ts:77-82` (export `sortPages`)
- Test: `pipeline/test/links.test.ts`

**Interfaces:**
- Consumes: `DiscoveredPage`, `KommuneDiscovery` (Task 1); `isNotOwnSite` (Task 1); `wwwTwin` from `src/net/allowList.ts`; `namesMatch` from `src/recall/match.ts`; `foldNorwegian`, `httpsHost`, `normaliseUrl`, `siteHost` from `src/text/normalise.ts`; `domainToUnicode` from `node:url`.
- Produces:
  - `type CachedPage = { url: string; finalUrl: string; html: string }`
  - `type LinkHost = { host: string; anchorOnly: boolean }`
  - `type LinkResult = { pages: DiscoveredPage[]; hosts: LinkHost[]; linksKept: number; frontOnly: string[] }`
  - `findLinkPages(discovery: KommuneDiscovery, cached: readonly CachedPage[], notOwnSite?: (host: string) => boolean): LinkResult` (defaults to `isNotOwnSite`)
  - `mergeLinkPages(discovery: KommuneDiscovery, pages: readonly DiscoveredPage[]): KommuneDiscovery`
  - `countLinkPages(kommuner: readonly KommuneDiscovery[]): number`
  - `sortPages` exported from `src/discover/discover.ts`.

`frontOnly` lists the URLs of link pages added only as a host's front page. Nothing reads it until Task 9 (the conditional fallback), and it costs one set.

- [ ] **Step 1: Write the failing tests**

Append to `pipeline/test/links.test.ts` (merge the imports into the file's import block):

```ts
import type { DiscoveredUnit, KommuneDiscovery } from "../src/discover/types.ts"
import { type CachedPage, countLinkPages, findLinkPages, mergeLinkPages } from "../src/discover/links.ts"

const OWN = "https://www.eksempel.kommune.no"
const hjelp = (over: Partial<DiscoveredUnit> = {}): DiscoveredUnit => ({
	orgNumber: "999999992",
	name: "EKSEMPEL HJELPESENTER",
	orgForm: "FLI",
	register: "enheter",
	...over,
})
const disc = (over: Partial<KommuneDiscovery> = {}): KommuneDiscovery => ({
	kommune: "3405",
	name: "Lillehammer",
	discoveredAt: "2026-12-04T09:00:00Z",
	site: {
		host: "www.eksempel.kommune.no",
		sitemap: "probe",
		sitemapUrls: 1,
		servicePages: 1,
		kept: 1,
		truncated: false,
	},
	brregComplete: true,
	allSitemapUrls: [],
	units: [hjelp()],
	pages: [{ url: `${OWN}/helse/`, from: "sitemap" }],
	...over,
})
const own = (body: string, url = `${OWN}/helse/`): CachedPage => ({
	url,
	finalUrl: url,
	html: `<html><body><main>${body}</main></body></html>`,
})
const a = (href: string, text: string) => `<a href="${href}">${text}</a>`
const urls = (r: ReturnType<typeof findLinkPages>) => r.pages.map((p) => p.url)

describe("findLinkPages", () => {
	it("follows a link whose text names a unit: the URL and the host's front page", () => {
		const r = findLinkPages(disc(), [own(a("https://www.annet-navn.no/tilbud/", "Eksempel hjelpesenter"))])
		expect(r.pages).toEqual([
			{ url: "https://www.annet-navn.no/", from: "link", linkedUnits: ["999999992"] },
			{ url: "https://www.annet-navn.no/tilbud/", from: "link", linkedUnits: ["999999992"] },
		])
		expect(r.hosts).toEqual([{ host: "www.annet-navn.no", anchorOnly: true }])
		expect(r.linksKept).toBe(1)
		expect(r.frontOnly).toEqual(["https://www.annet-navn.no/"])
	})

	it("follows a link whose host label names a unit, whatever its text", () => {
		const r = findLinkPages(disc(), [own(a("https://www.eksempelhjelpesenter.no/", "Les mer"))])
		expect(urls(r)).toEqual(["https://www.eksempelhjelpesenter.no/"])
		expect(r.hosts).toEqual([{ host: "www.eksempelhjelpesenter.no", anchorOnly: false }])
		expect(r.frontOnly).toEqual([])
	})

	it("follows nothing for generic text beside a 4-letter host label", () => {
		const r = findLinkPages(disc({ units: [hjelp({ name: "EKSEMPEL HJEM" })] }), [
			own(a("https://www.hjem.no/", "Les mer") + a("https://www.hjem.no/b", "Klikk her")),
		])
		expect(r.pages).toEqual([])
	})

	it("drops every host class that is never a provider's own site", () => {
		const text = "Eksempel hjelpesenter"
		const body = [
			"https://innsyn.eksempel.kommune.no/sak",
			"https://www.annen.kommune.no/hjelp",
			"https://www.nav.no/kontor",
			"https://www.facebook.com/eksempel",
			"https://www.helsenorge.no/hjelp",
			"https://moderne.no/",
			"https://www.dinutvei.no/hjelp",
			"https://kirkensbymisjon.no/hjelp",
		]
			.map((href) => a(href, text))
			.join("")
		expect(findLinkPages(disc(), [own(body)]).pages).toEqual([])
	})

	it("drops a link to any unit's Brreg website host", () => {
		const units = [hjelp(), hjelp({ orgNumber: "999999993", name: "EKSEMPEL VENNER", website: "https://www.annet-navn.no/" })]
		const r = findLinkPages(disc({ units }), [own(a("https://annet-navn.no/tilbud/", "Eksempel hjelpesenter"))])
		expect(r.pages).toEqual([])
	})

	it("skips links that are not http(s) or do not parse, without throwing", () => {
		const text = "Eksempel hjelpesenter"
		const body = ["mailto:post@annet-navn.no", "tel:61000000", "javascript:void(0)", "", "https://[nope"]
			.map((href) => a(href, text))
			.join("")
		expect(findLinkPages(disc(), [own(body)]).pages).toEqual([])
	})

	it("skips a link with a port, user info or an IP address, as the crawler would refuse it", () => {
		const text = "Eksempel hjelpesenter"
		const body = ["https://bruker:hemmelig@www.annet-navn.no/", "https://192.0.2.10/", "https://www.annet-navn.no:8443/x"]
			.map((href) => a(href, text))
			.join("")
		const r = findLinkPages(disc(), [own(body)])
		expect(r.pages).toEqual([])
		expect(r.hosts).toEqual([])
	})

	it("drops the fragment of a single link", () => {
		const r = findLinkPages(disc(), [own(a("https://www.annet-navn.no/x#kontakt", "Eksempel hjelpesenter"))])
		expect(urls(r)).toEqual(["https://www.annet-navn.no/", "https://www.annet-navn.no/x"])
	})

	it("reads a host label with æ, ø or å as letters, not punycode", () => {
		const r = findLinkPages(disc({ units: [hjelp({ name: "HJELP PÅ NETT" })] }), [
			own(a("https://www.hjelp-på-nett.no/", "Les mer")),
		])
		expect(r.pages).toHaveLength(1)
		expect(r.hosts[0]?.anchorOnly).toBe(false)
	})

	it("stores http as https without the fragment, and makes two spellings one page", () => {
		const body =
			a("http://www.annet-navn.no/tilbud/#kontakt", "Eksempel hjelpesenter") +
			a("https://annet-navn.no/tilbud", "Eksempel hjelpesenter")
		expect(urls(findLinkPages(disc(), [own(body)]))).toEqual([
			"https://annet-navn.no/",
			"https://annet-navn.no/tilbud",
		])
	})

	it("merges the org numbers of two links to one URL", () => {
		const units = [hjelp(), hjelp({ orgNumber: "999999993", name: "EKSEMPEL VENNETJENESTE" })]
		const body =
			a("https://www.annet-navn.no/x", "Eksempel vennetjeneste") +
			a("https://www.annet-navn.no/x", "Eksempel hjelpesenter")
		const r = findLinkPages(disc({ units }), [own(body)])
		expect(r.pages.map((p) => p.linkedUnits)).toEqual([
			["999999992", "999999993"],
			["999999992", "999999993"],
		])
	})

	it("does not add a page the kommune's discovery already lists", () => {
		const pages = [
			{ url: `${OWN}/helse/`, from: "sitemap" as const },
			{ url: "https://www.annet-navn.no/", from: "brreg" as const },
		]
		const r = findLinkPages(disc({ pages }), [own(a("https://annet-navn.no", "Eksempel hjelpesenter"))])
		expect(r.pages).toEqual([])
	})

	it("reads only the kommune's own pages", () => {
		const other = own(a("https://www.annet-navn.no/x", "Eksempel hjelpesenter"), "https://www.tredje.no/side")
		expect(findLinkPages(disc(), [other]).pages).toEqual([])
		expect(findLinkPages(disc({ site: undefined }), [own(a("https://www.annet-navn.no/x", "Eksempel hjelpesenter"))]).pages).toEqual([])
	})

	it("gives the same result for the same pages in any order", () => {
		const p1 = own(a("https://www.annet-navn.no/x", "Eksempel hjelpesenter"))
		const p2 = own(a("https://www.eksempelhjelpesenter.no/y", "Les mer"), `${OWN}/annet/`)
		expect(findLinkPages(disc(), [p1, p2])).toEqual(findLinkPages(disc(), [p2, p1]))
	})
})

describe("mergeLinkPages and countLinkPages", () => {
	it("replaces earlier link pages, keeps the rest and sorts them as discover does", () => {
		const old = { url: "https://www.gammel.no/", from: "link" as const, linkedUnits: ["999999992"] }
		const fresh = { url: "https://www.annet-navn.no/", from: "link" as const, linkedUnits: ["999999992"] }
		const k = mergeLinkPages(disc({ pages: [{ url: `${OWN}/helse/`, from: "sitemap" }, old] }), [fresh])
		expect(k.pages.map((p) => p.url)).toEqual(["https://www.annet-navn.no/", `${OWN}/helse/`])
		expect(mergeLinkPages(k, [fresh])).toEqual(k)
		expect(countLinkPages([k, disc()])).toBe(1)
	})
})
```

- [ ] **Step 2: Run them and watch them fail**

Run: `npx vitest run test/links.test.ts`
Expected: FAIL: `src/discover/links.ts` does not exist.

- [ ] **Step 3: Export `sortPages`**

In `src/discover/discover.ts`, change `function sortPages(` to `export function sortPages(`.

- [ ] **Step 4: Write `src/discover/links.ts`**

```ts
import { domainToUnicode } from "node:url"
import { load } from "cheerio/slim"
import { getDomain, getDomainWithoutSuffix } from "tldts"
import { wwwTwin } from "../net/allowList.ts"
import { namesMatch } from "../recall/match.ts"
import { FIXED_HOSTS, isNotOwnSite, isUnsafeHost, NOT_PROVIDER_DOMAINS } from "../sources/hosts.ts"
import { foldNorwegian, httpsHost, normaliseUrl, siteHost } from "../text/normalise.ts"
import { sortPages } from "./discover.ts"
import type { DiscoveredPage, KommuneDiscovery } from "./types.ts"

// Recall Fix 2: a kommune's own pages link to providers Brreg knows but lists no website for.
// This follows a link only when it names a unit Brreg has in that kommune (ruling 3): by its text,
// or by its host's label. Pure: the cached pages come in, the link pages and their hosts go out.

export type CachedPage = { url: string; finalUrl: string; html: string }
export type LinkHost = { host: string; anchorOnly: boolean }
export type LinkResult = {
	pages: DiscoveredPage[]
	hosts: LinkHost[]
	linksKept: number
	// Link pages added only as a host's front page, for ruling 7's fallback.
	frontOnly: string[]
}

const bare = (host: string) => host.replace(/^www\./, "")
const squash = (text: string) => foldNorwegian(text).replace(/[^a-z0-9]/g, "")
// A register or a catalogue keeps its own kind: a link to one is never a provider's own site.
const FIXED = new Set(FIXED_HOSTS.flatMap((h) => [h.host, wwwTwin(h.host)]))

function dropped(
	host: string,
	kommuneDomain: string | null,
	brregHosts: ReadonlySet<string>,
	notOwnSite: (host: string) => boolean
) {
	const domain = getDomain(host) ?? host
	return (
		domain === kommuneDomain ||
		host === "kommune.no" ||
		host.endsWith(".kommune.no") ||
		host === "nav.no" ||
		host.endsWith(".nav.no") ||
		NOT_PROVIDER_DOMAINS.includes(domain) ||
		notOwnSite(host) ||
		isUnsafeHost(host) ||
		FIXED.has(host) ||
		brregHosts.has(bare(host))
	)
}

// The units a link names: its text namesMatch-es the unit's name (3 characters or more), or its
// host label (the registrable domain without its suffix, folded, 5 characters or more) sits in
// the folded name, or the name (5 or more) sits in the label. The hostname comes as punycode, so
// the label goes back to Unicode first: "xn--hjelp-p-nett-0fb" never holds the å a name has.
function namedUnits(text: string, host: string, units: KommuneDiscovery["units"]) {
	const label = squash(domainToUnicode(getDomainWithoutSuffix(host) ?? ""))
	const orgs: string[] = []
	let byHost = false
	for (const u of units) {
		const name = squash(u.name)
		const byLabel =
			label.length >= 5 && (name.includes(label) || (name.length >= 5 && label.includes(name)))
		if (byLabel || (text.length >= 3 && namesMatch(text, u.name))) orgs.push(u.orgNumber)
		if (byLabel) byHost = true
	}
	return { orgs, byHost }
}

// notOwnSite is the deny-list test; runLinks passes its own, so a test can strike a host.
export function findLinkPages(
	discovery: KommuneDiscovery,
	cached: readonly CachedPage[],
	notOwnSite: (host: string) => boolean = (host) => isNotOwnSite(host)
): LinkResult {
	const own = discovery.site === undefined ? undefined : siteHost(`https://${discovery.site.host}/`)
	if (own === undefined) return { pages: [], hosts: [], linksKept: 0, frontOnly: [] }
	const kommuneDomain = getDomain(own)
	const brregHosts = new Set(
		discovery.units.flatMap((u) => {
			const h = u.website === undefined ? undefined : siteHost(u.website)
			return h === undefined ? [] : [h]
		})
	)
	const known = new Set(
		discovery.pages.filter((p) => p.from !== "link").map((p) => normaliseUrl(p.url))
	)
	const byKey = new Map<string, { url: string; orgs: Set<string>; front: boolean; deep: boolean }>()
	const hosts = new Map<string, boolean>()
	let linksKept = 0
	const add = (url: string, orgs: readonly string[], asFront: boolean) => {
		const key = normaliseUrl(url)
		if (known.has(key)) return
		const seen = byKey.get(key) ?? { url, orgs: new Set<string>(), front: false, deep: false }
		if (url < seen.url) seen.url = url
		for (const o of orgs) seen.orgs.add(o)
		if (asFront) seen.front = true
		else seen.deep = true
		byKey.set(key, seen)
	}
	for (const page of cached) {
		if (siteHost(page.finalUrl) !== own) continue
		const $ = load(page.html)
		$("a[href]").each((_, el) => {
			let link: URL
			try {
				link = new URL($(el).attr("href") ?? "", page.finalUrl)
			} catch {
				return
			}
			if (link.protocol !== "https:" && link.protocol !== "http:") return
			link.protocol = "https:"
			link.hash = ""
			// The allow list's own test: no port, no user info, no IP address, a registrable domain.
			// Anything else the crawler refuses, and a credential in it must not reach a file.
			const host = httpsHost(link.href)
			if (host === undefined || dropped(host, kommuneDomain, brregHosts, notOwnSite)) return
			const text = $(el).text().replace(/\s+/g, " ").trim()
			const { orgs, byHost } = namedUnits(text, host, discovery.units)
			if (orgs.length === 0) return
			linksKept++
			add(link.href, orgs, false)
			add(`https://${host}/`, orgs, true)
			hosts.set(host, (hosts.get(host) ?? true) && !byHost)
		})
	}
	const entries = [...byKey.values()]
	return {
		pages: entries
			.map((e): DiscoveredPage => ({ url: e.url, from: "link", linkedUnits: [...e.orgs].sort() }))
			.sort((x, y) => (x.url < y.url ? -1 : x.url > y.url ? 1 : 0)),
		hosts: [...hosts]
			.map(([host, anchorOnly]) => ({ host, anchorOnly }))
			.sort((x, y) => (x.host < y.host ? -1 : 1)),
		linksKept,
		frontOnly: entries
			.filter((e) => e.front && !e.deep)
			.map((e) => e.url)
			.sort(),
	}
}

// The kommune's discovery with any earlier link pages swapped for these, sorted as discover
// sorts its pages, so a second run on the same cache writes the same file.
export function mergeLinkPages(
	discovery: KommuneDiscovery,
	pages: readonly DiscoveredPage[]
): KommuneDiscovery {
	return {
		...discovery,
		pages: sortPages([...discovery.pages.filter((p) => p.from !== "link"), ...pages]),
	}
}

export function countLinkPages(kommuner: readonly KommuneDiscovery[]): number {
	return kommuner.reduce((n, k) => n + k.pages.filter((p) => p.from === "link").length, 0)
}
```

- [ ] **Step 5: Run the tests**

Run: `npx vitest run test/links.test.ts test/discover.test.ts`
Expected: PASS.

- [ ] **Step 6: Mutation check**

Break each rule in turn, see a test go red, restore: change `label.length >= 5` to `>= 4`; remove `brregHosts.has(bare(host))`; remove `link.hash = ""` (the single-link fragment test goes red); remove the `known.has(key)` return; replace `httpsHost(link.href)` with `link.hostname.toLowerCase()` (the port test goes red); drop `domainToUnicode` (the å test goes red).

- [ ] **Step 7: Commit**

```bash
npm run check && npm run typecheck
git add src/discover/links.ts src/discover/discover.ts test/links.test.ts
git commit -m "feat(pipeline): find the provider pages a kommune's own pages link to by a unit's name"
```

---

### Task 3: The link tie in `matchUnits`

**Files:**
- Modify: `pipeline/src/curate/include.ts` (`MatchInput`, `foldParents`, `belongs`, `matchUnits`)
- Modify: `pipeline/src/verify/rules.ts` (fingerprint)
- Test: `pipeline/test/include.test.ts`

**Interfaces:**
- Consumes: nothing new.
- Produces: `MatchInput.linked?: ReadonlyMap<string, readonly string[]>` (a page's requested URL to the org numbers its link named); `foldParents(...)` also returns `into: Map<string, string>` (a folded main unit's org number to its only sub-unit's); the inclusion reason string `"found only through a kommune link"`.

One deliberate change from the spec's wording: the spec puts the link check before name plus address. Here it goes after, and returns `"link"` instead of `"weak"`. Both count as weak, so which units a page joins is the same. Putting it last means `"link"` marks a pair that nothing else ties, which the always-review rule needs.

- [ ] **Step 1: Write the failing tests**

Append to `pipeline/test/include.test.ts`:

```ts
describe("matchUnits: a kommune page's link (Recall Fix 2)", () => {
	const P = "https://www.annet-navn.no/"
	const hjelp = (over: Partial<DiscoveredUnit> = {}) =>
		unit({ orgNumber: "999999992", name: "EKSEMPEL HJELPESENTER", website: undefined, address: undefined, ...over })
	const linkedPage = () => page(P, {}, "Eksempel hjelpesenter")

	it("ties a linked page weakly to its unit, and sends the unit to review", () => {
		const result = matchUnits({ ...base, units: [hjelp()], pages: [linkedPage()], linked: new Map([[P, ["999999992"]]]) })
		const g = result.groups.find((x) => x.unitId === "org:999999992")
		expect(g?.pages.map((p) => p.url)).toEqual([P])
		expect(g?.inclusion).toMatchObject({ status: "review", reason: "found only through a kommune link" })
	})

	it("ties nothing without the link", () => {
		const result = matchUnits({ ...base, units: [hjelp()], pages: [linkedPage()] })
		expect(result.groups.some((x) => x.unitId === "org:999999992")).toBe(false)
	})

	it("lets a strong match to another unit win", () => {
		const owner = unit({ orgNumber: "999999991", website: P })
		const result = matchUnits({ ...base, units: [owner, hjelp()], pages: [linkedPage()], linked: new Map([[P, ["999999992"]]]) })
		expect(result.groups.map((x) => x.unitId)).toEqual(["org:999999991"])
	})

	it("shares a page whose link named three units, and the page lends none of them its heading", () => {
		const units = [
			hjelp(),
			hjelp({ orgNumber: "999999993", name: "EKSEMPEL VENNETJENESTE" }),
			hjelp({ orgNumber: "999999994", name: "EKSEMPEL SAMTALETILBUD" }),
		]
		const result = matchUnits({ ...base, units, pages: [linkedPage()], linked: new Map([[P, units.map((u) => u.orgNumber)]]) })
		expect(result.groups.map((g) => g.name)).toEqual(units.map((u) => u.name))
	})

	it("ties a folded main unit's link to the sub-unit that stays", () => {
		const main = hjelp({ orgNumber: "999999994", register: "enheter" })
		const sub = hjelp({ orgNumber: "999999995", parent: "999999994" })
		const result = matchUnits({ ...base, units: [main, sub], pages: [linkedPage()], linked: new Map([[P, ["999999994"]]]) })
		expect(result.groups.map((g) => g.unitId)).toEqual(["org:999999995"])
	})

	it("does not call a unit link-only when name and address tie it too", () => {
		const u = hjelp({ address: "Storgata 1, 2609 LILLEHAMMER" })
		const result = matchUnits({ ...base, units: [u], pages: [linkedPage()], linked: new Map([[P, ["999999992"]]]) })
		expect(result.groups[0]?.inclusion.reason).not.toBe("found only through a kommune link")
	})

	it("ignores a link tie on a national page", () => {
		const result = matchUnits({
			...base,
			national: new Set([P]),
			units: [hjelp()],
			pages: [linkedPage()],
			linked: new Map([[P, ["999999992"]]]),
		})
		expect(result.groups.some((x) => x.unitId === "org:999999992")).toBe(false)
	})
})

describe("foldParents: into", () => {
	it("maps a folded main unit to its only sub-unit", () => {
		const main = unit({ orgNumber: "999999994", register: "enheter" })
		const sub = unit({ orgNumber: "999999995", parent: "999999994" })
		expect(foldParents([main, sub]).into).toEqual(new Map([["999999994", "999999995"]]))
	})
})
```

- [ ] **Step 2: Run them and watch them fail**

Run: `npx vitest run test/include.test.ts`
Expected: FAIL. `linked` is not a `MatchInput` field, and `into` is undefined.

- [ ] **Step 3: `MatchInput.linked`**

Add to `MatchInput`, after `excluded`:

```ts
	// Recall Fix 2: a link page's requested URL and the org numbers of the units the kommune's link
	// named. The link ties the page to each as a weak match (ruling 5).
	linked?: ReadonlyMap<string, readonly string[]>
```

- [ ] **Step 4: `foldParents` returns `into`**

Change the return type to `{ units: DiscoveredUnit[]; folded: number; into: Map<string, string> }`. Before the loop add `const into = new Map<string, string>()`. Replace the folded branch with:

```ts
		if (onlyChild(u.orgNumber)) {
			folded++
			const child = children.get(u.orgNumber)?.[0]
			if (child !== undefined) into.set(u.orgNumber, child.orgNumber)
			continue
		}
```

Return `{ units: out, folded, into }`.

- [ ] **Step 5: `belongs` returns `"link"` last**

Replace `belongs` with:

```ts
// A Brreg unit and a page belong together by the unit's website or the org number the page
// carries (Nav office data): a strong match. Name plus the same Kartverket address id only
// suggests it: a weak match. So does a kommune page's link that named the unit (Recall Fix 2),
// checked last, so "link" means nothing else ties the two.
function belongs(
	u: DiscoveredUnit,
	p: ExtractedPage,
	addressId: MatchInput["addressId"],
	linked: ReadonlySet<string> | undefined
): "strong" | "weak" | "link" | undefined {
	if (u.website !== undefined) {
		const site = normaliseUrl(u.website)
		if (site === normaliseUrl(p.url) || site === normaliseUrl(p.finalUrl)) return "strong"
	}
	if (p.orgNumber !== undefined && p.orgNumber === u.orgNumber) return "strong"
	const name = pageName(p)
	const address = pageAddress(p)
	if (name !== undefined && address !== undefined && u.address !== undefined) {
		const id = addressId(address)
		if (id !== undefined && id === addressId(u.address) && namesMatch(u.name, name)) return "weak"
	}
	return linked?.has(u.orgNumber) === true ? "link" : undefined
}
```

- [ ] **Step 6: Use it in `matchUnits`**

Change `const { units, folded } = foldParents(input.units)` to `const { units, folded, into } = foldParents(input.units)`. Before the `for (const p of usable)` loop that fills `unitsOf`, add:

```ts
	// A national page is never tied by a kommune's link.
	const linkedTo = (p: ExtractedPage): ReadonlySet<string> | undefined => {
		const orgs = input.national.has(p.url) ? undefined : input.linked?.get(p.url)
		return orgs === undefined ? undefined : new Set(orgs.map((o) => into.get(o) ?? o))
	}
	const linkOnly = new Set<string>()
	const pair = (u: DiscoveredUnit, p: ExtractedPage) => `${u.orgNumber} ${p.url}`
```

Inside that loop, compute `const linked = linkedTo(p)` before the units loop, and replace its body with:

```ts
			const how = belongs(u, p, input.addressId, linked)
			if (how === "strong") strong.push(u)
			else if (how === "weak" || how === "link") {
				weak.push(u)
				if (how === "link") linkOnly.add(pair(u, p))
			}
```

In the groups loop, put the new reason first:

```ts
		const onlyLink = pages.every((p) => linkOnly.has(pair(u, p)))
		const reason = onlyLink
			? "found only through a kommune link"
			: shared
				? "two or more register units share the page"
				: pages.length > 1
					? "the unit has two or more pages"
					: !cat.known
						? "no known category"
						: !named
							? "the page heading does not name the unit"
							: providerType === undefined
								? "the provider type is unknown"
								: undefined
```

- [ ] **Step 7: Refresh the fingerprint and run the tests**

Refresh `RULES_FINGERPRINT` (see Global Constraints), then run: `npx vitest run test/include.test.ts test/rules.test.ts test/verify.test.ts`
Expected: PASS, the old include tests included.

- [ ] **Step 8: Mutation check**

Make `belongs` return `"strong"` for a link: "lets a strong match to another unit win" goes red. Drop the `into.get(o) ??` mapping: the folded-unit test goes red. Remove `onlyLink ?` from the reason: the review test goes red. Restore each.

- [ ] **Step 9: Commit**

```bash
npm run check && npm run typecheck
git add src/curate/include.ts src/verify/rules.ts test/include.test.ts
git commit -m "feat(pipeline): a kommune's link ties its page to the unit it named, always in review"
```

---

### Task 4: Verify passes the link ties

**Files:**
- Modify: `pipeline/src/verify/verify.ts:317-327`
- Modify: `pipeline/src/verify/rules.ts` (fingerprint)
- Test: `pipeline/test/verify.test.ts` (the `setup` helper and a new describe)

**Interfaces:**
- Consumes: `MatchInput.linked` (Task 3); `DiscoveredPage.linkedUnits` (Task 1).
- Produces: nothing new. The lock now carries link-tied units.

- [ ] **Step 1: Extend the test setup**

In `test/verify.test.ts`, add two options to `setup`'s parameter type:

```ts
	// Pages listed as link pages (Recall Fix 2), with the org numbers their link named.
	links?: Record<string, string[]>
	// Provider hosts in the allow list, as links adds them.
	providerHosts?: string[]
```

Build the kommune's pages with:

```ts
		pages: Object.keys(o.pages).map((url) => {
			const orgs = o.links?.[url]
			return orgs === undefined
				? { url, from: "sitemap" as const }
				: { url, from: "link" as const, linkedUnits: orgs }
		}),
```

and the allow list with:

```ts
		allowList: AllowList.restore([
			{ host: "www.eksempel.kommune.no", kind: "kommune", licence: "ownPage" },
			...(o.providerHosts ?? []).map((host) => ({ host, kind: "provider" as const, licence: "ownPage" as const })),
		]),
```

- [ ] **Step 2: Write the failing tests**

```ts
describe("verifyKommune: link pages (Recall Fix 2)", () => {
	const P = "https://www.annet-navn.no/"
	const hjelp = unit({ orgNumber: "999999992", name: "EKSEMPEL HJELPESENTER", website: undefined, address: undefined })

	it("ties a link page to the unit the kommune's link named, in review", async () => {
		const { input } = setup({
			pages: { [P]: html("<h1>Eksempel hjelpesenter</h1><p>Telefon: 61 00 00 00</p>") },
			units: [hjelp],
			links: { [P]: ["999999992"] },
			providerHosts: ["www.annet-navn.no"],
		})
		const { lock } = await verifyKommune(input)
		const u = lock.units.find((x) => x.unitId === "org:999999992")
		expect(u?.inclusion).toMatchObject({ status: "review", reason: "found only through a kommune link" })
	})

	it("leaves out a link page the second fetch did not store, and carries on", async () => {
		const { input } = setup({ pages: { [BV]: UNIT_PAGE }, units: [unit(), hjelp] })
		input.kommune.pages.push({ url: P, from: "link", linkedUnits: ["999999992"] })
		const { lock } = await verifyKommune(input)
		expect(lock.units.some((x) => x.unitId === "org:999999992")).toBe(false)
		expect(lock.units.some((x) => x.unitId === "org:999999991")).toBe(true)
	})
})
```

- [ ] **Step 3: Run them and watch the first fail**

Run: `npx vitest run test/verify.test.ts`
Expected: the first new test FAILS (no group for `org:999999992`). The second may already pass: it pins Review Focus 5.

- [ ] **Step 4: Pass the map**

In `src/verify/verify.ts`, before `const match = matchUnits({`:

```ts
	// Recall Fix 2: each link page in the kommune's discovery file, with the units its link named.
	const linked = new Map(
		k.pages.flatMap((p): [string, readonly string[]][] =>
			p.from === "link" && p.linkedUnits !== undefined ? [[p.url, p.linkedUnits]] : []
		)
	)
```

and add `linked,` to the `matchUnits({ ... })` argument, after `national,`.

- [ ] **Step 5: Refresh the fingerprint, run the tests**

Refresh `RULES_FINGERPRINT`, then run: `npx vitest run test/verify.test.ts test/verifyOne.test.ts test/offline.test.ts test/resumeVerify.test.ts test/rules.test.ts`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
npm run check && npm run typecheck
git add src/verify/verify.ts src/verify/rules.ts test/verify.test.ts
git commit -m "feat(pipeline): verify ties each link page to the units the kommune's link named"
```

---

### Task 5: `runLinks` and the `links` command

**Files:**
- Create: `pipeline/src/discover/linksRun.ts`
- Create: `pipeline/src/cli/links.ts`
- Modify: `pipeline/package.json` (script `"links": "node src/cli/links.ts"`, next to `"fetch"`)
- Test: `pipeline/test/linksRun.test.ts` (new)

**Interfaces:**
- Consumes: `findLinkPages`, `mergeLinkPages`, `CachedPage` (Task 2); `isNotOwnSite` (Task 1); `readDiscovery` (`src/discover/files.ts`); `DiscoverError` (`src/discover/discover.ts`); `PageCache`, `readRunId` (`src/io/pageCache.ts`); `readCrawlReport` (`src/fetch/fetchPages.ts`); `holdCache`, `CacheBusyError`, `CacheLockError` (`src/io/runLock.ts`); `AllowList` (`src/net/allowList.ts`); `selects`, `parseOnly` (`src/pilot/list.ts`); `writeJsonAtomic`, `writeFileAtomic` (`src/io/files.ts`).
- Produces:
  - `type KommuneLinks = { kommune: string; pagesRead: number; unreadable: number; linksKept: number; linkPages: number; newHosts: number }`
  - `type LinksRun = { kommuner: KommuneLinks[]; uncached: number; newHosts: number; anchorOnlyHosts: number }` (`newHosts` here counts each host once, whichever kommuner link to it)
  - `runLinks(o: { root: string; only: readonly string[]; notOwnSite?: (host: string) => boolean; write?: (path: string, data: unknown) => void; writeText?: (path: string, text: string) => void }): LinksRun`
  - `formatLinksSummary(r: LinksRun): string`
  - `ANCHOR_ONLY_FILE = "links/anchor-only-hosts.txt"` (relative to the cache root)

Four notes for the implementer:
- `readDiscovery` returns each kommune without unsafe-host pages and care-of addresses. Writing that back is what discover would write today, so it is fine, and it keeps a second run identical.
- A host is "new" when nothing discover wrote uses it: no non-link page of any kommune (selected or not), no unit's Brreg website, no national page. That reads the discovery files, never the allow list, so the count and the anchor-only list are the same on every run.
- `AllowList.restore` keeps every provider entry already in `hosts.json` (`src/net/allowList.ts:30-36`), so a host I struck would stay allowed with `ownPage` until the next discover. `runLinks` drops every provider entry `isNotOwnSite` names before it writes.
- A link page the current fetch run tried and could not store (`pages/report.json`, `notFetched`) is an expected miss, as extract treats it (`src/extract/extract.ts:163`). It does not count as uncached, so a re-run of `links` after the second fetch does not mark the run unfinished again and send every 404 back to fetch.

- [ ] **Step 1: Write the failing tests**

Create `pipeline/test/linksRun.test.ts`:

```ts
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { DiscoverError } from "../src/discover/discover.ts"
import { ANCHOR_ONLY_FILE, formatLinksSummary, runLinks } from "../src/discover/linksRun.ts"
import type { KommuneDiscovery } from "../src/discover/types.ts"
import { writeJsonAtomic } from "../src/io/files.ts"
import { markRunFinished, PageCache, writeRunId } from "../src/io/pageCache.ts"
import { CacheBusyError, holdCache } from "../src/io/runLock.ts"
import { AllowList } from "../src/net/allowList.ts"

const RUN = "run-0000-links"
const T = "2026-12-04T09:00:00Z"
const OWN = "https://www.eksempel.kommune.no"
const PAGE = `${OWN}/helse/`
const LINKED = "https://www.annet-navn.no/tilbud/"

const kommune = (): KommuneDiscovery => ({
	kommune: "3405",
	name: "Lillehammer",
	discoveredAt: T,
	site: { host: "www.eksempel.kommune.no", sitemap: "probe", sitemapUrls: 1, servicePages: 1, kept: 1, truncated: false },
	brregComplete: true,
	allSitemapUrls: [],
	units: [{ orgNumber: "999999992", name: "EKSEMPEL HJELPESENTER", orgForm: "FLI", register: "enheter" }],
	pages: [{ url: PAGE, from: "sitemap" }],
})

const fetched = (url: string, body: string) => ({
	ok: true as const,
	url,
	finalUrl: url,
	status: 200,
	contentType: "text/html",
	headers: {},
	body,
	fetchedAt: T,
})

// A cache as discover and one finished fetch leave it.
function cacheDir(o: { runOfPage?: string; cacheLinked?: boolean; noSite?: boolean } = {}) {
	const root = mkdtempSync(join(tmpdir(), "varde-links-"))
	const discover = join(root, "discover")
	const allow = new AllowList()
	allow.add("www.eksempel.kommune.no", "kommune", "ownPage")
	writeJsonAtomic(join(discover, "report.json"), {
		ranAt: T, date: "2026-12-04", only: ["3405"], kommuner: ["3405"], renumberings: [],
		nameMismatches: [], problems: [], hosts: [], notFetched: [],
	})
	writeJsonAtomic(join(discover, "national.json"), { discoveredAt: T, pages: [], catalogues: [], navOffices: 0 })
	writeJsonAtomic(join(discover, "hosts.json"), allow.entries())
	writeJsonAtomic(
		join(discover, "kommuner", "3405.json"),
		o.noSite === true ? { ...kommune(), site: undefined } : kommune()
	)
	const pages = join(root, "pages")
	const cache = new PageCache(pages, { runId: o.runOfPage ?? RUN })
	cache.put(fetched(PAGE, `<main><a href="${LINKED}">Eksempel hjelpesenter</a></main>`))
	if (o.cacheLinked === true) {
		cache.put(fetched(LINKED, "<h1>Eksempel hjelpesenter</h1>"))
		cache.put(fetched("https://www.annet-navn.no/", "<h1>Eksempel hjelpesenter</h1>"))
	}
	cache.save()
	writeRunId(pages, RUN)
	markRunFinished(pages, RUN)
	return root
}
const read = (root: string, path: string) => readFileSync(join(root, path), "utf8")
const FILES = ["discover/hosts.json", "discover/kommuner/3405.json", "pages/run.json", ANCHOR_ONLY_FILE]

describe("runLinks", () => {
	it("adds the link pages and hosts, lists the anchor-only host and marks the fetch unfinished", () => {
		const root = cacheDir()
		const run = runLinks({ root, only: ["3405"] })
		const k = JSON.parse(read(root, "discover/kommuner/3405.json")) as KommuneDiscovery
		expect(k.pages.filter((p) => p.from === "link").map((p) => p.url)).toEqual(["https://www.annet-navn.no/", LINKED])
		expect(read(root, "discover/hosts.json")).toContain('"www.annet-navn.no"')
		expect(JSON.parse(read(root, "pages/run.json"))).toEqual({ runId: RUN, finished: false })
		expect(read(root, ANCHOR_ONLY_FILE)).toBe("www.annet-navn.no\n")
		expect(run.kommuner).toEqual([{ kommune: "3405", pagesRead: 1, unreadable: 0, linksKept: 1, linkPages: 2, newHosts: 1 }])
		expect(run.uncached).toBe(2)
		expect(run.newHosts).toBe(1)
	})

	it("writes the same files and counts the same new hosts on a second run", () => {
		const root = cacheDir()
		const firstRun = runLinks({ root, only: ["3405"] })
		const first = FILES.map((f) => read(root, f))
		const secondRun = runLinks({ root, only: ["3405"] })
		expect(FILES.map((f) => read(root, f))).toEqual(first)
		expect(secondRun.newHosts).toBe(firstRun.newHosts)
		expect(secondRun.kommuner).toEqual(firstRun.kommuner)
	})

	it("writes hosts.json, then run.json, then the kommune files", () => {
		const root = cacheDir()
		const order: string[] = []
		runLinks({
			root,
			only: ["3405"],
			write: (path, data) => {
				order.push(path)
				writeJsonAtomic(path, data)
			},
		})
		const hosts = order.findIndex((p) => p.endsWith("hosts.json"))
		const run = order.findIndex((p) => p.endsWith("run.json"))
		const kommuneFile = order.findIndex((p) => p.endsWith("3405.json"))
		expect(hosts).toBeGreaterThanOrEqual(0)
		expect(hosts).toBeLessThan(run)
		expect(run).toBeLessThan(kommuneFile)
	})

	it("leaves run.json unfinished when it stops on a kommune file", () => {
		const root = cacheDir()
		const write = (path: string, data: unknown) => {
			if (path.endsWith("3405.json")) throw new Error("stopped halfway")
			writeJsonAtomic(path, data)
		}
		expect(() => runLinks({ root, only: ["3405"], write })).toThrow("stopped halfway")
		expect(JSON.parse(read(root, "pages/run.json"))).toEqual({ runId: RUN, finished: false })
	})

	it("does not mark the run unfinished for link pages this fetch run already tried", () => {
		const root = cacheDir()
		const miss = (url: string) => ({ ok: false, url, reason: "httpStatus", status: 404 })
		writeJsonAtomic(join(root, "pages", "report.json"), {
			hosts: [],
			notFetched: [miss(LINKED), miss("https://www.annet-navn.no/")],
		})
		expect(runLinks({ root, only: ["3405"] }).uncached).toBe(0)
		expect(JSON.parse(read(root, "pages/run.json"))).toEqual({ runId: RUN, finished: true })
	})

	it("drops a struck host from hosts.json and the kommune file on the next run", () => {
		const root = cacheDir()
		runLinks({ root, only: ["3405"] })
		const notOwnSite = (host: string) => host.endsWith("annet-navn.no")
		runLinks({ root, only: ["3405"], notOwnSite })
		expect(read(root, "discover/hosts.json")).not.toContain("annet-navn.no")
		const k = JSON.parse(read(root, "discover/kommuner/3405.json")) as KommuneDiscovery
		expect(k.pages.some((p) => p.from === "link")).toBe(false)
	})

	it("reads no page when the kommune has no site of its own", () => {
		const root = cacheDir({ noSite: true })
		expect(runLinks({ root, only: ["3405"] }).kommuner[0]).toMatchObject({ pagesRead: 0, linkPages: 0 })
	})

	it("leaves run.json finished when every link page is cached already", () => {
		const root = cacheDir({ cacheLinked: true })
		runLinks({ root, only: ["3405"] })
		expect(JSON.parse(read(root, "pages/run.json"))).toEqual({ runId: RUN, finished: true })
	})

	it("reads no page an older fetch run cached", () => {
		const root = cacheDir({ runOfPage: "run-0000-older" })
		expect(runLinks({ root, only: ["3405"] }).kommuner[0]?.linkPages).toBe(0)
	})

	it("stops before writing anything when a discovery file does not parse", () => {
		const root = cacheDir()
		const hostsBefore = read(root, "discover/hosts.json")
		writeFileSync(join(root, "discover/kommuner/3405.json"), "{")
		expect(() => runLinks({ root, only: ["3405"] })).toThrow(DiscoverError)
		expect(read(root, "discover/hosts.json")).toBe(hostsBefore)
	})

	it("needs a fetch run first", () => {
		const root = cacheDir()
		writeFileSync(join(root, "pages/run.json"), "")
		expect(() => runLinks({ root, only: ["3405"] })).toThrow(DiscoverError)
	})

	it("waits for no one: a held cache lock stops it", () => {
		const root = cacheDir()
		const held = holdCache(join(root, "pages"))
		try {
			expect(() => runLinks({ root, only: ["3405"] })).toThrow(CacheBusyError)
		} finally {
			held.release()
		}
	})
})

describe("formatLinksSummary", () => {
	it("prints counts and kommune numbers only: no URL, host or unit name", () => {
		const root = cacheDir()
		const text = formatLinksSummary(runLinks({ root, only: ["3405"] }))
		expect(text).toContain("3405")
		expect(text).not.toMatch(/https?:|annet-navn|eksempel|hjelpesenter|999999992/i)
	})
})
```

- [ ] **Step 2: Run them and watch them fail**

Run: `npx vitest run test/linksRun.test.ts`
Expected: FAIL: `src/discover/linksRun.ts` does not exist.

- [ ] **Step 3: Write `src/discover/linksRun.ts`**

```ts
import { join } from "node:path"
import { readCrawlReport } from "../fetch/fetchPages.ts"
import { writeFileAtomic, writeJsonAtomic } from "../io/files.ts"
import { PageCache, readRunId } from "../io/pageCache.ts"
import { holdCache } from "../io/runLock.ts"
import { AllowList } from "../net/allowList.ts"
import { selects } from "../pilot/list.ts"
import { isNotOwnSite } from "../sources/hosts.ts"
import { siteHost } from "../text/normalise.ts"
import { DiscoverError } from "./discover.ts"
import { readDiscovery } from "./files.ts"
import { type CachedPage, findLinkPages, mergeLinkPages } from "./links.ts"
import type { KommuneDiscovery } from "./types.ts"

// The hosts only a link's text kept, for my one read before the second fetch (ruling 8). Local:
// .cache/ is gitignored, and this file is never printed.
export const ANCHOR_ONLY_FILE = "links/anchor-only-hosts.txt"

export type KommuneLinks = {
	kommune: string
	pagesRead: number
	unreadable: number
	linksKept: number
	linkPages: number
	newHosts: number
}
export type LinksRun = {
	kommuner: KommuneLinks[]
	uncached: number
	// Each new host once, however many kommuner link to it: the number the PR body gives.
	newHosts: number
	anchorOnlyHosts: number
}

const bare = (host: string) => host.replace(/^www\./, "")

// Recall Fix 2's links step. It holds the page cache lock, so no fetch or discover runs alongside
// it, reads every kommune's own pages the current fetch run stored, works out everything first,
// and then writes in this order:
// 1. hosts.json: a stop after it leaves allowed hosts with no pages, never pages on a host fetch
//    refuses. A host on the own-site deny list leaves it here, so a strike takes effect.
// 2. run.json marked unfinished when a link page is not cached yet: a stop after it makes verify
//    and score refuse until fetch --resume has run, which is the safe side.
// 3. the kommune files.
// 4. the anchor-only host list.
export function runLinks(o: {
	root: string
	only: readonly string[]
	notOwnSite?: (host: string) => boolean
	write?: (path: string, data: unknown) => void
	writeText?: (path: string, text: string) => void
}): LinksRun {
	const write = o.write ?? writeJsonAtomic
	const writeText = o.writeText ?? writeFileAtomic
	const notOwnSite = o.notOwnSite ?? ((host: string) => isNotOwnSite(host))
	const discoverDir = join(o.root, "discover")
	const pagesDir = join(o.root, "pages")
	const held = holdCache(pagesDir)
	try {
		const found = readDiscovery(discoverDir)
		const runId = readRunId(pagesDir)
		if (runId === undefined) throw new DiscoverError("pages/run.json is missing: run fetch first")
		const cache = new PageCache(pagesDir, { dryRun: true })
		const allow = AllowList.restore(
			found.hosts.filter((e) => !(e.kind === "provider" && notOwnSite(e.host)))
		)
		// Pages this fetch run asked for and could not store: expected misses, not work for fetch.
		const tried = new Set(
			(readCrawlReport(join(pagesDir, "report.json"))?.notFetched ?? []).map((n) => n.url)
		)
		// Every host discover itself wrote, with or without www.: a link host outside it is new.
		const hostOf = (url: string) => {
			const h = siteHost(url)
			return h === undefined ? [] : [bare(h)]
		}
		const discovered = new Set([
			...found.kommuner.flatMap((k) => [
				...k.pages.filter((p) => p.from !== "link").flatMap((p) => hostOf(p.url)),
				...k.units.flatMap((u) => (u.website === undefined ? [] : hostOf(u.website))),
			]),
			...found.national.pages.flatMap((p) => hostOf(p.url)),
		])
		const newHosts = new Set<string>()
		const anchorOnly = new Set<string>()
		const kommuner: KommuneLinks[] = []
		const updated: KommuneDiscovery[] = []
		let uncached = 0
		for (const k of found.kommuner.filter((x) => selects(o.only, x.kommune))) {
			const own = k.site === undefined ? undefined : siteHost(`https://${k.site.host}/`)
			const cached: CachedPage[] = []
			let unreadable = 0
			for (const p of k.pages) {
				if (p.from === "link" || own === undefined) continue
				const entry = cache.get(p.url)
				if (entry === undefined || entry.runId !== runId || siteHost(entry.finalUrl) !== own) continue
				const html = cache.read(entry)
				if (html === undefined) unreadable++
				else cached.push({ url: entry.url, finalUrl: entry.finalUrl, html })
			}
			const result = findLinkPages(k, cached, notOwnSite)
			const kommuneNew = new Set<string>()
			for (const h of result.hosts) {
				allow.add(h.host, "provider", "ownPage")
				if (discovered.has(bare(h.host))) continue
				kommuneNew.add(bare(h.host))
				newHosts.add(bare(h.host))
				if (h.anchorOnly) anchorOnly.add(h.host)
			}
			for (const p of result.pages) {
				if (tried.has(p.url)) continue
				const entry = cache.get(p.url)
				if (entry === undefined || cache.read(entry) === undefined) uncached++
			}
			kommuner.push({
				kommune: k.kommune,
				pagesRead: cached.length,
				unreadable,
				linksKept: result.linksKept,
				linkPages: result.pages.length,
				newHosts: kommuneNew.size,
			})
			updated.push(mergeLinkPages(k, result.pages))
		}
		write(join(discoverDir, "hosts.json"), allow.entries())
		if (uncached > 0) write(join(pagesDir, "run.json"), { runId, finished: false })
		for (const k of updated) write(join(discoverDir, "kommuner", `${k.kommune}.json`), k)
		writeText(join(o.root, ANCHOR_ONLY_FILE), [...anchorOnly].sort().map((h) => `${h}\n`).join(""))
		return { kommuner, uncached, newHosts: newHosts.size, anchorOnlyHosts: anchorOnly.size }
	} finally {
		held.release()
	}
}

// What the command prints. Actions logs are public: counts and kommune numbers only.
export function formatLinksSummary(r: LinksRun): string {
	const sum = (f: (k: KommuneLinks) => number) => r.kommuner.reduce((n, k) => n + f(k), 0)
	const line = (label: string, k: Omit<KommuneLinks, "kommune">) =>
		`${label}: ${k.pagesRead} pages read${k.unreadable > 0 ? ` (${k.unreadable} unreadable)` : ""}, ${k.linksKept} links kept, ${k.linkPages} link pages, ${k.newHosts} new hosts`
	return [
		...r.kommuner.map((k) => line(k.kommune, k)),
		line("Total", {
			pagesRead: sum((k) => k.pagesRead),
			unreadable: sum((k) => k.unreadable),
			linksKept: sum((k) => k.linksKept),
			linkPages: sum((k) => k.linkPages),
			// Each host once, not the sum: two kommuner linking to one host add one host.
			newHosts: r.newHosts,
		}),
		`${r.anchorOnlyHosts} new hosts kept on the link text alone, listed in ${ANCHOR_ONLY_FILE} in the cache folder.`,
		r.uncached > 0
			? `${r.uncached} link pages are not cached yet: run fetch --resume with the same selection.`
			: "Every link page is cached already.",
	].join("\n")
}
```

- [ ] **Step 4: Write `src/cli/links.ts`**

```ts
// Follows the links on each kommune's own cached pages to the units Brreg knows there (Recall
// Fix 2), and adds those pages to the discovery files and their hosts to hosts.json. A second
// fetch --resume then caches them.
//   node src/cli/links.ts [--only 3405,0301|pilot] [--cache <dir>]
// Prints counts only, never a URL, host or unit name: Actions logs are public.
import { parseArgs } from "node:util"
import { DiscoverError } from "../discover/discover.ts"
import { formatLinksSummary, runLinks } from "../discover/linksRun.ts"
import { DEFAULT_CACHE_DIR } from "../io/pageCache.ts"
import { CacheLockError } from "../io/runLock.ts"
import { parseOnly } from "../pilot/list.ts"

const USAGE = "usage: links [--only 3405,0301|pilot] [--cache <dir>]"
const { values } = parseArgs({ options: { only: { type: "string" }, cache: { type: "string" } } })
const only = parseOnly(values.only)
if (only === undefined) {
	console.error(USAGE)
	process.exit(2)
}
try {
	console.log(formatLinksSummary(runLinks({ root: values.cache ?? DEFAULT_CACHE_DIR, only })))
} catch (err) {
	if (err instanceof DiscoverError || err instanceof CacheLockError) {
		console.error(err.message)
		process.exit(2)
	}
	console.error("links stopped on an unexpected error")
	process.exit(1)
}
```

Add `"links": "node src/cli/links.ts",` to `pipeline/package.json` scripts, after `"fetch"`.

- [ ] **Step 5: Run the tests**

Run: `npx vitest run test/linksRun.test.ts test/links.test.ts test/runLock.test.ts`
Expected: PASS.

- [ ] **Step 6: Mutation check**

Move the `hosts.json` write below the kommune loop's writes: the order test goes red. Move the `run.json` write below the kommune files: the order and stop-halfway tests go red. Drop the `entry.runId !== runId` check: the older-run test goes red. Drop the `uncached > 0` write: the first test goes red. Drop the `tried.has(p.url)` skip: the already-tried test goes red. Restore from `found.hosts` unfiltered: the struck-host test goes red. Count `newHosts` from `allow.add`'s return instead of the discovered set: the second-run test goes red. Restore each.

- [ ] **Step 7: Commit**

```bash
npm run check && npm run typecheck
git add src/discover/linksRun.ts src/cli/links.ts package.json test/linksRun.test.ts
git commit -m "feat(pipeline): a links command adds the linked provider pages for a second fetch --resume"
```

---

### Task 6: `suspect-sites` checks the link hosts' front pages

**Files:**
- Modify: `pipeline/src/check/suspectSites.ts` (new `suspectTargets`)
- Modify: `pipeline/src/cli/suspect-sites.ts:25-50`
- Test: `pipeline/test/suspectSites.test.ts`

**Interfaces:**
- Consumes: `DiscoveredPage.linkedUnits` (Task 1).
- Produces: `type SuspectTarget = { name: string; orgNumber: string; website: string }`; `suspectTargets(k: KommuneDiscovery): SuspectTarget[]`.

- [ ] **Step 1: Write the failing test**

Append to `test/suspectSites.test.ts` (add `suspectTargets` to the import from `../src/check/suspectSites.ts`, and `import type { KommuneDiscovery } from "../src/discover/types.ts"`):

```ts
describe("suspectTargets", () => {
	it("checks every Brreg website and each link host's front page once per linked unit", () => {
		const k = {
			units: [
				{ orgNumber: "999999991", name: "EKSEMPEL BARNEVERN", orgForm: "BEDR", register: "underenheter", website: "https://www.bv-eksempel.no/" },
				{ orgNumber: "999999992", name: "EKSEMPEL HJELPESENTER", orgForm: "FLI", register: "enheter" },
			],
			pages: [
				{ url: "https://www.annet-navn.no/", from: "link", linkedUnits: ["999999992"] },
				{ url: "https://www.annet-navn.no/tilbud/", from: "link", linkedUnits: ["999999992"] },
			],
		} as unknown as KommuneDiscovery
		expect(suspectTargets(k)).toEqual([
			{ name: "EKSEMPEL BARNEVERN", orgNumber: "999999991", website: "https://www.bv-eksempel.no/" },
			{ name: "EKSEMPEL HJELPESENTER", orgNumber: "999999992", website: "https://www.annet-navn.no/" },
		])
	})
})
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npx vitest run test/suspectSites.test.ts`
Expected: FAIL: `suspectTargets` is not exported.

- [ ] **Step 3: Add `suspectTargets`**

In `src/check/suspectSites.ts` (import `type KommuneDiscovery` from `../discover/types.ts`):

```ts
export type SuspectTarget = { name: string; orgNumber: string; website: string }

// The sites to check in one kommune: every unit's Brreg website, and the front page of every
// link host (Recall Fix 2), once for each unit the kommune's link named. A link host is a new own
// site nobody has looked at, so it gets the same check.
export function suspectTargets(k: KommuneDiscovery): SuspectTarget[] {
	const byOrg = new Map(k.units.map((u) => [u.orgNumber, u]))
	const out: SuspectTarget[] = []
	for (const u of k.units)
		if (u.website !== undefined) out.push({ name: u.name, orgNumber: u.orgNumber, website: u.website })
	for (const p of k.pages) {
		if (p.from !== "link" || new URL(p.url).pathname !== "/") continue
		for (const org of p.linkedUnits ?? []) {
			const u = byOrg.get(org)
			if (u !== undefined) out.push({ name: u.name, orgNumber: u.orgNumber, website: p.url })
		}
	}
	return out
}
```

- [ ] **Step 4: Use it in the CLI**

In `src/cli/suspect-sites.ts`, import `suspectTargets` and replace the inner loop `for (const u of k.units) { if (u.website === undefined) continue ...` with `for (const u of suspectTargets(k)) {` (drop the `website === undefined` line; the rest reads `u.website`, `u.name`, `u.orgNumber` unchanged). Change the first summary line to:

```ts
		`Checked ${checked} websites: Brreg's and the link hosts' front pages (${notCached} not in the cache, ${alreadyUnsafe} already unsafe).`
```

Update the file's header comment to say it lists Brreg websites and link hosts.

- [ ] **Step 5: Run the tests and commit**

Run: `npx vitest run test/suspectSites.test.ts`
Expected: PASS.

```bash
npm run check && npm run typecheck
git add src/check/suspectSites.ts src/cli/suspect-sites.ts test/suspectSites.test.ts
git commit -m "feat(pipeline): suspect-sites also checks the front page of every link host"
```

---

### Task 7: The link-page total in the PR body, link hosts kept out of it, and the README

**Files:**
- Modify: `pipeline/src/discover/links.ts` (new `linkHostsOf`)
- Modify: `pipeline/src/score/scale.ts` (`ScaleInput`, `ScaleNumbers`, `scaleNumbers`)
- Modify: `pipeline/src/score/render.ts:231` (`scaleLines`)
- Modify: `pipeline/src/cli/score.ts:102`
- Modify: `pipeline/README.md` (lines 24-25, the run list at about 108-121)
- Test: `pipeline/test/scale.test.ts`, `pipeline/test/links.test.ts`

**Interfaces:**
- Consumes: `countLinkPages` (Task 2).
- Produces: `linkHostsOf(kommuner: readonly KommuneDiscovery[]): Set<string>`; `ScaleInput.linkPages?: number`, `ScaleInput.linkHosts?: ReadonlySet<string>`, `ScaleNumbers.linkPages?: number`.

The Scale section names the 30 slowest hosts from the crawl report (`src/score/render.ts:241-250`), and `overJobLimit` names more. After the second fetch that report holds the link hosts, the anchor-only ones nobody has vetted among them. The PR body gives their number only, so `scaleNumbers` writes "a link host" in place of each one's name. The counts and times stay.

- [ ] **Step 1: Write the failing tests**

Append to `test/links.test.ts`, inside `describe("mergeLinkPages and countLinkPages")`, and add `linkHostsOf` to its import from `../src/discover/links.ts`:

```ts
	it("lists the link pages' hosts with their www twins", () => {
		const k = disc({ pages: [{ url: "https://annet-navn.no/x", from: "link", linkedUnits: ["999999992"] }] })
		expect(linkHostsOf([k])).toEqual(new Set(["annet-navn.no", "www.annet-navn.no"]))
	})
```

Append inside the existing describe in `test/scale.test.ts` that defines `bodyOf`:

```ts
	it("gives the link-page total when the cache has one", () => {
		const n = scaleNumbers({ lockBytes: 0, timings: {}, linkPages: 548 })
		expect(n.linkPages).toBe(548)
		expect(bodyOf(n)).toContain("Link pages (Recall Fix 2): 548 listed")
		expect(bodyOf(scaleNumbers({ lockBytes: 0, timings: {} }))).not.toContain("Link pages")
	})

	it("never names a link host, in the table or over the job limit", () => {
		const report = {
			hosts: [
				{ host: "www.annet-navn.no", requests: 30_000, delayMs: 1_000 },
				{ host: "www.eksempel.kommune.no", requests: 10, delayMs: 1_000 },
			],
			notFetched: [],
		}
		const n = scaleNumbers({ report, lockBytes: 0, timings: {}, linkHosts: new Set(["www.annet-navn.no"]) })
		expect(bodyOf(n)).not.toContain("annet-navn")
		expect(bodyOf(n)).toContain("a link host")
		expect(bodyOf(n)).toContain("www.eksempel.kommune.no")
	})
```

- [ ] **Step 2: Run them and watch them fail**

Run: `npx vitest run test/scale.test.ts test/links.test.ts`
Expected: FAIL.

- [ ] **Step 3: Carry the number and hide the names**

In `src/discover/links.ts`:

```ts
// Every host a link page sits on, with its www twin: the names the public PR body leaves out.
export function linkHostsOf(kommuner: readonly KommuneDiscovery[]): Set<string> {
	const out = new Set<string>()
	for (const k of kommuner)
		for (const p of k.pages) {
			const h = p.from === "link" ? siteHost(p.url) : undefined
			if (h !== undefined) for (const x of [h, wwwTwin(h)]) out.add(x)
		}
	return out
}
```

In `src/score/scale.ts`:
- Add `linkPages?: number` to both `ScaleNumbers` and `ScaleInput` (comment: `// Recall Fix 2: the link pages listed in the discovery files.`), and in `scaleNumbers` add `...(o.linkPages === undefined ? {} : { linkPages: o.linkPages }),` after `lockBytes`.
- Add `linkHosts?: ReadonlySet<string>` to `ScaleInput` (comment: `// Recall Fix 2: hosts found through a kommune's link. The PR body is public and gives only their number, so each shows as "a link host".`). In `scaleNumbers`, map `host: o.linkHosts?.has(h.host) === true ? "a link host" : h.host` in the first `.map`. `overJobLimit` reads the mapped list, so it hides them too.

In `src/score/render.ts` `scaleLines`, after the hosts block and before the job-limit lines:

```ts
	if (n.linkPages !== undefined)
		lines.push("", `Link pages (Recall Fix 2): ${groupDigits(n.linkPages)} listed for the second fetch.`)
```

`codeSpan("a link host")` in the table is fine: it reads as a placeholder, not a host.

In `src/cli/score.ts`, import `countLinkPages` and `linkHostsOf` from `../discover/links.ts` and pass them:

```ts
			: renderPrBody(
					score,
					scaleNumbers({
						...loadScaleInput(root, cacheDir, PILOT),
						linkPages: countLinkPages(input.discovery.kommuner),
						linkHosts: linkHostsOf(input.discovery.kommuner),
					}),
					REPORT_PATH
				)
```

- [ ] **Step 4: README**

In `pipeline/README.md`:
- After line 25 (the `fetch` line) add:
  `npm run links -- --only pilot                   # follow kommune pages' links to the units Brreg knows; then fetch --resume`
  and after it the line `npm run fetch -- --only pilot --national --resume`, aligned like its neighbors.
- In the numbered run list (about line 110), between `fetch` and `extract`, add `npm run links -- --only pilot`, `npm run fetch -- --only pilot --national --resume` and `npm run suspect-sites`, with one sentence below the block: "`links` adds the provider pages a kommune links to by a unit's name; the second fetch caches them, and `suspect-sites` looks at the new hosts. Before the second fetch I read `.cache/links/anchor-only-hosts.txt` once and move any host that is not a provider's own site into `NOT_OWN_SITE_DOMAINS`, then run `links` again."
- In the remedy that ends "I run `npm run discover -- --only pilot` again", add: ", then `npm run links -- --only pilot` and `npm run fetch -- --only pilot --national --resume`, since a fresh discover drops the link pages."

- [ ] **Step 5: Run the tests and commit**

Run: `npx vitest run test/scale.test.ts test/links.test.ts test/render.test.ts test/scoreLoad.test.ts`
Expected: PASS.

```bash
npm run check && npm run typecheck
git add src/discover/links.ts src/score/scale.ts src/score/render.ts src/cli/score.ts README.md test/scale.test.ts test/links.test.ts
git commit -m "docs(pipeline): the links step in the run order, and its page total in the PR body"
```

---

### Task 8: Measure on the pilot, rescore and open the PR

This task runs on real data and has two stops for me. Never read `data/lock` text or cached page text; print counts and ids.

- [ ] **Step 1: Full suites before the run**

From `pipeline/`: `npm test`, `npm run typecheck`, `npm run lint`. Expected: all green. Report the counts from the output.

- [ ] **Step 2: Run links**

Run: `npm run links -- --only pilot`
Expected: 47 kommune lines and a total close to the spec's sizing (about 548 link pages, about 124 new hosts, about 39 new anchor-only hosts). A total far off (under 300 or over 900 link pages) means stop and report before the fetch. Note the Total line's new-host count here: it is the number the PR body gives.

- [ ] **Step 3: STOP: my read of the anchor-only hosts**

Tell me (with `send_to_user`): "`.cache/links/anchor-only-hosts.txt` in the pipeline-pilot worktree lists N hosts. Open it in your own editor, and tell me any that are not a provider's own site." Never open the file yourself. For each host I strike, add its registrable domain to `NOT_OWN_SITE_DOMAINS` in alphabetical order. When the host sits on a shared platform (its registrable domain holds other people's sites, as `wixsite.com` or `blogspot.com` do), add the exact host to `NOT_OWN_SITE_HOSTS` instead, so the other providers on that platform stay. Ask me if you can't tell which. Then run `npx vitest run test/links.test.ts test/rules.test.ts`, refresh the fingerprint, commit (`fix(pipeline): hosts that are not a provider's own site, from my read of the link list`), and run `npm run links -- --only pilot` again. The re-run drops the struck hosts from `hosts.json` and the kommune files.

- [ ] **Step 4: The second fetch, in the background**

Run in the background: `npm run fetch -- --only pilot --national --resume`. Read only its last lines when it ends: the resume line and the counts. Expected: about 548 pages fetched plus any page the first fetch did not store.

- [ ] **Step 5: suspect-sites**

Run: `npm run suspect-sites`. Its output names domains and reasons, never page text. Send me the strong-tier lines. A domain goes into `UNSAFE_DOMAINS` (or an exact host on a shared platform into `UNSAFE_HOSTS`) only on my yes. `src/sources/` is a rule path, so after each such edit refresh `RULES_FINGERPRINT` (see Global Constraints), run `npx vitest run test/rules.test.ts`, and commit (`fix(pipeline): unsafe link hosts from suspect-sites`) before Step 6.

- [ ] **Step 6: Extract, verify offline, score**

```bash
npm run extract -- --only pilot --national
npm run verify -- --data ../data --only pilot --offline
npm run score -- --only pilot --pr-body ../.cache/pr-body.md
```

Report: Rule 3 (was 34 of 121; expected about +4 to +10, 13 at most), the review share against the pass mark (one unit in 10), the lock diff as counts (units added, removed, changed by kommune number), and any new website disagreement with the key by row id.

- [ ] **Step 7: Ruling 7's fallback, only if the review share breaks the pass mark**

If the share is within the mark, skip to Step 8. If not, run Task 9, then repeat Steps 2 and 4 to 6.

- [ ] **Step 8: STOP: website disagreements**

Each new disagreement goes to me by row id, with the field and the two values from the score report, for a ruling before the PR, as rows 225 and 231 did.

- [ ] **Step 9: Domain story**

Add the links step to `docs/domain-stories/05-pipeline-discover-fetch.story` and its `.egn` (Pipeline reads the kommune's own pages, follows the links that name a unit, adds link pages, fetches again), then re-render `board.png` with `node docs/domain-stories/render-board.mjs` (from the repo root). Commit: `docs(domain-story): the links step between the two fetches`.

- [ ] **Step 10: Whole-repo checks**

From `pipeline/`: `npm test`, `npm run typecheck`, `npm run lint`, `npm run data:check`. From `web/`: `npm test`, then `npm run e2e` (a fresh worktree needs `npm ci`, `mkdir -p public/data` and `cp e2e/fixtures/data/*.json public/data/` first). Expected: all green.

- [ ] **Step 11: Commit the rescore and the locks**

Stage `docs/pilot/pilot-report.md`, the re-verified locks under `data/lock/` and `data/curated/` files verify changed (list them with `git status --short data docs/pilot`, stage each path by name). Commit: `data(pipeline): pilot re-verified on rules 33 with the link pages`.

- [ ] **Step 12: Glossary row**

Offer me a row for «link page» in `docs/glossary.md` (term "link page", code names `from: "link"`, `linkedUnits`, one sentence: "A provider page found because a kommune's own page links to it with a unit's name."). Add it only on my yes.

- [ ] **Step 13: Review, then the PR**

Run `/code-review high` on the branch diff. A bug or security finding blocks the PR until it is fixed or shown to be a false positive. Then push and open the PR with `gh pr create` from the worktree (T3's `pull_request_create` reads the main checkout's branch), and link it. The PR body is first person and holds: what Fix 2 does in two sentences, the link-page fetch count, the number of new hosts (never their names), the Rule 3 change, the review share, the lock diff as counts, the `score --pr-body` summary from `.cache/pr-body.md`, and a `## Review` section with the code-review outcome.

---

### Task 9 (only if Task 8 Step 7 sends you here): a front page ties only when one kommune links to its host

**Files:**
- Modify: `pipeline/src/discover/linksRun.ts`
- Test: `pipeline/test/linksRun.test.ts`

**Interfaces:**
- Consumes: `LinkResult.frontOnly` (Task 2).
- Produces: nothing new.

The count is over the kommuner in the `--only` selection. Task 8 always runs `--only pilot`, so the pilot's files are stable; a run on a smaller selection can keep a front page the pilot run drops. The comment says so.

- [ ] **Step 1: Write the failing test**

In `test/linksRun.test.ts`, give `cacheDir` a `secondKommune?: boolean` option. When it is set, inside `cacheDir` before `cache.save()`:

```ts
	if (o.secondKommune === true) {
		const other: KommuneDiscovery = {
			...kommune(),
			kommune: "3403",
			name: "Hamar",
			site: { host: "www.annen.kommune.no", sitemap: "probe", sitemapUrls: 1, servicePages: 1, kept: 1, truncated: false },
			pages: [{ url: "https://www.annen.kommune.no/helse/", from: "sitemap" }],
		}
		writeJsonAtomic(join(discover, "kommuner", "3403.json"), other)
		cache.put(fetched("https://www.annen.kommune.no/helse/", `<main><a href="${LINKED}">Eksempel hjelpesenter</a></main>`))
	}
```

Move the `allow.add` calls and the `report.json` and `hosts.json` writes below that block, add `allow.add("www.annen.kommune.no", "kommune", "ownPage")` when the option is set, and write `only` and `kommuner` as `["3403", "3405"]` when it is set. Then the test:

```ts
	it("drops a front page two kommuner link to and keeps the linked page (ruling 7 fallback)", () => {
		const root = cacheDir({ secondKommune: true })
		runLinks({ root, only: ["3403", "3405"] })
		for (const n of ["3403", "3405"]) {
			const k = JSON.parse(read(root, `discover/kommuner/${n}.json`)) as KommuneDiscovery
			expect(k.pages.filter((p) => p.from === "link").map((p) => p.url)).toEqual([LINKED])
		}
	})

	it("keeps the front page when one kommune alone links to the host", () => {
		const root = cacheDir({ secondKommune: true })
		runLinks({ root, only: ["3405"] })
		const k = JSON.parse(read(root, "discover/kommuner/3405.json")) as KommuneDiscovery
		expect(k.pages.filter((p) => p.from === "link").map((p) => p.url)).toEqual(["https://www.annet-navn.no/", LINKED])
	})
```

- [ ] **Step 2: Run them and watch the first fail**

Run: `npx vitest run test/linksRun.test.ts`
Expected: the first new test FAILS (both files hold the front page); the second passes and pins that the fallback leaves a single kommune's front page alone.

- [ ] **Step 3: Drop front-only pages on hosts two or more kommuner link to**

In `runLinks`, split the kommune loop in two. The first loop reads each selected kommune's own pages and computes its result:

```ts
		const selected = found.kommuner.filter((x) => selects(o.only, x.kommune))
		const results = new Map<string, { result: LinkResult; pagesRead: number; unreadable: number }>()
		for (const k of selected) {
			// (the existing own-page reading, unchanged, filling cached and unreadable)
			results.set(k.kommune, { result: findLinkPages(k, cached, notOwnSite), pagesRead: cached.length, unreadable })
		}
		// Ruling 7's fallback (04.12.2026): a host two or more kommuner link to is likely an umbrella
		// body, so its front page ties no unit; the linked page itself still does. Counted within the
		// --only selection, so run it on the whole pilot.
		const kommunerOf = new Map<string, number>()
		for (const { result } of results.values())
			for (const h of new Set(result.pages.flatMap((p) => { const s = siteHost(p.url); return s === undefined ? [] : [bare(s)] })))
				kommunerOf.set(h, (kommunerOf.get(h) ?? 0) + 1)
		const shared = (url: string) => {
			const s = siteHost(url)
			return s !== undefined && (kommunerOf.get(bare(s)) ?? 0) >= 2
		}
```

The second loop is the existing loop body from `const kommuneNew` on, over `selected`, with `result` replaced by the trimmed one:

```ts
			const r = results.get(k.kommune)
			if (r === undefined) continue
			const front = new Set(r.result.frontOnly.filter(shared))
			const pages = r.result.pages.filter((p) => !front.has(p.url))
			const left = new Set(pages.flatMap((p) => { const s = siteHost(p.url); return s === undefined ? [] : [bare(s)] }))
			const result = { ...r.result, pages, hosts: r.result.hosts.filter((h) => left.has(bare(h.host))) }
```

`pagesRead` and `unreadable` in the kommune line come from `r`. Import `type LinkResult` from `./links.ts`.

- [ ] **Step 4: Run the tests and commit**

Run: `npx vitest run test/linksRun.test.ts test/links.test.ts`
Expected: PASS.

```bash
npm run check && npm run typecheck
git add src/discover/linksRun.ts test/linksRun.test.ts
git commit -m "fix(pipeline): a front page two kommuner link to ties no unit (ruling 7 fallback)"
```

> Stress-tested 2026-12-04 (skill 963c211): 9 applied, 1 adapted, 0 decided by me.
