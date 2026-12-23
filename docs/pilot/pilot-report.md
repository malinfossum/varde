# Pilot report

I score the committed lock and curated files with `npm run score`, against the answer key frozen on 23.12.2026, `test/lavterskel-changes.json` and my checks in `test/pilot-checks.json`. The oldest cached page behind these locks was fetched on 17.11.2026. Nothing in this report is on the live site.

## 1. Pass mark

| Rule | Measured | Target | Result |
|---|---|---|---|
| 1. Zero wrong values in the key kommuner | 4 wrong. Differ from the key: 46; ruled key stale or right by me: 42 | 0 | fail |
| 2. At most 1 unit in 10 with a field in review, in all pilot kommuner | 5 of 6 units (83.3%). Waiting for their inclusion answer, not counted: 2544 | at most 1 in 10 | fail |
| 3. At least 9 in 10 key rows found in the key kommuner | 38 of 140 (27.1%) | at least 126 of 140 | fail |
| 4. Lavterskel badges match the key, apart from the rows I decide once | rows that differ: none | none | pass |
| 5. Zero wrong values in the sample outside the key | 1 wrong. Fields checked by me: 5 of 5; units drawn: 2 of 20 | 0, with every sampled field checked by me | fail |

Overall: **not passed yet**.

Done when every disagreement has my ruling and every sampled field my check: disagreements ruled by me 46 of 46; sampled fields checked by me 5 of 5. Left to check by hand in the kommuner that block ClaudeBot: 0.

## 2. Per kommune

| Kommune | Units | Waiting for inclusion | Units with review | Accepted fields | Review fields | Dropped fields | Note |
|---|---|---|---|---|---|---|---|
| 0301 Oslo | 1429 | 1427 | 2 | 2727 | 773 | 490 |  |
| 3401 Kongsvinger | 81 | 80 | 1 | 195 | 52 | 58 |  |
| 3403 Hamar | 87 | 86 | 1 | 194 | 74 | 61 |  |
| 3405 Lillehammer | 56 | 56 | 0 | 105 | 35 | 14 |  |
| 3407 Gjøvik | 47 | 47 | 0 | 105 | 28 | 22 |  |
| 3411 Ringsaker | 35 | 35 | 0 | 69 | 12 | 9 |  |
| 3412 Løten | 79 | 78 | 1 | 182 | 103 | 87 |  |
| 3413 Stange | 91 | 91 | 0 | 216 | 99 | 61 |  |
| 3414 Nord-Odal | 38 | 38 | 0 | 98 | 50 | 37 |  |
| 3415 Sør-Odal | 47 | 47 | 0 | 123 | 52 | 18 |  |
| 3416 Eidskog | 10 | 10 | 0 | 23 | 5 | 3 |  |
| 3417 Grue | 31 | 31 | 0 | 97 | 25 | 6 |  |
| 3418 Åsnes | 12 | 12 | 0 | 31 | 8 | 2 |  |
| 3419 Våler (Innlandet) | 30 | 30 | 0 | 74 | 33 | 25 |  |
| 3420 Elverum | 37 | 37 | 0 | 77 | 31 | 13 |  |
| 3421 Trysil | 21 | 21 | 0 | 51 | 16 | 4 |  |
| 3422 Åmot | 7 | 7 | 0 | 19 | 4 | 2 |  |
| 3423 Stor-Elvdal | 12 | 12 | 0 | 31 | 6 | 1 |  |
| 3424 Rendalen | 6 | 6 | 0 | 7 | 0 | 0 |  |
| 3425 Engerdal | 9 | 9 | 0 | 23 | 3 | 3 |  |
| 3426 Tolga | 11 | 11 | 0 | 23 | 13 | 3 |  |
| 3427 Tynset | 13 | 13 | 0 | 27 | 5 | 1 |  |
| 3428 Alvdal | 6 | 6 | 0 | 15 | 3 | 0 |  |
| 3429 Folldal | 5 | 5 | 0 | 12 | 1 | 0 |  |
| 3430 Os | 8 | 8 | 0 | 18 | 8 | 6 |  |
| 3431 Dovre | 13 | 13 | 0 | 34 | 4 | 1 |  |
| 3432 Lesja | 12 | 12 | 0 | 27 | 10 | 2 |  |
| 3433 Skjåk | 6 | 6 | 0 | 17 | 2 | 1 |  |
| 3434 Lom | 7 | 7 | 0 | 14 | 3 | 1 |  |
| 3435 Vågå | 13 | 13 | 0 | 26 | 8 | 0 |  |
| 3436 Nord-Fron | 5 | 5 | 0 | 13 | 0 | 0 |  |
| 3437 Sel | 25 | 25 | 0 | 48 | 14 | 4 |  |
| 3438 Sør-Fron | 12 | 12 | 0 | 29 | 10 | 2 |  |
| 3439 Ringebu | 8 | 8 | 0 | 22 | 3 | 2 |  |
| 3440 Øyer | 16 | 16 | 0 | 43 | 16 | 7 |  |
| 3441 Gausdal | 25 | 25 | 0 | 59 | 26 | 12 |  |
| 3442 Østre Toten | 11 | 11 | 0 | 26 | 4 | 1 |  |
| 3443 Vestre Toten | 25 | 25 | 0 | 58 | 20 | 9 |  |
| 3446 Gran | 80 | 79 | 0 | 244 | 25 | 65 |  |
| 3447 Søndre Land | 3 | 3 | 0 | 5 | 0 | 1 |  |
| 3448 Nordre Land | 3 | 3 | 0 | 11 | 0 | 0 |  |
| 3449 Sør-Aurdal | 13 | 13 | 0 | 19 | 12 | 9 |  |
| 3450 Etnedal | 6 | 6 | 0 | 9 | 8 | 5 |  |
| 3451 Nord-Aurdal | 9 | 9 | 0 | 22 | 1 | 1 |  |
| 3452 Vestre Slidre | 18 | 18 | 0 | 25 | 21 | 13 |  |
| 3453 Øystre Slidre | 22 | 22 | 0 | 28 | 23 | 14 |  |
| 3454 Vang | 10 | 10 | 0 | 14 | 8 | 5 |  |

## 3. Review reasons, ranked

1657 fields are in review. A field with more than one reason counts under each.

| Fields | Gate | Reason |
|---|---|---|
| 473 | safety | a mobile on the unit page needs its role label |
| 297 | validity | Kartverket does not know the address |
| 234 | agreement | 1 other source(s) disagree |
| 216 | safety | the referral quotes disagree or the negation is unclear |
| 198 | rule | a number next to a possible name, with no role word |
| 195 | safety | no quote on referral |
| 87 | agreement | 2 other source(s) disagree |
| 55 | rule | the page is shared by 2 units |
| 36 | safety | free and paid quotes together need my eye |
| 25 | agreement | 3 other source(s) disagree |
| 25 | rule | the hours are longer than 200 characters |
| 25 | rule | the page is shared by 19 units |
| 25 | rule | the page is shared by 4 units |
| 25 | validity | hours are longer than 200 characters |
| 19 | agreement | 7 other source(s) disagree |
| 15 | rule | the page is shared by 3 units |
| 13 | rule | the page is shared by 13 units |
| 12 | rule | the page is shared by 7 units |
| 11 | rule | the page is shared by 11 units |
| 10 | rule | the page is shared by 5 units |
| 9 | agreement | 4 other source(s) disagree |
| 7 | agreement | 5 other source(s) disagree |
| 7 | rule | the page is shared by 6 units |
| 5 | agreement | 10 other source(s) disagree |
| 4 | agreement | 8 other source(s) disagree |
| 3 | agreement | 6 other source(s) disagree |
| 3 | rule | place part does not match Kartverket |
| 2 | agreement | 9 other source(s) disagree |
| 2 | rule | a short number with only "ring" beside it |
| 2 | rule | a time the formatter cannot read |
| 2 | rule | the page is shared by 8 units |
| 2 | safety | no quote on cost |
| 1 | agreement | 12 other source(s) disagree |
| 1 | agreement | 16 other source(s) disagree |
| 1 | grounding | the always-open quotes are not a plain claim with clean neighbors |
| 1 | rule | Nav lists a note on the hours |
| 1 | rule | Nav lists appointment-only hours |
| 1 | rule | Nav lists more than one reception |
| 1 | rule | the always-open line holds other words |

