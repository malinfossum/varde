# Recall Fix 2: own sites found through the kommune's links

Status: design approved in chat 04.12.2026. Draft: stress-test findings not applied yet.

## Why

The pilot's Rule 3 recall is 34 of 121 key rows (rules 31, after Fix 1). The largest single cause of
misses is a provider's own site that discover never finds: 33 key rows with a website on another host
than the kommune's, not in any sitemap, catalogue or Brreg record discover read. Discover reads
registers and sitemaps only, never page text, so a provider the kommune links to but Brreg lists no
website for stays invisible.

Many of those providers are linked from the kommune's own service pages, which fetch already caches.
Fix 2 follows those links, but only the ones that name a unit Brreg already knows in that kommune.

## Rulings (04.12.2026)

1. A link from a kommune's own page may add a provider host to the allow list. The existing
   `NOT_PROVIDER_DOMAINS` and unsafe-host filters still apply.
2. Fetch only the linked URL and the host's front page. No crawl of the provider's sitemap. A sitemap
   step comes later only if the rescore still misses the deep pages no kommune links to.
3. Follow a link when its anchor text `namesMatch`-es a Brreg unit in that kommune, or its host label
   matches one.
4. The step is a new `links` command after fetch. Rejected: two waves inside fetch (fetch would own
   discovery rules, and a resumed run would rebuild the second wave); discover fetching pages itself
   (every page twice, or discover reading page text).
5. The link ties the fetched page to the unit it named, as a weak match. A strong match still wins.

## Sizing (pilot cache, 47 kommuner, counts only)

| Follow | Fetches (upper bound) | Missed rows reached |
|---|---|---|
| Every outbound link | 7,923 | 14 of 33 |
| Every link outside header, footer and nav | 7,126 | 13 |
| Anchor text names a Brreg unit | 357 | 12 |
| Anchor text or host label names a Brreg unit (chosen) | 685 | 13 |

Following every link would also add 2,077 hosts new to the allow list. The chosen filter reaches every
reachable row but 313. The filter reads only Brreg unit names; the answer key was used to score it, never
to pick links. The 19 rows out of reach: 6 sit on deep pages no kommune page links to, and the rest have
no link at all from their kommune's own pages.

## Run order

```bash
npm run discover -- --only pilot
npm run fetch -- --only pilot --national
npm run links -- --only pilot
npm run fetch -- --only pilot --national --resume
npm run extract -- --only pilot --national
npm run verify -- --data ../data --only pilot --nklm-fetch
```

The second fetch goes on with the same run, so it fetches only the link pages (about 685 in the pilot).
A new `discover` run rewrites the discovery files without link pages, so `links` always runs after it.

## Design

### `src/discover/links.ts` (pure, no network)

For one kommune it takes the discovery (`KommuneDiscovery`) and that kommune's cached pages, each as its
requested URL, final URL and HTML. It reads only pages whose final host is the kommune's own site
(`discovery.site.host`, with or without `www.`). National pages and pages on any other host are ignored.

From each page it takes every `a[href]`, resolves it against the page's final URL and keeps only `http:`
and `https:` links, stored as `https:` with the fragment removed. A link is dropped when its host is:

