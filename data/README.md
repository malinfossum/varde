# Data

Service data for the national pipeline (`pipeline/`). Two files per kommune, keyed by its
KLASS number.

- `curated/<number>-<slug>.json` is mine: which units are in, their categories and provider
  type, the Lavterskel decision, Varde's own descriptions, and my review answers.
- `lock/<number>.json` is the pipeline's: every value with its source URL, its evidence (a
  register record id or a verbatim quote), when it was fetched and verified, and the result
  of each gate.

A dropped value keeps only its reason and source URL. No person's name is ever stored.
Raw pages live in `.cache/`, which is never committed. The first files here are the pilot run's
baseline (PR 4, see `docs/pilot/pilot-report.md`); they are scored, not published.

Check the files: `cd pipeline && npm run data:check`.

`credits.json` holds the lines the page «Kilder og lisenser» (`/kilder`) shows, each with the hosts
whose values it credits. `npm run data:check -- --publish` fails while an accepted lock value or
an included curated unit comes from a source that owes a line and has none: the NLOD and CC BY
registers (Kartverket and KLASS through their address ids and kommune numbers), a catalog whose
owner said yes, NKLM for every kommune verify checked against its file (today that is every
kommune), and Nav. The page «Kilder og lisenser» renders this file at build time, so a line here
shows on the site after the next deploy, and a line goes in only when it is ready to show. A new
or changed line also means moving `SOURCES_UPDATED` (`web/src/components/SourcesPage.tsx`) and
`SOURCES_TEXT_PIN` (`web/tests/sources.test.tsx`): the web tests fail until both match.

## Sources and licenses

