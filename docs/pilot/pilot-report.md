# Pilot report

I score the committed lock and curated files with `npm run score`, against the answer key frozen on 17.11.2026, `test/lavterskel-changes.json` and my checks in `test/pilot-checks.json`. The oldest cached page behind these locks was fetched on 17.11.2026. Nothing in this report is on the live site.

## 1. Pass mark

| Rule | Measured | Target | Result |
|---|---|---|---|
| 1. Zero wrong values in the key kommuner | 24 wrong. Differ from the key: 62; ruled key stale or right by me: 38 | 0 | fail |
| 2. At most 1 unit in 10 with a field in review, in all pilot kommuner | 5 of 6 units (83.3%). Waiting for their inclusion answer, not counted: 1703 | at most 1 in 10 | fail |
| 3. At least 9 in 10 key rows found in the key kommuner | 29 of 121 (24%) | at least 109 of 121 | fail |
| 4. Lavterskel badges match the key, apart from the rows I decide once | rows that differ: none | none | pass |
| 5. Zero wrong values in the sample outside the key | 3 wrong. Fields checked by me: 7 of 7; units drawn: 2 of 20 | 0, with every sampled field checked by me | fail |

Overall: **not passed yet**.

Done when every disagreement has my ruling and every sampled field my check: disagreements ruled by me 62 of 62; sampled fields checked by me 7 of 7. Left to check by hand in the kommuner that block ClaudeBot: 0.

## 2. Per kommune

| Kommune | Units | Waiting for inclusion | Units with review | Accepted fields | Review fields | Dropped fields | Note |
|---|---|---|---|---|---|---|---|
| 0301 Oslo | 1201 | 1199 | 2 | 3322 | 443 | 364 |  |
| 3401 Kongsvinger | 40 | 39 | 1 | 113 | 27 | 46 |  |
| 3403 Hamar | 50 | 49 | 1 | 141 | 30 | 38 |  |
| 3405 Lillehammer | 42 | 42 | 0 | 115 | 13 | 9 |  |
| 3407 Gjøvik | 31 | 31 | 0 | 89 | 12 | 11 |  |
| 3411 Ringsaker | 35 | 35 | 0 | 100 | 12 | 9 |  |
| 3412 Løten | 33 | 32 | 1 | 85 | 42 | 59 |  |
| 3413 Stange | 35 | 35 | 0 | 96 | 26 | 35 |  |
| 3414 Nord-Odal | 27 | 27 | 0 | 72 | 35 | 32 |  |
| 3415 Sør-Odal | 8 | 8 | 0 | 25 | 3 | 8 |  |
| 3416 Eidskog | 7 | 7 | 0 | 21 | 2 | 3 |  |
| 3417 Grue | 6 | 6 | 0 | 15 | 4 | 0 |  |
| 3418 Åsnes | 6 | 6 | 0 | 20 | 1 | 0 |  |
| 3419 Våler (Innlandet) | 10 | 10 | 0 | 25 | 8 | 13 |  |
| 3420 Elverum | 17 | 17 | 0 | 50 | 3 | 3 |  |
| 3421 Trysil | 11 | 11 | 0 | 32 | 3 | 1 |  |
| 3422 Åmot | 2 | 2 | 0 | 6 | 1 | 0 |  |
| 3423 Stor-Elvdal | 6 | 6 | 0 | 19 | 1 | 1 |  |
| 3424 Rendalen | 6 | 6 | 0 | 13 | 0 | 0 |  |
| 3425 Engerdal | 4 | 4 | 0 | 13 | 0 | 1 |  |
| 3426 Tolga | 3 | 3 | 0 | 7 | 1 | 0 |  |
| 3427 Tynset | 11 | 11 | 0 | 32 | 2 | 1 |  |
| 3428 Alvdal | 1 | 1 | 0 | 3 | 0 | 0 |  |
| 3429 Folldal | 0 | 0 | 0 | 0 | 0 | 0 |  |
| 3430 Os | 4 | 4 | 0 | 10 | 5 | 5 |  |
| 3431 Dovre | 6 | 6 | 0 | 11 | 1 | 1 |  |
| 3432 Lesja | 1 | 1 | 0 | 4 | 1 | 0 |  |
| 3433 Skjåk | 3 | 3 | 0 | 12 | 0 | 0 |  |
| 3434 Lom | 2 | 2 | 0 | 5 | 0 | 1 |  |
| 3435 Vågå | 7 | 7 | 0 | 21 | 1 | 0 |  |
| 3436 Nord-Fron | 4 | 4 | 0 | 13 | 0 | 0 |  |
| 3437 Sel | 10 | 10 | 0 | 26 | 4 | 2 |  |
| 3438 Sør-Fron | 2 | 2 | 0 | 4 | 1 | 0 |  |
| 3439 Ringebu | 0 | 0 | 0 | 0 | 0 | 0 |  |
| 3440 Øyer | 3 | 3 | 0 | 11 | 1 | 0 |  |
| 3441 Gausdal | 8 | 8 | 0 | 24 | 6 | 5 |  |
| 3442 Østre Toten | 11 | 11 | 0 | 34 | 4 | 1 |  |
| 3443 Vestre Toten | 11 | 11 | 0 | 30 | 7 | 1 |  |
| 3446 Gran | 20 | 19 | 0 | 53 | 2 | 5 |  |
| 3447 Søndre Land | 3 | 3 | 0 | 8 | 0 | 1 |  |
| 3448 Nordre Land | 3 | 3 | 0 | 12 | 0 | 0 |  |
| 3449 Sør-Aurdal | 4 | 4 | 0 | 10 | 2 | 2 |  |
| 3450 Etnedal | 0 | 0 | 0 | 0 | 0 | 0 |  |
| 3451 Nord-Aurdal | 7 | 7 | 0 | 22 | 0 | 0 |  |
| 3452 Vestre Slidre | 4 | 4 | 0 | 8 | 2 | 2 |  |
| 3453 Øystre Slidre | 1 | 1 | 0 | 2 | 0 | 0 |  |
| 3454 Vang | 3 | 3 | 0 | 7 | 2 | 0 |  |

