# Glossary

The words Varde uses for its own parts. Use the term in the first column in UI text, docs, issues and new code. The "Also called" column lists other names that still exist in the code, the UI or older docs. They mean the same thing, and I rename them only when that code is touched anyway.

## People

| Term | Meaning | Also called | In code |
|------|---------|-------------|---------|
| **Bruker** | The person who uses Varde to find a service. In English text: user. | Visitor (the domain stories). Never «innbygger». | |

## The site

| Term | Meaning | Also called | In code |
|------|---------|-------------|---------|
| **Service** | One place to turn for help, with its contact details: a kommune office, a helpline, a krisesenter. It is one card in the search results and one detail page. | Resource (code and API), row (seed docs), tjeneste and hjelpetjeneste (Norwegian UI) | `Resource`, `ResourceDto`, `ResourceCard.tsx` |
| **Kommune** | A Norwegian municipality. English docs keep the Norwegian word. | Municipality (API, types and the English UI), place (the search field, which also takes a fylke or a tettsted) | `MunicipalityDto`, `web/data/places.json`, `PlaceField.tsx` |
| **Town** | A tettsted from Statistisk sentralbyrå's list, or a well-known place that list leaves out. In the search it counts as its kommune, so «dokka» finds what «nordre land» finds. | Tettsted (Norwegian), alias (the Sted field's name for it) | `web/data/towns.json`, `web/data/extra-towns.json`, `web/data/aliases.json`, `npm run towns` |
| **National service** | A service that covers the whole country. | Nasjonal tjeneste, and the badge «Nasjonal» | `isNational` |
| **Acute strip** | The bar above every page with the four emergency numbers. They are constants, so the strip renders before any data loads. | Nødnumre and Emergency numbers (its label in the UI) | `AcuteStrip.tsx`, `web/src/services/emergency.ts` |
| **Acute line** | A service for an ongoing emergency: legevakt, krisesentre, barnevernvakter. A support line that is open day and night is not one. An acute line sits in the Nødtjenester category, shows the Akutt badge and is re-verified every three months. | Nødtjenester and Emergency services (the category), Akutt and Emergency (the badge) | category slug `nodtjenester`, `badge.akutt` |
| **Lavterskel** | A badge on a service, in any category, that needs no referral and no vedtak. The service's own source has to say so. | No referral (the English badge), low threshold (code) | `isLowThreshold`, `lowThreshold` in the curated files, `pipeline/src/gates/lavterskel.ts` |
| **Lavterskeltilbud** | A category: meeting places and activity providers in a kommune. Treatment, case work and outreach stay in their own categories and get the Lavterskel badge instead. | Drop-in and activities (the English UI) | category slug `lavterskeltilbud` |
| **Sist bekreftet** | The date of the last check that re-read every field of a service against its source. No other change moves it. | Last verified (the English UI) | `lastVerified`, `LastVerified` |

## The data

| Term | Meaning | Also called | In code |
|------|---------|-------------|---------|
| **Seed row** | A service I researched and entered by hand, with its row number in `docs/seed-data.md`. The live site is built from these. | Row, "row 18" | `api/Varde.Data/Seed/SeedData.cs` |
| **Curated file** | My file, one per kommune: which units are in, their categories and provider type, the Lavterskel decision, Varde's own descriptions and my review answers. | | `data/curated/<number>-<slug>.json`, `CuratedUnit` |
| **Lock file** | The pipeline's file, one per kommune: every value with its source URL, its evidence, when it was fetched and verified, and the result of each gate. Never edited by hand. | Lock | `data/lock/<number>.json`, `LockFile` |
| **Answer key** | The services of the live site, frozen as the answers the pipeline is scored against. | Freeze (the act of making one) | `pipeline/test/answer-key.json`, `npm run key:freeze` |

## The pipeline

| Term | Meaning | Also called | In code |
|------|---------|-------------|---------|
| **Unit** | One candidate service in the pipeline, known by its Brreg org number, or by a Kartverket address id and a name slug when it has none. A service page with neither is known by its own URL, when it has its own contact details or a known category. A unit is what the pipeline found. A service is what the bruker sees. | Enhet (Brreg's word) | `UnitId`, ids of the form `org:…`, `adr:…` and `url:…` |
| **Link page** | A provider page found because a kommune's own page links to it with a unit's name. | | `from: "link"`, `linkedUnits`, `npm run links` |
| **Gate** | One of the five checks `verify` runs on every value: source, grounding, validity, agreement and safety. A gate passes the value, sends it to review or drops it. | The five gates, verification gates | `GATES` in `pipeline/src/gates/run.ts` |
| **Review item** | A value or an "include this unit?" question that the gates could not settle. I answer it in the terminal, and the answer is saved in the curated file. | Open item | `npm run review`, `ReviewDecision` |
| **Pilot** | The 47 kommuner of the first full run: Oslo and the 46 in Innlandet. Its committed result is the baseline. | Pilot run | `PILOT` in `pipeline/src/pilot/list.ts`, `--only pilot` |
| **The seven** | The seven pilot kommuner whose robots.txt blocks ClaudeBot. No AI session reads their pages, their lock files or the pilot report. | Blocked kommuner, read-yourself (the heading in `sweep`) | `CLAUDEBOT_BLOCKED` |
