# Verification: seed-data-nordre-land.md

**Status: CHECK DONE, 23.12.2026 (Wednesday).** Independent check of the new rows 351 to 364, the
coverage joins on rows 21 and 321, and the "Considered, not seeded" list in
`docs/seed-data-nordre-land.md`. It feeds my verification gate; no seed or code reads it. The claim
sections below describe the texts as I checked them. A later fix is marked in the table and the notes.

I fetched every cited page except NOK with curl (`-sL -A "Mozilla/5.0"`) and stripped tags locally
with Python (script and style tags removed, HTML unescaped, whitespace collapsed). All 19 pages, the
Brreg lookup and the address register returned HTTP 200, and none needed a browser. I compared the
doc's values with `api/Varde.Data/Seed/SeedData.cs` (Resource rows 351 to 364, translations 285 to
312, ResourceCategory and ResourceMunicipality rows) as exact strings, by script.

**Not re-checked: NOK.** noknorge.no answers scripts with 429, so I did not fetch it. Row 363's
address, phone, email, opening hours and "other places" rest on my own browser reading on 23.12.2026.
Everything else about row 363 is checked here.

Six checks:

1. Every quoted string attributed to a page is on that page, word for word.
2. Every seeded field of rows 351 to 364 is supported by the cited page or by a labeled ruling, and
   the doc's row table matches `SeedData.cs` exactly.
3. The en descriptions say the same as the nb ones, and neither claims anything the source does not.
4. What the doc missed or got wrong on the same pages, and whether categories and badges follow the
   repo's own rules.
5. The joins on rows 21 and 321 and the "Serves" column rest on what the source says.
6. No private person's name, direct phone number or personal email is in the doc or the new seed rows.

Verdicts: `CONFIRMED`, `MISMATCH`, `UNREACHABLE`, `QUESTION`.

## Verdict table

