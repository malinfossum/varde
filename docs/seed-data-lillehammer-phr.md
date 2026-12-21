# Seed data: Lillehammer psykisk helse og rus

**Read 21.12.2026.** Every value below was read off the cited page on that day. Times are quoted the way the source printed them (`11.30`, `08:00 - 15:30`). The seed writes them with a colon and an en dash (`11:30–13:00`), so `SeedData.cs` wins for how a time is written.

Lillehammer kommune runs psykisk helse og rus as one tjenesteområde with one intake line, and its avdelinger sit under it. The kommune's site hides the contact details on a single Kontaktinformasjon page. Varde now shows the tjenesteområde as one front door (row 347) with its avdelinger as children. Psykisk helse- og rusteam was missing from Varde entirely, and so were the kriseteam and FACT.

Phone numbers follow the seed's 2026-08-17 grouping rule (`SeedData.cs`, the comment at the top: mobile numbers group as `xxx xx xxx`, digits never change). The kommune prints the intake line as «91 71 33 38», and the seed writes the same digits as `917 13 338`. FACT's page prints «47 65 93 05» and the kommune page «476 59 305»; the seed uses `476 59 305`.

Names, emails and direct numbers of the leaders on the Kontaktinformasjon page are not seeded and not copied here.

## Sources

| Key | Page |
|---|---|
| K | https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/om-psykisk-helse-og-rus/kontaktinformasjon/ |
| H | https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/til-fastleger-og-henvisere/ |
| F | https://www.sykehuset-innlandet.no/avdelinger/dps-lillehammer/fact-sor-gudbrandsdal/ |
| FB | https://www.sykehuset-innlandet.no/behandlinger/fact-fleksibel-aktiv-oppsokende-behandling/ |
| N | https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/om-psykisk-helse-og-rus/vi-flytter-til-nye-lokaler/ |

## New rows

| # | Name | ParentId | Phone | Address | Opening hours | Cost | Categories | Website | Sources | Verified |
|---|---|---|---|---|---|---|---|---|---|---|
| 347 | Psykisk helse og rus, Lillehammer kommune | | 917 13 338 | Industrigata 17, 3. etg., 2619 Lillehammer | Mandag og onsdag 11:30–13:00 | Free | psykisk-helse, rus | K | K, H, N | 2026-12-21 |
| 348 | Psykisk helse- og rusteam, Lillehammer kommune | 347 | 917 13 338 | Industrigata 17, 3. etg., 2619 Lillehammer | Mandag og onsdag 11:30–13:00 | Free | psykisk-helse, rus | K | K, H, N | 2026-12-21 |
| 349 | Psykososialt kriseteam, Lillehammer kommune | 347 | 418 60 170 | | | | psykisk-helse | K | K | 2026-12-21 |
| 350 | FACT Sør-Gudbrandsdal | 347 | 476 59 305 | Anders Sandvigs gate 17, 2609 Lillehammer | Mandag–fredag 08:00–15:30 | | psykisk-helse, rus | F | F, FB, K | 2026-12-21 |

None of the four carries the lavterskel badge. Row 347 is a tjenesteområde, like Hamar's row 13, and its "uten henvisning fra fastlege" line covers the whole area, so by my rule it never earns a unit the badge.

### 347. Psykisk helse og rus, Lillehammer kommune

- Who and what (K): «Vi har tilbud og oppfølging til personer fra 16 år, som har psykisk helse- og/eller rusutfordringer i hverdagen, og pårørende.»
- No referral, cost (K): «Det er kort ventetid og du kan selv ta kontakt uten henvisning fra fastlege. Våre tjenester er gratis.»
- Phone and hours (K): «Telefon: 91 71 33 38» and «Åpningstid på telefon: Mandager og onsdager fra kl. 11.30 til 13.00»
- No SMS (K): «Vi gjør oppmerksom på at vi ikke leser eller besvarer SMS på grunn av personvernhensyn.»
- Contact form (K): the link «Kontaktskjema psykisk helse og rus».
- Intake team (H): «Inntaksteam for psykisk helse og rus avholder ukentlige møter hver tirsdag, hvor henvisninger og henvendelser fra personer som selv tar kontakt gjennomgås, vurderes og fordeles.»
- Address: K prints «Industrigata 17, 3. etasje» for Housing First, Oppfølgingsteamet and Psykisk helse- og rusteam. The moving notice (N, read the same day) prints «Industrigata 17, 3. etasje, 2619 Lillehammer».

