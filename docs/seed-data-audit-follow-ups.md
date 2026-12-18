# Seed data: follow-ups from the lavterskel badge audit

**Status: VERIFICATION GATE CLOSED 10.11.2026 (rows 17 and 225).** Both pages were read on the live site on
10.11.2026 with curl and a local tag strip. Checked in
docs/verification/seed-data-audit-follow-ups-check.md.

**Time format (15.12.2026):** times below are written the way the source printed them (`08.00`, `kl 10`, `9-15`). The seed writes the same times with a colon and every range with an en dash (`kl. 10:00`, `08:00–15:30`), so `SeedData.cs` wins for how a time is written. No time value changed.

**Spelling (15.12.2026):** English text below keeps the British spelling it was written in (`centre`, `counselling`). The seed uses US spelling, so `SeedData.cs` wins for how an English word is spelled.

**Rows 15 and 18 (15.12.2026):** the address pass and the Website pass read their pages on the
live site with curl and a local tag strip. Neither pass had an independent check; the
verification file covers only rows 17 and 225.

**LastVerified:** the 10.11.2026 pass read only the Website of row 17 and the description of row
225. The 15.12.2026 passes set out to settle the address and the Website of row 15 and the
Website of row 18, and did not re-read every field. None of them moves LastVerified.

docs/seed-data-lavterskel-audit.md listed three follow-ups. This doc settled two of them on
10.11.2026. Row 15 stayed a dated check and is settled below, on 15.12.2026. Row 18's Website
was not one of the three, and is settled below on the same day. Nothing is written from memory.

## Row 17: Website

| # | Name | Kommune | Field | Old value | New value | Source URL | Verified |
|---|---|---|---|---|---|---|---|
| 17 | Housing First, Lillehammer kommune | Lillehammer | Website | https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/ | https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/housing-first/ | https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/ | 2026-11-10 |

The old value is the department index. That index links to the new page in its menu, under the
link text "Housing First". The link is copied from the index as printed, with the default port
`:443` left out. The new page is the unit's own page:

- Its heading is "Housing First" and it opens with "Housing First er et tilbud for bostedsløse og
  personer med en ustabil bosituasjon som følge av rusproblemer og/eller psykiske
  helseutfordringer."
- It carries the team's own application rules: "Du kan søke direkte til teamet ved å ta kontakt
  med teamleder eller via inntaksteamet for psykisk helse og rus"
- It says the team itself makes the decision: "Om vi kommer frem til at du skal delta i Housing
  First blir du tildelt et vedtak"

## Row 225: description

| # | Name | Kommune | Source URL | Verified |
|---|---|---|---|---|
| 225 | Prindsen mottakssenter | Oslo | https://www.oslo.kommune.no/helse-og-omsorg/rustjenester/alle-rusinstitusjoner/prindsen-mottakssenter/ | 2026-11-10 |

The source URL in docs/seed-data-oslo.md
(`https://oslo.kommune.no/helse-og-omsorg/rusomsorg/rusinstitusjon/alle-rusinstitusjoner/prindsen-mottakssenter`)
now redirects to the URL above.

The old description ended "Du trenger ikke henvisning for å komme." The page has no sentence
about a referral. It also says the akutt overnatting needs a vedtak, so the old sentence read as
covering a part that is not open. The new text keeps the first sentence and replaces the second
with what the page says:

- "Feltpleie med gratis drop-in helsetjenester"
- "For vedtak om akuttplass mandag–fredag kl. 09:00–15:00, ta kontakt med din bydel."
- "For vedtak om akuttplass etter kl. 15:00 frem til kl. 09:00 samt helg, fri- og helligdager
  hele døgnet, kan du møte opp på Oslo legevakt i Trondheimsveien 233 (Aker sykehus), eller
  ringe psykososial akuttjeneste på telefon 23 04 05 00."

The page says nothing about whether the brukerrom needs a referral or a vedtak, so the new text
says nothing about it either. The badge stays: it rests on "Prindsen mottakssenter er et helse-
og sosialfaglig lavterskeltilbud for personer over 18 år med alvorlige og langvarige
rusproblemer." (docs/seed-data-lavterskel-retag.md and docs/seed-data-lavterskel-audit.md).

| Field | nb | en |
|---|---|---|
| Description | Lavterskeltilbud med helse- og sosialtjenester for deg med rusutfordringer, med brukerrom, feltpleie, lege og akutt overnatting. Feltpleien har gratis drop-in helsetjenester. For en akuttplass trenger du et vedtak: på hverdager kl. 09:00–15:00 kontakter du bydelen din, ellers Oslo legevakt eller psykososial akuttjeneste. | A low-threshold centre with health and social services for people with substance use difficulties, offering a drug consumption room, field nursing, a doctor and emergency overnight accommodation. Field nursing offers free drop-in health services. An emergency bed needs a formal decision (vedtak): on weekdays 09:00–15:00 contact your district (bydel), at other times Oslo legevakt or the psychosocial emergency service. |