## 3. Review reasons, ranked

708 fields are in review. A field with more than one reason counts under each.

| Fields | Gate | Reason |
|---|---|---|
| 197 | safety | a mobile on the unit page needs its role label |
| 144 | validity | Kartverket does not know the address |
| 102 | safety | no quote on referral |
| 88 | safety | the referral quotes disagree or the negation is unclear |
| 84 | agreement | 1 other source(s) disagree |
| 77 | rule | a number next to a possible name, with no role word |
| 30 | agreement | 2 other source(s) disagree |
| 30 | rule | the page is shared by 2 units |
| 24 | safety | free and paid quotes together need my eye |
| 19 | rule | the page is shared by 19 units |
| 15 | rule | the hours are longer than 200 characters |
| 15 | validity | hours are longer than 200 characters |
| 14 | rule | the page is shared by 4 units |
| 8 | agreement | 3 other source(s) disagree |
| 7 | rule | the page is shared by 6 units |
| 3 | agreement | 5 other source(s) disagree |
| 3 | rule | place part does not match Kartverket |
| 3 | rule | the page is shared by 3 units |
| 2 | rule | the page is shared by 8 units |
| 1 | agreement | 12 other source(s) disagree |
| 1 | agreement | 6 other source(s) disagree |
| 1 | agreement | 8 other source(s) disagree |
| 1 | rule | Nav lists a note on the hours |
| 1 | rule | Nav lists appointment-only hours |
| 1 | rule | Nav lists more than one reception |
| 1 | rule | a short number with only "ring" beside it |
| 1 | safety | no quote on cost |

## 4. Inclusion questions

1703 units wait for my "include this unit?" answer. My time for them: about 852 minutes. That is an estimate at 30 seconds a question; each answer is saved in the curated file and never asked again.

| Kommune | Questions |
|---|---|
| 0301 Oslo | 1199 |
| 3401 Kongsvinger | 39 |
| 3403 Hamar | 49 |
| 3405 Lillehammer | 42 |
| 3407 Gjøvik | 31 |
| 3411 Ringsaker | 35 |
| 3412 Løten | 32 |
| 3413 Stange | 35 |
| 3414 Nord-Odal | 27 |
| 3415 Sør-Odal | 8 |
| 3416 Eidskog | 7 |
| 3417 Grue | 6 |
| 3418 Åsnes | 6 |
| 3419 Våler (Innlandet) | 10 |
| 3420 Elverum | 17 |
| 3421 Trysil | 11 |
| 3422 Åmot | 2 |
| 3423 Stor-Elvdal | 6 |
| 3424 Rendalen | 6 |
| 3425 Engerdal | 4 |
| 3426 Tolga | 3 |
| 3427 Tynset | 11 |
| 3428 Alvdal | 1 |
| 3430 Os | 4 |
| 3431 Dovre | 6 |
| 3432 Lesja | 1 |
| 3433 Skjåk | 3 |
| 3434 Lom | 2 |
| 3435 Vågå | 7 |
| 3436 Nord-Fron | 4 |
| 3437 Sel | 10 |
| 3438 Sør-Fron | 2 |
| 3440 Øyer | 3 |
| 3441 Gausdal | 8 |
| 3442 Østre Toten | 11 |
| 3443 Vestre Toten | 11 |
| 3446 Gran | 19 |
| 3447 Søndre Land | 3 |
| 3448 Nordre Land | 3 |
| 3449 Sør-Aurdal | 4 |
| 3451 Nord-Aurdal | 7 |
| 3452 Vestre Slidre | 4 |
| 3453 Øystre Slidre | 1 |
| 3454 Vang | 3 |

## 5. Recall

Found 29 of 121 key rows in the key kommuner. A row counts as found while its unit waits for my inclusion answer. Lost: 92.