| Source | What the locks take from it | License | Credit | Link |
|---|---|---|---|---|
| Brønnøysundregistrene, Enhetsregisteret | units, org numbers, the kommune's switchboard number | Norsk lisens for offentlige data (NLOD) | «Inneholder data under Norsk lisens for offentlige data (NLOD) tilgjengeliggjort av Brønnøysundregistrene» (the wording NLOD 2.0 point 5 gives when the licensor names none; Brreg's page names none) | `https://data.brreg.no/enhetsregisteret/api/dokumentasjon/no/index.html`, `https://data.norge.no/nlod/no/2.0` |
| Kartverket, address API | address ids and street names | Creative Commons Attribution 4.0 International (CC BY 4.0) | ©Kartverket, and a link to www.kartverket.no where this is possible (the terms page's general wording; it gives none for addresses in particular) | `https://www.kartverket.no/en/api-and-data/terms-of-use` |
| Statistisk sentralbyrå, KLASS | kommune numbers and names. The website also uses the towns (tettsteder) and their kommuner. | Creative Commons Attribution 4.0 International (CC BY 4.0) | «Kommunenumre, kommunenavn og tettsteder: Statistisk sentralbyrå (SSB), CC BY 4.0.» (SSB's license page asks to name SSB, link ssb.no and the license, and say whether changes were made) | `https://data.ssb.no/api/klass/v1/api-guide.html`, `https://www.ssb.no/diverse/lisens` |
| Kartverket, stedsnavn API | used by the website only: the kommune of the places in `web/data/extra-towns.json` | Creative Commons Attribution 4.0 International (CC BY 4.0) | «Adresser og noen stedsnavn: ©Kartverket (CC BY 4.0).» | `https://www.kartverket.no/en/api-and-data/terms-of-use` |
| Nav, office pages on nav.no | Nav offices' contact details | Nav's own pages; permission 06.11.2026, no license named | «Opplysninger om Nav-kontorene kommer fra Navs egne sider på nav.no.» | `docs/licence-requests/README.md` |
| Kirkens Bymisjon, the tilbud list | facts about Kirkens Bymisjon's own tilbud, such as the website and whether it is lavterskel | permission 20.11.2026, on two conditions: Varde shows that the information comes from their website, and keeps to information about the tilbud | «Opplysninger om Kirkens Bymisjons tilbud kommer fra nettsiden deres, kirkensbymisjon.no.» under «Kilder og lisenser», and the source URL beside each value | `docs/licence-requests/README.md` |
| NKLM (NORCE), legevakt list | legevakt phone and address, as cross-checks | permission 05.11.2026 for the file dated 01.01.2026 | Oversikt over legevakter i Norge, NKLM (NORCE), per 01.01.2026 | `docs/licence-requests/README.md` |
| The kommuner's and providers' own pages | contact details, hours, costs, with a verbatim quote | none named: facts carry no copyright, and the short quotes are kept as evidence with the source named (quotation right, åndsverkloven § 29; confirm) | the source URL beside each value | the source URL beside each value |

The values here are changed from what the sources publish, and the changes are mine: the pipeline
joins address lines into one, writes web addresses as https links, and leaves out units and fields
it does not use.

Permissions and requests: `docs/licence-requests/README.md`.

## Personal data (Art. 14 notice)

The lock files, and the pilot report that quotes them, hold one kind of personal data: a phone
number that a kommune or a service publishes as a unit's contact, when it belongs to a manager.
It is stored with the person's role ("avdelingsleder"), never with their name. Names on the
source pages are redacted from every stored quote before a file is written, and I read a list of
the capitalized words left before each commit. A rule can still miss a name; if you find one,
write to me and I remove it. The page «Personvern» (`/personvern`) gives this notice in nb and en,
with the «Meld feil» address as the contact; this file keeps my dev address for the repository.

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
  Checked 02.12.2026: both are active on the list
  ([GitHub](https://www.dataprivacyframework.gov/participant/6174),
  [Cloudflare](https://www.dataprivacyframework.gov/participant/5666)). Cloudflare's
  [Self-Serve Subscription Agreement](https://www.cloudflare.com/terms/) takes in its
  [Data Processing Addendum](https://www.cloudflare.com/cloudflare-customer-dpa/). GitHub's
  [Data Protection Agreement](https://github.com/customer-terms/github-data-protection-agreement)
  is part of the GitHub Customer Agreement, which covers a legal entity's use. For a personal
  account like Varde's, the
  [Terms of Service](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service)
  and the
  [Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)
  apply, and neither is a processor contract. A processor contract for GitHub (GDPR Art. 28) is
  still open (#174) and must be settled before the first phone number goes live.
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
   Until the pipeline has a value-free suppression (a go-live check in the national data
   design, before the first row publishes), the fallback is `include: false` for that unit.
2. Take it out of `docs/pilot/pilot-report.md` and any other committed doc that quotes lock
   text. Search for it in my own terminal, never in an AI session.
3. Delete older Cloudflare Pages deployments that hold it (`wrangler pages deployment delete`):
   each stays reachable at its own `*.varde.pages.dev` URL.
4. Rewrite the Git history to drop the value.
5. Ask GitHub Support to purge cached views and pull request refs.
6. Edit any PR body that quotes it.

### Working rules

- No lock value, quote or role number is shown in an AI session: scripts that print lock text
  run in my own terminal only, and the seven ClaudeBot-blocking kommuner are checked by
  fingerprint.
- Emails about privacy (requests, objections, removals), to the report address or to my dev
  address, and VardeBot opt-outs are deleted when the matter is closed, like error reports.

### VardeBot opt-outs by email

I honor an email opt-out when it comes from an address on the site's own domain, or when an
address on that site confirms it by reply. Otherwise I point the sender to the robots.txt lines
under «VardeBot» on the page «Kilder og lisenser». An opt-out I honor goes into `OPTED_OUT_HOSTS`
(`pipeline/src/net/optOut.ts`) with the date of the email, never the sender's address. From the
next run the crawler treats that site as `Disallow: /` and never reads its robots.txt or follows
a redirect onto it. The page cache hides every cached page from the site as soon as the entry is
in, so extract, verify and suspect-sites never read one, and the next discover or fetch deletes
the files. After adding an entry I run extract and then a full verify (not `--resume`, which
skips a kommune whose inputs did not move), so the locks drop what came from the site. When pages on another host now redirect onto the site, I run fetch first: only a fresh
crawl sees the new redirect, and fetch then drops the old copies of those pages. A kommune whose
every page sits on such a site, or whose own site opted out and left no page, gets the failure
kind `optedOut`, not `robots` or `noPages`.