| # | Name | Verdict | Detail |
|---|------|---------|--------|
| 351 | Nav Land | QUESTION | Every seeded value is on NAV: "55 55 33 33", "Telefontid hverdager kl. 9–15.", "Storgata 28, 2870 DOKKA", "Kun timeavtale" and the Hov sentence. Both emergency lines match digit for digit, on NAV and on KNAV. **Open:** the only walk-in time on the card is in Hov, but the card gives only the Dokka address. KNAV prints "Hovsbakken 1, 2860 HOV", and NAV has the same address in its Hov tab. The doc does not mention it. Add it to the description? **Fixed 23.12.2026:** The description names Hovsbakken 1. |
| 351 | "Søndre Land" in the description and the doc | QUESTION | Neither NAV nor KNAV prints "Søndre Land". NAV says "Lokalkontor for Dokka og Hov". The claim is a reading of Hov, and the doc states it without a quote. Accept it as my inference and label it, or write "Dokka og Hov". **Fixed 23.12.2026:** The doc cites the kommune's news item on Nav Land (source NEWS), which says the office serves both kommuner. |
| 352 | Psykisk helse- og rustjenesten, Nordre Land kommune | QUESTION | Phone, hours, email (KB), user equipment and the urgent line are all found. **Open:** the card says the service is for "ungdom, voksne og familier" and that you must apply for individual follow-up. PHR sets age limits on exactly that: under Individuell oppfølging "Alder: fra 18 år", and under Rusomsorg "Rusoppfølging gis etter søknad til tildelingskontoret til personer over 16 år". Neither the card nor the doc mentions them, or that they pull against PHR's own "ungdom". **Fixed 23.12.2026:** The description gives both age limits. |
| 353 | TryggEst, Nordre Land kommune | CONFIRMED | "478 81 552" stands twice on TE. "Telefontid: tirsdag og torsdag 08:00-12:00", the who-can-call sentence, the risk assessment and "egne team tilhørende respektiv kommune" are found. No cost or address on TE; the seed has none. |
| 354 | Helsesykepleiertjenesten (helsestasjon og skolehelsetjeneste), Nordre Land kommune | CONFIRMED | Address, hours and phone found. The markup is as the doc says: the first digit links to 61 11 63 16, the rest to 90873260, and the visible number is 908 73 260. The address register has Nedre Smebyveg 3 in 2870 Dokka. See the badge row below for what the free and lavterskel sentence covers. |
| 355 | Helsestasjon for ungdom, Nordre Land | CONFIRMED | Day, hours, place, "Tilbudet er gratis for ungdom opp til 25 år. Det er drop-in." and all six topics found. HS does send young people to skolehelsetjenesten or fastlegen, so the empty phone is right. |
| 356 | Familieteam, Nordre Land kommune | CONFIRMED | Badge sentence, the four examples, "Tilbudet er gratis. Familieveilederne har taushetsplikt." and "Vi holder til på Rådhuset" found. FAM has two named contacts and no shared line, as the doc says. The website-only choice is a labeled ruling. |
| 357 | Kommunal bolig, Nordre Land kommune | CONFIRMED | Who, paper form, "Tlf. 468 78 779" and the mail link under Tildeling og koordinering found on KB. The phone hours are PHR's for the same line, as the doc says. KB names no rent amount. |
| 358 | Brukerstyrt kafé, Nordre Land kommune | QUESTION | Place, entrances, both days and hours, and the four things you can do are found. **Open:** the topic psykisk-helse rests on "Run by psykisk helse- og rustjenesten". The café section itself names no such theme, and my ruling of 03.11.2026 (`seed-data-lavterskel-reconcile.md`, item 1) says a parent organization's page does not earn a topic. The same ruling lets one standing activity held at the place earn it. Kargruppa would do that from 06.01.2027, for both psykisk-helse and rus ("psykiske utfordringer, har psykiske lidelser eller rusutfordringer"). Decide whether the topic stands today, and whether rus joins it in January. **Ruled 23.12.2026:** psykisk-helse stays and rus joins it, both on Kargruppa, which the card now names. |
| 359 | Parken ungdomsklubb | MISMATCH | **Cost note.** The seed says members "betaler kr 10,- på fredager", in en "pay kr 10 on Fridays". PU's next sentence is "Videregående elever som er medlem har gratis inngang både på tirsdager, onsdager og fredager". Neither the card nor the doc has it, so the price is wrong for members in upper secondary school. The doc says the note was shortened to fit, but the nb note is 167 characters and the limit is 300. Every other field is found: address, both days and hours, age range, junior club, advice, 50, 10, 15 and 25 kr. **Fixed 23.12.2026:** The cost note says members in upper secondary school get in free on Fridays too. |
| 360 | Barnevernsvakta, Gjøvik og Land barneverntjeneste | QUESTION | Number found on GV, BK, NV and BV. Hours found on GV word for word. BV does say "hele døgnet" (changed 09.05.2025), BK (04.08.2026) and NV (18.09.2026) say after 15:00, and not marking the row as always open is a labeled ruling. **Open:** the description says "På dagtid ringer du barneverntjenesten på 61 18 95 60". BK and GV give that line 10:00-11:30 and 12:00-14:00. So on weekdays no page puts anyone on either number before 10:00, from 11:30 to 12:00, or from 14:00 to 15:00. The doc names only the last gap, and the card names none. See the notes. **Fixed 23.12.2026:** The description prints the daytime line's weekday hours and 116 111, which worried adults can call too, and the doc names all three gaps. |
| 361 | Gjøvik og Land barneverntjeneste | QUESTION | Phone, hours, email, address, after-hours line and the three kommuner found on BK. The NV conflict is on the page as the doc describes it. **Open:** "Ring hvis du trenger hjelp eller er bekymret for et barn" is not on BK, which lists contact details only, and the doc gives no source for it. The nearest is BV's "Trenger du hjelp til å melde inn en bekymring, hjelper vi deg også med det", which is about barnevernsvakta. **Fixed 23.12.2026:** The sentence follows Gjøvik's page for reporting a worry (source SB). The card now says weekdays, names barnevernsvakta for weekends and public holidays, and points to eDialog for sensitive information. |
| 362 | Familievernkontoret Innlandet Vest, avdeling Gjøvik | QUESTION | Phone, hours, email, address, badge sentence, priority, cost and the list of kommuner found on BUF. **Open, en text only:** BUF says "Vi kan ikke gi individuelle tilbud", and nb repeats it. The en text says "cannot offer individual therapy", which is narrower. An English reader can think individual advice is available. **Fixed 23.12.2026:** The en text says "individual services", and both texts ask people not to send personal or sensitive information by email. |
| 363 | Nok. Gjøvik, address | QUESTION | The seed has Storgata 10, 2815 Gjøvik (NOK, my browser reading). Brreg's own record for the same company (https://data.brreg.no/enhetsregisteret/api/enheter/990808767, one step up from the cited BR page) has forretningsadresse "Glassverksgata 5", 2815 Gjøvik. Row 362 also has Storgata 10. The two can share a building, and a business address is not always the visiting address, but the doc does not mention the conflict. Look at NOK once more, or ring them. **Fixed 23.12.2026:** The doc states the conflict. The center's own contact page wins over the register. |
| 363 | Nok. Gjøvik, everything else | CONFIRMED | Badge sentence, cost sentence and the advice to professionals found on PHR. Brreg prints the same phone (61 17 14 00) and email (post@nokgjovik.no) as the seed, which backs two of the fields I did not re-check. Opening hours, "Lillehammer, Gran og Fagernes" and the redirect from nokgjovik.no are not re-checked. |
| 364 | Regionalt FACT Gjøvik | CONFIRMED | Both SI sentences, "90 88 92 58", hours and "Siggeruds gate 6" found. SI prints 2819; GF and the address register print 2821, as the doc says. The referral sentence stands in the FACT Gjøvik/Toten/Land section of SIB. GF's "bosatt i Gjøvik kommune" is found, and SIB backs the doc's reading: the intake team has people from "den kommunen personen er bosatt i". |
| Quotes | 118 quoted strings in the doc | CONFIRMED | 112 are attributed to pages I fetched, and all 112 are there word for word. The other six are NOK's (row 363) and are not re-checked. |
| Doc table vs seed | Rows 351 to 364 | CONFIRMED | Name, municipality, serves, categories, phone, email, address, opening hours, cost and website are identical for all 14 rows, en dash included. Empty doc cells are absent fields in the seed. The three regrouped numbers keep their digits. |
| Categories | nodtjenester, lavterskeltilbud | CONFIRMED | Row 360 is a barnevernvakt, which the strict nodtjenester list in `docs/seed-data.md` names. No other new row is on that list. Brreg describes Nok. Gjøvik as "Ikke akutt mottak", so leaving it off is right. Rows 358 and 359 are meeting places under "What qualifies"; the helsestasjon for ungdom is named there as one that does not qualify. Row 359's topic follows the youth rule. |
| Badges | Rows 354, 356, 362, 363 on, the rest off | CONFIRMED | Each quote holds a phrase from the accepted list. «Terskelen for kontakt er lav!» and «Det er drop-in.» do not, and a drop-in sentence was ruled out for row 209. Row 354's quote stands in the section Helsestasjonen, so it is about the 0 to 5 part. For the badge that is covered, because "Lavterskeltilbud" also opens the task list for the whole Helsesykepleiertjenesten. For Cost, no sentence says the skolehelsetjeneste is free. |
| Always open | None of the 14 | CONFIRMED | Only BV claims day and night, and the ruling on row 360 covers it. |
| Join 21 | Gjøvik Krisesenter IKS to Nordre Land | CONFIRMED | KS has the sentence word for word. PHR also lists Krisesenteret Gjøvik with the seeded number, 61 17 55 60. |
| Join 321 | Fontenehuset Gjøvik to Nordre Land | CONFIRMED | FH has "i Gjøvik og nærliggende kommuner", and IT, Nordre Land's own page, lists "Fontenehus Gjøvik" among its offers. IT was last updated 24.03.2025. FH names no member from Nordre Land. The row's earlier joins were my decision (D7) on a similar basis. |
| Serves | Rows 360 to 364 | CONFIRMED | 360 and 361: BK's sentence, and NV lists both numbers. 362: BUF's list, and Lillehammer belongs to the other avdeling. 363: Nordre Land and Lillehammer are both "Deltaker med delt ansvar" on BR. That is ownership and not a service area, but PHR lists Nok. for Nordre Land. 364: SI names Nordre Land. |
| Considered 1 | Row 19 has no join | CONFIRMED | None of the pages I read says it serves Nordre Land. GV lists its number for Gjøvik's residents. |
| Considered 2 | Mental Helse, Bondens nettverk, frivilligsentralen, Røde Kors | UNREACHABLE | The doc gives no URL for them, so there was no cited page to fetch. PHR does have a paragraph on frivilligsentralen, see the notes. |
| Private data | Doc and new rows | CONFIRMED | The pages name many employees with direct numbers. 0 of 39 name parts from personal email addresses and Brreg roles appear in the doc or the seed. A wider search on every capitalized name on PHR, HS, FAM, PU and BK gave only place and service words. The doc has 12 different phone numbers and the seed 11, all of them service lines. The four email addresses are shared mailboxes. |