## 4. Inclusion questions

2544 units wait for my "include this unit?" answer. My time for them: about 1272 minutes. That is an estimate at 30 seconds a question; each answer is saved in the curated file and never asked again.

| Kommune | Questions |
|---|---|
| 0301 Oslo | 1427 |
| 3401 Kongsvinger | 80 |
| 3403 Hamar | 86 |
| 3405 Lillehammer | 56 |
| 3407 Gjøvik | 47 |
| 3411 Ringsaker | 35 |
| 3412 Løten | 78 |
| 3413 Stange | 91 |
| 3414 Nord-Odal | 38 |
| 3415 Sør-Odal | 47 |
| 3416 Eidskog | 10 |
| 3417 Grue | 31 |
| 3418 Åsnes | 12 |
| 3419 Våler (Innlandet) | 30 |
| 3420 Elverum | 37 |
| 3421 Trysil | 21 |
| 3422 Åmot | 7 |
| 3423 Stor-Elvdal | 12 |
| 3424 Rendalen | 6 |
| 3425 Engerdal | 9 |
| 3426 Tolga | 11 |
| 3427 Tynset | 13 |
| 3428 Alvdal | 6 |
| 3429 Folldal | 5 |
| 3430 Os | 8 |
| 3431 Dovre | 13 |
| 3432 Lesja | 12 |
| 3433 Skjåk | 6 |
| 3434 Lom | 7 |
| 3435 Vågå | 13 |
| 3436 Nord-Fron | 5 |
| 3437 Sel | 25 |
| 3438 Sør-Fron | 12 |
| 3439 Ringebu | 8 |
| 3440 Øyer | 16 |
| 3441 Gausdal | 25 |
| 3442 Østre Toten | 11 |
| 3443 Vestre Toten | 25 |
| 3446 Gran | 79 |
| 3447 Søndre Land | 3 |
| 3448 Nordre Land | 3 |
| 3449 Sør-Aurdal | 13 |
| 3450 Etnedal | 6 |
| 3451 Nord-Aurdal | 9 |
| 3452 Vestre Slidre | 18 |
| 3453 Øystre Slidre | 22 |
| 3454 Vang | 10 |

## 5. Recall

Found 38 of 140 key rows in the key kommuner. A row counts as found while its unit waits for my inclusion answer. Lost: 102.

