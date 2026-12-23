# Seed data: Nordre Land

**Read 23.12.2026.** Every value below was read off the cited page on that day, except row 363's contact details, which I read in my own browser (source NOK). Times are quoted the way the source printed them (`10.00-14.00`). The seed writes them with a colon and an en dash, so `SeedData.cs` wins for how a time is written.

Nordre Land (KLASS 3448) is Varde's ninth kommune. Rows 351 to 359 sit in Nordre Land. Rows 360 to 364 sit in Gjøvik and also cover Nordre Land, and they were missing from Varde for Gjøvik too. Two existing Gjøvik rows get a coverage join.

Phone numbers follow the seed's 2026-08-17 grouping rule: digits never change. Regrouped here: Nav Land's emergency lines («41 29 71 89», «41 35 62 43») and FACT («90 88 92 58»).

Several pages give only a named employee's number. Those names and numbers are not seeded and not copied here, so rows 355, 356, 358 and 359 have no phone and the card points to the website.

## Sources

| Key | Page |
|---|---|
| NAV | https://www.nav.no/kontor/nav-land |
| KNAV | https://www.nordre-land.kommune.no/tjenester/velferdstjenester/nav |
| NEWS | https://www.nordre-land.kommune.no/nyhetsarkiv/2024/q2/2024-06-10-nav-kontorene-i-sondre-og-nordre-land-er-blitt-nav-land |
| PHR | https://www.nordre-land.kommune.no/tjenester/helse-og-omsorg/psykisk-helse--og-rustjenester |
| TE | https://www.nordre-land.kommune.no/tjenester/helse-og-omsorg/tryggest |
| HS | https://www.nordre-land.kommune.no/tjenester/barn-og-familie/helsestasjon |
| FAM | https://www.nordre-land.kommune.no/tjenester/barn-og-familie/familieteam |
| KB | https://www.nordre-land.kommune.no/tjenester/velferdstjenester/kommunal-bolig |
| PU | https://www.nordre-land.kommune.no/tjenester/kultur-og-frivillighet/parken-ungdomsklubb |
| NV | https://www.nordre-land.kommune.no/vakttelefoner |
| SB | https://www.gjovik.kommune.no/tjenester/barn-ungdom-og-familie/barnevern/send-en-bekymringsmelding/ |
| BV | https://www.gjovik.kommune.no/tjenester/barn-ungdom-og-familie/barnevern/barnevernsvakta/ |
| BK | https://www.gjovik.kommune.no/tjenester/barn-ungdom-og-familie/barnevern/kontakt-barnevernet/ |
| GV | https://www.gjovik.kommune.no/kontakt/vakttelefoner/ |
| BUF | https://www.bufdir.no/familie/familievernkontorer/oversikt/innlandet-vest/ |
| NOK | https://noknorge.no/gjovik/kontakt |
| BR | https://data.brreg.no/enhetsregisteret/api/enheter/990808767/roller |
| BRE | https://data.brreg.no/enhetsregisteret/api/enheter/990808767 |
| SI | https://www.sykehuset-innlandet.no/avdelinger/dps-gjovik/fact-gjoviktotenland/ |
| SIB | https://www.sykehuset-innlandet.no/behandlinger/fact-fleksibel-aktiv-oppsokende-behandling/ |
| GF | https://www.gjovik.kommune.no/tjenester/helse-og-omsorg/tjenester-i-helse-og-omsorg/psykisk-helse-og-rus/fact-gjovik/ |
| KS | https://www.krisesenteret-gjovik.no/no/om-oss.html |
| FH | https://www.fontenehusetgjovik.no/fontenehuset-i-gjovik |
| IT | https://www.nordre-land.kommune.no/snarveier/innsatstrappa/trinn-2 |
| KV | Kartverket's address register, https://ws.geonorge.no/adresser/v1/sok |

## Rows