- Row 210 in 0301, Nav St. Hanshaugen. Lost at extract: no values extracted. Website: `https://www.nav.no`
- Row 216 in 0301, Oslo Krisesenter. Lost at fetch: not fetched. Website: `https://www.oslokrisesenter.no`
- Row 218 in 0301, Overgrepsmottaket, Legevakten i Oslo. Lost at verify (no unit): fetched, no unit id. Website: `https://www.oslo.kommune.no/helse-og-omsorg/akutt-helsehjelp-og-legevakt/legevakt-oslo/overgrepsmottaket/`
- Row 219 in 0301, Alternativ til Vold (ATV) Oslo. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by address and phone. Website: `https://atv-stiftelsen.no`
- Row 220 in 0301, Vake kirkelig ressurssenter mot seksuelle overgrep. Lost at discover: ressurssenteret.no is known, but discover lists no page at this address. Website: `https://www.ressurssenteret.no`
- Row 221 in 0301, Psykososial akuttjeneste, Legevakten i Oslo. Lost at verify (no unit): fetched, no unit id. Website: `https://www.oslo.kommune.no/helse-og-omsorg/akutt-helsehjelp-og-legevakt/psykososial-akuttjeneste/`
- Row 222 in 0301, Legevakten i Oslo. Lost at verify (no unit): fetched, no unit id. Website: `https://www.oslo.kommune.no/helse-og-omsorg/akutt-helsehjelp-og-legevakt/legevakt-oslo/`
- Row 223 in 0301, Uteseksjonen, Oslo kommune. Lost at fetch: not fetched. Website: `https://www.oslo.kommune.no`
- Row 224 in 0301, Uteseksjonens psykologtjeneste. Lost at fetch: not fetched. Website: `https://www.oslo.kommune.no`
- Row 225 in 0301, Prindsen mottakssenter. Lost at discover: the key's website is the kommune's front page. Website: `https://www.oslo.kommune.no`
- Row 226 in 0301, Feltpleien i Oslo (Frelsesarmeen). Lost at discover: frelsesarmeen.no was not found by any register, sitemap or catalogue. Website: `https://frelsesarmeen.no`
- Row 227 in 0301, Fyrlyset, Oslo (Frelsesarmeen). Lost at discover: frelsesarmeen.no was not found by any register, sitemap or catalogue. Website: `https://frelsesarmeen.no`
- Row 228 in 0301, LINK Oslo. Lost at extract: no values extracted. Website: `https://linkoslo.no`
- Row 231 in 0301, Rask psykisk helsehjelp – Bydel Vestre Aker. Lost at discover: the key's website is the kommune's front page. Website: `https://www.oslo.kommune.no`
- Row 233 in 0301, Kontoret for fri rettshjelp, Oslo kommune. Lost at discover: the key's website is the kommune's front page. Website: `https://www.oslo.kommune.no`
- Row 234 in 0301, JURK – Juridisk rådgivning for kvinner. Lost at fetch: not fetched. Website: `https://foreninger.uio.no/jurk/`
- Row 235 in 0301, Gatejuristen. Lost at discover: kirkensbymisjon.no is known, but discover lists no page at this address. Website: `https://kirkensbymisjon.no/gatejuristen/`
- Row 236 in 0301, Barnevernvakten i Oslo. Lost at discover: barnevernvakten.no is known, but discover lists no page at this address. Website: `https://www.barnevernvakten.no/kommuner/oslo-kommune`
- Row 237 in 0301, Familievernkontoret Christiania. Lost at discover: bufdir.no is known, but discover lists no page at this address. Website: `https://www.bufdir.no`
- Row 238 in 0301, Familievernkontoret Enerhaugen. Lost at discover: bufdir.no is known, but discover lists no page at this address. Website: `https://www.bufdir.no`
- Row 239 in 0301, Familievernkontoret Homansbyen. Lost at fetch: not fetched. Website: `https://www.bufdir.no`
- Row 240 in 0301, Familievernkontoret Oslo Nord. Lost at fetch: not fetched. Website: `https://www.bufdir.no`
- Row 242 in 0301, Helsestasjon for ungdom (HFU) i Oslo. Lost at discover: the key's website is the kommune's front page. Website: `https://www.oslo.kommune.no`
- Row 243 in 0301, Oslohjelpa. Lost at discover: the key's website is the kommune's front page. Website: `https://www.oslo.kommune.no`
- Row 244 in 0301, Boligkontorene i Oslo. Lost at discover: the key's website is the kommune's front page. Website: `https://www.oslo.kommune.no`
- Row 245 in 0301, Stovner boligkontor. Lost at discover: the key's website is the kommune's front page. Website: `https://www.oslo.kommune.no`
- Row 246 in 0301, Økonomisk rådgivning og gjeldsrådgivning, Oslo kommune. Lost at discover: the key's website is the kommune's front page. Website: `https://www.oslo.kommune.no`
- Row 247 in 0301, Bymisjonssenteret, Oslo (Kirkens Bymisjon). Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by address and phone. Website: `https://kirkensbymisjon.no`
- Row 10 in 3403, Familievernkontoret Innlandet Øst, avdeling Hamar. Lost at fetch: not fetched. Website: `https://www.bufdir.no/familie/familievernkontorer/oversikt/innlandet-ost/`
- Row 13 in 3403, Tjeneste psykisk helse og rus, Hamar kommune. Lost at discover: not in the sitemap of hamar.kommune.no. Website: `https://www.hamar.kommune.no/helseogomsorg/psykisk-helse-og-rus/`
- Row 14 in 3403, Ringsaker interkommunale barnevernvakt. Lost at discover: ringsaker.kommune.no has no sitemap. Website: `https://www.ringsaker.kommune.no/tjenester/barn-oppvekst-og-laering/barnevern/melding-til-barneverntjenesten`
- Row 118 in 3403, Nok. Hamar. Lost at fetch: not fetched. Website: `https://www.nokhamar.no`
- Row 301 in 3403, Sagatun Brukerstyrt Senter. Lost at extract: no values extracted. Website: `https://sagatun.no/`
- Row 303 in 3403, Høbben, et sted for ungdom. Lost at discover: not in the sitemap of hamar.kommune.no. Website: `https://www.hamar.kommune.no/hobben/hobben-et-sted-for-ungdom`
- Row 304 in 3403, CRUX Arbeideren. Lost at discover: stiftelsencrux.no was not found by any register, sitemap or catalogue. Website: `https://stiftelsencrux.no/vare-virksomheter/hamartiltakene/crux-arbeideren`
- Row 305 in 3403, Evangeliesenteret kontaktsenter Hamar. Lost at discover: evangeliesenteret.no was not found by any register, sitemap or catalogue. Website: `https://www.evangeliesenteret.no/kontaktsenter/hamar`
- Row 306 in 3403, Blå Kors barnas stasjon Hamar. Lost at discover: blakors.no is known, but discover lists no page at this address. Website: `https://www.blakors.no/barnas-stasjon/hamar/`
- Row 307 in 3403, Støttesenter for pårørende, Hospice Sangen. Lost at discover: haraldsplass.org was not found by any register, sitemap or catalogue. Website: `https://www.haraldsplass.org/hospice-sangen/`
- Row 308 in 3403, Hamar Røde Kors. Lost at discover: rodekors.no is known, but discover lists no page at this address. Website: `https://www.rodekors.no/lokalforeninger/hedmark/hamar/`
- Row 309 in 3403, BUA Hamar. Lost at discover: stiftelsencrux.no was not found by any register, sitemap or catalogue. Website: `https://stiftelsencrux.no/vare-virksomheter/hamartiltakene/bua-hamar`
- Row 310 in 3403, Åpen barnehage (Ankerløkken barnehage). Lost at discover: not in the sitemap of hamar.kommune.no. Website: `https://www.hamar.kommune.no/category1034.html`
- Row 311 in 3403, Prestrud ungdomsklubb. Lost at discover: no website in the key, and no unit matched by name and address.
- Row 312 in 3403, Fritidsklubb Wiik. Lost at discover: no website in the key, and no unit matched by name and address.
- Row 313 in 3403, Terningkast 7. Lost at discover: terningkast7.no is known, but discover lists no page at this address. Website: `https://www.terningkast7.no/`
- Row 314 in 3403, Parkrun Ankerskogen. Lost at discover: parkrun.no was not found by any register, sitemap or catalogue. Website: `https://www.parkrun.no/ankerskogen/`
- Row 15 in 3405, Rask psykisk helsehjelp, Lillehammer kommune. Lost at verify (no unit): fetched, no unit id. Website: `https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/`
- Row 16 in 3405, Gudbrandsdal Krisesenter IKS. Lost at extract: no values extracted. Website: `https://gudbrandsdal-krisesenter.no`
- Row 17 in 3405, Housing First, Lillehammer kommune. Lost at verify (no unit): fetched, no unit id. Website: `https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/housing-first/`
- Row 18 in 3405, Oppfølgingsteamet, Lillehammer kommune. Lost at verify (no unit): fetched, no unit id. Website: `https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/`
- Row 19 in 3405, Mottak for seksuelle overgrep, Lillehammer. Lost at discover: in the sitemap, but the path words filtered it out. Website: `https://lillehammer.kommune.no/om-kommunen/kontakt-oss/nod-og-vakttelefoner/`
- Row 315 in 3405, Lavterskeltilbud Storgata 9B. Lost at verify (no unit): fetched, no unit id. Website: `https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/arbeid-og-aktivitetstilbud/lavterskeltilbud-storgata-9b/`
- Row 316 in 3405, Lavterskeltilbud Gamlevegen 101. Lost at verify (no unit): fetched, no unit id. Website: `https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/lavterskeltilbud-for-personer-med-rusutfordringer/`
- Row 317 in 3405, Lillehammer Frivilligsentral. Lost at fetch: not fetched: its host was stopped. Website: `https://lillehammer.frivilligsentral.no/`
- Row 20 in 3407, Nav Gjøvik. Lost at discover: nav.no is known, but discover lists no page at this address. Website: `https://www.nav.no`
- Row 21 in 3407, Gjøvik Krisesenter IKS. Lost at fetch: not fetched. Website: `https://www.krisesenteret-gjovik.no`
- Row 22 in 3407, Jobbhus Gjøvik. Lost at discover: in the sitemap, but the path words filtered it out. Website: `https://www.gjovik.kommune.no/jobbhus/jeg-onsker-jobb/`
- Row 320 in 3407, Blå Kors gatenært Gjøvik (Kafe Kampen). Lost at discover: blakors.no is known, but discover lists no page at this address. Website: `https://www.blakors.no/gatenaert/kampen/`
- Row 321 in 3407, Fontenehuset Gjøvik. Lost at discover: fontenehusetgjovik.no was not found by any register, sitemap or catalogue. Website: `https://www.fontenehusetgjovik.no/`
- Row 322 in 3407, Gjøvik frivilligsentral avd. Sentrum. Lost at discover: gjovik.frivilligsentral.no was not found by any register, sitemap or catalogue. Website: `https://gjovik.frivilligsentral.no/`
- Row 323 in 3407, Gjøvik frivilligsentral avd. Øverby (Øverbykafeen og Torsdagstreff). Lost at discover: gjovik.frivilligsentral.no was not found by any register, sitemap or catalogue. Website: `https://gjovik.frivilligsentral.no/overby`
- Row 324 in 3407, PULS - ditt værested (Frelsesarmeen Gjøvik og Toten). Lost at discover: frelsesarmeen.no was not found by any register, sitemap or catalogue. Website: `https://frelsesarmeen.no/korps/puls-ditt-vaerested`
- Row 326 in 3407, Ung i Gjøvik (Ungdommens hus). Lost at verify (no unit): fetched, no unit id. Website: `https://www.gjovik.kommune.no/tjenester/barn-ungdom-og-familie/ung-i-gjovik/`
- Row 327 in 3407, Hverdag - Mat & Mening. Lost at discover: ashverdag.no was not found by any register, sitemap or catalogue. Website: `https://www.ashverdag.no/`
- Row 328 in 3407, Norsktrening (Gjøvik Røde Kors). Lost at discover: rodekors.no is known, but discover lists no page at this address. Website: `https://www.rodekors.no/lokalforeninger/oppland/gjovik/`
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
- Row 111 in 3412, Barnevernet i Løten. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by address and phone. Website: `https://www.loten.kommune.no/helse-sosial-og-familie/barn-unge-og-familie/barnevern/`
- Row 112 in 3412, Rask psykisk helsehjelp (RPH), Løten kommune. Lost at discover: not in the sitemap of loten.kommune.no. Website: `https://www.loten.kommune.no/helse-sosial-og-familie/psykisk-helse-og-rus/rask-psykisk-helsehjelp-rph/`
- Row 339 in 3412, Løten Frivilligsentral. Lost at fetch: not fetched. Website: `https://loten.frivilligsentral.no/`
- Row 341 in 3412, Felles aktivitet i Løtenhallen. Lost at verify (no unit): fetched, no unit id. Website: `https://www.loten.kommune.no/helse-sosial-og-familie/psykisk-helse-og-rustjenesten/aktiviteter-og-kurs/felles-aktivitet-i-lotenhallen/`
- Row 342 in 3412, BUA Løten. Lost at discover: in the sitemap, but the path words filtered it out. Website: `https://www.loten.kommune.no/kultur-og-aktivitet/fritidstilbud/bua-loten/`
- Row 105 in 3413, Stangehjelpa (avdeling for psykisk helse og rus), Stange kommune. Lost at extract: no values extracted. Website: `https://www.stange.kommune.no/helse-og-mestring/psykisk-helse-og-rus/stangehjelpa/`
- Row 106 in 3413, Psykososial krisehjelp, Stange kommune. Lost at verify (no unit): fetched, no unit id. Website: `https://www.stange.kommune.no/helse-og-mestring/psykisk-helse-og-rus/psykososial-krisehjelp/`
- Row 107 in 3413, Barneverntjenesten i Stange. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by address and phone. Website: `https://www.stange.kommune.no/helse-og-mestring/barn-unge-og-familie/barnevern/`
- Row 337 in 3413, Ungdomshuset i Ottestad. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by address and phone. Website: `https://www.stange.kommune.no/kultur-og-frivillighet/aktiviteter-for-ungdom/`
- Row 338 in 3413, Stange musikkverksted. Lost at verify (no match): a unit was built from its page, but no lock unit matches it by name, or by address and phone. Website: `https://www.stange.kommune.no/kultur-og-frivillighet/aktiviteter-for-ungdom/`
- Row 114 in 3420, Barneverntjenesten i Elverum. Lost at verify (no unit): fetched, no unit id. Website: `https://www.elverum.kommune.no/vare-tjenester/barnehage-og-skole/barnevern/kontakt-barnevernet/`
- Row 115 in 3420, Lavterskel rus- og psykisk helsehjelp (Annekset og Grip), Elverum kommune. Lost at verify (no unit): fetched, no unit id. Website: `https://www.elverum.kommune.no/vare-tjenester/helse-omsorg-og-sosiale-tjenester/rus-og-psykisk-helsetjenester/lavterskel-rus-og-psykisk-helsehjelp/`
- Row 116 in 3420, Ambulant akutt enhet (AAE), DPS Elverum-Hamar. Lost at verify (no unit): fetched, no unit id. Website: `https://www.elverum.kommune.no/vare-tjenester/helse-omsorg-og-sosiale-tjenester/rus-og-psykisk-helsetjenester/er-du-i-en-krisesituasjon-og-trenger-akutt-hjelp/`
- Row 117 in 3420, Nok. Elverum Ressurssenter. Lost at extract: no values extracted. Website: `https://nokelverum.no`
- Row 343 in 3420, Elverum frivilligsentral. Lost at fetch: not fetched. Website: `https://elverum.frivilligsentral.no/`
- Row 344 in 3420, Møteplassen Elverum. Lost at extract: no values extracted. Website: `https://moteplassen.elverum.no/`
- Row 345 in 3420, Treffpunktet (Møteplassen Elverum). Lost at discover: moteplassen.elverum.no is known, but discover lists no page at this address. Website: `https://moteplassen.elverum.no/index.php/treffpunkt`
- Row 346 in 3420, Ungdommens hus. Lost at verify (no unit): fetched, no unit id. Website: `https://www.elverum.kommune.no/vare-tjenester/barn-og-familie/ungdommens-hus/`

