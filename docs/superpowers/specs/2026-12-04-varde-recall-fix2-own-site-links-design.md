# Recall Fix 2: own sites found through the kommune's links

Status: design approved in chat 04.12.2026. Stress-tested the same day, with every finding and rulings 6 to
8 applied.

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
   `NOT_PROVIDER_DOMAINS` and unsafe-host filters still apply, and so does a new deny list for hosts
   that are never a provider's own site (see Design).
2. Fetch only the linked URL and the host's front page. No crawl of the provider's sitemap. A sitemap
   step comes later only if the rescore still misses the deep pages no kommune links to.
3. Follow a link when its anchor text `namesMatch`-es a Brreg unit in that kommune, or its host label
   matches one.
4. The step is a new `links` command after fetch. Rejected: two waves inside fetch (fetch would own
   discovery rules, and a resumed run would rebuild the second wave); discover fetching pages itself
   (every page twice, or discover reading page text).
5. The link ties the fetched page to the unit it named, as a weak match. A strong match still wins.
6. The anchor and host tests stay as ruling 3 states them. Two narrowings were priced and rejected:
   stripping place names from both sides widens the filter (658 fetches, the same 13 rows), and dropping
   links that name more than 2 units cuts the right ties from 10 to 4.
7. The host's front page carries the link's tie too. The rescore checks the review share, and if it
   breaks the pass mark, the front page ties only when one kommune alone links to that host.
8. A host kept only because the anchor named a unit (not its host label) gets `ownPage`, like the rest.
   `links` writes those hosts, if new, to a local file I read once before the second fetch. A host I
   strike goes into the deny list, and `links` runs again.

## Sizing (pilot cache, 47 kommuner, counts only)

| Follow | Fetches (upper bound) | Missed rows reached |
|---|---|---|
| Every outbound link | 7,923 | 14 of 33 |
| Every link outside header, footer and nav | 7,126 | 13 |
| Anchor text names a Brreg unit | 357 | 12 |
| Anchor text or host label names a Brreg unit | 685 | 13 |
| The same, skipping every unit's Brreg website host (chosen) | 548 | 13 |

Following every link would also add 2,077 hosts new to the allow list. The chosen filter keeps 161 hosts,
124 of them new, and 49 kept on the anchor test alone (39 new). It reaches every reachable row but 313.
The filter reads only Brreg unit names; the answer key was used to score it, never to pick links. The 19
rows out of reach: 6 sit on deep pages no kommune page links to, and the rest have no link at all from
their kommune's own pages.

Reaching a row is not finding it: the link must tie the page to that row's unit. By a name check of
each key row against the Brreg names its links carried:

- **4 rows** are tied by a link naming one or two units (306, 322, 339, 343).
- **6 rows** are tied only by a link naming 3 to 21 units (226, 227, 237, 240, 308, 320), so the page is
  shared between them.
- **3 rows** are reached, but their link names another unit (236, 238, 239).

Six of the 13 rows are reached only as a host's front page (226, 227, 237 to 240). The strict front-page
rule from the stress test (the host label covers the whole unit name, and one kommune alone links to the
host) ties none of them. Ruling 7 keeps the loose tie: 226 front pages, 92 of them on hosts that two or
more kommuner link to.

## Run order

```bash
npm run discover -- --only pilot
npm run fetch -- --only pilot --national
npm run links -- --only pilot
npm run fetch -- --only pilot --national --resume
npm run suspect-sites
npm run extract -- --only pilot --national
npm run verify -- --data ../data --only pilot --nklm-fetch
```

The second fetch goes on with the same run, so it fetches the link pages (about 548 in the pilot) and
retries every page the first fetch did not store. A new `discover` run rewrites the discovery files
without link pages, so `links` always runs after it. `suspect-sites` runs after the second fetch, because
the link pages are new own sites nobody has looked at.

## Design

### `src/discover/links.ts` (pure, no network)

For one kommune it takes the discovery (`KommuneDiscovery`) and that kommune's cached pages, each as its
requested URL, final URL and HTML. It reads only pages in the kommune's `pages` whose manifest entry
carries the current run's `runId`, and whose final host is the kommune's own site (`discovery.site.host`,
with or without `www.`). A page cached by an older run, national pages and pages on any other host are
ignored.