| # | Name | Municipality | Serves | Categories | Phone | Email | Address | Opening hours | Cost | Website |
|---|---|---|---|---|---|---|---|---|---|---|
| 351 | Nav Land | Nordre Land | | okonomi, arbeid, bolig | 55 55 33 33 | | Storgata 28, 2870 Dokka | Telefontid hverdager kl. 09:00–15:00. Uten timeavtale på Hov torsdag kl. 12:00–14:00 | | https://www.nav.no/kontor/nav-land |
| 352 | Psykisk helse- og rustjenesten, Nordre Land kommune | Nordre Land | | psykisk-helse, rus | 468 78 779 | helseogomsorg-tildelingskontoret@nordre-land.kommune.no | | Telefontid mandag–onsdag og fredag 10:00–14:00 | | https://www.nordre-land.kommune.no/tjenester/helse-og-omsorg/psykisk-helse--og-rustjenester |
| 353 | TryggEst, Nordre Land kommune | Nordre Land | | vold-og-overgrep | 478 81 552 | | | Telefontid tirsdag og torsdag 08:00–12:00 | | https://www.nordre-land.kommune.no/tjenester/helse-og-omsorg/tryggest |
| 354 | Helsesykepleiertjenesten (helsestasjon og skolehelsetjeneste), Nordre Land kommune | Nordre Land | | familie-og-barn | 908 73 260 | | Nedre Smebyveg 3, Blokk D, 2870 Dokka | Mandag–fredag kl. 08:00–15:30 | free | https://www.nordre-land.kommune.no/tjenester/barn-og-familie/helsestasjon |
| 355 | Helsestasjon for ungdom, Nordre Land | Nordre Land | | familie-og-barn, psykisk-helse | | | | Tirsdag kl. 14:00–17:00 | free | https://www.nordre-land.kommune.no/tjenester/barn-og-familie/helsestasjon |
| 356 | Familieteam, Nordre Land kommune | Nordre Land | | familie-og-barn | | | Rådhuset, Storgata 28, 2870 Dokka | | free | https://www.nordre-land.kommune.no/tjenester/barn-og-familie/familieteam |
| 357 | Kommunal bolig, Nordre Land kommune | Nordre Land | | bolig | 468 78 779 | helseogomsorg-tildelingskontoret@nordre-land.kommune.no | | Telefontid mandag–onsdag og fredag 10:00–14:00 | | https://www.nordre-land.kommune.no/tjenester/velferdstjenester/kommunal-bolig |
| 358 | Brukerstyrt kafé, Nordre Land kommune | Nordre Land | | lavterskeltilbud, psykisk-helse, rus, arbeid | | | Rådhuset, Storgata 28, 2870 Dokka | Mandag og onsdag kl. 11:00–15:00 | | https://www.nordre-land.kommune.no/tjenester/helse-og-omsorg/psykisk-helse--og-rustjenester |
| 359 | Parken ungdomsklubb | Nordre Land | | lavterskeltilbud, familie-og-barn | | | Storgata 36, 2870 Dokka | Tirsdag 16:00–21:00; Fredag 18:00–23:00 | paid | https://www.nordre-land.kommune.no/tjenester/kultur-og-frivillighet/parken-ungdomsklubb |
| 360 | Barnevernsvakta, Gjøvik og Land barneverntjeneste | Gjøvik | Nordre Land | familie-og-barn, vold-og-overgrep, nodtjenester | 61 18 95 44 | | | Hverdager etter kl. 15:00, helg og røde dager | | https://www.gjovik.kommune.no/tjenester/barn-ungdom-og-familie/barnevern/barnevernsvakta/ |
| 361 | Gjøvik og Land barneverntjeneste | Gjøvik | Nordre Land | familie-og-barn | 61 18 95 60 | post.barnevern@gjovik.kommune.no | Øverbyvegen 91, 2819 Gjøvik | Telefontid hverdager 10:00–11:30 og 12:00–14:00 | | https://www.gjovik.kommune.no/tjenester/barn-ungdom-og-familie/barnevern/kontakt-barnevernet/ |
| 362 | Familievernkontoret Innlandet Vest, avdeling Gjøvik | Gjøvik | Nordre Land | familie-og-barn | 466 17 150 | familievernkontoret.innlandet.vest@bufetat.no | Storgata 10, 2815 Gjøvik | Telefontid 08:30–15:00 | free | https://www.bufdir.no/familie/familievernkontorer/oversikt/innlandet-vest/ |
| 363 | Nok. Gjøvik | Gjøvik | Lillehammer, Nordre Land | vold-og-overgrep | 61 17 14 00 | post@nokgjovik.no | Storgata 10, 2815 Gjøvik | Hverdager 08:00–15:30 | free | https://noknorge.no/gjovik |
| 364 | Regionalt FACT Gjøvik | Gjøvik | Nordre Land | psykisk-helse, rus | 908 89 258 | | Siggeruds gate 6, 2821 Gjøvik | Mandag–fredag 08:00–15:30 | | https://www.sykehuset-innlandet.no/avdelinger/dps-gjovik/fact-gjoviktotenland/ |