## 6. Disagreements

62 accepted values differ from the key. 62 have my ruling, and 0 wait for a check by hand.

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
- Key value: `Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-alna`
- Proposed ruling: none
- My ruling: right. Live page table "Åpningstider når du ikke har avtale" shows Mon-Fri 11.00-15.00, matching the pipeline. The key adds the national contact centre phone time (weekdays 9-15), which the page lists under the phone number, not as office hours.

No quote: the value comes from a register.

### Row 201, phone, in 0301

- Unit: `org:892517002`
- Key value: `55 55 33 33`
- Pipeline value: `02 180`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/958935420`
- Proposed ruling: none
- My ruling: pipeline wrong. Brreg source is the Oslo kommune entity (main switchboard), not this Nav office. The live Nav office page gives 55 55 33 33 as the number to call.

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
- Key value: `Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-bjerke`
- Proposed ruling: none
- My ruling: right. Live page table "Åpningstider når du ikke har avtale" shows Mon-Fri 11.00-15.00, matching the pipeline. The key adds the national contact centre phone time (weekdays 9-15), which the page lists under the phone number, not as office hours.

No quote: the value comes from a register.

### Row 202, phone, in 0301

- Unit: `org:892517142`
- Key value: `55 55 33 33`
- Pipeline value: `02 180`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/958935420`
- Proposed ruling: none
- My ruling: pipeline wrong. Brreg source is the Oslo kommune entity (main switchboard), not this Nav office. The live Nav office page gives 55 55 33 33 as the number to call.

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