## Row 15: address (15.12.2026)

| # | Name | Kommune | Field | Old value | New value | Source URL | Verified |
|---|---|---|---|---|---|---|---|
| 15 | Rask psykisk helsehjelp, Lillehammer kommune | Lillehammer | Address | (none) | Industrigata 17, 3. etg., 2619 Lillehammer | https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/rask-psykisk-helsehjelp/informasjon-om-rask-psykisk-helsehjelp/ https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/om-psykisk-helse-og-rus/vi-flytter-til-nye-lokaler/ | 2026-12-15 |

Both pages were read on the live site on 15.12.2026 with curl and a local tag strip. The unit's
own page now prints "Adresse: Industrigata 17, 3. etasje. Vi deler inngang med El-installasjon."
The notice page is now titled "Vi har flyttet til nye lokaler" and says "Rask psykisk helsehjelp
startet flyttingen i løpet av desember." It gives the address as "Industrigata 17, 3. etasje,
2619 Lillehammer." The own page prints no postcode, so 2619 comes from the notice page. The value
uses the same form as rows 17 and 18, which are in the same building.

Phone and hours still match: the own page prints "91 71 33 38" (the seed groups the same digits
as 917 13 338) and "Vi har telefontid: Mandag og onsdag fra klokken 11.30 til 13.00". This pass
read only the address, so LastVerified does not move.

## Row 15: Website (15.12.2026)

| # | Name | Kommune | Field | Old value | New value | Source URL | Verified |
|---|---|---|---|---|---|---|---|
| 15 | Rask psykisk helsehjelp, Lillehammer kommune | Lillehammer | Website | https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/ | https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/rask-psykisk-helsehjelp/informasjon-om-rask-psykisk-helsehjelp/ | https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/rask-psykisk-helsehjelp/ | 2026-12-15 |

The old value is the department index, as row 17's was. That index links to the unit's section
under the link text "Rask psykisk helsehjelp". The section page holds only that heading and four
links to the unit's own pages, with no phone, hours or address. Its first link, "Informasjon om
Rask psykisk helsehjelp", leads to the new page. The link is copied from the section page as
printed, with the default port `:443` left out.

The Website is the page with the unit's details, not the section page, because a card's link
should land where the details are (my ruling, 15.12.2026). The new page is the unit's own page:

- It opens with "Rask psykisk helsehjelp er et gratis og tidsavgrenset tilbud til deg fra 16 år
  som ønsker hjelp med begynnende og/eller lettere former for angst, depresjon og søvnvansker."
- It carries the unit's contact block: "Telefon: 91 71 33 38", "Vi har telefontid: Mandag og
  onsdag fra klokken 11.30 til 13.00" and "Adresse: Industrigata 17, 3. etasje."

Phone, hours and address on that page still match the seed. This pass set out to settle the
Website and did not re-read every field, so LastVerified does not move.

## Row 18: Website (15.12.2026)

| # | Name | Kommune | Field | Old value | New value | Source URL | Verified |
|---|---|---|---|---|---|---|---|
| 18 | Oppfølgingsteamet, Lillehammer kommune | Lillehammer | Website | https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/ | https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/om-psykisk-helse-og-rus/kontaktinformasjon/ | https://lillehammer.kommune.no/helse-og-velferd/psykisk-helse-og-rus/om-psykisk-helse-og-rus/ | 2026-12-15 |

The old value is the department index. The team still has no page of its own (as
docs/seed-data-lavterskel-audit.md found on 10.11.2026), and the index does not name it. The
index links to "Om psykisk helse og rus", and that page's menu links to the new page under
"Kontaktinformasjon". The link is copied from that menu as printed, with the default port `:443`
left out. Under the same ruling as row 15, the Website is the page with the team's details:

- The page lists the team under its own heading, "Oppfølgingsteamet".
- Its block gives "902 43 733 (mandag til søndag 09:00-21:00)" and the visiting address
  "Industrigata 17, 3. etasje". Phone, hours and address match the seed.

This pass set out to settle the Website and did not re-read every field, so LastVerified does
not move.

## Noted, not changed

- Row 17's opening hours read "Hverdager 09:00–15:00". The Housing First page gives
  "Mandag til fredag kl. 08.00-15.30." as opening hours and "Hverdager kl. 09.00-15.00" as phone
  hours. The seed matches the phone hours.
- Row 225's first sentence says "for deg med rusutfordringer". The page says "for personer over
  18 år med alvorlige og langvarige rusproblemer", so the seed leaves out the age limit.
- Row 225's Website is `https://www.oslo.kommune.no`, the front page of the kommune, not the
  Prindsen page.
- The Kontaktinformasjon page still gives Rask psykisk helsehjelp's visiting address as
  "Fåberggata 128". The unit's own page and the kommune's notice give Industrigata 17, so the
  seed keeps the address from the row 15 address pass.