- Row 210 in 0301, Nav St. Hanshaugen. Lost at extract: no values extracted. Website: `https://www.nav.no`
- Row 216 in 0301, Oslo Krisesenter. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://www.oslokrisesenter.no`
- Row 218 in 0301, Overgrepsmottaket, Legevakten i Oslo. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://www.oslo.kommune.no/helse-og-omsorg/akutt-helsehjelp-og-legevakt/legevakt-oslo/overgrepsmottaket/`
- Row 219 in 0301, Alternativ til Vold (ATV) Oslo. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://atv-stiftelsen.no`
- Row 220 in 0301, Vake kirkelig ressurssenter mot seksuelle overgrep. Lost at discover: ressurssenteret.no is known, but discover lists no page at this address. Website: `https://www.ressurssenteret.no`
- Row 221 in 0301, Psykososial akuttjeneste, Legevakten i Oslo. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://www.oslo.kommune.no/helse-og-omsorg/akutt-helsehjelp-og-legevakt/psykososial-akuttjeneste/`
- Row 223 in 0301, Uteseksjonen, Oslo kommune. Lost at fetch: not fetched. Website: `https://www.oslo.kommune.no`
- Row 224 in 0301, Uteseksjonens psykologtjeneste. Lost at fetch: not fetched. Website: `https://www.oslo.kommune.no`
- Row 226 in 0301, Feltpleien i Oslo (Frelsesarmeen). Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://frelsesarmeen.no`
- Row 227 in 0301, Fyrlyset, Oslo (Frelsesarmeen). Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://frelsesarmeen.no`
- Row 228 in 0301, LINK Oslo. Lost at extract: no values extracted. Website: `https://linkoslo.no`
- Row 233 in 0301, Kontoret for fri rettshjelp, Oslo kommune. Lost at discover: the key's website is the kommune's front page. Website: `https://www.oslo.kommune.no`
- Row 234 in 0301, JURK – Juridisk rådgivning for kvinner. Lost at fetch: not fetched. Website: `https://foreninger.uio.no/jurk/`
- Row 235 in 0301, Gatejuristen. Lost at discover: kirkensbymisjon.no is known, but discover lists no page at this address. Website: `https://kirkensbymisjon.no/gatejuristen/`
- Row 236 in 0301, Barnevernvakten i Oslo. Lost at extract: no values extracted. Website: `https://www.barnevernvakten.no/kommuner/oslo-kommune`
- Row 238 in 0301, Familievernkontoret Enerhaugen. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://www.bufdir.no`
- Row 239 in 0301, Familievernkontoret Adamstuen. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://www.bufdir.no`
- Row 240 in 0301, Familievernkontoret Oslo Nord. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://www.bufdir.no`
- Row 242 in 0301, Helsestasjon for ungdom (HFU) i Oslo. Lost at discover: the key's website is the kommune's front page. Website: `https://www.oslo.kommune.no`
- Row 243 in 0301, Oslohjelpa. Lost at discover: the key's website is the kommune's front page. Website: `https://www.oslo.kommune.no`
- Row 244 in 0301, Boligkontorene i Oslo. Lost at discover: the key's website is the kommune's front page. Website: `https://www.oslo.kommune.no`
- Row 245 in 0301, Stovner boligkontor. Lost at discover: the key's website is the kommune's front page. Website: `https://www.oslo.kommune.no`
- Row 246 in 0301, Økonomisk rådgivning og gjeldsrådgivning, Oslo kommune. Lost at discover: the key's website is the kommune's front page. Website: `https://www.oslo.kommune.no`
- Row 247 in 0301, Bymisjonssenteret, Oslo (Kirkens Bymisjon). Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://kirkensbymisjon.no`
- Row 10 in 3403, Familievernkontoret Innlandet Øst, avdeling Hamar. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://www.bufdir.no/familie/familievernkontorer/oversikt/innlandet-ost/`
- Row 13 in 3403, Tjeneste psykisk helse og rus, Hamar kommune. Lost at discover: not in the sitemap of hamar.kommune.no. Website: `https://www.hamar.kommune.no/helseogomsorg/psykisk-helse-og-rus/`
- Row 14 in 3403, Ringsaker interkommunale barnevernvakt. Lost at discover: ringsaker.kommune.no has no sitemap. Website: `https://www.ringsaker.kommune.no/tjenester/barn-oppvekst-og-laering/barnevern/melding-til-barneverntjenesten`
- Row 118 in 3403, Nok. Hamar. Lost at extract: no values extracted. Website: `https://www.nokhamar.no`
- Row 301 in 3403, Sagatun Brukerstyrt Senter. Lost at extract: no values extracted. Website: `https://sagatun.no/`
- Row 303 in 3403, Høbben, et sted for ungdom. Lost at discover: not in the sitemap of hamar.kommune.no. Website: `https://www.hamar.kommune.no/hobben/hobben-et-sted-for-ungdom`
- Row 304 in 3403, CRUX Arbeideren. Lost at discover: stiftelsencrux.no was not found by any register, sitemap or catalog. Website: `https://stiftelsencrux.no/vare-virksomheter/hamartiltakene/crux-arbeideren`
- Row 305 in 3403, Evangeliesenteret kontaktsenter Hamar. Lost at discover: evangeliesenteret.no is known, but discover lists no page at this address. Website: `https://www.evangeliesenteret.no/kontaktsenter/hamar`
- Row 306 in 3403, Blå Kors barnas stasjon Hamar. Lost at fetch: not fetched: the server answered with an error (HTTP 403). Website: `https://www.blakors.no/barnas-stasjon/hamar/`
- Row 307 in 3403, Støttesenter for pårørende, Hospice Sangen. Lost at discover: haraldsplass.org was not found by any register, sitemap or catalog. Website: `https://www.haraldsplass.org/hospice-sangen/`
- Row 309 in 3403, BUA Hamar. Lost at discover: stiftelsencrux.no was not found by any register, sitemap or catalog. Website: `https://stiftelsencrux.no/vare-virksomheter/hamartiltakene/bua-hamar`
- Row 310 in 3403, Åpen barnehage (Ankerløkken barnehage). Lost at discover: not in the sitemap of hamar.kommune.no. Website: `https://www.hamar.kommune.no/category1034.html`
- Row 311 in 3403, Prestrud ungdomsklubb. Lost at discover: no website in the key, and no unit matched by name and address.
- Row 312 in 3403, Fritidsklubb Wiik. Lost at discover: no website in the key, and no unit matched by name and address.
- Row 313 in 3403, Terningkast 7. Lost at discover: terningkast7.no is known, but discover lists no page at this address. Website: `https://www.terningkast7.no/`
- Row 314 in 3403, Parkrun Ankerskogen. Lost at discover: parkrun.no was not found by any register, sitemap or catalog. Website: `https://www.parkrun.no/ankerskogen/`
- Row 15 in 3405, Rask psykisk helsehjelp, Lillehammer kommune. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/rask-psykisk-helsehjelp/informasjon-om-rask-psykisk-helsehjelp/`
- Row 16 in 3405, Gudbrandsdal Krisesenter IKS. Lost at extract: no values extracted. Website: `https://gudbrandsdal-krisesenter.no`
- Row 17 in 3405, Housing First, Lillehammer kommune. Lost at verify (no unit): fetched, no unit id. Website: `https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/housing-first/`
- Row 18 in 3405, Oppfølgingsteamet, Lillehammer kommune. Lost at verify (no unit): fetched, no unit id. Website: `https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/om-psykisk-helse-og-rus/kontaktinformasjon/`
- Row 19 in 3405, Mottak for seksuelle overgrep, Lillehammer. Lost at discover: in the sitemap, but the path words filtered it out. Website: `https://lillehammer.kommune.no/om-kommunen/kontakt-oss/nod-og-vakttelefoner/`
- Row 316 in 3405, Lavterskeltilbud Gamlevegen 101. Lost at verify (no unit): fetched, no unit id. Website: `https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/lavterskeltilbud-for-personer-med-rusutfordringer/`
- Row 317 in 3405, Lillehammer Frivilligsentral. Lost at fetch: not fetched: its host was stopped. Website: `https://lillehammer.frivilligsentral.no/`
- Row 347 in 3405, Psykisk helse og rus, Lillehammer kommune. Lost at verify (no unit): fetched, no unit id. Website: `https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/om-psykisk-helse-og-rus/kontaktinformasjon/`
- Row 348 in 3405, Psykisk helse- og rusteam, Lillehammer kommune. Lost at verify (no unit): fetched, no unit id. Website: `https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/om-psykisk-helse-og-rus/kontaktinformasjon/`
- Row 349 in 3405, Psykososialt kriseteam, Lillehammer kommune. Lost at verify (no unit): fetched, no unit id. Website: `https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/om-psykisk-helse-og-rus/kontaktinformasjon/`
- Row 350 in 3405, FACT Sør-Gudbrandsdal. Lost at discover: sykehuset-innlandet.no is known, but discover lists no page at this address. Website: `https://www.sykehuset-innlandet.no/avdelinger/dps-lillehammer/fact-sor-gudbrandsdal/`
- Row 20 in 3407, Nav Gjøvik. Lost at verify (no unit): fetched, no unit id. Website: `https://www.nav.no/kontor/nav-gjovik`
- Row 21 in 3407, Gjøvik Krisesenter IKS. Lost at extract: no values extracted. Website: `https://www.krisesenteret-gjovik.no`
- Row 22 in 3407, Jobbhus Gjøvik. Lost at discover: in the sitemap, but the path words filtered it out. Website: `https://www.gjovik.kommune.no/jobbhus/jeg-onsker-jobb/`
- Row 320 in 3407, Blå Kors gatenært Gjøvik (Kafe Kampen). Lost at fetch: not fetched: the server answered with an error (HTTP 403). Website: `https://www.blakors.no/gatenaert/kampen/`
- Row 321 in 3407, Fontenehuset Gjøvik. Lost at discover: fontenehusetgjovik.no was not found by any register, sitemap or catalog. Website: `https://www.fontenehusetgjovik.no/`
- Row 322 in 3407, Gjøvik frivilligsentral avd. Sentrum. Lost at fetch: not fetched: its host was stopped. Website: `https://gjovik.frivilligsentral.no/`
- Row 323 in 3407, Gjøvik frivilligsentral avd. Øverby (Øverbykafeen og Torsdagstreff). Lost at discover: gjovik.frivilligsentral.no is known, but discover lists no page at this address. Website: `https://gjovik.frivilligsentral.no/overby`
- Row 324 in 3407, PULS - ditt værested (Frelsesarmeen Gjøvik og Toten). Lost at discover: frelsesarmeen.no is known, but discover lists no page at this address. Website: `https://frelsesarmeen.no/korps/puls-ditt-vaerested`
- Row 326 in 3407, Ung i Gjøvik (Ungdommens hus). Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://www.gjovik.kommune.no/tjenester/barn-ungdom-og-familie/ung-i-gjovik/`
- Row 327 in 3407, Hverdag - Mat & Mening. Lost at discover: ashverdag.no was not found by any register, sitemap or catalog. Website: `https://www.ashverdag.no/`
- Row 328 in 3407, Norsktrening (Gjøvik Røde Kors). Lost at discover: rodekors.no is known, but discover lists no page at this address. Website: `https://www.rodekors.no/lokalforeninger/oppland/gjovik/`
- Row 360 in 3407, Barnevernsvakta, Gjøvik og Land barneverntjeneste. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://www.gjovik.kommune.no/tjenester/barn-ungdom-og-familie/barnevern/barnevernsvakta/`
- Row 361 in 3407, Gjøvik og Land barneverntjeneste. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://www.gjovik.kommune.no/tjenester/barn-ungdom-og-familie/barnevern/kontakt-barnevernet/`
- Row 362 in 3407, Familievernkontoret Innlandet Vest, avdeling Gjøvik. Lost at fetch: not fetched. Website: `https://www.bufdir.no/familie/familievernkontorer/oversikt/innlandet-vest/`
- Row 363 in 3407, Nok. Gjøvik. Lost at discover: noknorge.no is known, but discover lists no page at this address. Website: `https://noknorge.no/gjovik`
- Row 364 in 3407, Regionalt FACT Gjøvik. Lost at discover: sykehuset-innlandet.no is known, but discover lists no page at this address. Website: `https://www.sykehuset-innlandet.no/avdelinger/dps-gjovik/fact-gjoviktotenland/`
- Row 102 in 3411, Psykisk helse- og rustjenester, Ringsaker kommune. Lost at discover: ringsaker.kommune.no has no sitemap. Website: `https://www.ringsaker.kommune.no/tjenester/helse-og-omsorg/psykisk-helse-og-rustjenester`
- Row 103 in 3411, Barneverntjenesten i Ringsaker. Lost at discover: ringsaker.kommune.no has no sitemap. Website: `https://www.ringsaker.kommune.no/tjenester/barn-oppvekst-og-laering/barnevern/melding-til-barneverntjenesten`
- Row 329 in 3411, Solsia aktivitetshus. Lost at discover: ringsaker.kommune.no has no sitemap. Website: `https://www.ringsaker.kommune.no/tjenester/helse-og-omsorg/psykisk-helse-og-rustjenester/kortvarig-psykisk-helsehjelp`
- Row 330 in 3411, Mental Helse Ringsaker. Lost at discover: mentalhelse.no is known, but discover lists no page at this address. Website: `https://mentalhelse.no/ringsaker/`
- Row 331 in 3411, Brumunddal frivilligsentral. Lost at fetch: not fetched. Website: `https://brumunddal.frivilligsentral.no/`
- Row 332 in 3411, Moelv frivilligsentral. Lost at fetch: not fetched. Website: `https://moelvfrivilligsentral.no`
- Row 333 in 3411, Ringsaker Røde Kors: Norsktrening. Lost at discover: rodekors.no is known, but discover lists no page at this address. Website: `https://www.rodekors.no/lokalforeninger/hedmark/ringsaker/`
- Row 334 in 3411, LHL Ringsaker: lavterskeltrim i Brumunddal. Lost at discover: lhl.no is known, but discover lists no page at this address. Website: `https://www.lhl.no/lokallag/lhl-innlandet/lhl-ringsaker/fysisk-aktivitet-brumunddal77/`
- Row 109 in 3412, Økonomisk rådgivning, Nav Løten. Lost at discover: not in the sitemap of loten.kommune.no. Website: `https://www.loten.kommune.no/helse-sosial-og-familie/sosiale-tjenester-og-nav/okonomisk-radgivning/`
- Row 110 in 3412, Psykisk helse-team, Løten kommune. Lost at discover: not in the sitemap of loten.kommune.no. Website: `https://www.loten.kommune.no/helse-sosial-og-familie/psykisk-helse-og-rus/psykisk-helse-og-rus-kategori/`
- Row 111 in 3412, Barnevernet i Løten. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://www.loten.kommune.no/helse-sosial-og-familie/barn-unge-og-familie/barnevern/`
- Row 112 in 3412, Rask psykisk helsehjelp (RPH), Løten kommune. Lost at discover: not in the sitemap of loten.kommune.no. Website: `https://www.loten.kommune.no/helse-sosial-og-familie/psykisk-helse-og-rus/rask-psykisk-helsehjelp-rph/`
- Row 339 in 3412, Løten Frivilligsentral. Lost at fetch: not fetched: its host was stopped. Website: `https://loten.frivilligsentral.no/`
- Row 341 in 3412, Felles aktivitet i Løtenhallen. Lost at verify (no unit): fetched, no unit id. Website: `https://www.loten.kommune.no/helse-sosial-og-familie/psykisk-helse-og-rustjenesten/aktiviteter-og-kurs/felles-aktivitet-i-lotenhallen/`
- Row 342 in 3412, BUA Løten. Lost at discover: in the sitemap, but the path words filtered it out. Website: `https://www.loten.kommune.no/kultur-og-aktivitet/fritidstilbud/bua-loten/`
- Row 105 in 3413, Stangehjelpa (avdeling for psykisk helse og rus), Stange kommune. Lost at extract: no values extracted. Website: `https://www.stange.kommune.no/helse-og-mestring/psykisk-helse-og-rus/stangehjelpa/`
- Row 106 in 3413, Psykososial krisehjelp, Stange kommune. Lost at verify (no unit): fetched, no unit id. Website: `https://www.stange.kommune.no/helse-og-mestring/psykisk-helse-og-rus/psykososial-krisehjelp/`
- Row 107 in 3413, Barneverntjenesten i Stange. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://www.stange.kommune.no/helse-og-mestring/barn-unge-og-familie/barnevern/`
- Row 337 in 3413, Ungdomshuset i Ottestad. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://www.stange.kommune.no/kultur-og-frivillighet/aktiviteter-for-ungdom/`
- Row 338 in 3413, Stange musikkverksted. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://www.stange.kommune.no/kultur-og-frivillighet/aktiviteter-for-ungdom/`
- Row 114 in 3420, Barneverntjenesten i Elverum. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by an address and phone no other key row shares. Website: `https://www.elverum.kommune.no/vare-tjenester/barnehage-og-skole/barnevern/kontakt-barnevernet/`
- Row 115 in 3420, Lavterskel rus- og psykisk helsehjelp (Annekset og Grip), Elverum kommune. Lost at verify (no unit): fetched, no unit id. Website: `https://www.elverum.kommune.no/vare-tjenester/helse-omsorg-og-sosiale-tjenester/rus-og-psykisk-helsetjenester/lavterskel-rus-og-psykisk-helsehjelp/`
- Row 116 in 3420, Ambulant akutt enhet (AAE), DPS Elverum-Hamar. Lost at verify (no unit): fetched, no unit id. Website: `https://www.elverum.kommune.no/vare-tjenester/helse-omsorg-og-sosiale-tjenester/rus-og-psykisk-helsetjenester/er-du-i-en-krisesituasjon-og-trenger-akutt-hjelp/`
- Row 117 in 3420, Nok. Elverum Ressurssenter. Lost at extract: no values extracted. Website: `https://nokelverum.no`
- Row 343 in 3420, Elverum frivilligsentral. Lost at fetch: not fetched: its host was stopped. Website: `https://elverum.frivilligsentral.no/`
- Row 344 in 3420, Møteplassen Elverum. Lost at extract: no values extracted. Website: `https://moteplassen.elverum.no/`
- Row 345 in 3420, Treffpunktet (Møteplassen Elverum). Lost at discover: moteplassen.elverum.no is known, but discover lists no page at this address. Website: `https://moteplassen.elverum.no/index.php/treffpunkt`
- Row 352 in 3448, Psykisk helse- og rustjenesten, Nordre Land kommune. Lost at discover: nordre-land.kommune.no has no sitemap. Website: `https://www.nordre-land.kommune.no/tjenester/helse-og-omsorg/psykisk-helse--og-rustjenester`
- Row 353 in 3448, TryggEst, Nordre Land kommune. Lost at discover: nordre-land.kommune.no has no sitemap. Website: `https://www.nordre-land.kommune.no/tjenester/helse-og-omsorg/tryggest`
- Row 354 in 3448, Helsesykepleiertjenesten (helsestasjon og skolehelsetjeneste), Nordre Land kommune. Lost at fetch: not fetched. Website: `https://www.nordre-land.kommune.no/tjenester/barn-og-familie/helsestasjon`
- Row 355 in 3448, Helsestasjon for ungdom, Nordre Land. Lost at discover: nordre-land.kommune.no has no sitemap. Website: `https://www.nordre-land.kommune.no/tjenester/barn-og-familie/helsestasjon`
- Row 356 in 3448, Familieteam, Nordre Land kommune. Lost at discover: nordre-land.kommune.no has no sitemap. Website: `https://www.nordre-land.kommune.no/tjenester/barn-og-familie/familieteam`
- Row 357 in 3448, Kommunal bolig, Nordre Land kommune. Lost at discover: nordre-land.kommune.no has no sitemap. Website: `https://www.nordre-land.kommune.no/tjenester/velferdstjenester/kommunal-bolig`
- Row 358 in 3448, Brukerstyrt kafé, Nordre Land kommune. Lost at discover: nordre-land.kommune.no has no sitemap. Website: `https://www.nordre-land.kommune.no/tjenester/helse-og-omsorg/psykisk-helse--og-rustjenester`
- Row 359 in 3448, Parken ungdomsklubb. Lost at discover: nordre-land.kommune.no has no sitemap. Website: `https://www.nordre-land.kommune.no/tjenester/kultur-og-frivillighet/parken-ungdomsklubb`