### Row 209, openingHours, in 0301

- Unit: `org:990228884`
- Key value: `Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15. Drop-in økonomirådgivning onsdager 9–11`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-sagene`
- Proposed ruling: none
- My ruling: pipeline wrong. Live page shows Mon-Fri 11.00-15.00 as in the pipeline, but also "every Wednesday drop-in for economy advice 9 to 11", which the key has and the pipeline misses (partial).

No quote: the value comes from a register.

### Row 209, phone, in 0301

- Unit: `org:990228884`
- Key value: `55 55 33 33`
- Pipeline value: `02 180`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/958935420`
- Proposed ruling: none
- My ruling: pipeline wrong. Brreg source is the Oslo kommune entity (main switchboard), not this Nav office. The live Nav office page gives 55 55 33 33 as the number to call.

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
- Key value: `Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15`
- Pipeline value: `Fredag kl. 11:00–15:00, Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-nordre-aker`
- Proposed ruling: none
- My ruling: right. Live page shows Mon-Fri 11.00-15.00, matching the pipeline values. Day order in the pipeline starts with Fredag (cosmetic). Key adds the national phone time, listed on the page under the phone number.

No quote: the value comes from a register.

### Row 207, phone, in 0301

- Unit: `org:990228949`
- Key value: `55 55 33 33`
- Pipeline value: `02 180`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/958935420`
- Proposed ruling: none
- My ruling: pipeline wrong. Brreg source is the Oslo kommune entity (main switchboard), not this Nav office. The live Nav office page gives 55 55 33 33 as the number to call.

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
- Key value: `Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-frogner`
- Proposed ruling: none
- My ruling: right. Live page table "Åpningstider når du ikke har avtale" shows Mon-Fri 11.00-15.00, matching the pipeline. The key adds the national contact centre phone time (weekdays 9-15), which the page lists under the phone number, not as office hours.

No quote: the value comes from a register.

### Row 203, phone, in 0301

- Unit: `org:991381163`
- Key value: `55 55 33 33`
- Pipeline value: `02 180`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/958935420`
- Proposed ruling: none
- My ruling: pipeline wrong. Brreg source is the Oslo kommune entity (main switchboard), not this Nav office. The live Nav office page gives 55 55 33 33 as the number to call.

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
- Key value: `Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-vestre-aker`
- Proposed ruling: none
- My ruling: right. Live page: Åpningstider når du ikke har avtale, Mandag to Fredag 11.00–15.00, matching the pipeline. The key adds telefontid 9–15, which belongs to the national Nav phone line, not drop-in hours. Same hours written differently.