## Lavterskel badge

The badge needs a sentence about the service itself. An empty cell means no badge.

| # | Referral quote | Note |
|---|---|---|
| 351 | | |
| 352 | | You apply for follow-up. PHR calls only assistert selvhjelp and general advice for relatives lavterskel. |
| 353 | | TE says anyone can call, but not in a phrase the badge rule accepts. |
| 354 | "Tjenesten er et lavterskeltilbud, og det er gratis." | HS |
| 355 | | HS says «Det er drop-in.» for this clinic. The word «Lavterskeltilbud» stands in the list for the whole helsesykepleiertjeneste. |
| 356 | "Familieteamet er et forebyggende lavterskeltilbud rettet mot gravide, barn, unge og familier bosatt i Nordre Land kommune." | FAM |
| 357 | | |
| 358 | | PHR names no referral or vedtak for the café, and does not call it lavterskel. |
| 359 | | PU says «Terskelen for kontakt er lav!», which is not an accepted badge phrase. |
| 360 | | |
| 361 | | |
| 362 | "Du trenger ikke henvisning for å komme til oss." | BUF |
| 363 | "Nok. er et lavterskel tilbud for brukere og en fagressurs om seksuelle overgrep." | PHR, about the Nok. center in Gjøvik |
| 364 | | Needs a referral. |

## Lavterskeltilbud topics

| # | Topic | Why |
|---|---|---|
| 358 | psykisk-helse, rus, arbeid | Kargruppa, a standing group in the café from 06.01.2027, is for men with «psykiske utfordringer» and «rusutfordringer» (my ruling, 23.12.2026). PHR names «arbeidstrening» for the café. |
| 359 | familie-og-barn | A youth club whose page names an age group under 18. |

## What each row rests on

### 351. Nav Land

- Area (NAV): «Lokalkontor for Dokka og Hov». KNAV: «NAV Land har kontorer både på rådhuset på Dokka og på Hov».
- Phone and hours (NAV): «Telefonnummeret til Nav er 55 55 33 33», «Telefontid hverdager kl. 9–15.» KNAV prints 8.00-15.30 for the same line. Nav's own page wins.
- Address (NAV): «Storgata 28, 2870 DOKKA».
- Appointments (NAV): «Kun timeavtale» every weekday in Dokka, and «Hvis du ikke har timeavtale kan du møte opp i våre lokaler i Hov på torsdager mellom kl. 12 og 14».
- Emergency lines (NAV): «Hvis du er i en nødssituasjon og trenger rask kontakt med Nav-kontoret ditt kan du ringe vakttelefon mellom kl. 09 - 15.», with one number for Dokka and one for Hov. They are the office's lines, not a person's, so the description prints them.
- Services (NAV): «Hjelp i nødssituasjoner, for eksempel midlertidig botilbud eller økonomisk sosialhjelp», «Økonomi- og gjeldsrådgivning», «Kommunal bolig».
- Hov address in the description (KNAV): «Hovsbakken 1, 2860 HOV».
- The office also covers Søndre Land, which Varde does not hold yet (NEWS): «NAV Land vil operere fra to lokasjoner, en i Hov og en i Dokka, og vil betjene både innbyggere og virksomheter i begge kommunene.»

### 352. Psykisk helse- og rustjenesten, Nordre Land kommune

- Who (PHR): «Tjenesten følger opp ungdom, voksne og familier, med psykiske utfordringer og rusrelaterte vansker. Dette gjelder lette, moderate og alvorlige helseutfordringer»
- Apply (PHR): «Alle som ønsker individuell oppfølging må søke om helse og omsorgstjenester.»
- Age limits (PHR): «Alder: fra 18 år» for individuell oppfølging, and «Rusoppfølging gis etter søknad til tildelingskontoret til personer over 16 år».
- Phone and hours (PHR): «For spørsmål om søkeprosess kontakt Tildeling og koordinering telefon: 468 78 779» and «(telefontid mandag-onsdag og fredag fra 10.00-14.00.)»
- Email: the mail link under «Tildeling og koordinering» on KB.
- User equipment (PHR): «Personer som har behov for brukerutstyr, kan få dette utdelt gratis på Apotek 1 i Landsbyporten på Dokka.»
- Urgent (PHR): «Har du behov for akutt psykisk helsehjelp, ring fastlege, legevakt eller 113.» PHR also prints «Legevakt: 116117».

