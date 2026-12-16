# Varde: split Om Varde into three pages

Date: 2026-12-16. Scope: `web/`, plus the user agent string in `pipeline/src/net/` and its
README line. The footer redesign has its own spec (`docs/footer-spec`) and is out of scope here,
apart from one interim footer change. The site-wide cleanup is its own brainstorm, after this.

## Purpose

The Om Varde page has grown to ten sections in one column, all with the same heading style,
about 6600 px tall at 375 px. Three readers share it and their sections are interleaved:
people looking for help, people who run a service or a website, and the legal fine print. It
reads as if sections were added at random, because they were.

I split it into three short pages, one per reader, and give them more air and a side nav on
wide screens. Then the history guide gets a home on the privacy page.

Success: each reader finds their part without scrolling past the others. Every existing link
into the page keeps working. Each page says when its own text last changed.

## Decisions locked in the brainstorm (15.12.2026 and 16.12.2026)

1. **Three pages, not tabs or one regrouped page.** Text hidden behind tabs fails Ctrl+F and
   skimming, needs code for anchors, and four or five tab labels don't fit at 320 px. One
   regrouped page fixes the order but not the length.
2. **Content map** (section 1 of the brainstorm):
   - `/om` «Om Varde og ansvar»: Hva Varde er; Hva Varde ikke er; Hvor opplysningene kommer
     fra, ending in a link «Se alle kilder og lisenser» to `/kilder`; Meld feil (`#meld-feil`
     kept); Ansvar. A small line at the bottom: «Har VardeBot besøkt nettstedet ditt? Les om
     VardeBot», linking `/kilder#vardebot`.
   - `/personvern` «Personvern»: Når du bruker Varde; Slik sletter du historikken
     (`#slett-historikk`, second PR); Telefonnumre til ledere (the legal notice, last).
   - `/kilder` «Kilder og lisenser»: the source list and licenses directly under the h1 (an h2
     would repeat the page name); VardeBot (`#vardebot`); Kildekode.
   - English pages at `/en/om`, `/en/personvern` and `/en/kilder`, the same pattern as today's
     `/en/om`.
3. **Look** (section 2): more air, a side nav from 1024 px, one column below it. Detail under
   Layout.
4. **History guide** (section 3): the second section on `/personvern`, shipped as its own PR
   after the split. Detail under The history guide.
5. **Guards** (section 4): one text-key prefix per page, one date and one hash pin per page.
   Detail under Tests.
6. **No forwarding for old anchors.** Only `#meld-feil` is linked from anywhere (the footer),
   and it stays on `/om`. `#kilder-og-lisenser`, `#vardebot` and `#personvern-ledere` on `/om`
   are linked from nowhere in the repo; a visitor with an old bookmark lands at the top of
   `/om`, which links both new pages.

## Routes and pages

| Path | Route kind | Component | Prerender chunk |
|---|---|---|---|
| `/om`, `/en/om` | `about` | `AboutPage.tsx` (slimmed) | `about` |
| `/personvern`, `/en/personvern` | `privacy` | `PrivacyPage.tsx` (new) | `privacy` |
| `/kilder`, `/en/kilder` | `sources` | `SourcesPage.tsx` (new) | `sources` |

- `web/src/services/urlState.ts`: two new route kinds, parsed and printed both ways.
  `switchLangPath` then works for the new pages with no extra code.
- `web/src/App.tsx`: each page is its own `lazy()` import, as `AboutPage` is today.
- `web/scripts/prerender.mjs`: two new entries in `CHUNKS` and in the page list, so both
  languages of each page are prerendered, get hreflang and sit in the sitemap. IndexNow picks
  the new pages up from the page-hash manifest with no change.
- **Shared layout:** a new `AboutLayout.tsx` renders `PageHead`, the side nav, the article with
  the h1 (arrival focus as today), the page's sections, and the bottom lines (the page's own
  note, then its date). `displayDate` moves there. The three pages pass their title,
  description, path, date and sections.
- **Parts move with their sections:** `CreditsSection` and `VardeBotSection` to `SourcesPage`,
  `ManagerNotice` to `PrivacyPage`. `ReportAddress` stays shared.

## Text keys and copy

Each page reads its own prefix, so the hash pins (see Tests) can select a page's text by name.

- `about.*` stays for `/om`.
- `privacy.*` (new) takes the privacy strings: `about.privacyBody`, `about.privacyUseHeading`,
  every `about.managers*`, `about.notice*` and `about.datatilsynet*`.
- `sources.*` (new) takes `about.creditsIntro`, `about.creditsLicenses`, `about.nlod*`,
  `about.ccBy*`, `about.creditsChanges`, every `about.bot*` string, `about.sourceHeading` and
  `about.sourceBody`.
- **Dropped:** `about.creditsHeading` (the `/kilder` h1 replaces it) and `about.privacyHeading`
  (`privacy.heading` replaces it).