No quote: the value comes from a register.

### Row 214, phone, in 0301

- Unit: `org:991381295`
- Key value: `55 55 33 33`
- Pipeline value: `02 180`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/958935420`
- Proposed ruling: none
- My ruling: pipeline wrong. 02 180 comes from the Brreg record of Oslo kommune (org 958935420), the kommune switchboard, not this Nav office. The live office page shows only 55 55 33 33 (4 times) and never 02 180.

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
- Key value: `Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-ullern`
- Proposed ruling: none
- My ruling: right. Live page: Åpningstider når du ikke har avtale, Mandag to Fredag 11.00–15.00, matching the pipeline. The key adds telefontid 9–15, which belongs to the national Nav phone line, not drop-in hours. Same hours written differently.

No quote: the value comes from a register.

### Row 213, phone, in 0301

- Unit: `org:992515422`
- Key value: `55 55 33 33`
- Pipeline value: `02 180`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/958935420`
- Proposed ruling: none
- My ruling: pipeline wrong. 02 180 comes from the Brreg record of Oslo kommune (org 958935420), the kommune switchboard, not this Nav office. The live office page shows only 55 55 33 33 (4 times) and never 02 180.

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
- Key value: `Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-grorud`
- Proposed ruling: none
- My ruling: right. Live page: Åpningstider når du ikke har avtale, Mandag to Fredag 11.00–15.00, matching the pipeline. The key adds telefontid 9–15, which belongs to the national Nav phone line, not drop-in hours. Same hours written differently.

No quote: the value comes from a register.

### Row 205, phone, in 0301

- Unit: `org:992516100`
- Key value: `55 55 33 33`
- Pipeline value: `02 180`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/958935420`
- Proposed ruling: none
- My ruling: pipeline wrong. 02 180 comes from the Brreg record of Oslo kommune (org 958935420), the kommune switchboard, not this Nav office. The live office page shows only 55 55 33 33 (4 times) and never 02 180.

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
- Key value: `Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-stovner`
- Proposed ruling: none
- My ruling: right. Live page: Åpningstider når du ikke har avtale, Mandag to Fredag 11.00–15.00, matching the pipeline. The key adds telefontid 9–15, which belongs to the national Nav phone line, not drop-in hours. Same hours written differently.

No quote: the value comes from a register.

### Row 211, phone, in 0301

- Unit: `org:992517239`
- Key value: `55 55 33 33`
- Pipeline value: `02 180`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/958935420`
- Proposed ruling: none
- My ruling: pipeline wrong. 02 180 comes from the Brreg record of Oslo kommune (org 958935420), the kommune switchboard, not this Nav office. The live office page shows only 55 55 33 33 (4 times) and never 02 180.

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
- Key value: `Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-sondre-nordstrand`
- Proposed ruling: none
- My ruling: right. Live page: Åpningstider når du ikke har avtale, Mandag to Fredag 11.00–15.00, matching the pipeline. The key adds telefontid 9–15, which belongs to the national Nav phone line, not drop-in hours. Same hours written differently.