## 6. Disagreements

46 accepted values differ from the key. 46 have my ruling, and 0 wait for a check by hand.

### Row 241, website, in 0301

- Unit: `adr:285701987:sentrum-helsestasjon-for-ungdom-hfu`
- Key value: `https://www.oslo.kommune.no`
- Pipeline value: `https://www.oslo.kommune.no/helse-og-omsorg/helsetjenester/helsestasjon-og-vaksine/helsestasjon-for-ungdom-hfu/sentrum-helsestasjon-for-ungdom-hfu/`
- Source: `https://www.oslo.kommune.no/helse-og-omsorg/helsetjenester/helsestasjon-og-vaksine/helsestasjon-for-ungdom-hfu/sentrum-helsestasjon-for-ungdom-hfu/`
- Proposed ruling: none
- My ruling: right. Live page loads (200) and its heading names this unit. The key holds only the Oslo kommune front page; the pipeline has the unit own page.

Quotes:

```text
Sentrum helsestasjon for ungdom (HFU)
```

### Row 232, website, in 0301

- Unit: `adr:285701987:ung-arena-oslo-sentrum`
- Key value: `https://www.oslo.kommune.no`
- Pipeline value: `https://www.oslo.kommune.no/helse-og-omsorg/psykisk-helsehjelp/psykisk-helsehjelp-til-barn-unge-og-familier/psykisk-helsehjelp-for-ungdom-og-unge-voksne/ung-arena/ung-arena-oslo-sentrum/`
- Source: `https://www.oslo.kommune.no/helse-og-omsorg/psykisk-helsehjelp/psykisk-helsehjelp-til-barn-unge-og-familier/psykisk-helsehjelp-for-ungdom-og-unge-voksne/ung-arena/ung-arena-oslo-sentrum/`
- Proposed ruling: none
- My ruling: right. Live page loads (200) and its heading names this unit. The key holds only the Oslo kommune front page; the pipeline has the unit own page.

