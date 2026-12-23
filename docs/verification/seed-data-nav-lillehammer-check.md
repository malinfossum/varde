# Verification: seed-data-nav-lillehammer.md

**Status: CHECK DONE, 23.12.2026 (Wednesday). The one MISMATCH is fixed.** Independent check
of row 365, Nav Lillehammer-regionen, in `docs/seed-data-nav-lillehammer.md`. It feeds my
verification gate; no seed or code reads it. The table describes the texts as I checked them. A later fix is
marked in the table.

I fetched every cited page with curl (`-sL -A "Mozilla/5.0"`) and stripped tags locally with Python
(script and style tags removed, HTML unescaped, whitespace collapsed). NAV, AB, KB, OYER and both KV
lookups returned HTTP 200. NAV shows one reception at a time, so I read the Øyer reception from the
JSON embedded in the same page. I did not open the tab in a browser. I compared the doc with
`api/Varde.Data/Seed/SeedData.cs` (Resource 365, translations 313 and 314, ResourceCategory rows) as
exact strings, by script.

Pages I read beyond the cited ones:

| Key | Page |
|---|---|
| NOD | https://lillehammer.kommune.no/om-kommunen/kontakt-oss/nod-og-vakttelefoner/ |
| OYER-NEWS | https://oyer.kommune.no/nyheter/nav-apner-for-drop-in.21782.aspx |
| OYER-NOD | https://oyer.kommune.no/om-kommunen/kontakt-oss/nod-og-vakttelefoner/ |
| NAV-BO | https://www.nav.no/midlertidig-botilbud |

Six checks:

1. Every quoted string attributed to a page is on that page, word for word.
2. Every seeded field is supported by the cited page, and the doc's row table matches `SeedData.cs`.
3. The en description says the same as the nb one, and neither claims anything the sources do not.
4. What the doc missed or got wrong on the same pages, the emergency line included.
5. The conflicts are described correctly, and the choice made is the safe one for the reader.
6. No private person's name, direct phone number or personal email is in the doc or the seed row.

Verdicts: `CONFIRMED`, `MISMATCH`, `UNREACHABLE`, `QUESTION`.

## Verdict table

