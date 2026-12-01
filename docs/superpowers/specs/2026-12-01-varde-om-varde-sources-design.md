# Varde: Om Varde sources, VardeBot and the Art. 14 notice

Date: 01.12.2026. This is the "Om Varde text" part of the UI follow-up in the national data
design (`2026-10-28-varde-national-data-design.md` on `docs/national-data-spec`, "Delivery").
That design says the follow-up ships before the first pipeline row goes live, because the
Art. 14 notice and the credit lines must be there from the first published value. Where this
spec and that one disagree on the Om Varde page, this one wins.

## Purpose

Varde will publish data it did not collect from the people and bodies it describes: register
data under open licenses, catalog data I have permission for, and a few managers' phone numbers
that kommuner publish. Om Varde has to say where that data comes from, credit the sources the way
their licenses and permissions ask, explain the crawler that reads the pages, and tell the
managers what Varde holds about them and how to get it removed.

The public repository already holds this data in the pilot lock files, and `data/README.md`
covers it for the repository. This change puts the same facts on the site, in nb and en.

## Decisions (brainstorm 01.12.2026)

1. **Three parts:** a «Kilder og lisenser» section, a «VardeBot» section, and the Art. 14
   notice as a subsection of «Personvern». VardeBot is in because the pipeline's user agent is
   `VardeBot/1.0 (+https://varde.pages.dev/om)` and the national design promises that Om Varde
   explains it.
2. **The history tip stays separate.** The paused «Slett historikk» section
   (`#slett-historikk`) gets its own spec later. Its browser steps date from 16.10.2026 and need
   a fresh check, and its copy is not approved.
3. **All six credit lines ship now**, before any pipeline row is on the site. The intro says
   Varde uses these sources to find and check services, which is already true. Kirkens Bymisjon's
   condition (the credit shows before their data does) is met early, and the go-live PR adds
   nothing to Om Varde.
4. **Om Varde renders `data/credits.json` directly.** The publish gate reads the same file, so
   the page and the gate cannot drift. The file holds one `line` per source, so the lines are
   in Norwegian on the English page too. The list is marked `lang="nb"`, and the English intro
   says the lines are in Norwegian.
5. **The notice gives the «Meld feil» address** (`REPORT_ADDRESS`), like the current
   «Personvern» text. `data/README.md` keeps my dev address for the repository.
6. **US spelling in the English about text:** "MIT licence" becomes "MIT license" and "Crisis
   centres" becomes "Crisis centers", in the same change, since the about text date moves anyway.
7. **US spelling in `data/README.md` (spec review 01.12.2026):** the heading "Sources and
   licences" becomes "Sources and licenses", and its table's "Licence" column becomes "License",
   in the same change.