Quotes:

```text
Ung Arena Oslo sentrum
```

### Row 230, website, in 0301

- Unit: `adr:285801670:rask-psykisk-helsehjelp-bydel-ullern`
- Key value: `https://www.oslo.kommune.no`
- Pipeline value: `https://www.oslo.kommune.no/helse-og-omsorg/psykisk-helsehjelp/kortvarige-og-moderate-psykiske-utfordringer/ved-milde-til-moderate-psykiske-utfordringer/rask-psykisk-helsehjelp-bydel-ullern/`
- Source: `https://www.oslo.kommune.no/helse-og-omsorg/psykisk-helsehjelp/kortvarige-og-moderate-psykiske-utfordringer/ved-milde-til-moderate-psykiske-utfordringer/rask-psykisk-helsehjelp-bydel-ullern/`
- Proposed ruling: none
- My ruling: right. Live page loads (200) and its heading names this unit. The key holds only the Oslo kommune front page; the pipeline has the unit own page.

Quotes:

```text
Rask psykisk helsehjelp – Bydel Ullern
```

### Row 229, website, in 0301

- Unit: `adr:6391482942:rask-psykisk-helsehjelp-bydel-alna`
- Key value: `https://www.oslo.kommune.no`
- Pipeline value: `https://www.oslo.kommune.no/helse-og-omsorg/psykisk-helsehjelp/kortvarige-og-moderate-psykiske-utfordringer/ved-milde-til-moderate-psykiske-utfordringer/rask-psykisk-helsehjelp-bydel-alna/`
- Source: `https://www.oslo.kommune.no/helse-og-omsorg/psykisk-helsehjelp/kortvarige-og-moderate-psykiske-utfordringer/ved-milde-til-moderate-psykiske-utfordringer/rask-psykisk-helsehjelp-bydel-alna/`
- Proposed ruling: none
- My ruling: right. Live page loads (200) and its heading names this unit. The key holds only the Oslo kommune front page; the pipeline has the unit own page.

Quotes:

```text
Rask psykisk helsehjelp – Bydel Alna
```

### Row 201, openingHours, in 0301

- Unit: `org:892517002`
- Key value: `Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-alna`
- Proposed ruling: none
- My ruling: right. Live page table "Åpningstider når du ikke har avtale" shows Mon-Fri 11:00–15:00, matching the pipeline. The key adds the national contact center phone time (weekdays 09:00–15:00), which the page lists under the phone number, not as office hours.

No quote: the value comes from a register.

### Row 201, website, in 0301

- Unit: `org:892517002`
- Key value: `https://www.nav.no`
- Pipeline value: `https://www.nav.no/kontor/nav-alna`
- Source: `https://www.nav.no/kontor/nav-alna`
- Proposed ruling: none
- My ruling: right. Live page is the office own page, heading "Nav Alna". The key holds the generic nav.no front page.

Quotes:

```text
Nav Alna
```

### Row 202, openingHours, in 0301

- Unit: `org:892517142`
- Key value: `Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-bjerke`
- Proposed ruling: none
- My ruling: right. Live page table "Åpningstider når du ikke har avtale" shows Mon-Fri 11:00–15:00, matching the pipeline. The key adds the national contact center phone time (weekdays 09:00–15:00), which the page lists under the phone number, not as office hours.

No quote: the value comes from a register.

### Row 202, website, in 0301

- Unit: `org:892517142`
- Key value: `https://www.nav.no`
- Pipeline value: `https://www.nav.no/kontor/nav-bjerke`
- Source: `https://www.nav.no/kontor/nav-bjerke`
- Proposed ruling: none
- My ruling: right. Live page is the office own page, heading "Nav Bjerke". The key holds the generic nav.no front page.

Quotes:

```text
Nav Bjerke
```

### Row 237, address, in 0301