## Descriptions: claim by claim

**Row 351 (nb, translation 285).**

- Nav office for Nordre Land and Søndre Land: not printed on NAV or KNAV, see the verdict table.
- Premises in Dokka and Hov: both pages. Found.
- Help with økonomisk sosialhjelp, work, money and debt advice, kommunal bolig and temporary housing: all five are in NAV's list. Found.
- In Dokka you need an appointment: "Kun timeavtale" five days. Found.
- Emergency lines 09:00–15:00, one per office: found.

The en text (286) says the same.

**Row 352 (nb, translation 287).**

- For young people, adults and families, mild to severe: PHR word for word in substance. The age limits are left out, see the verdict table.
- You must apply, and the phone goes to Tildeling og koordinering about the application: found.
- Free user equipment at Apotek 1 in Landsbyporten: found.
- Urgent: fastlege, legevakt or 113, and 116 117 from PHR's own list. Found.

The en text (288) says the same. "Equipment for drug use" is a gloss that fits, as PHR has the paragraph under Rusomsorg.

**Row 353 (nb, translation 289).**

- Takes reports of violence, abuse and neglect against adults with little or no ability to protect themselves: found.
- Anyone can call, relatives, friends, colleagues and staff too: found.
- Assesses the risk and starts measures: found.

The en text (290) says the same.