### 353. TryggEst, Nordre Land kommune

- What (TE): «TryggEst skal bidra til å forhindre, avdekke og håndtere vold og overgrep mot voksne mennesker som i liten eller ingen grad er i stand til å beskytte seg selv.»
- Who can call (TE): «Alle kan kontakte TryggEst på telefon 478 81 552 dersom de blir utsatt for vold, overgrep eller omsorgssvikt. Også pårørende, venner, kolleger eller ansatte i hjelpeapparatet kan ta kontakt»
- What happens (TE): «Etter mottak av en bekymringsmelding vil TryggEst-teamet gjøre en risikovurdering og iverksette egnede tiltak for å bistå i saken.»
- Hours (TE): «Telefontid: tirsdag og torsdag 08:00-12:00»
- Emergency: «Er det akutt fare, ring politiet på 112» is my ruling (23.12.2026), not a quote: the line is open eight hours a week. GV lists «Politi 112».
- Own team (TE): «egne team tilhørende respektiv kommune», so the row does not cover Søndre Land.

### 354. Helsesykepleiertjenesten

- Address and hours (HS): «Besøksadresse: Nedre Smebyveg 3, Blokk D i tillegg til kontorer ved Torpa helsehus.» and «Åpningstid: Mandag-fredag kl. 08:00-15:30». HS prints no postcode for the visiting address; 2870 Dokka is from KV.
- Phone (HS): «Helsestasjon Dokka og Torpa», «Tlf: 908 73 260». The page's markup splits the number into two links, and the first digit alone links to 61 11 63 16. The visible number and the second link agree.
- Who (HS): «Vår målsetting er at alle barn fra 0-5 år», «Svangerskapsomsorg», «Skolehelsetjenesten har kontor på barneskolene, ungdomsskolene og videregående skole.»
- Cost (HS): the referral quote's sentence. It stands at the end of the part on the clinic for children up to 5, and HS has no price for the school health service. HS also lists prices for travel and flu vaccines, which are outside this row.

### 355. Helsestasjon for ungdom, Nordre Land

- Hours and place (HS): «Helsestasjon for ungdom er åpen på tirsdager», «I D-blokka på Dokka videregående kl. 14.00-17.00». HS prints no street address, so the place is in the description.
- Who and cost (HS): «Tilbudet er gratis for ungdom opp til 25 år. Det er drop-in.»
- Topics (HS): «Spørsmål om kroppen», «Prevensjonsveiledning og prevensjon», «Seksualitet generelt», «Psykiske utfordringer/vansker», «Rus og rusmisbruk», «Vonde opplevelser».
- HS sends young people who want to reach the nurses to skolehelsetjenesten or fastlegen, not to the number on row 354, so Phone is empty.

### 356. Familieteam, Nordre Land kommune

- Contact (FAM): «Du/dere kan ta kontakt med oss direkte». The only phones and emails are two named counselors', so the row is website-only (my ruling, 23.12.2026).
- Help with (FAM): «Samspill», «Grensesetting», «Utfordringer med adferd», «Endringer i livssituasjon».
- Cost (FAM): «Tilbudet er gratis. Familieveilederne har taushetsplikt.»
- Place (FAM): «Vi holder til på Rådhuset». The page footer gives «Storgata 28, 2870 Dokka».

### 357. Kommunal bolig, Nordre Land kommune

- Who (KB): «Kommunen disponerer flere boliger i Dokka sentrum og omegn for deg som har behov for hjelp til å ha et sted å bo. For å få kommunal bolig må en regnes som vanskeligstilt på boligmarkedet»
- Paper form (KB): «Dersom du ikke har BankID kan du benytte vårt papirskjema for kommunal bolig.»
- Phone and email (KB): «Tildeling og koordinering», «Tlf. 468 78 779» and its mail link. The phone hours are PHR's, for the same line.
- Cost is empty: KB says you pay rent but names no price.