### 348. Psykisk helse- og rusteam, Lillehammer kommune

No page describes this team, so its text says only what K and H show.

- Phone, hours, address (K): «Psykisk helse- og rusteam», «91 71 33 38 (mandag, og onsdag fra klokken 11.30-13.00)», «Industrigata 17, 3. etasje». The postcode 2619 comes from N, as for row 347.
- How you reach it (H): the intake team quote under row 347. The team shares the tjenesteområde's number, so the description sends you through intake.

### 349. Psykososialt kriseteam, Lillehammer kommune

- Text (K): «Psykososialt kriseteam (PKT) i kommunen er en tverrfaglig gruppe og gis i hovedsak av ansatte i Rask psykisk helsehjelp. Kriseteamet bistår det ordinære hjelpeapparatet, og aktiveres ved ulykker, særskilte hendelser og brå død. Teamet har ikke vaktberedskap, men svarer så raskt det er mulig.»
- Phone (K): «Telefon: 418 60 170»
- No hours, no address and no cost on K, so those fields are empty.
- The closing sentence «Er det akutt, ring legevakten på 116 117» is my ruling, not a quote: the team has no on-call duty, so the card points to Legevakt (row 3, 116 117).

### 350. FACT Sør-Gudbrandsdal

- Who runs it, who it is for (F): «Kommunene Lillehammer, Gausdal, Øyer, Ringebu, Sør-Fron og Nord-Fron, har sammen med NAV og DPS Lillehammer etablert FACT Sør-Gudbrandsdal. Tilbudet er rettet mot personer over 18 år som lever med alvorlige psykiske lidelser og/eller rusmiddelproblematikk, som har utfordringer med å bruke eksisterende tjenester.»
- Where they meet you (F): «FACT-team vil i hovedsak møte pasienter utenfor kontoret.»
- Phone and hours (F): «47 65 93 05», «Mandag - Fredag 08:00 - 15:30», «Lørdag - Søndag STENGT».
- Address (F): «Anders Sandvigs gate 17», «2609 Lillehammer». K prints «Anders Sandvigsgate. 17, 2626 Lillehammer» (the comma stands for K's line break); the hospital's own page wins.
- Referral (FB): «For å få behandling i FACT-team kreves henvisning fra psykolog eller lege, som oftest fastlegen.»
- Discussed first (FB, the FACT Sør-Gudbrandsdal section): «Personer hjelpeapparatet mener kan være aktuelle for FACT, drøftes først med kommunal rus- og psykisk helsetjeneste og/eller aktuell enhet i DPS»
- Parent: FACT is run by DPS Lillehammer, the six kommuner and Nav, and works with the kommune's teams. K lists it first among the avdelinger, so it sits under row 347 (my ruling, 21.12.2026).
- No cost line on F or FB, so Cost is empty.

## Existing rows moved under 347

Only `ParentId` changed on these rows. Every other field stays as its own seed doc recorded it. K lists each of them as an avdeling.

| # | Name | ParentId |
|---|---|---|
| 15 | Rask psykisk helsehjelp, Lillehammer kommune | 347 |
| 17 | Housing First, Lillehammer kommune | 347 |
| 18 | Oppfølgingsteamet, Lillehammer kommune | 347 |
| 315 | Lavterskeltilbud Storgata 9B | 347 |
| 316 | Lavterskeltilbud Gamlevegen 101 | 347 |

## Noted, not changed

These are errors on the kommune's site. Varde does not copy them.

- K still prints Rask psykisk helsehjelp at «Fåberggata 128». The moving notice says it moved to Industrigata 17 in December, and row 15 keeps that address.
- The moving notice says «I løpet av høsten 2027 flyttet tjenestene», which reads as a typo for 2026: the move started «28. september» and the page is past tense.
- K lists row 315 as «Storgata 9B lavterkseltilbud». Row 315 keeps its correct name, Lavterskeltilbud Storgata 9B.