- **Shared and unpinned:** `about.updated` («Teksten ble sist endret {date}.») serves all three
  pages and stays outside every hash, as today. The side nav uses `footer.label` («Om
  nettstedet») and `footer.about`, plus two new keys the footer redesign will reuse:
  `footer.privacy` and `footer.sources`.

Moved strings keep their text word for word. New copy:

| Key | nb | en |
|---|---|---|
| `about.heading` (changed) | Om Varde og ansvar | About Varde and liability |
| `about.description` (changed) | Hva Varde er og ikke er, hvor opplysningene kommer fra, hvordan du melder feil og hvem som har ansvaret. | What Varde is and is not, where the information comes from, how to report an error and who is responsible. |
| `about.sourcesLink` | Se alle kilder og lisenser | See all sources and licenses |
| `about.botLine` | Har VardeBot besøkt nettstedet ditt? {link} | Has VardeBot visited your website? {link} |
| `about.botLink` | Les om VardeBot | Read about VardeBot |
| `privacy.pageTitle` | Personvern – Varde | Privacy – Varde |
| `privacy.heading` | Personvern | Privacy |
| `privacy.description` (split PR) | Ingen sporing og ingen informasjonskapsler. Hvem som er ansvarlig, og hvordan Varde viser telefonnumre til ledere. | No tracking and no cookies. Who is responsible, and how Varde shows managers' phone numbers. |
| `privacy.description` (guide PR) | Ingen sporing og ingen informasjonskapsler. Slik sletter du historikken i nettleseren, hvem som er ansvarlig, og hvordan Varde viser telefonnumre til ledere. | No tracking and no cookies. How to clear your browser history, who is responsible, and how Varde shows managers' phone numbers. |
| `sources.pageTitle` | Kilder og lisenser – Varde | Sources and licenses – Varde |
| `sources.heading` | Kilder og lisenser | Sources and licenses |
| `sources.description` | Kildene Varde bruker, lisensene deres, programmet VardeBot og hvor du finner kildekoden. | The sources Varde uses, their licenses, the VardeBot program and where to find the source code. |
| `footer.privacy` | Personvern | Privacy |
| `footer.sources` | Kilder og lisenser | Sources and licenses |

`about.pageTitle` keeps «Om Varde og ansvar – Varde».

## Page contents

- **`/om`:** h1, then h2s in this order: Hva Varde er, Hva Varde ikke er, Hvor opplysningene
  kommer fra (with the `/kilder` link as its last paragraph), Meld feil (`#meld-feil`), Ansvar.
  Bottom: the VardeBot line, then the date.
- **`/personvern`:** h1, then h2s: Når du bruker Varde (`#personvern-bruk`), Telefonnumre til
  ledere (`#personvern-ledere`, an h2 now, an h3 today). The guide PR puts Slik sletter du
  historikken (`#slett-historikk`) between them. Bottom: the date.
- **`/kilder`:** h1, then the credits intro, list, licenses and changes note without a heading
  of their own, then h2s: VardeBot (`#vardebot`), Kildekode. Bottom: the date. With no credit
  lines the credits block is left out, as today.

## Layout

Approved from rendered mockups built with the live CSS and real copy, measured at 320, 375,
768, 1024, 1280, 1600 and 1920 px: no horizontal overflow, nothing clipped, every section gap
48 px.

- **Rhythm:** 48 px between sections (today 24), 12 px between paragraphs inside a section
  (today 8), a heading 8 px above its text.
- **Below 1024 px:** one column. Its left edge is the header brand's left edge, so at 768 px the
  text is no longer centered (the article drops `mx-auto`). No in-page nav; the footer links
  the pages.
- **From 1024 px:** a sticky side nav labeled «Om nettstedet» with the three page links, at the
  brand's left edge, 15rem wide, 48 px gap, then the text at most 65ch wide. Each link row is
  44 px tall. The current page has an accent bar, bold text and `aria-current="page"`. No
  section anchors in the nav. The nav sticks just below the header (header height plus 24 px).
- **From 1600 px** (`min-[100rem]:`): the page uses the four card columns. The nav sits in
  column 1 and the text starts at column 2, 16 px gaps. Measured text left edge: 444 px at 1600,
  524 px at 1920, the same as card column 2.
- **Below 1024 px the nav is `display: none`**, so it is out of the accessibility tree, not just
  visually hidden.

Measured page heights (history guide closed):

| | `/om` | `/personvern` | `/kilder` | today's one page |
|---|---|---|---|---|
| 375 px | 1970 | 3127 | 2367 | 5279 |
| 1280 px | 1338 | 2139 | 1755 | |

## Interim footer (split PR)

Until the footer redesign ships, the footer note «Ingen sporing. Ingen informasjonskapsler.»
becomes the link to `/personvern` (`/en/personvern` in English). It is inline, in the accent
color, with 15 px block padding, so each of its two lines is a 44 px target. It carries
`aria-current="page"` on `/personvern`. Measured footer heights stay as today: 265 px at 320
and 375, 245 at 768, 69 from 1024.