No quote: the value comes from a register.

### Row 212, phone, in 0301

- Unit: `org:992517301`
- Key value: `55 55 33 33`
- Pipeline value: `02 180`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/958935420`
- Proposed ruling: none
- My ruling: pipeline wrong. 02 180 comes from the Brreg record of Oslo kommune (org 958935420), the kommune switchboard, not this Nav office. The live office page shows only 55 55 33 33 (4 times) and never 02 180.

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
- Key value: `Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-ostensjo`
- Proposed ruling: none
- My ruling: right. Live page: Åpningstider når du ikke har avtale, Mandag to Fredag 11.00–15.00, matching the pipeline. The key adds telefontid 9–15, which belongs to the national Nav phone line, not drop-in hours. Same hours written differently.

No quote: the value comes from a register.

### Row 215, phone, in 0301

- Unit: `org:992517379`
- Key value: `55 55 33 33`
- Pipeline value: `02 180`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/958935420`
- Proposed ruling: none
- My ruling: pipeline wrong. 02 180 comes from the Brreg record of Oslo kommune (org 958935420), the kommune switchboard, not this Nav office. The live office page shows only 55 55 33 33 (4 times) and never 02 180.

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
- Key value: `Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-grunerlokka`
- Proposed ruling: none
- My ruling: right. Live page: Åpningstider når du ikke har avtale, Mandag to Fredag 11.00–15.00, matching the pipeline. The key adds telefontid 9–15, which belongs to the national Nav phone line, not drop-in hours. Same hours written differently.

No quote: the value comes from a register.

### Row 206, phone, in 0301

- Unit: `org:994672851`
- Key value: `55 55 33 33`
- Pipeline value: `02 180`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/958935420`
- Proposed ruling: none
- My ruling: pipeline wrong. Pipeline value is Oslo kommune's switchboard from the parent Brreg record, not the Nav office. The live Nav Grunerlokka page (org number matches) gives Nav's national number, which is the key's value.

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
- Key value: `Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-nordstrand`
- Proposed ruling: none
- My ruling: right. Live Nav Nordstrand page lists drop-in Monday to Friday 11.00-15.00, matching the pipeline. The key's phone time (weekdays 9-15) belongs to Nav's national phone line, so same hours written differently.

No quote: the value comes from a register.

### Row 208, phone, in 0301

- Unit: `org:994753908`
- Key value: `55 55 33 33`
- Pipeline value: `02 180`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/958935420`
- Proposed ruling: none
- My ruling: pipeline wrong. Pipeline value is Oslo kommune's switchboard from the parent Brreg record. The live Nav Nordstrand page (org number matches) gives Nav's national number, the key's value.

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
- Key value: `Drop-in mandag–fredag 11.00–15.00. Telefontid hverdager 9–15`
- Pipeline value: `Mandag kl. 11:00–15:00, Tirsdag kl. 11:00–15:00, Onsdag kl. 11:00–15:00, Torsdag kl. 11:00–15:00, Fredag kl. 11:00–15:00`
- Source: `https://www.nav.no/kontor/nav-gamle-oslo`
- Proposed ruling: none
- My ruling: right. Live Nav Gamle Oslo page lists drop-in Monday to Friday 11.00-15.00, matching the pipeline. The key's phone time (weekdays 9-15) belongs to Nav's national phone line, so same hours written differently.

No quote: the value comes from a register.

### Row 204, phone, in 0301

- Unit: `org:994753924`
- Key value: `55 55 33 33`
- Pipeline value: `02 180`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/958935420`
- Proposed ruling: none
- My ruling: pipeline wrong. Pipeline value is Oslo kommune's switchboard from the parent Brreg record. The live Nav Gamle Oslo page (org number matches) gives Nav's national number, the key's value.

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

### Row 11, phone, in 3403

- Unit: `org:933714829`
- Key value: `55 55 33 33`
- Pipeline value: `62 56 30 00`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/970540008`
- Proposed ruling: none
- My ruling: pipeline wrong. Pipeline wrong: Nav's number is 55 55 33 33 for every office in the country; the key has it right.

No quote: the value comes from a register.

### Row 11, website, in 3403

- Unit: `org:933714829`
- Key value: `https://www.nav.no`
- Pipeline value: `https://www.hamar.kommune.no/sosiale-tjenester-og-nav/nav-hamar/`
- Source: `https://www.hamar.kommune.no/sosiale-tjenester-og-nav/nav-hamar/`
- Proposed ruling: none
- My ruling: pipeline wrong. Pipeline wrong: it gives Hamar kommune's page about Nav. The key is out of date too; the right page is https&#58;//www&#46;nav.no/kontor/nav-hamar.

Quotes:

```text
NAV Hamar
```

### Row 302, openingHours, in 3403