### 358. Brukerstyrt kafé, Nordre Land kommune

- Place and hours (PHR): «Vi holder til i kantina på rådhuset (Inngang via kinoen på baksiden eller bibliotekinngangen).», «Mandager kl. 11:00-15:00», «Onsdager kl. 11:00-15:00»
- What (PHR): «Delta i drift av kafeen», «Være med på mestringsaktiviteter», «Få sosial trening og arbeidstrening», «Oppleve fellesskap og medvirkning»
- Address: the page footer, «Storgata 28, 2870 Dokka».
- Kargruppa (PHR): «Kargruppa er for karer i alle aldre som kan kjenne på psykiske utfordringer, har psykiske lidelser eller rusutfordringer.», «Vi møtes onsdager kl. 14-16 på brukerstyrt kafé i rådhuset», «Oppstart 6. januar 2027.»

### 359. Parken ungdomsklubb

- Address and hours (PU): «Storgata 36 2870 Dokka», «tirsdager 16.00 – 21.00», «fredager 18.00 – 23.00»
- Who (PU): «Klubben er åpen for de som går 8. klasse til 19 år.» and «Juniorklubben er åpen noen onsdager i året» for 5, 6 and 7 klasse.
- Advice (PU): «Dersom du vil ha råd og tips, kanskje du er bekymret for en venn og lurer på hva du skal gjøre? Ring, send en e-post eller stikk innom.»
- Cost (PU): «Prisen fastsettes av allmøte og er kr 50 for halvår.», «Medlemmer går gratis på tirsdager og onsdager, og betaler kr 10,- på fredager.» and, for guests, «tirsdager: 15 kr. fredager: 25 kr.» «Videregående elever som er medlem har gratis inngang både på tirsdager, onsdager og fredager» is in the note as free on Fridays too. The cost note shortens the first and last of these; every number is the page's.

### 360. Barnevernsvakta, Gjøvik og Land barneverntjeneste

- Phone and hours (GV): «Barnevernsvakta», «61 18 95 44», «Tilgjengelig etter klokka 15:00 på hverdager, helg og røde dager.» BK and NV also say after 15:00.
- Conflict: BV, last changed 09.05.2025, says «Vi er tilgjengelig hele døgnet på telefon 61 18 95 44.» BK was changed 04.08.2026 and NV 18.09.2026. The newer pages win (my ruling, 23.12.2026), so the row is not marked as always open.
- What (BV): «Barnevernsvakta hjelper familier i krise som trenger hjelp raskt.», «Vi gir råd og veiledning, også uten å melde inn en sak.»
- Daytime number in the description (BK): «Sentralbordet: 61 18 95 60 (åpningstid 10:00-11:30 og 12:00-14:00)», row 361. By BK and GV, which the row follows, nobody answers either number on weekdays before 10:00, from 11:30 to 12:00 or from 14:00 to 15:00, so the card prints the hours. NV has wider hours for the daytime line, see row 361.
- Alarmtelefonen in the description (BV): «Telefonnummeret er 116 111», «Det er gratis å ringe.» The round-the-clock hours and the line for worried adults are row 4's.
- Serves (BK): «Barneverntjenesten er et samarbeid mellom Gjøvik, Nordre Land og Søndre Land.»

### 361. Gjøvik og Land barneverntjeneste

- Phone and hours (BK): «Sentralbordet: 61 18 95 60 (åpningstid 10:00-11:30 og 12:00-14:00)». The weekdays are NV's: «På hverdager ring 61 18 95 60». NV prints 08:30-11:00 and 12:00-15:00 for the same number. Gjøvik runs the service, so its page wins.
- When to get in touch (SB): «Er du bekymret for om et barn, ungdom eller en familie har det vanskelig og kanskje trenger hjelp?» No page I read says in so many words that a family can call about itself.
- Sensitive information (BK): «Ønsker du å sende oss sensitive eller taushetsbelagte opplysninger? Send det via eDialog.»
- Email and address (BK): «post.barnevern@gjovik.kommune.no», «Øverbyvegen 91, 2819 Gjøvik.»
- After hours (BK): «Barnevernvakta: 61 18 95 44 (tilgjengelig etter klokka 15:00)». Weekends and public holidays are GV's, row 360. The 116 111 sentence is row 360's too.
- Serves (BK): as row 360.