- Unit: `org:974187191`
- Key value: `Dronningens gate 8 A, 0152 Oslo`
- Pipeline value: `Akersgata 2, 0157 OSLO`
- Source: `https://data.brreg.no/enhetsregisteret/api/underenheter/974187191`
- Proposed ruling: none
- My ruling: pipeline wrong. Checked by hand in my browser (Recall Fix 2 pilot, 10.12.2026): the key address is right and the pipeline address is wrong.

No quote: the value comes from a register.

### Row 209, openingHours, in 0301

- Unit: `org:990228884`
- Key value: `Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00. Drop-in økonomirådgivning onsdager 09:00–11:00`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-sagene`
- Proposed ruling: none
- My ruling: pipeline wrong. Live page shows Mon-Fri 11:00–15:00 as in the pipeline, but also "every Wednesday drop-in for economy advice 9 to 11", which the key has and the pipeline misses (partial).

No quote: the value comes from a register.

### Row 209, website, in 0301

- Unit: `org:990228884`
- Key value: `https://www.nav.no`
- Pipeline value: `https://www.nav.no/kontor/nav-sagene`
- Source: `https://www.nav.no/kontor/nav-sagene`
- Proposed ruling: none
- My ruling: right. Live page is the office own page, heading "Nav Sagene". The key holds the generic nav.no front page.

Quotes:

```text
Nav Sagene
```

### Row 207, address, in 0301

- Unit: `org:990228949`
- Key value: `Gullhaugveien 7, 0484 Oslo, inngang fra Sandakerveien 130–138`
- Pipeline value: `Gullhaugveien 7, 0484 Oslo`
- Source: `https://www.nav.no/kontor/nav-nordre-aker`
- Proposed ruling: none
- My ruling: right. Live page gives visiting address Gullhaugveien 7, 0484 Oslo; "Inngang fra Sandakerveien 130-138" is a separate access note on the page. Pipeline address is correct, the key adds the entrance note.

No quote: the value comes from a register.

### Row 207, openingHours, in 0301

- Unit: `org:990228949`
- Key value: `Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00`
- Pipeline value: `Fredag kl. 11:00–15:00, Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-nordre-aker`
- Proposed ruling: none
- My ruling: right. Live page shows Mon-Fri 11:00–15:00, matching the pipeline values. Day order in the pipeline starts with Fredag (cosmetic). Key adds the national phone time, listed on the page under the phone number.

No quote: the value comes from a register.

### Row 207, website, in 0301

- Unit: `org:990228949`
- Key value: `https://www.nav.no`
- Pipeline value: `https://www.nav.no/kontor/nav-nordre-aker`
- Source: `https://www.nav.no/kontor/nav-nordre-aker`
- Proposed ruling: none
- My ruling: right. Live page is the office own page, heading "Nav Nordre Aker". The key holds the generic nav.no front page.

Quotes:

```text
Nav Nordre Aker
```

### Row 203, openingHours, in 0301

- Unit: `org:991381163`
- Key value: `Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-frogner`
- Proposed ruling: none
- My ruling: right. Live page table "Åpningstider når du ikke har avtale" shows Mon-Fri 11:00–15:00, matching the pipeline. The key adds the national contact center phone time (weekdays 09:00–15:00), which the page lists under the phone number, not as office hours.

No quote: the value comes from a register.

### Row 203, website, in 0301

- Unit: `org:991381163`
- Key value: `https://www.nav.no`
- Pipeline value: `https://www.nav.no/kontor/nav-frogner`
- Source: `https://www.nav.no/kontor/nav-frogner`
- Proposed ruling: none
- My ruling: right. Live page is the office own page, heading "Nav Frogner". The key holds the generic nav.no front page.

Quotes:

```text
Nav Frogner
```

### Row 214, address, in 0301

- Unit: `org:991381295`
- Key value: `Sørkedalsveien 150A, 0754 Oslo, inngang til venstre når man kommer inn hovedinngangen`
- Pipeline value: `Sørkedalsveien 150A, 0754 Oslo`
- Source: `https://www.nav.no/kontor/nav-vestre-aker`
- Proposed ruling: none
- My ruling: right. Live page shows Besøksadresse Sørkedalsveien 150A, 0754 OSLO, with the entrance note as a separate line below. Pipeline holds the address itself; the key adds the entrance direction. Same address, not stale.

No quote: the value comes from a register.

### Row 214, openingHours, in 0301

- Unit: `org:991381295`
- Key value: `Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-vestre-aker`
- Proposed ruling: none
- My ruling: right. Live page: Åpningstider når du ikke har avtale, Mandag to Fredag 11:00–15:00, matching the pipeline. The key adds telefontid 09:00–15:00, which belongs to the national Nav phone line, not drop-in hours. Same hours written differently.

No quote: the value comes from a register.

### Row 214, website, in 0301

- Unit: `org:991381295`
- Key value: `https://www.nav.no`
- Pipeline value: `https://www.nav.no/kontor/nav-vestre-aker`
- Source: `https://www.nav.no/kontor/nav-vestre-aker`
- Proposed ruling: none
- My ruling: right. Live page is the office own Nav page, heading names the office. The key holds the generic nav.no front page; the pipeline holds the unit page. Both valid, pipeline more specific.

Quotes:

```text
Nav Vestre Aker
```

### Row 213, openingHours, in 0301

- Unit: `org:992515422`
- Key value: `Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-ullern`
- Proposed ruling: none
- My ruling: right. Live page: Åpningstider når du ikke har avtale, Mandag to Fredag 11:00–15:00, matching the pipeline. The key adds telefontid 09:00–15:00, which belongs to the national Nav phone line, not drop-in hours. Same hours written differently.

No quote: the value comes from a register.

### Row 213, website, in 0301

- Unit: `org:992515422`
- Key value: `https://www.nav.no`
- Pipeline value: `https://www.nav.no/kontor/nav-ullern`
- Source: `https://www.nav.no/kontor/nav-ullern`
- Proposed ruling: none
- My ruling: right. Live page is the office own Nav page, heading names the office. The key holds the generic nav.no front page; the pipeline holds the unit page. Both valid, pipeline more specific.

Quotes:

```text
Nav Ullern
```

### Row 205, openingHours, in 0301

- Unit: `org:992516100`
- Key value: `Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-grorud`
- Proposed ruling: none
- My ruling: right. Live page: Åpningstider når du ikke har avtale, Mandag to Fredag 11:00–15:00, matching the pipeline. The key adds telefontid 09:00–15:00, which belongs to the national Nav phone line, not drop-in hours. Same hours written differently.

No quote: the value comes from a register.

### Row 205, website, in 0301

- Unit: `org:992516100`
- Key value: `https://www.nav.no`
- Pipeline value: `https://www.nav.no/kontor/nav-grorud`
- Source: `https://www.nav.no/kontor/nav-grorud`
- Proposed ruling: none
- My ruling: right. Live page is the office own Nav page, heading names the office. The key holds the generic nav.no front page; the pipeline holds the unit page. Both valid, pipeline more specific.

Quotes:

```text
Nav Grorud
```

### Row 211, openingHours, in 0301

- Unit: `org:992517239`
- Key value: `Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-stovner`
- Proposed ruling: none
- My ruling: right. Live page: Åpningstider når du ikke har avtale, Mandag to Fredag 11:00–15:00, matching the pipeline. The key adds telefontid 09:00–15:00, which belongs to the national Nav phone line, not drop-in hours. Same hours written differently.

No quote: the value comes from a register.

### Row 211, website, in 0301