- Unit: `org:989425226`
- Key value: `Man-tor kl 10.00-15.00; Fre kl 10.00-13.00`
- Pipeline value: `Man-tor kl. 10:00–15:00, Fre kl. 10:00–13:00`
- Source: `https://www.hamar.kommune.no/frivillighet/hamar-frivilligsentral/`
- Proposed ruling: none
- My ruling: right. Checked by hand in my browser: the source page shows the pipeline value, and the key value is right too.

Quotes:

```text
Man-tor kl 10.00-15.00
Fre kl 10.00-13.00
```

### Row 302, phone, in 3403

- Unit: `org:989425226`
- Key value: `62 51 00 96`
- Pipeline value: `62 56 30 00`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/970540008`
- Proposed ruling: none
- My ruling: pipeline wrong. Checked by hand in my browser: the source page does not show the pipeline value. The key value is right.

No quote: the value comes from a register.

### Row 11, openingHours, in 3403

- Unit: `org:990229023`
- Key value: `Drop-in mandag og onsdag 12:00–14:00, fredag 10:00–12:00`
- Pipeline value: `Mandag kl. 12:00–14:00, Onsdag kl. 12:00–14:00, Fredag kl. 10:00–12:00`
- Source: `https://www.nav.no/kontor/nav-hamar`
- Proposed ruling: none
- My ruling: right. Checked by hand in my browser: the source page shows the pipeline value, and the key value is right too.

No quote: the value comes from a register.

### Row 11, phone, in 3403

- Unit: `org:990229023`
- Key value: `55 55 33 33`
- Pipeline value: `62 56 30 00`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/970540008`
- Proposed ruling: none
- My ruling: pipeline wrong. Checked by hand in my browser: the source page does not show the pipeline value. The key value is right.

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

### Row 318, phone, in 3405

- Unit: `org:973660853`
- Key value: `415 80 011`
- Pipeline value: `61 05 05 00`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/945578564`
- Proposed ruling: none
- My ruling: pipeline wrong. Pipeline value is Lillehammer kommune's switchboard, but this Red Cross branch's Brreg parent is not the kommune. The live branch page gives the key's mobile number as its contact number.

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

### Row 101, openingHours, in 3411

- Unit: `org:994011073`
- Key value: `Mandag 12.00-14.00, onsdag 12.00-14.00, fredag 10.00-12.00`
- Pipeline value: `Mandag kl. 12:00–14:00, Onsdag kl. 12:00–14:00, Fredag kl. 10:00–12:00`
- Source: `https://www.nav.no/kontor/nav-ringsaker`
- Proposed ruling: none
- My ruling: pipeline wrong. Live Nav Ringsaker page (org number matches) now shows Monday 12.00-13.00, Wednesday 12.00-13.00, Friday 10.00-11.00, Tue/Thu appointment only. Pipeline and key both hold the older 12-14/10-12 hours: outdated.

No quote: the value comes from a register.

### Row 101, phone, in 3411

- Unit: `org:994011073`
- Key value: `55 55 33 33`
- Pipeline value: `62 33 50 00`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/864950582`
- Proposed ruling: none
- My ruling: pipeline wrong. Pipeline value is Ringsaker kommune's switchboard from the Brreg kommune record. The live Nav Ringsaker page gives Nav's national number, the key's value.

No quote: the value comes from a register.

### Row 104, openingHours, in 3413

- Unit: `org:992972831`
- Key value: `Selvbetjent mottak mandag, tirsdag, torsdag og fredag 09.00-14.30 og onsdag 12.00-14.30; betjent mottak onsdag 09.00-12.00`
- Pipeline value: `Onsdag kl. 09:00–12:00`
- Source: `https://www.nav.no/kontor/nav-stange`
- Proposed ruling: none
- My ruling: pipeline wrong. Checked by hand in my browser: the source page does not show the pipeline value. The key value is right.

No quote: the value comes from a register.

### Row 113, phone, in 3420

- Unit: `org:993500747`
- Key value: `55 55 33 33`
- Pipeline value: `62 43 30 00`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/952857991`
- Proposed ruling: none
- My ruling: pipeline wrong. Pipeline value is Elverum kommune's switchboard from the Brreg kommune record. The live Nav Elverum page (org number matches) gives Nav's national number, the key's value.

No quote: the value comes from a register.

## 7. Sample outside the key

The sample holds 2 of 20 accepted units from the pilot kommuner the key does not cover. Only 2 units could be drawn, so this is 2 of 20, not a full sample. Fields with my check: 7 of 7.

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

#### phone

- Value: `62 87 40 00`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/944117784`
- Proposed check: none
- My check: pipeline wrong. Pipeline value is Kongsvinger kommune's switchboard from the Brreg kommune record. The party branch is not a kommune unit; its live page gives no phone, only the county party email.

No quote: the value comes from a register.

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

#### phone

- Value: `61 33 84 00`
- Source: `https://data.brreg.no/enhetsregisteret/api/enheter/961381541`
- Proposed check: none
- My check: pipeline wrong. Pipeline value is Gran kommune's service desk number (in the page footer and the Brreg kommune record). The live page gives 116 117 for the legevakt, plus a separate number for callers outside the region.

No quote: the value comes from a register.

#### website

- Value: `https://www.gran.kommune.no/tjenester/helse-og-omsorg/legehjelp-og-vaksinering/legevakt`
- Source: `https://www.gran.kommune.no/tjenester/helse-og-omsorg/legehjelp-og-vaksinering/legevakt`
- Proposed check: none
- My check: right. Live page is Gran kommune's own legevakt page with the unit's contact details, address and opening hours.

Quotes:

```text
Legevakt
```