### 362. Familievernkontoret Innlandet Vest, avdeling Gjøvik

- Phone, hours, email (BUF): «Bestill time: 466 17 150», «Telefontider: 08.30 - 15.00», «familievernkontoret.innlandet.vest@bufetat.no»
- Sensitive information (BUF): «Vennligst ikke del personopplysninger og sensitiv informasjon hvis du kontakter oss på e-post.»
- Address (BUF): «Gjøvik: Storgata 10, 2815 Gjøvik»
- Priority (BUF): «På grunn av stor pågang må vi prioritere familier med hjemmeboende barn under 18 år. Vi kan ikke gi individuelle tilbud.»
- Cost (BUF): «Tilbudet er gratis.»
- Serves (BUF): «Avdeling Gjøvik dekker kommunene Etnedal, Nord-Aurdal, Sør-Aurdal, Vang, Øystre Slidre, Vestre Slidre, Gjøvik, Nordre Land, Søndre Land, Østre Toten, Vestre Toten, Gran, Jevnaker og Lunner.» Lillehammer has its own avdeling, so this row does not cover it.

### 363. Nok. Gjøvik

- Contact (NOK): «Storgata 10», «2815 Gjøvik», «61 17 14 00», «post@nokgjovik.no», «Hverdager 08:00 til 15:30»
- Conflict: BRE has the business address «Glassverksgata 5», 2815 Gjøvik. The center's own contact page wins, so the row uses Storgata 10.
- Other places (NOK): «Du kan også møte oss på Lillehammer, Gran og Fagernes.»
- Who and cost (PHR): «Nok. er et gratis hjelpetilbud til utsatte for seksuelle overgrep og for pårørende.» PHR also says Nok. advises teachers, health staff and other professionals.
- Serves (BR): Nordre Land kommune and Lillehammer kommune are both listed as «Deltaker med delt ansvar» in Nok. Gjøvik IKS.
- The old address nokgjovik.no now redirects to noknorge.no/gjovik.

### 364. Regionalt FACT Gjøvik

- Who runs it, who it is for (SI): «Kommunene Gjøvik, Østre Toten, Vestre Toten, Nordre Land, NAV og DPS Gjøvik har etablert Regionalt FACT Gjøvik. Tilbudet er for personer over 18 år som lever med alvorlige psykiske lidelser og/eller rusmiddelproblematikk, som har utfordringer med å bruke eksisterende tjenester.»
- Conflict: GF says «bosatt i Gjøvik kommune». GF is Gjøvik kommune's page for its own residents, and SI names the four kommuner, so the row covers Nordre Land.
- Phone and hours (SI): «90 88 92 58», «Mandag - Fredag 08:00 - 15:30»
- Where they meet you (SI): «FACT-team vil i hovedsak møte pasienter utenfor kontoret.»
- Address: SI prints «Siggeruds gate 6», «2819 Gjøvik». GF prints the postcode 2821, and so does KV, so the row uses 2821.
- Referral (SIB, the FACT Gjøvik/Toten/Land section): «Fastleger og behandlere i spesialisthelsetjenesten kan henvise til inntak DPS Gjøvik, merket FACT-team.»

## Coverage joins on existing rows

| Row | Kommune | Source |
|---|---|---|
| 21 Gjøvik Krisesenter IKS | Nordre Land | KS: «Gjøvik Krisesenter IKS gir et tilbud til innbyggerne i Gjøvik, Østre Toten, Vestre Toten, Nordre Land og Søndre Land.» |
| 321 Fontenehuset Gjøvik | Nordre Land | FH: «i Gjøvik og nærliggende kommuner», and IT lists «Fontenehus Gjøvik». Same reading as the row's other coverage joins. |

## Considered, not seeded

- **Legevakt:** row 3 (116 117) covers it, as for the other Innlandet kommuner.
- **Mottak for seksuelle overgrep, Lillehammer (row 19):** no source says it serves Nordre Land, so no join.
- **Frisklivssentralen:** outside Varde's categories.
- **Mental Helse Nordre Land/Etnedal and Bondens nettverk:** the only contacts are named people.
- **Nordre Land frivilligsentral and Nordre Land Røde Kors:** their pages could not be read this time.