- Unit: `org:992517239`
- Key value: `https://www.nav.no`
- Pipeline value: `https://www.nav.no/kontor/nav-stovner`
- Source: `https://www.nav.no/kontor/nav-stovner`
- Proposed ruling: none
- My ruling: right. Live page is the office own Nav page, heading names the office. The key holds the generic nav.no front page; the pipeline holds the unit page. Both valid, pipeline more specific.

Quotes:

```text
Nav Stovner
```

### Row 212, openingHours, in 0301

- Unit: `org:992517301`
- Key value: `Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-sondre-nordstrand`
- Proposed ruling: none
- My ruling: right. Live page: Åpningstider når du ikke har avtale, Mandag to Fredag 11:00–15:00, matching the pipeline. The key adds telefontid 09:00–15:00, which belongs to the national Nav phone line, not drop-in hours. Same hours written differently.

No quote: the value comes from a register.

### Row 212, website, in 0301

- Unit: `org:992517301`
- Key value: `https://www.nav.no`
- Pipeline value: `https://www.nav.no/kontor/nav-sondre-nordstrand`
- Source: `https://www.nav.no/kontor/nav-sondre-nordstrand`
- Proposed ruling: none
- My ruling: right. Live page is the office own Nav page, heading names the office. The key holds the generic nav.no front page; the pipeline holds the unit page. Both valid, pipeline more specific.

Quotes:

```text
Nav Søndre Nordstrand
```

### Row 215, openingHours, in 0301

- Unit: `org:992517379`
- Key value: `Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-ostensjo`
- Proposed ruling: none
- My ruling: right. Live page: Åpningstider når du ikke har avtale, Mandag to Fredag 11:00–15:00, matching the pipeline. The key adds telefontid 09:00–15:00, which belongs to the national Nav phone line, not drop-in hours. Same hours written differently.

No quote: the value comes from a register.

### Row 215, website, in 0301

- Unit: `org:992517379`
- Key value: `https://www.nav.no`
- Pipeline value: `https://www.nav.no/kontor/nav-ostensjo`
- Source: `https://www.nav.no/kontor/nav-ostensjo`
- Proposed ruling: none
- My ruling: right. Live page is the office own Nav page, heading names the office. The key holds the generic nav.no front page; the pipeline holds the unit page. Both valid, pipeline more specific.

Quotes:

```text
Nav Østensjø
```

### Row 206, openingHours, in 0301

- Unit: `org:994672851`
- Key value: `Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-grunerlokka`
- Proposed ruling: none
- My ruling: right. Live page: Åpningstider når du ikke har avtale, Mandag to Fredag 11:00–15:00, matching the pipeline. The key adds telefontid 09:00–15:00, which belongs to the national Nav phone line, not drop-in hours. Same hours written differently.

No quote: the value comes from a register.

### Row 206, website, in 0301

- Unit: `org:994672851`
- Key value: `https://www.nav.no`
- Pipeline value: `https://www.nav.no/kontor/nav-grunerlokka`
- Source: `https://www.nav.no/kontor/nav-grunerlokka`
- Proposed ruling: none
- My ruling: right. Live page is the Nav Grunerlokka office page and shows this unit's org number. The key holds the nav.no front page; the office page is more specific and still valid.

Quotes:

```text
Nav Grünerløkka
```

### Row 208, openingHours, in 0301

- Unit: `org:994753908`
- Key value: `Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-nordstrand`
- Proposed ruling: none
- My ruling: right. Live Nav Nordstrand page lists drop-in Monday to Friday 11:00–15:00, matching the pipeline. The key's phone time (weekdays 09:00–15:00) belongs to Nav's national phone line, so same hours written differently.

No quote: the value comes from a register.

### Row 208, website, in 0301

- Unit: `org:994753908`
- Key value: `https://www.nav.no`
- Pipeline value: `https://www.nav.no/kontor/nav-nordstrand`
- Source: `https://www.nav.no/kontor/nav-nordstrand`
- Proposed ruling: none
- My ruling: right. Live page is the Nav Nordstrand office page with this unit's org number. The key holds the nav.no front page; the office page is more specific and still valid.

Quotes:

```text
Nav Nordstrand
```

### Row 204, openingHours, in 0301

- Unit: `org:994753924`
- Key value: `Drop-in mandag–fredag 11:00–15:00. Telefontid hverdager 09:00–15:00`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-gamle-oslo`
- Proposed ruling: none
- My ruling: right. Live Nav Gamle Oslo page lists drop-in Monday to Friday 11:00–15:00, matching the pipeline. The key's phone time (weekdays 09:00–15:00) belongs to Nav's national phone line, so same hours written differently.

No quote: the value comes from a register.

### Row 204, website, in 0301

- Unit: `org:994753924`
- Key value: `https://www.nav.no`
- Pipeline value: `https://www.nav.no/kontor/nav-gamle-oslo`
- Source: `https://www.nav.no/kontor/nav-gamle-oslo`
- Proposed ruling: none
- My ruling: right. Live page is the Nav Gamle Oslo office page with this unit's org number. The key holds the nav.no front page; the office page is more specific and still valid.

Quotes:

```text
Nav Gamle Oslo
```

### Row 231, website, in 0301

- Unit: `url:oslo.kommune.no/helse-og-omsorg/psykisk-helsehjelp/kortvarige-og-moderate-psykiske-utfordringer/ved-milde-til-moderate-psykiske-utfordringer/rask-psykisk-helsehjelp-bydel-vestre-aker`
- Key value: `https://www.oslo.kommune.no`
- Pipeline value: `https://www.oslo.kommune.no/helse-og-omsorg/psykisk-helsehjelp/kortvarige-og-moderate-psykiske-utfordringer/ved-milde-til-moderate-psykiske-utfordringer/rask-psykisk-helsehjelp-bydel-vestre-aker/`
- Source: `https://www.oslo.kommune.no/helse-og-omsorg/psykisk-helsehjelp/kortvarige-og-moderate-psykiske-utfordringer/ved-milde-til-moderate-psykiske-utfordringer/rask-psykisk-helsehjelp-bydel-vestre-aker/`
- Proposed ruling: none
- My ruling: right. I checked both URLs: the pipeline's website is also right for this service.

Quotes:

```text
Rask psykisk helsehjelp – Bydel Vestre Aker
```

### Row 225, website, in 0301

- Unit: `url:oslo.kommune.no/helse-og-omsorg/rustjenester/alle-rusinstitusjoner/prindsen-mottakssenter`
- Key value: `https://www.oslo.kommune.no`
- Pipeline value: `https://www.oslo.kommune.no/helse-og-omsorg/rustjenester/alle-rusinstitusjoner/prindsen-mottakssenter/`
- Source: `https://www.oslo.kommune.no/helse-og-omsorg/rustjenester/alle-rusinstitusjoner/prindsen-mottakssenter/`
- Proposed ruling: none
- My ruling: right. I checked both URLs: the pipeline's website is also right for this service.

Quotes:

```text
Prindsen mottakssenter
```

### Row 302, openingHours, in 3403

- Unit: `org:989425226`
- Key value: `Man-tor kl. 10:00–15:00; Fre kl. 10:00–13:00`
- Pipeline value: `Man-tor kl. 10:00–15:00, Fre kl. 10:00–13:00`
- Source: `https://www.hamar.kommune.no/frivillighet/hamar-frivilligsentral/`
- Proposed ruling: none
- My ruling: right. Checked by hand in my browser: the source page shows the pipeline value, and the key value is right too.

Quotes:

```text
Man-tor kl 10.00-15.00
Fre kl 10.00-13.00
```