**Row 354 (nb, translation 291).**

- Pregnant women and children 0 to 5: "Svangerskapsomsorg" and "Barn 0 – 5 år". Found.
- School nurses at the three school levels: found.
- Offices at Torpa helsehus: found.

The en text (292) says the same.

**Row 355 (nb, translation 293).** Drop-in, up to 25, D-blokka, the topics and taushetsplikt are all on HS. The en text (294) says the same.

**Row 356 (nb, translation 295).** The target group, the four examples, direct contact, contact details on the website and taushetsplikt are all on FAM. The en text (296) says the same.

**Row 357 (nb, translation 297).** Dokka sentrum og omegn, vanskeligstilt, digital or paper form without BankID, and the phone are all on KB. The en text (298) says the same.

**Row 358 (nb, translation 299).** The canteen, the four activities and both entrances are on PHR. "Møte andre" is a fair reading of "møtested" and "Oppleve fellesskap". The en text (300) says the same.

**Row 359 (nb, translation 301).**

- 8. klasse to 19, advice, worried about a friend, junior club some Wednesdays for 5. to 7. klasse: found.
- Cost note: incomplete, see the verdict table.

The en text (302) says the same as nb, and its cost note has the same gap.

**Row 360 (nb, translation 303).**

- For Gjøvik, Nordre Land and Søndre Land: BK. Found.
- Families in crisis who need help fast: BV. Found.
- Call if you or children you know of are exposed to violence, sexual abuse or neglect: BV's list. Found. BV's list is longer (strong conflict between parents, parents who use alcohol or drugs, kjønnslemlestelse, tvangsgifte).
- Advice without a report: BV. Found.
- Daytime number: BK, but see the verdict table for its hours.