From each page it takes every `a[href]`, resolves it against the page's final URL and keeps only `http:`
and `https:` links, stored as `https:` with the fragment removed and then put through `normaliseUrl`, so
two spellings of one URL are one page. A link is dropped when its host is:

- on the kommune's own registrable domain
- on another host ending in `kommune.no`
- on `nav.no` (Nav offices come from nav.no's sitemap)
- on a registrable domain in `NOT_PROVIDER_DOMAINS`, or an unsafe host (`isUnsafeHost`)
- on a registrable domain in the new `NOT_OWN_SITE_DOMAINS` (`src/sources/hosts.ts`): directories,
  link-in-bio and booking platforms, and state and health portals that list providers but are none.
  An exact host on a shared platform (one `wixsite.com` site, not all of them) goes in
  `NOT_OWN_SITE_HOSTS`, matched the way `UNSAFE_HOSTS` is
- not a plain `https` host with a registrable domain (`httpsHost`): a port, user info or an IP address
  is dropped, as the crawler would refuse it
- a host the allow list holds as `register` or `catalogue`, with or without `www.`
- the website host of any unit in `discovery.units` (that site is already discovered through Brreg)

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

It returns the link pages, the hosts they use, and for each host whether only the anchor test kept it.

### `src/cli/links.ts` (`npm run links [--only ...] [--cache <dir>]`)

It holds the page cache lock (`holdCache` on the pages folder) for the whole run, so a fetch cannot run
alongside it. It reads the discovery files, the page manifest and the cached HTML, then writes in this
order:

1. `hosts.json`: each new host as `provider` with licence `ownPage`, the way a Brreg website's host is
   added in discover. Writing the hosts first means a stop between the two steps leaves allowed hosts
   with no pages, never pages on a host fetch refuses. A provider entry on the own-site deny list is
   dropped here, so a host I strike leaves `hosts.json` on the next run.
2. When it added a page the cache does not hold, it marks the fetch run unfinished in `pages/run.json`
   (`finished: false`, same `runId`), before any kommune file. `verify` and `score` then refuse with
   `FETCH_UNFINISHED` until the second fetch has run, even when `links` stops halfway. A link page the
   current run already tried and could not store (`notFetched` in `pages/report.json`) is an expected
   miss and does not count.
3. Each kommune asked for: any earlier `from: "link"` pages removed, the new ones added, the pages sorted
   as discover sorts them, and the file written atomically.
4. `.cache/links/anchor-only-hosts.txt`: the new hosts only the anchor test kept, one per line. The file
   stays local: it is never printed, and `.cache/` is gitignored. A host is new when nothing discover
   wrote uses it (no non-link page, no Brreg website, no national page), so the list and the new-host
   count are the same on every run.

A second run on the same cache writes identical files.

It prints one line per kommune and a total: pages read, links kept, link pages, new hosts. Counts only,
never a URL, host or unit name: Actions logs are public.

- A kommune with no site or no cached own pages gets a line of zeros. That is not an error.
- A cached file that cannot be read is counted and skipped.
- A discovery file that does not parse stops the command before anything is written.

### `suspect-sites` (`src/cli/suspect-sites.ts`)

Today it checks only Brreg websites. It also checks the front page of every link host, once for each
unit the front page is linked to, with the same `suspectReason` and the same output.

### Schema (`src/discover/types.ts`)

`DiscoveredPage.from` gains `"link"`. `DiscoveredPage` gains `linkedUnits`, an optional array of 9-digit
org numbers. Discovery files written before this change still parse. No exported JSON schema changes:
`npm run schema` covers only the curated, lock, extraction and description schemas.

### Matching (`src/curate/include.ts`, `src/verify/verify.ts`)

`verify.ts` builds a map from each `from: "link"` page URL to its `linkedUnits` and passes it to
`matchUnits` as a new `MatchInput` field, `linked`. An org number that `foldParents` folds into its only
sub-unit is mapped to that sub-unit, so a link naming the main unit ties the unit that survives.

`belongs()` gets one step after the two strong checks (Brreg website, org number on the page) and after
name plus address: when nothing else ties the page to the unit and the page's requested URL is linked to
the unit's org number, the result is `"link"`. I treat `"link"` as the same strength as `"weak"`, so which
units a page joins is the same either way. Checking it last means `"link"` marks a pair that nothing else
ties, which the always-review rule below needs. It never counts as strong. So a page with a strong match to
another unit drops the link tie, as it drops a name-plus-address tie today. A page whose link named two or
more units sits weakly with each, and the existing shared-page rule stops it lending its heading to any of
them.

A unit whose only tie to any page is a link is never included automatically. It goes to review with the
reason "found only through a kommune link", first in the reason order. Rule 3 counts a unit in review
as found, so this costs no recall, only review share.

The tie applies only to pages in a kommune's own discovery file. National pages are unchanged.

The website value needs no new code: a linked page tied to its unit gives a `website` candidate from
`src/extract/fields/website.ts`, as any own page does. A unit tied to both a deep page and its host's
front page has two pages, so it goes to review with "the unit has two or more pages". That is by design:
I pick the website once in review. I add no preference rule until the rescore shows it is needed.

### Rules and locks

`RULES_VERSION` goes from 32 to 33 with a new fingerprint. The pilot locks are re-verified offline and
the lock diff (ids and counts only) goes in the PR body.

### Not changed

Fix 1's `url:` gate, the inclusion questions, Nav office folding, discover itself and the fetch code.

## Testing

Tests come first and use made-up HTML only: no real kommune page and nothing from the kommuner that block
ClaudeBot.

- `links.ts`: each dropped host class, `NOT_OWN_SITE_DOMAINS`, a `www.` twin of a catalogue host and a
  unit's Brreg website host included; an anchor match kept; a host-label match kept; a 4-letter host
  label not kept; fragment stripped, `http:` stored as `https:` and two spellings of one URL made one
  page; two links to one URL merge their org numbers; a link to an already discovered page not added
  twice; a cached page from an older run, national pages and other-host pages ignored; an anchor-only
  host flagged; the same input gives the same output.
- `belongs()` and `matchUnits`: a linked page sits weakly with its unit; a strong match to another unit
  wins; a link naming three units shares the page and the page lends no heading; a folded main unit's
  org number ties its sub-unit; a unit tied only by a link goes to review with its reason.
- `suspect-sites`: a link host's front page is checked.
- Schema: a discovery file without `linkedUnits` parses.
- CLI: the printed output holds no URL, host or unit name; a second run leaves the files unchanged;
  `hosts.json` is written before any kommune file; a run that adds an uncached page leaves `run.json`
  unfinished, and one that adds none leaves it as it was; a held cache lock stops the command.
- Each new rule is mutation-checked: break it, see a test go red.

## Measuring

On the pilot cache: `links`, my read of the anchor-only hosts, the second fetch (in the background,
counts only), `suspect-sites`, extract, an offline re-verify on rules 33 and a rescore.

- Rule 3 rises from 34 of 121. The 13 reachable rows are an upper bound; the name check above expects 4
  rows from links naming one or two units and up to 6 more from shared pages.
- The review share stays within the pass mark (one unit in 10). If it does not, ruling 7's fallback
  applies: the front page ties only when one kommune alone links to that host. I rescore with it before
  the PR.
- A new website disagreement with the key goes to me for a ruling before the PR, as rows 225 and 231 did.
- The PR body reports the link-page fetch count, the number of new hosts (never their names), the Rule 3
  change, the review share and the lock diff. `score --pr-body` prints the link-page total, and its
  Scale table shows each link host as "a link host" instead of its name.

## README

The pipeline README shows the new run order. Its remedy lines change with it: where a remedy says to run
`discover` again, it adds "then `links` and `fetch --resume`", since a fresh discover drops the link
pages.

## Done when

Pipeline, web and e2e suites are green, `data:check` passes, the rescore is committed in
`docs/pilot/pilot-report.md`, `/code-review high` has run, and the PR is open. A glossary row for «link
page» is offered to me before it is added.

## Later

- A provider-sitemap step for the 6 deep pages no kommune links to, if the rescore still misses them.
- Row 313: reachable only by following every link; not worth 7,000 fetches.

> Stress-tested 2026-12-04 (skill 963c211): 9 applied, 2 adapted, 3 decided by me (the anchor and host tests stay, the loose front-page tie with a measured fallback, `ownPage` for anchor-only hosts after one read).