A fourth nav link «Personvern» was tried and fails at 1024 px: the row needs 1037 of 992 px and
the footer grows from 69 to 125 px. Until the redesign, `/kilder` is reached through the links
on `/om` and the side nav.

## VardeBot user agent

`pipeline/src/net/types.ts` changes `USER_AGENT` to
`VardeBot/1.0 (+https://varde.pages.dev/kilder#vardebot)`. The same string changes in
`pipeline/README.md` and in the comment in `web/src/components/VardeBotSection.tsx`. It ships in
the split PR: the web deploys on merge, and the pipeline only runs on my machine after that.

## The history guide (second PR)

- The second section on `/personvern`, h2 «Slik sletter du historikken» (en «How to clear your
  history»), id `slett-historikk`, the target of the footer redesign's history link.
- **Copy:** as approved in the prototype, `web/src/components/HistoryTipProto.tsx` at
  `285078b` on `feat/history-guide`, in nb and en. Four browsers: Chrome på Android, Chrome på
  datamaskin, Safari på iPhone, Edge på datamaskin. Firefox is out.
- **Each browser is a closed `<details>`:** a 44 px summary row with a chevron, no motion under
  `prefers-reduced-motion`. The browser name is 18 px, its sublabels 16 px in the muted color
  (the prototype had them the other way round).
- **Find in page opens closed details** in Chrome 97+, Firefox 139+ and Safari 26.2+, so the
  closed blocks don't hide text from Ctrl+F.
- **Source links** open in a new tab with `rel="noopener noreferrer"` and a hidden
  «(åpnes i ny fane)» / "(opens in a new tab)".
- The guide strings are `privacy.*` keys, so this PR moves the `/personvern` date. It also
  swaps `privacy.description` to its guide version.
- Measured `/personvern` heights: 375 px 3127 closed, 3682 with one open, 5257 with all open;
  1280 px 2139, 2574, 3813.

## Tests

The split PR rewrites what the single page had and adds the new paths to the checks that
already run on every page.

1. **Three dates, three pins.** Each page exports its own date constant (`ABOUT_UPDATED`,
   `PRIVACY_UPDATED`, `SOURCES_UPDATED`), and its test file pins a hash plus that date. The
   hash covers the page's prefix in both languages (minus `about.updated`), plus
   `REPORT_ADDRESS` on all three (each page shows it), plus each credit's line and link on
   `/kilder`. A new key falls under the right date by its prefix. On split day all three dates
   are the merge day.
2. **Page content.** `web/tests/about.test.tsx` becomes `about.test.tsx`, `privacy.test.tsx`
   and `sources.test.tsx`. Each checks its h2 order in nb and en and its ids. Today's checks
   move with their sections: the robots.txt lines, the mailto subject, the credits order and
   their `lang="nb"`, the license deeds per language, the managers' notice with its 10 pairs.
   New: the `/kilder` link on `/om`, the VardeBot line linking `/kilder#vardebot`, and both on
   the `/en/` paths in English.
3. **Routes and build.** `urlState` tests for the new kinds both ways and in both languages.
   The prerender test expects `personvern.html`, `kilder.html` and their `en/` versions, and
   their sitemap entries.
4. **Side nav.** A unit test: three links in both languages, `aria-current="page"` on the
   current one only. Playwright at 1024, 1280, 1600 and 1920 px: the nav's left edge equals the
   brand's, and from 1600 the text's left edge equals card column 2. At 375 and 768 px the nav
   is not in the accessibility tree. A nav click moves focus to the new page's h1.
5. **Existing checks take the new paths:** axe, hydration (unit and Playwright), reflow and
   installed. The footer unit test checks the note links to `/personvern` and `/en/personvern`.
   The footer Playwright test checks the heights stay 265/245/69 and each note line is 44 px.
6. **VardeBot.** `pipeline/test/networkBoundary.test.ts` pins the new user agent; the `/kilder`
   test pins the `vardebot` id.

The guide PR adds: each `<details>` starts closed, each summary row is at least 44 px, no
transition under reduced motion, every source link has the new-tab attributes and hidden text,
and the `/personvern` pin moves.

## What might break

- **Old bookmarks with an anchor** (`/om#vardebot` and the like) land at the top of `/om`. The
  VardeBot line and the sources link are on that page.
- **Search engines** see `/om` shrink and two new pages appear. IndexNow pings all three on the
  first deploy, and the sitemap lists them.
- **Website owners who read the old user agent** land on `/om`, whose bottom line points them to
  VardeBot.

## Order of work

1. Split PR: routes, three pages, layout, side nav, interim footer, user agent, tests.
2. History guide PR.
3. Footer redesign PR (its own spec on `docs/footer-spec`). Its targets: Om Varde og ansvar
   `/om`, Kilder og lisenser `/kilder`, the Personvern line `/personvern`, Slik sletter du
   historikken `/personvern#slett-historikk`, the flag `/om#meld-feil`. The footer spec needs
   those targets written in before its plan runs.

## Out of scope

- The footer redesign.
- The site-wide cleanup (its own brainstorm, next).
- Forwarding old anchors.
