# Verification: seed-data-lillehammer-phr.md

**Status: CHECK DONE, 21.12.2026 (Monday).** Independent check of the new rows 347 to 350, the
`ParentId` move of rows 15, 17, 18, 315 and 316, and the "Noted, not changed" list in
`docs/seed-data-lillehammer-phr.md`. It feeds my verification gate; no seed or code reads it.

I fetched every cited page with curl (`-sL -A "Mozilla/5.0"`) and stripped tags locally with
Python (script and style tags removed, HTML unescaped, whitespace collapsed, case ignored). All
five URLs (K, H, F, FB and the moving notice) returned HTTP 200 and declared utf-8, and none
needed the browser pane. Quotes with "..." were checked piece by piece. I compared the doc's values
with `api/Varde.Data/Seed/SeedData.cs` (Resource rows 347 to 350, translations 277 to 284,
ResourceCategory rows) and with the parent table in `docs/seed-data.md` (rows 226 to 233) as exact
strings. I did no replacement research and changed no value. Six checks:

1. Every double-quoted string attributed to a page is on that page, word for word.
2. Every seeded field of rows 347 to 350 (name, phone, address, opening hours nb and en, website,
   email, categories, `IsLowThreshold`, `IsAlwaysOpen`, cost and cost note, descriptions nb and
   en) is supported by the cited page or by a labeled ruling, and the doc table matches
   `SeedData.cs` exactly.
3. The en descriptions say the same as the nb ones and claim nothing the source does not.
4. Rows 15, 17, 18, 315, 316, 348, 349 and 350 have `ParentId = LillehammerPhr` (347) in
   `SeedData.cs`, and the Kontaktinformasjon page lists each kommune avdeling under psykisk helse
   og rus.
5. Each kommune site error in "Noted, not changed" is on the page as described.
6. No private person's name or direct phone number appears in the doc or the new seed rows.

Verdicts: `CONFIRMED`, `MISMATCH`, `UNREACHABLE`, `QUESTION`.

## Verdict table

| # | Name | Verdict | Detail |
|---|------|---------|--------|
| 347 | Psykisk helse og rus, Lillehammer kommune | CONFIRMED | All six K quotes and the H intake quote found word for word. Phone 917 13 338 is K's intake digits regrouped. Hours, Free and the cost note "Våre tjenester er gratis." come from K. The address comes from the moving notice ("Vi flytter til Industrigata 17, 3. etasje, 2619 Lillehammer"), which covers "tjenestene knyttet til psykisk helse og rus". No `ParentId`, no `IsLowThreshold`, no `IsAlwaysOpen`, no email. Categories psykisk-helse and rus. |
| 348 | Psykisk helse- og rusteam, Lillehammer kommune | CONFIRMED | K lists the team under "Kontaktinformasjon til avdelinger" with "91 71 33 38 (mandag, og onsdag fra klokken 11.30-13.00)" and "Industrigata 17, 3. etasje". Free and the age line rest on K's page-wide intro. The intake route is the doc's stated reading of H (see claims below). |
| 349 | Psykososialt kriseteam, Lillehammer kommune | CONFIRMED | The three-sentence K quote and "Telefon: 418 60 170" found. K gives no hours, address or cost; the seed has none. Category psykisk-helse only. The legevakt sentence is labeled "my ruling, not a quote" in the doc, and row 3 (Legevakt) has 116 117 in the seed. |
| 350 | FACT Sør-Gudbrandsdal | CONFIRMED | F has both quotes, "47 65 93 05", "Mandag - Fredag 08:00 - 15:30" (under Kontakt and again under Kontortider), "Lørdag - Søndag STENGT", and "Anders Sandvigs gate 17" "2609 Lillehammer" (postal address, and the hospital address under "FACT Sør-Gudbrandsdal holder til på DPS Lillehammer"). FB has the referral quote (general part) and the "drøftes først" quote inside its FACT Sør-Gudbrandsdal section. K prints "476 59 305". No cost on the seed. |
| 350 | K's FACT address quote (doc line 60) | QUESTION | The doc quotes K as «Anders Sandvigsgate. 17, 2626 Lillehammer». K prints the same words with a line break (`<br/>`) where the doc has the comma, so the quote is not word for word. Every word and the stray period are right. Fix the quote or accept it as a rendering of the line break. **Ruled 22.12.2026: accepted.** The comma stays, and the doc now says it stands for K's line break. |
| Parents | Rows 15, 17, 18, 315, 316, 348, 349, 350 | CONFIRMED | All eight carry `ParentId = LillehammerPhr`, and the constant is 347. Row 347 has no parent. K's "Kontaktinformasjon til avdelinger" lists FACT-team Sør-Gudbrandsdal, Gamlevegen 101 (row 316), Housing First (17), Oppfølgingsteamet (18), Psykisk helse- og rusteam (348), Psykososialt kriseteam (349), Rask psykisk helsehjelp (15) and Storgata 9B (315). `docs/seed-data.md` rows 226 to 233 match the doc's parent table. |
| Rulings | FACT under 347, legevakt sentence on 349 | CONFIRMED | Both are labeled "my ruling" in the doc (lines 53 and 63), and `docs/seed-data.md` row 233 says "under 347 by my ruling". I checked only the labels, as the rulings are not source claims. |
| Doc table vs seed | Rows 347 to 350 | CONFIRMED | Name, phone, address, opening hours, cost, categories and website are identical as exact strings (en dash included). Empty doc cells are absent fields in the seed. |
| Noted 1 | Rask psykisk helsehjelp at Fåberggata 128 | CONFIRMED | K prints "Besøksadresse: Fåberggata 128" for Rask psykisk helsehjelp. The notice says it "startet flyttingen i løpet av desember" and that it "deler inngang med El-installasjon" at the new site. The doc's "moved to Industrigata 17 in December" is a fair reading; the notice's own verb is "started moving". |
| Noted 2 | "høsten 2027" | CONFIRMED | The notice has "I løpet av høsten 2027 flyttet tjenestene", "28. september", and the heading "Vi har flyttet til nye lokaler" in past tense. |
| Private data | Doc and new rows | CONFIRMED | K prints five leader entries (one Enhetsleder, one Teamleder, three Avdelingsleder), each with a name and a phone number. 0 of their name parts and 0 of their numbers appear in the doc or in the twelve seed blocks for rows 347 to 350 (four Resource rows, eight translations). 0 email addresses in either. The four Phone fields hold only the intake line, the kriseteam line and FACT's line. |

