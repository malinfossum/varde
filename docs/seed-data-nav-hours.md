# Seed data: new drop-in hours at Nav Ringsaker and Nav Gjøvik

**Read 23.12.2026** with curl and a local tag strip. Both cards sent people to a closed door. Nav Ringsaker changed its drop-in hours on 23.11.2026. Nav Gjøvik's card showed the phone hours as opening hours from the start, and the office has also changed its drop-in hours since October. The independent check is in docs/verification/seed-data-nav-hours-check.md. Times inside « » are quoted the way the source printed them. The seed writes them with a colon and an en dash.

## Sources

| Key | Page |
|---|---|
| NAV-R | https://www.nav.no/kontor/nav-ringsaker |
| RK | https://www.ringsaker.kommune.no/tjenester/individ-og-samfunn/sosiale-tjenester-i-nav |
| NAV-G | https://www.nav.no/kontor/nav-gjovik |
| GK | https://www.gjovik.kommune.no/tjenester/bolig-og-sosiale-tjenester/nav-gjovik/ |
| KV | Kartverket's address register, https://ws.geonorge.no/adresser/v1/sok |

## Changes

| # | Name | Field | Old value | New value | Source |
|---|---|---|---|---|---|
| 101 | Nav Ringsaker | Opening hours | Mandag 12:00–14:00, onsdag 12:00–14:00, fredag 10:00–12:00 | Drop-in mandag og onsdag 12:00–13:00, fredag 10:00–11:00. Telefontid hverdager 09:00–15:00 | NAV-R, RK |
| 20 | Nav Gjøvik | Opening hours | Hverdager 09:00–15:00 | Drop-in mandag, onsdag og fredag 09:00–11:00. Telefontid hverdager 09:00–15:00 | NAV-G, GK |
| 20 | Nav Gjøvik | Address | Parkgata 10 A, 2815 Gjøvik | Parkgata 10 A, 2821 Gjøvik | NAV-G, KV |
| 20 | Nav Gjøvik | Website | https://www.nav.no | https://www.nav.no/kontor/nav-gjovik | NAV-G |

## Row 101, Nav Ringsaker

- Hours (RK): «Fra og med mandag 23. november 2026 har Nav Ringsaker nye åpningstider i mottaket.» Then «Mandag: kl. 12.00–13.00», «Onsdag: kl. 12.00–13.00» and «Fredag: kl. 10.00–11.00».
- NAV-R has the same three days and hours, and «Kun timeavtale» on Tuesday and Thursday.
- Phone hours (NAV-R): «Telefontid hverdager kl. 9–15.»

## Row 20, Nav Gjøvik

- Hours (GK): «Mandag, onsdag og fredag klokka 9:00–11:00». NAV-G has the same, and «Kun timeavtale» on Tuesday and Thursday.
- The old value, weekdays 09:00–15:00, was the phone hours. The description talks about drop-in, so the card read as if the door was open all day. In October both pages had drop-in Monday and Wednesday 12:00–14:00 and Friday 10:00–12:00, so those hours have changed too.
- Phone hours (GK): «55 55 33 33 (åpningstid hverdager 9:00 -15:00)».
- Postcode: GK prints 2815, NAV-G and KV have 2821. nav.no is the office's own page, so it wins, as it did for rows 101 and 113.
- Website: the office has its own page, so the card links there and not to the front page of nav.no.
- The English description says «come without an appointment» like the other Nav cards. It said «drop in during open hours».

## LastVerified

I read every seeded field of both rows on their pages: name, address, phone, website, hours, categories and descriptions. Both rows move to 23.12.2026.

## Not on the cards

- Single closed or changed days, such as Christmas week in Gjøvik. The cards link to nav.no, which lists its own.
- Ringsaker's closed day in January: NAV-R says closed 27.01.2027, RK says closed Friday 29.01.2027. The two pages disagree, and neither date is on the card.
- Gjøvik's krisetelefon 90 01 25 89. It was on GK in October, but neither GK nor NAV-G has it now. It was never on the card.

## The other Nav offices

I compared the drop-in hours and the address of all the other Nav rows with their nav.no pages on 23.12.2026. They still match. That pass read only those two fields, so their LastVerified does not move.