### Row 11, openingHours, in 3403

- Unit: `org:990229023`
- Key value: `Drop-in mandag og onsdag 12:00–14:00, fredag 10:00–12:00`
- Pipeline value: `Mandag kl. 12:00–14:00, Onsdag kl. 12:00–14:00, Fredag kl. 10:00–12:00`
- Source: `https://www.nav.no/kontor/nav-hamar`
- Proposed ruling: none
- My ruling: right. Checked by hand in my browser: the source page shows the pipeline value, and the key value is right too.

No quote: the value comes from a register.

### Row 11, website, in 3403

- Unit: `org:990229023`
- Key value: `https://www.nav.no`
- Pipeline value: `https://www.nav.no/kontor/nav-hamar`
- Source: `https://www.nav.no/kontor/nav-hamar`
- Proposed ruling: none
- My ruling: key stale. Checked by hand in my browser: the pipeline value is right and the key value is out of date.

Quotes:

```text
Nav Hamar
```

### Row 318, address, in 3405

- Unit: `org:973660853`
- Key value: `Anne Mouruds veg 10 G, 2615 Lillehammer`
- Pipeline value: `Anne Mouruds veg 10G, 2615 LILLEHAMMER`
- Source: `https://data.brreg.no/enhetsregisteret/api/underenheter/973660853`
- Proposed ruling: none
- My ruling: right. Same address. Brreg writes 10G in capitals; the live Red Cross page writes Anne Mouruds veg 10 G, 2615 Lillehammer. Only formatting differs.

No quote: the value comes from a register.

### Row 318, website, in 3405

- Unit: `org:973660853`
- Key value: `https://www.rodekors.no/lokalforeninger/oppland/lillehammer/`
- Pipeline value: `https://www.rodekors.no/lillehammer`
- Source: `https://www.rodekors.no/lillehammer`
- Proposed ruling: none
- My ruling: right. Both URLs serve the same live Lillehammer Red Cross page. The pipeline's short URL is the one Brreg lists for the unit; the key's longer path is not outdated.

Quotes:

```text
Lillehammer Røde Kors
```

### Row 365, openingHours, in 3405

- Unit: `org:993258091`
- Key value: `Drop-in mandag–torsdag 12:00–14:00 og fredag 10:00–12:00. Telefontid hverdager 09:00–15:00`
- Pipeline value: `Mandag kl. 12:00–14:00, Tirsdag kl. 12:00–14:00, Onsdag kl. 12:00–14:00, Torsdag kl. 12:00–14:00, Fredag kl. 10:00–12:00`
- Source: `https://www.nav.no/kontor/nav-lillehammer-gausdal`
- Proposed ruling: none
- My ruling: right. Live page 23.12.2026: the same drop-in hours, Monday to Thursday 12:00–14:00 and Friday 10:00–12:00. The key adds the phone hours of Nav's national line. Same hours written differently.

No quote: the value comes from a register.

### Row 365, website, in 3405

- Unit: `org:993258091`
- Key value: `https://www.nav.no/kontor/nav-lillehammer-regionen`
- Pipeline value: `https://www.nav.no/kontor/nav-lillehammer-gausdal`
- Source: `https://www.nav.no/kontor/nav-lillehammer-gausdal`
- Proposed ruling: none
- My ruling: right. Nav renamed the office from Nav Lillehammer-Gausdal. On 23.12.2026 the pipeline's older address redirects to the key's page, so both reach the office.

Quotes:

```text
Nav Lillehammer-Gausdal
```

### Row 101, openingHours, in 3411

- Unit: `org:994011073`
- Key value: `Drop-in mandag og onsdag 12:00–13:00, fredag 10:00–11:00. Telefontid hverdager 09:00–15:00`
- Pipeline value: `Mandag kl. 12:00–14:00, Onsdag kl. 12:00–14:00, Fredag kl. 10:00–12:00`
- Source: `https://www.nav.no/kontor/nav-ringsaker`
- Proposed ruling: none
- My ruling: pipeline wrong. Live Nav Ringsaker page (org number matches) shows Monday and Wednesday 12:00–13:00, Friday 10:00–11:00, Tue/Thu appointment only. The key has these hours since 23.12.2026. The pipeline still holds the older 12:00–14:00 and 10:00–12:00 hours: outdated.

No quote: the value comes from a register.

### Row 104, openingHours, in 3413

- Unit: `org:992972831`
- Key value: `Selvbetjent mottak mandag, tirsdag, torsdag og fredag 09:00–14:30 og onsdag 12:00–14:30; betjent mottak onsdag 09:00–12:00`
- Pipeline value: `Onsdag kl. 09:00–12:00`
- Source: `https://www.nav.no/kontor/nav-stange`
- Proposed ruling: none
- My ruling: pipeline wrong. Checked by hand in my browser: the source page does not show the pipeline value. The key value is right.

No quote: the value comes from a register.

## 7. Sample outside the key

The sample holds 2 of 20 accepted units from the pilot kommuner the key does not cover. Only 2 units could be drawn, so this is 2 of 20, not a full sample. Fields with my check: 5 of 5.

### 3401, `org:920585817`

Sources: brreg `920585817`; page `https://innlandet.sv.no/kontakt/lokallag/kongsvinger/`

#### name

- Value: `Kongsvinger SV`
- Source: `https://innlandet.sv.no/kontakt/lokallag/kongsvinger/`
- Proposed check: none
- My check: right. Live page heading and Brreg both name the unit Kongsvinger SV. Note: it is a political party branch with no active board, which may be out of scope for the directory.

Quotes:

```text
Kongsvinger SV
```

#### website

- Value: `https://innlandet.sv.no/kontakt/lokallag/kongsvinger/`
- Source: `https://innlandet.sv.no/kontakt/lokallag/kongsvinger/`
- Proposed check: none
- My check: right. Live page is the Kongsvinger SV branch page; Brreg's listed short URL redirects to it.

Quotes:

```text
Kongsvinger SV
```

### 3446, `org:911665794`

Sources: brreg `911665794`; page `https://www.gran.kommune.no/tjenester/helse-og-omsorg/legehjelp-og-vaksinering/legevakt`

#### email

- Value: `resepsjon@granlegevakt.nhn.no`
- Source: `https://www.gran.kommune.no/tjenester/helse-og-omsorg/legehjelp-og-vaksinering/legevakt`
- Proposed check: none
- My check: right. Live Gran kommune legevakt page lists this address under Kontakt for Lunner og Gran legevakt.

Quotes:

```text
resepsjon@granlegevakt.nhn.no resepsjon@granlegevakt.nhn.no
```

#### name

- Value: `Legevakt`
- Source: `https://www.gran.kommune.no/tjenester/helse-og-omsorg/legehjelp-og-vaksinering/legevakt`
- Proposed check: none
- My check: pipeline wrong. Partial. Legevakt is only the generic page heading; the live page names the unit Lunner og Gran legevakt and Brreg names it Lunner og Gran interkommunale legevakt.

Quotes:

```text
Legevakt
```

#### website

- Value: `https://www.gran.kommune.no/tjenester/helse-og-omsorg/legehjelp-og-vaksinering/legevakt`
- Source: `https://www.gran.kommune.no/tjenester/helse-og-omsorg/legehjelp-og-vaksinering/legevakt`
- Proposed check: none
- My check: right. Live page is Gran kommune's own legevakt page with the unit's contact details, address and opening hours.

Quotes:

```text
Legevakt
```