The en text (304) says the same.

**Row 361 (nb, translation 305).** The three kommuner and the after-hours line are on BK. The "Ring hvis" sentence is not, see the verdict table. The en text (306) says the same as nb.

**Row 362 (nb, translation 307).**

- Therapy, advice and guidance: "avtale terapi eller få råd og veiledning". Found.
- Couples and families who struggle in their relationships: "familier som strever i sine relasjoner" and "par- og familieterapi". Found.
- Mekling at samlivsbrudd: found in the list of what familievernet helps with.
- No referral, priority for families with children under 18 at home, no individual offers: found.

The en text (308) says the same except "individual therapy", see the verdict table.

**Row 363 (nb, translation 309).** For people exposed to sexual abuse and their relatives, and advice to professionals: PHR. Found. The three other places: NOK, not re-checked. The en text (310) says the same.

**Row 364 (nb, translation 311).** The four kommuner, Nav and DPS Gjøvik, over 18, the target group, meetings outside the office and the referral are on SI and SIB. Found. The en text (312) says the same. "Run by" for "har etablert" was accepted on row 350.

## Notes outside the checks

- **Row 360, safety.** The card's Website is BV, the one page that still says "hele døgnet", so a person who follows the link reads something else than the card says. BV also prints Alarmtelefonen for barn og unge, 116 111, for ages 7 to 18 and free to call. Row 4 has it as Døgnåpent. A sentence with the daytime line's hours and 116 111 would close the gap on weekdays before 10:00. **Fixed 23.12.2026:** rows 360 and 361 both have it. The Website stays BV, as it is the only page that says what barnevernsvakta helps with.
- **Row 353.** The line is open eight hours a week, and neither TE nor the card says what to do in an emergency. Row 349 got a labeled sentence for the same reason. **Fixed 23.12.2026:** the card ends with 112 (my ruling).
- **Rows 361 and 362, email.** BK asks people to use eDialog for "sensitive eller taushetsbelagte opplysninger". BUF says "Vennligst ikke del personopplysninger og sensitiv informasjon hvis du kontakter oss på e-post." Both cards show the email address without that. **Fixed 23.12.2026:** both cards say it now.
- **Row 358.** PHR still has a notice that the café was closed in weeks 30 to 33 and opened again on Monday 17. august. It is past, but the doc does not mention it, and it is a likely pattern for next summer.
- **Row 351.** NAV lists 25. desember 2026 and 1. januar 2027 as closed. Nothing to seed.
- **Row 363.** Brreg's statutes say "ungdom over 16 år" and "alle som har vært utsatt for incest og seksuelle overgrep". No page I read gives an age limit for the service, so nothing to change, but it is worth a look when NOK is read again.
- **Row 359.** PU also gives hours for the junior club, "kl. 17.00 - 20.00". The address register has Storgata 36A and 36B, while PU prints Storgata 36.
- **Frivilligsentralen.** PHR says it is run by the kommune and "holder til på Dokka stasjon". That is not enough for a row, but it is a second source for when its own page can be read.
- I did not open the PDFs, forms or brochures the pages link to, and I did not run the test suites.