| Claim | Verdict | Detail |
|---|---|---|
| Reception in Tretten, on the card | MISMATCH | The card has one set of drop-in hours, says "Du kan komme uten avtale i drop-in-tiden", and then "Kontoret har også et mottak på Tretten i Øyer (Kongsvegen 1553)". Nothing says the hours are for Elvegata 19 only, so a reader can go to Tretten on a Tuesday, Wednesday or Friday. No source has drop-in there on those days. NAV has appointment only all five days (`"kunTimeavtale": "true"`), and OYER has drop-in on "Mandag" and "Torsdag" only. The en text has the same gap. See the notes for a wording. **Fixed 23.12.2026:** Both descriptions say the hours are for Elvegata 19 and ask people to call before they go to Tretten. |
| Name | CONFIRMED | The heading on NAV is "Nav Lillehammer-regionen". AB writes "NAV Lillehammer". |
| Old address | CONFIRMED | `/kontor/nav-lillehammer-gausdal` answers 307 and points to the new address. AB still links to the old one. |
| Area | CONFIRMED | "Lokalkontor for Lillehammer og Øyer". The seed has no Øyer among its nine kommuner, and row 365 has no coverage join. |
| Address | CONFIRMED | "Elvegata 19, 2609 LILLEHAMMER" on NAV. NAV names no other entrance. |
| Kartverket | CONFIRMED | KV has Elvegata 19, 2609 Lillehammer and Kongsvegen 1553, 2635 Tretten, one hit each. |
| Phone and phone hours | CONFIRMED | "55 55 33 33" and "Telefontid hverdager kl. 9–15." It is the national Nav line ("Nav kontaktsenter kan hjelpe deg, eller sette deg i kontakt med Nav-kontoret ditt"). |
| Drop-in hours, Lillehammer | CONFIRMED | "12.00–14.00" Monday to Thursday and "10.00–12.00" Friday, under "Åpningstider når du ikke har avtale". The nb and en fields say the same. |
| Website | CONFIRMED | The seeded address returns 200 without a redirect. |
| Categories | CONFIRMED | okonomi and arbeid rest on NAV's list of services. bolig rests on temporary housing (AB, and NAV's own list). |
| Temporary place to stay | QUESTION | The sentence matches AB. **Open:** AB also says "Du kan få hjelp til midlertidig botilbud som kan være helt eller delvis betalt av kommunen. Dersom du har midler, skal du betale selv." and that the duty applies "dersom du oppholder deg i Lillehammer". Neither the card nor the doc has the first, so a reader can think it is free. The second is good news for people registered elsewhere. Add one or both, or note in the doc why not. **Fixed 23.12.2026:** The doc quotes the payment condition and says why it is not on the card. |
| Booking an appointment | CONFIRMED | "Avtal møte ved å ringe oss på telefon 55 55 33 33." stands under økonomisk sosialhjelp and other social services. For job seekers and people on sick leave NAV also says you can call to get help booking. |
| nb against en | CONFIRMED | Same claims, in the same order. "The next 24 hours" is right for "det neste døgnet". |
| Conflict: kommunal bolig | CONFIRMED | NAV lists "Kommunal bolig". KB has the kommune's digital form, a paper form from the servicetorg for those without BankID, and Tildelingsenheten for helse- og sosialtjenester for questions. Leaving it off the card is the safe choice. |
| Conflict: drop-in on Tretten | CONFIRMED | Described correctly. NAV has appointment only every weekday, OYER has drop-in Monday and Thursday 12:00 to 14:00, and OYER-NEWS says the same as OYER. Giving no hours for Tretten is right, but the card must also say that the hours it shows are not for Tretten. See the first row. |
| No emergency line | CONFIRMED | NAV, its embedded JSON and AB have none. NOD has no Nav number and no line for people without a place to stay. OYER-NOD has none either. |
| Closed days | CONFIRMED | 24, 25 and 31 December 2026 and 1 January 2027 are "Stengt" on NAV. The JSON has them on the Lillehammer reception only. |
| Badge | CONFIRMED | No sentence about referral on NAV. None of the 22 other Nav offices in the seed has the badge. |
| Only kommune without a Nav office | CONFIRMED | The other eight kommuner have at least one Nav row. |
| Quotes | CONFIRMED | All 15 quoted strings in the doc are on the page they are attributed to, word for word. |
| Doc table vs seed | CONFIRMED | Name, municipality, categories, phone, address, opening hours and website are identical, en dash included. Serves, email and cost are empty in the doc and absent in the seed. |
| Private data | CONFIRMED | No person's name and no email address in the doc or the row. The only phone number is 55 55 33 33. |

## Notes

- **Tretten, wording.** This closes the gap without picking a side in the conflict: "Drop-in-tidene
  gjelder Elvegata 19 i Lillehammer. Kontoret har også et mottak på Tretten i Øyer (Kongsvegen 1553).
  Ring og avtal time før du drar dit." In en: "The drop-in hours are for Elvegata 19 in Lillehammer.
  The office also has a reception in Tretten in Øyer (Kongsvegen 1553). Call and book a time before
  you go there."
- **Tretten, one more thing on NAV.** The JSON has the comment "Avtalte timeavtaler tas via telefon."
  on all five days for Øyer. It can mean that you book by phone or that the meeting is by phone. That
  is one more reason to ask people to call first. The doc does not mention it.
- **Evenings and weekends.** None of the pages says who to contact for a place to stay when Nav is
  closed. The card does not claim anything about it. NOD lists Krisesenter 61 27 92 20, which is for
  people exposed to violence and not a general answer.
- **Temporary housing for Øyer.** AB speaks for Lillehammer only. The sentence holds for Øyer too:
  NAV has "midlertidig botilbud" for the whole office, and NAV-BO says "Nav er forpliktet til å finne
  et midlertidig botilbud til deg hvis du ikke klarer det selv."
- **Source list.** The doc cites the kommune's page of emergency numbers without an address. It is
  NOD above. **Fixed 23.12.2026:** It is in the Sources table.
- **24.12.2026.** The card says drop-in on Thursdays, and the office is closed tomorrow. The doc
  leaves single days to NAV's page, as I did for row 351.
- I did not open the forms or the PDFs, and I did not run the test suites.