## Descriptions: claim by claim

**Row 347 (nb, translation 277).**

- For people from 16 with psykisk helse- and/or rus difficulties in everyday life, and relatives: K's first sentence. Found.
- You can get in touch yourself without a referral from your GP, and the wait is short: K's second sentence. Found.
- Call or use the contact form, but do not send SMS, it is not read: "Kontaktskjema psykisk helse og rus" and the SMS sentence on K. Found.
- An intake team goes through the requests every Tuesday and passes them to the right department: H's intake sentence ("gjennomgås, vurderes og fordeles"), followed on H by "riktig tildeling av tjenester" and a team that includes "ledere fra avdelingene". "Til riktig avdeling" is a fair gloss.
- Cost note "Våre tjenester er gratis." is K word for word.

The en text (278) carries the same five statements. "Your doctor" for "fastlege" and "texts are not read" for "vi ikke leser eller besvarer SMS" are faithful.

**Row 348 (nb, translation 279).**

- A department of the municipality's psykisk helse og rus service: K lists it under the avdelinger. Found.
- The service offers help from 16 with psykisk helse- and/or rus difficulties: K's page-wide intro. Found.
- You reach the team through the intake team, on the service's phone number: K lists the team's phone as the same intake line, and H says the intake team reviews "henvendelser fra personer som selv tar kontakt" and distributes them. No page states the route for this team in so many words. The doc says so openly (line 46), so I count it as supported.

The en text (280) says the same.

**Row 349 (nb, translation 281).**

- Multidisciplinary team that supports the regular services after accidents, special incidents and sudden death: K's "tverrfaglig gruppe", "bistår det ordinære hjelpeapparatet, og aktiveres ved ulykker, særskilte hendelser og brå død". Found.
- Most of the team works at Rask psykisk helsehjelp: "gis i hovedsak av ansatte i Rask psykisk helsehjelp". Found.
- No on-call duty, answers as fast as possible: K word for word. Found.
- Emergency, call legevakt on 116 117: labeled ruling.

The en text (282) says the same. One small gloss: en renders "særskilte hendelser" as "serious incidents" where the word means particular or special incidents. I count that as faithful in context.

**Row 350 (nb, translation 283).**

- Outreach treatment team: F's "fleksibel aktivt oppsøkende behandling". Found.
- From the kommuner, Nav and DPS Lillehammer: F's "har sammen med NAV og DPS Lillehammer etablert". Found. The en text says "run by", where F says "established"; FACT sits at DPS Lillehammer, so I count it as faithful.
- For people over 18 who live in the six kommuner: F names the six kommuner and "over 18 år"; FB's Sør-Gudbrandsdal section adds "Personen er bosatt i gjeldende kommuner, og er over 18 år". Found.
- Severe mental illness and/or substance problems, and difficulty using the existing services: F's second sentence. Found.
- Mostly meets you outside the office: F word for word. Found.
- Referral from fastlege or psychologist: FB's Sør-Gudbrandsdal section says "henvising fra fastlege/ psykolog i opptakskommunene"; the general line the doc quotes says "psykolog eller lege, som oftest fastlegen". Found. The nb wording matches the section better than the quote the doc cites.
- The case is first discussed with the municipal service or the DPS: FB's "drøftes først" sentence. Found.

The en text (284) carries the same statements. Its "a doctor or psychologist" matches the general line, and the seed uses "doctor" for "fastlege" elsewhere (row 347), so nb and en agree.

## Notes outside the checks

- Row 347's address rests on the moving notice, which the doc cites in prose (line 39) but which is missing from the Sources table and from row 347's Sources column (K, H). **Fixed 22.12.2026:** the notice is source N, cited for rows 347 and 348 (348's postcode 2619 comes from it too).
- K also misspells Storgata 9B's entry as "lavterkseltilbud". Row 315's name is already correct, so nothing is copied, but the "Noted, not changed" list does not mention it. **Fixed 22.12.2026:** the list now has it.
- K's FACT address error (the period and postcode 2626) is handled in row 350's notes rather than in the "Noted, not changed" list.
- Rows 347 and 348 seed K's "Åpningstid på telefon" as opening hours, the same way row 15 does. That fits a service reached by phone.
- F has a general "Betaling" section on egenandel for hospital treatment, which is not specific to FACT. The doc's "No cost line on F or FB" holds for FACT itself, and leaving Cost empty is the cautious choice.
- One leader's listed number on K is also the Housing First team line already on row 17 (an earlier ruling). It is not in this batch's doc or new rows.