- on the kommune's own registrable domain
- on another host ending in `kommune.no`
- on `nav.no` (Nav offices come from nav.no's sitemap)
- on a registrable domain in `NOT_PROVIDER_DOMAINS`, or an unsafe host (`isUnsafeHost`)
- a catalogue host

A remaining link is kept when either test names a unit in `discovery.units`:

- **Anchor:** the link's text, whitespace collapsed, is at least 3 characters and `namesMatch`-es the
  unit's name.
- **Host label:** the registrable domain without its public suffix, folded (`foldNorwegian`) and stripped
  to `a-z0-9`, is at least 5 characters, and it is contained in the unit's name folded and stripped the
  same way, or that name (at least 5 characters) is contained in it.

Each kept link gives two pages: the exact URL and the host's front page (`https://<host>/`). Both carry
`from: "link"` and `linkedUnits`, the org numbers of every unit the link named. One URL found through
several links is one page with the org numbers merged and sorted. A link page whose URL is already one of
the kommune's discovered pages is not added a second time.

It returns the link pages and the hosts they use.

### `src/cli/links.ts` (`npm run links [--only ...] [--cache <dir>]`)

Reads the discovery files, the page manifest and the cached HTML. For each kommune asked for it removes
any earlier `from: "link"` pages, adds the new ones, sorts the pages as discover does and writes the file
atomically. Each new host goes into `hosts.json` as `provider` with licence `ownPage`, the way a Brreg
website's host does in discover. A second run on the same cache writes identical files.

It prints one line per kommune and a total: pages read, links kept, link pages, new hosts. Counts only,
never a URL, host or unit name: Actions logs are public.

- A kommune with no site or no cached own pages gets a line of zeros. That is not an error.
- A cached file that cannot be read is counted and skipped.
- A discovery file that does not parse stops the command before anything is written.

### Schema (`src/discover/types.ts`)

`DiscoveredPage.from` gains `"link"`. `DiscoveredPage` gains `linkedUnits`, an optional array of 9-digit
org numbers. Discovery files written before this change still parse. `npm run schema` regenerates the
JSON schemas.

### Matching (`src/curate/include.ts`, `src/verify/verify.ts`)

`verify.ts` builds a map from each `from: "link"` page URL to its `linkedUnits` and passes it to
`matchUnits` as a new `MatchInput` field, `linked`.

`belongs()` gets one step after the two strong checks (Brreg website, org number on the page) and before
name plus address: when the page's requested URL is linked to the unit's org number, the result is
`"weak"`. It never returns `"strong"`. So a page with a strong match to another unit drops the link tie,
as it drops a name-plus-address tie today. A page whose link named two units sits weakly with both, and
the existing shared-page rule stops it lending its heading to either.

The tie applies only to pages in a kommune's own discovery file. National pages are unchanged.

The website value needs no new code: a linked page tied to its unit gives a `website` candidate from
`src/extract/fields/website.ts`, as any own page does. When a deep page and the front page both tie to
one unit, verify's existing rules pick one or send the field to review. I add no preference rule for
that until the rescore shows it is needed.

### Rules and locks

`RULES_VERSION` goes from 32 to 33 with a new fingerprint. The pilot locks are re-verified offline and
the lock diff (ids and counts only) goes in the PR body.

### Not changed

Fix 1's `url:` gate, the inclusion questions, Nav office folding, discover itself and the fetch code.

## Testing

Tests come first and use made-up HTML only: no real kommune page and nothing from the kommuner that block
ClaudeBot.

- `links.ts`: each dropped host class; an anchor match kept; a host-label match kept; a 4-letter host
  label not kept; fragment stripped and `http:` stored as `https:`; two links to one URL merge their org
  numbers; a link to an already discovered page not added twice; national and other-host cached pages
  ignored; the same input gives the same output.
- `belongs()` and `matchUnits`: a linked page sits weakly with its unit; a strong match to another unit
  wins; a link naming two units shares the page and the page lends no heading.
- Schema: a discovery file without `linkedUnits` parses.
- CLI: the printed output holds no URL and no unit name; a second run leaves the files unchanged.
- Each new rule is mutation-checked: break it, see a test go red.

## Measuring

On the pilot cache: `links`, the second fetch (in the background, counts only), extract, an offline
re-verify on rules 33 and a rescore.

- Rule 3 rises from 34 of 121. The ceiling is 47 (13 reachable rows).
- A new website disagreement with the key goes to me for a ruling before the PR, as rows 225 and 231 did.
- The PR body reports the link-page fetch count, new hosts, the Rule 3 change and the lock diff.

## Done when

Pipeline, web and e2e suites are green, `data:check` passes, the rescore is committed in
`docs/pilot/pilot-report.md`, `/code-review high` has run, and the PR is open. The pipeline README shows
the new run order. A glossary row for «link page» is offered to me before it is added.

## Later

- A provider-sitemap step for the 6 deep pages no kommune links to, if the rescore still misses them.
- Row 313: reachable only by following every link; not worth 7,000 fetches.
