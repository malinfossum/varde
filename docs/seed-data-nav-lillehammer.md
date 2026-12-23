# Seed data: Nav Lillehammer-regionen

**Read 23.12.2026.** Every value below was read off the cited page on that day. Times inside « » are quoted the way the source printed them (`kl. 9–15`). The seed writes them with a colon and an en dash, so `SeedData.cs` wins for how a time is written.

Lillehammer was the only kommune in Varde without a Nav office. Row 365 adds it.

## Sources

| Key | Page |
|---|---|
| NAV | https://www.nav.no/kontor/nav-lillehammer-regionen |
| AB | https://lillehammer.kommune.no/helse-og-velferd/okonomi-og-sosiale-tjenester/akutt-bostedslos/ |
| KB | https://lillehammer.kommune.no/helse-og-velferd/okonomi-og-sosiale-tjenester/kommunale-boliger/ |
| OYER | https://oyer.kommune.no/helse-og-velferd/okonomi-bolig-og-sosiale-tjenester/nav-oyer/apningstider/ |
| NOD | https://lillehammer.kommune.no/om-kommunen/kontakt-oss/nod-og-vakttelefoner/ |
| KV | Kartverket's address register, https://ws.geonorge.no/adresser/v1/sok |

## Rows

| # | Name | Municipality | Serves | Categories | Phone | Email | Address | Opening hours | Cost | Website |
|---|---|---|---|---|---|---|---|---|---|---|
| 365 | Nav Lillehammer-regionen | Lillehammer | | okonomi, arbeid, bolig | 55 55 33 33 | | Elvegata 19, 2609 Lillehammer | Drop-in mandag–torsdag 12:00–14:00 og fredag 10:00–12:00. Telefontid hverdager 09:00–15:00 | | https://www.nav.no/kontor/nav-lillehammer-regionen |

## Lavterskel badge

The badge needs a sentence about the service itself. An empty cell means no badge.

| # | Referral quote | Note |
|---|---|---|
| 365 | | NAV says nothing about referral. No Nav office has the badge. |

## What the row rests on

- Name (NAV): the page title is «Nav Lillehammer-regionen». Lillehammer kommune writes «NAV Lillehammer» (AB) and links to the older address `/kontor/nav-lillehammer-gausdal`, which redirects to NAV.
- Area (NAV): «Lokalkontor for Lillehammer og Øyer». Varde does not hold Øyer, so the description names it and there is no coverage join.
- Address (NAV): «Elvegata 19, 2609 LILLEHAMMER». KV has the same address and postcode.
- Phone and hours (NAV): «Telefonnummeret til Nav er», «55 55 33 33», «Telefontid hverdager kl. 9–15.»
- Drop-in (NAV): under «Åpningstider når du ikke har avtale», 12:00–14:00 Monday to Thursday and 10:00–12:00 Friday.
- Services (NAV): «Hjelp til å komme i jobb», «Hjelp i nødssituasjoner, for eksempel midlertidig botilbud eller økonomisk sosialhjelp», «Økonomi- og gjeldsrådgivning».
- Nowhere to sleep (AB): «NAV hjelper deg med å finne et midlertidig sted å bo hvis du ikke har et sted å sove og bo det neste døgnet.» and «Du kontakter NAV Lillehammer for å få hjelp til et midlertidig sted å bo.» This is what the category bolig rests on.
- Appointments (NAV): «Avtal møte ved å ringe oss på telefon 55 55 33 33.»
- Reception in Øyer: NAV's Øyer tab gives Kongsvegen 1553, 2635 Tretten. OYER and KV agree.

## Conflicts

- **Kommunal bolig:** NAV lists «Kommunal bolig» among the office's services. In Lillehammer you apply through the kommune's own form, and questions go to Tildelingsenheten for helse- og sosialtjenester (KB). The kommune runs the housing, so the card does not send anyone to Nav for it.
- **Drop-in on Tretten:** NAV says appointment only, every weekday. OYER says drop-in Monday and Thursday 12:00–14:00. The card says that its drop-in hours are for Elvegata 19, gives the address on Tretten without hours, and asks people to call before they go there.

## Not on the card

- NAV lists the office as closed 24, 25 and 31 December 2026 and 1 January 2027. Those are single days, and the row links to the page that lists them.
- Paying for a temporary place to stay (AB): «Dersom du har midler, skal du betale selv.» The card does not say it is free. I left the condition off so it does not stop anyone from asking.
- I found no emergency phone line for the office on NAV, on AB or on NOD.
- No page I read says who to contact for a place to stay when Nav is closed. The card shows the hours and makes no promise outside them.