8. **The notice names the hosts (spec review 01.12.2026):** a «Lagring / Storage» row names
   Cloudflare (the site) and GitHub (the code and data files) as US companies and gives the
   transfer basis, the EU-US Data Privacy Framework. GDPR Art. 4(9) counts processors as
   recipients, and the EDPB transparency guidelines (WP260 rev.01) make named recipients the
   default for Art. 14(1)(e). Art. 14(1)(f) asks for the transfer basis. The Commission's adequacy
   decision (EU) 2023/1795 applies in Norway through the EEA. Both companies are on the DPF list
   (https://www.dataprivacyframework.gov/participant/6174 for GitHub,
   https://www.dataprivacyframework.gov/participant/5666 for Cloudflare), checked again before
   the PR.
9. **The privacy text covers privacy emails (plan review 01.12.2026):** `REPORT_ADDRESS` now
   takes privacy requests and VardeBot opt-outs too, so the email sentences in
   `about.privacyBody` name all three reasons to write, not only errors. The rest of that text
   stays as it is. Copy under "Personvern: Når du bruker Varde".

## Page order

Unchanged sections keep their text, ids and order. New and changed parts are marked.

1. Hva Varde er / What Varde is
2. Hva Varde ikke er / What Varde is not
3. Hvor opplysningene kommer fra / Where the information comes from (en: "centres" fixed)
4. **New:** Kilder og lisenser / Sources and licenses, `id="kilder-og-lisenser"`
5. **New:** VardeBot, `id="vardebot"`
6. Ansvar / Liability
7. Meld feil / Report an error, `id="meld-feil"`
8. **Changed:** Personvern / Privacy, `id="about-privacy"`, now with two h3 subsections:
   - Når du bruker Varde / When you use Varde: today's `about.privacyBody`, with its email
     sentences widened (decision 9)
   - **New:** Telefonnumre til ledere / Managers' phone numbers, `id="personvern-ledere"`
9. Kildekode / Source code (en: "licence" fixed)
10. "Teksten ble sist endret …" / "This text was last changed …"

The anchor ids are Norwegian in both languages, as `meld-feil` is.

## Copy

Final copy as approved on the rendered page, with the stress test's changes to the notice
(source, retention, rights and removal rows) and to the English VardeBot link wording. `{address}` is `REPORT_ADDRESS`, rendered as
`<strong className="select-all">` like the «Meld feil» section. Links open in the same tab with
`rel="noopener noreferrer"`, like the GitHub link.

### Kilder og lisenser

**nb**

> Varde bruker disse kildene til å finne og sjekke tjenester. Opplysninger fra kommunenes og
> tjenestenes egne nettsider har lenken til kilden ved siden av seg, på hver tjeneste.
>
> *(the list from `data/credits.json`)*
>
> Lisensene: [Norsk lisens for offentlige data (NLOD) 2.0] og [Creative Commons Navngivelse 4.0
> (CC BY 4.0)].
>
> Opplysningene fra registrene er endret av meg: jeg slår sammen adresselinjer til én, skriver
> nettadresser som https-lenker og tar bare med enhetene og feltene Varde bruker.

**en**

> Varde uses these sources to find and check services. Details from the kommuner's and services'
> own websites have a link to their source beside them, on each service. The credit lines are in
> Norwegian.
>
> *(the list from `data/credits.json`)*
>
> The licenses: [Norwegian Licence for Open Government Data (NLOD) 2.0] and [Creative Commons
> Attribution 4.0 (CC BY 4.0)].
>
> I have changed the register data: I join address lines into one, write web addresses as https
> links, and keep only the units and fields Varde uses.

"Licence" in the NLOD link is the license's own English name and stays as it is.

| Link | nb | en |
|---|---|---|
| NLOD 2.0 | https://data.norge.no/nlod/no/2.0 | https://data.norge.no/nlod/en/2.0 |
| CC BY 4.0 | https://creativecommons.org/licenses/by/4.0/deed.no | https://creativecommons.org/licenses/by/4.0/deed.en |

### The credit lines (`data/credits.json`)

Six entries, in this order. `hosts` are the hosts the gate owes a line for
(`REGISTER_SOURCES` in `pipeline/src/sources/registers.ts`, `FIXED_HOSTS` in
`pipeline/src/sources/hosts.ts`). The link text on the page is the link's host without `www.`.

| # | `line` | `link` | `hosts` |
|---|---|---|---|
| 1 | Inneholder data under Norsk lisens for offentlige data (NLOD) tilgjengeliggjort av Brønnøysundregistrene. | https://data.brreg.no/enhetsregisteret/api/dokumentasjon/no/index.html | `data.brreg.no` |
| 2 | Adresser: ©Kartverket (CC BY 4.0). | https://www.kartverket.no/ | `api.kartverket.no` |
| 3 | Kommunenumre og kommunenavn: Statistisk sentralbyrå (SSB), CC BY 4.0. | https://www.ssb.no/ | `data.ssb.no` |
| 4 | Oversikt over legevakter i Norge, NKLM (NORCE), per 01.01.2026 | https://nklm.norceresearch.no/prosjekter/nasjonalt-legevaktregister | `nklm.norceresearch.no` |
| 5 | Opplysninger om Nav-kontorene kommer fra Navs egne sider på nav.no. | https://www.nav.no/finn-nav-kontor | `www.nav.no` |
| 6 | Opplysninger om Kirkens Bymisjons tilbud kommer fra nettsiden deres, kirkensbymisjon.no. | https://kirkensbymisjon.no/ | `kirkensbymisjon.no` |

Line 4 is NKLM's wording exactly as the permission gives it, so it has no closing period.

Where each line comes from (all pages read 01.12.2026):

- **Brønnøysundregistrene:** the Enhetsregisteret API documentation names "License: Norsk lisens
  for offentlige data (NLOD)" and no wording of its own. NLOD 2.0 point 5 gives the wording for
  that case, asks for a link to the license and to the source where practical, says that changes
  must be marked, and names an "Om" page as a fine place. Sources: the API docs page above,
  https://data.norge.no/nlod/no/2.0.
- **Kartverket:** "Kartverkets gratisprodukt er lisensierte etter Creative Commons Navngivelse
  4.0", credited as «©Kartverket», with a link to their website where possible. The address API
  (version 1.2.0) names no license of its own. Source:
  https://www.kartverket.no/api-og-data/vilkar-for-bruk.
- **SSB, KLASS:** the KLASS API guide, section 1.9: "We use Creative Commons Attribution 4.0
  International (CC BY 4.0)". SSB's license page asks to name "Statistisk sentralbyrå eller SSB,
  og helst med lenke til ssb.no", to link the license, and to say whether changes were made.
  Sources: https://data.ssb.no/api/klass/v1/api-guide.html, https://www.ssb.no/diverse/lisens.
- **NKLM:** the permission of 05.11.2026 and its credit line, recorded in
  `docs/licence-requests/README.md`.
- **Nav:** the permission of 06.11.2026 names no license. The request promised Nav a credit under
  «Kilder og lisenser» (`docs/licence-requests/README.md`).
- **Kirkens Bymisjon:** the permission of 20.11.2026, on the condition that Varde shows the
  information comes from their website and keeps to information about the tilbud
  (`docs/licence-requests/README.md`). Every value also keeps its own source link, which the
  service pages already do.

The kommuner's and providers' own pages get no line: their source link sits beside each value
(`data/README.md`, "Sources and licenses").

### VardeBot

**nb**

> VardeBot er programmet Varde bruker til å lese offentlige nettsider fra kommuner og tjenester,
> så opplysningene kan sjekkes mot kilden. Den oppgir navnet sitt, VardeBot/1.0, med lenke hit.
>
> Den følger robots.txt, venter minst fem sekunder mellom hver side den henter fra samme
> nettsted, og venter lenger hvis nettstedet ber om det. Den kjører ikke JavaScript og sender
> ingen sidetekst til en KI-tjeneste. Hele sider blir aldri publisert: Varde tar bare vare på
> korte sitater som viser hvor hver opplysning står.
>
> Vil du ikke at VardeBot skal lese nettstedet ditt, legg inn dette i robots.txt, eller skriv til
> {address}:

**en**

> VardeBot is the program Varde uses to read public web pages from kommuner and services, so the
> details can be checked against their source. It gives its name, VardeBot/1.0, with a link to
> Om Varde.
>
> It follows robots.txt, waits at least five seconds between pages from the same website, and
> waits longer if the site asks. It runs no JavaScript and sends no page text to an AI service.
> Whole pages are never published: Varde keeps only short quotes that show where each detail is
> written.
>
> To keep VardeBot off your website, add this to robots.txt, or write to {address}:

Both end with the same code block, `lang="en"`:

```
User-agent: VardeBot
Disallow: /
```

What backs each claim, checked 01.12.2026:

- Name and link: `USER_AGENT` in `pipeline/src/net/types.ts`.
- Five-second floor, a longer `Crawl-delay` wins: `FLOOR_MS` and its comment in the same file.
  The one faster pace, `PACE_MS` for Kartverket's address API (one request a second), is an API,
  not a website's pages, so the sentence holds;
  `pipeline/src/net/robots.ts` reads VardeBot's own group first, then the one for everyone.
- No JavaScript, no AI service: the pipeline's dependencies are cheerio, fflate, tldts and zod,
  with no browser engine and no AI client (`pipeline/package.json`). Extraction is rules only
  (national design, "PR 3").
- Whole pages never published: the raw page cache is never committed (`data/README.md`). The
  lock files keep short quotes as evidence.

### Personvern: Når du bruker Varde

Only the last two sentences of `about.privacyBody` change. The rest of the text stays.

**nb**, today:

> Sender du meg en e-post om en feil, ser jeg e-postadressen din. Jeg bruker den bare til å rette
> feilen og svare deg, deler den aldri, og sletter e-posten når saken er ferdig.

**nb**, new:

> Sender du meg en e-post om en feil, om personopplysninger eller om VardeBot, ser jeg
> e-postadressen din. Jeg bruker den bare til å følge opp saken og svare deg, deler den aldri, og
> sletter e-posten når saken er ferdig.

**en**, today:

> If you email me about an error, I see your email address. I use it only to fix the error and
> reply to you, never share it, and delete the email when the matter is closed.

**en**, new:

> If you email me about an error, about personal data or about VardeBot, I see your email
> address. I use it only to deal with the matter and reply to you, never share it, and delete the
> email when the matter is closed.

The address is a Proton Pass alias (`passmail.com`), so these emails stay with a Swiss provider
and need no storage row of their own.

### Personvern: Telefonnumre til ledere

**nb**

> Noen tjenester oppgir bare en leders telefonnummer som kontakt. Da viser Varde nummeret med
> rollen, for eksempel «avdelingsleder», aldri navnet. Det er den eneste personopplysningen Varde
> henter om andre.
>
> Navn som står på kildesidene, tas ut av sitatene før de lagres. Finner du et navn likevel, skriv
> til meg, så fjerner jeg det.

| Ansvarlig | Malin Fossum, {address}. |
|---|---|
| Formål | At brukere skal kunne nå tjenesten som kan hjelpe dem. |
| Rettslig grunnlag | Berettiget interesse (personvernforordningen artikkel 6 nr. 1 bokstav f). Nummeret er det kommunen eller tjenesten selv oppgir for at folk skal nå tjenesten. |
| Kilde | Kommunens eller tjenestens egen nettside. Lenken står ved siden av nummeret. |
| Hvem ser det | Alle. Varde og datafilene på GitHub er offentlige. |
| Lagring | Nettsiden ligger hos Cloudflare, og koden og datafilene hos GitHub. Begge er amerikanske selskaper. Overføringen til USA bygger på EU-kommisjonens beslutning om at Data Privacy Framework gir godt nok vern, og begge selskapene er med i det. |
| Hvor lenge | Så lenge kommunen eller tjenesten oppgir nummeret, og senest en måned etter at de fjerner det. |
| Rettighetene dine | Du kan be om innsyn, retting, sletting og begrensning av behandlingen. Du kan også klage til [Datatilsynet](https://www.datatilsynet.no/). |
| Protestere | Du kan når som helst protestere mot at nummeret ditt står i Varde (artikkel 21). Skriv til {address}. |
| Fjerning | Skriv til {address}. Jeg tar nummeret ut av Varde og av alle senere kjøringer. Eldre versjoner av nettsiden og historikken på GitHub beholder det til jeg sletter dem, og det gjør jeg hvis du ber om det. Kopier andre har tatt, kan jeg ikke fjerne. |

**en**

> Some services give only a manager's phone number as their contact. Varde then shows the number
> with the role, such as «avdelingsleder», never the name. It is the only personal data Varde
> collects about anyone else.
>
> Names on the source pages are taken out of the quotes before they are stored. If you still find
> a name, write to me and I will remove it.

| Controller | Malin Fossum, {address}. |
|---|---|
| Purpose | So users can reach the service that can help them. |
| Legal basis | Legitimate interest (GDPR Article 6(1)(f)). The number is the one the kommune or the service itself gives so people can reach the service. |
| Source | The kommune's or the service's own website, linked beside the number. |
| Who can see it | Everyone. Varde and its data files on GitHub are public. |
| Storage | The site is hosted by Cloudflare, and the code and data files by GitHub. Both are US companies. The transfer to the US rests on the European Commission's decision that the Data Privacy Framework gives adequate protection, and both companies take part in it. |
| How long | As long as the kommune or the service gives the number, and at most a month after they remove it. |
| Your rights | You can ask to see, correct or erase it, or to restrict how it is used. You can also complain to [Datatilsynet](https://www.datatilsynet.no/en/), the Norwegian Data Protection Authority. |
| Object | You can object to your number being in Varde at any time (Article 21). Write to {address}. |
| Removal | Write to {address}. I take the number out of Varde and out of every later run. Older versions of the site and the GitHub history keep it until I delete them, which I do if you ask. I cannot remove copies others have made. |

The facts come from `data/README.md`, "Personal data (Art. 14 notice)", which I wrote for the
repository. Four things are new here, and `data/README.md` gets them in the same change:

- **Source:** a role number can come from a service's own site, not only a kommune's.
  `pipeline/src/extract/fields/phone.ts` accepts a role number on any site (only the
  Sentralbord rank checks `onKommuneSite`), and `pipeline/src/text/roleWords.ts` has «daglig
  leder» from a frivilligsentral's contact block.
- **Retention bound:** "at most a month after" is the national design's bound ("Phone order",
  rank 2), which rests on the monthly quote check (go-live check 6).
- **Rights:** restriction (Art. 18) is named, objection (Art. 21(4)) has its own row, and the
  controller row carries the contact address (Art. 14(1)(a)).
- **Storage:** the hosts and the transfer basis (Art. 14(1)(e) and (f)), decision 8.

**Removal steps** (written as a runbook in `data/README.md`, under the notice): rebuild without
the value; delete older Cloudflare Pages deployments that hold it
(`wrangler pages deployment delete`), since each stays reachable at its own `*.varde.pages.dev`
URL; rewrite the Git history; ask GitHub Support to purge cached views and pull request refs; edit
any PR body that quotes it.

**Email opt-outs from VardeBot** are honored when they come from the site's own domain, or are
confirmed by a reply from an address on that site. Otherwise I point the sender to the
robots.txt lines. The rule goes in `data/README.md` beside the notice.

### Meta description

`about.description` names the new parts:

- nb: «Hva Varde er og ikke er, hvor opplysningene kommer fra, kilder og lisenser, ansvar,
  personvern og hvordan du melder feil.»
- en: "What Varde is and is not, where the information comes from, sources and licenses,
  liability, privacy and how to report an error."

## Layout

Mobile-first from 320 px. The page stays one reading column (`max-w-prose`), as it is today, at
every width. Text pages don't get extra columns.

- **Credit list:** a `<ul lang="nb">` with no bullets, a 1 px `--border` line above the list and
  below each item. Each item is the line as text, then its link on its own row, a 44 px target
  (`inline-flex min-h-11 min-w-11 items-center`: the page's pattern plus a minimum width, since
  `ssb.no` and `nav.no` are short). If the file holds no
  lines, the whole «Kilder og lisenser» section is left out, heading included, so no intro points
  at an empty list.
- **Code block:** `<pre>` on `--surface` with a `--border` outline, monospace 14 px,
  `white-space: pre-wrap` and `overflow-wrap: anywhere`, never a scroll box. At 200 % text
  "User-agent: VardeBot" is wider than the 320 px column, so it wraps. A soft wrap is not copied,
  so the copied text stays valid robots.txt.
- **Notice details:** a `<dl>`, one `<div>` per pair, stacked at every width. The `<dt>` is set
  apart from its value: 14 px, weight 600, `--muted`. The `<dd>` is body text.
- **Subheadings:** `<h3>`, 18 px, weight 600, Figtree, so they read below the Fraunces h2s.
- Colors only from `tokens.css`, so dark and light both hold, and the token contrast tests still
  cover every text color.

## How the page and the gate stay in step

- `AboutPage.tsx` imports `../../../data/credits.json` at build time and renders its `credits`
  array in file order. There is one list, and the gate (`pipeline/src/check/credits.ts`) reads
  the same one.
- The file's schema stays in `pipeline/` (`CreditsFile`). `npm run data:check` runs on every PR
  in CI and rejects a broken file, so the web side trusts the shape and declares a matching type
  without validating it again.
- The rule in `credits.ts` ("a line goes in only when Om Varde renders it") holds by
  construction: any line in the file is on the page after the next deploy, and Deploy Web runs on
  every push to `main`.
- **The address is load-bearing.** `REPORT_ADDRESS` now carries privacy requests and VardeBot
  opt-outs. The comment in `web/src/services/contactActions.ts` that says the alias can be switched
  off gains: it is replaced, never just switched off.
- **The "last changed" date covers the credit lines.** The about text hash in
  `tests/about.test.tsx` also takes each entry's `line` and `link`, in file order (not `hosts`,
  which the page never shows). Every visible string and URL of the new sections, the license,
  Datatilsynet and robots.txt text included, lives in `about.*` keys, so the pin covers it. A later PR that adds or changes a line
  fails the web tests until `ABOUT_UPDATED` and `ABOUT_TEXT_PIN` move, so the date on the page
  stays true.
- The dev server likely needs no change: Vite checks `server.fs.allow` for served files, not for a
  JSON import from an allowed module (`fs.strict` is not `"extended"`). First try `npm run dev`
  on `/om` with no config change. Only if it fails, set
  `allow: [searchForWorkspaceRoot(process.cwd()), "../data/credits.json"]`. A bare list would
  replace the default and lock `web/` out.

## Files

- `web/src/components/AboutPage.tsx`: the two new sections, the Personvern subsections, the
  credits import. If the file grows past about 200 lines, the credit list moves to its own
  `CreditList.tsx`.
- `web/src/i18n/nb.json`, `en.json`: the new `about.*` keys, the new description, and the two
  US-spelling fixes. Both files keep the same keys (`tests/i18n.test.tsx`).
- `web/vite.config.ts`: only if the dev server needs it (see above).
- `web/src/services/contactActions.ts`: the alias comment.
- `web/tests/about.test.tsx`: the section list, new tests, and the pin with `ABOUT_UPDATED` set to
  the build day.
- `data/credits.json`: the six entries. This is the one file outside `web/`. It is not a lock
  file, and the pipeline code doesn't change.
- `data/README.md`: the paragraph that says the file is empty until the section ships becomes
  past tense; the KLASS "confirm" gets the SSB source above (the quotation-right "confirm",
  åndsverkloven § 29, stays open); the Brreg link becomes the `dokumentasjon/no` URL; the notice
  gets the four changes, the removal runbook and the opt-out rule above. The heading becomes
  "Sources and licenses" and the "Licence" column "License" (decision 7).
- `docs/licence-requests/README.md`: "That section does not exist yet" becomes a note that the
  section shipped, with the PR number.

## Testing

- `about.test.tsx`: the h2 list in both languages becomes Hva Varde er, Hva Varde ikke er, Hvor
  opplysningene kommer fra, Kilder og lisenser, VardeBot, Ansvar, Meld feil, Personvern, Kildekode
  (en: Sources and licenses, VardeBot, Privacy).
- **Credits render from the file:** for every entry in `data/credits.json`, the page shows its
  `line` exactly and a link with its `link` as `href`, in file order. The list has `lang="nb"` on
  both language pages.
- **License links:** the nb page links the nb NLOD and CC BY pages, the en page the en ones.
- **Notice:** the Personvern section has the two h3s, the `dl` has ten pairs, and the
  controller, objection and removal pairs show `REPORT_ADDRESS`.
- **Empty file:** with an empty `credits` array stubbed, there is no `#kilder-og-lisenser`.
- **Pin scope:** a fixture copy of `credits.json` that changes only `hosts` gives the same hash.
- **Pin:** the hash covers `about.*` in both languages and each credit's `line` and `link`.
- The axe test already covers `/om` and runs as it is. The e2e reflow check covers the page at
  320 px. Before the PR I measure `/om` at 320, 768, 1024, 1280, 1600 and 1920 px in both themes:
  nothing clipped, every link at least 44 by 44 px, the code block inside the column. The 200 %
  text reflow check for `/om` asserts `pre.scrollWidth <= pre.clientWidth`.
- `npm run dev` serves `/om`, `/` and a page with icons with no 403.
- `npm test` and the full `npm run e2e` pass before the PR. In `pipeline/`,
  `npm run data:check` passes with the new `credits.json`.

## Out of scope

- The history tip («Slett historikk»), its own spec.
- The rest of the UI follow-up: provider type badge and filter, the frivillige page, the header
  link, the AI label on descriptions.
- Pointing `USER_AGENT` at `/om#vardebot`. That is a `pipeline/` change, and `/om` already finds
  the section.
- English credit lines. They would need a second field in the `CreditsFile` schema in
  `pipeline/`.

## Go-live checks (before the first pipeline row publishes)

These are true today and must stay true, or change in the PR that would break them:

1. **«Hvor opplysningene kommer fra» says every entry is checked every six months.** The national
   design re-verifies ordinary fields after 12 months. The sentence changes before the first
   pipeline row publishes, or the pipeline adopts six months.
2. **The notice says Varde shows the role beside a manager's number.** The UI that renders
   pipeline rows must show it, and review never accepts a rank-2 number without a role label
   (`LOST_TO_NAME` in `phone.ts` sends such a number to review with no role).
3. **The VardeBot section says no page text goes to an AI service.** If the AI fallback (national
   design, decision 9) lands, this text changes in the same PR.
4. **NKLM's line is dated 01.01.2026.** A new NKLM edition needs its permission recorded, then a
   new line in `credits.json`, which the pin then forces into a new about date.
5. **Kirkens Bymisjon's conditions** hold only while every one of their values keeps its source
   link and Varde keeps to their tilbud.
6. **The notice promises removal at most a month after a number leaves its page.** The monthly
   quote check runs on a schedule (national design, "Schedule", PR 5) before the first row
   publishes, or the copy changes.
7. **The «Lagring» row names Cloudflare and GitHub under the Data Privacy Framework.** Both
   must still be on the DPF list, their data processing terms must still apply, and the adequacy
   decision must still stand. If any of that changes, or Varde moves host, the row changes in the
   same PR.
8. **The notice promises a removed number stays out of every later run.** A value-free
   suppression (one that never writes the number into a committed file; a curated `reject`
   stores `value`) ships before the first row publishes, or the Removal and Object copy changes.
   Plan stress test, 01.12.2026.

These checks are copied into the national design's "Delivery" section, so the go-live PR finds
them where it looks. The national design lives on `docs/national-data-spec`, not on `main`, so
the copy is its own commit on that branch, and the build PR links it.

> Stress-tested 2026-12-01 (skill 264e9f0): 12 applied, 2 adapted, 0 decided by me.
