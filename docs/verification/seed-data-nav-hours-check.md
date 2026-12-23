# Verification: seed-data-nav-hours.md

**Status: CHECK DONE, 23.12.2026 (Wednesday). No mismatch in the seeded values.** Second read of rows 20
(Nav Gjøvik) and 101 (Nav Ringsaker) in `docs/seed-data-nav-hours.md`, done in a new session after the
seed was written. It feeds my verification gate; no seed or code reads it.

I fetched the four cited pages and Kartverket's address register with curl and stripped tags locally with
Python. All returned HTTP 200 without a redirect. A script looked up every quote from the pages, ignoring
whitespace.

Verdicts: `CONFIRMED`, `MISMATCH`.

## Verdict table

| Row | Claim | Verdict | Detail |
|---|---|---|---|
| 101 | Drop-in hours | CONFIRMED | NAV-R and RK: Monday and Wednesday «12.00–13.00», Friday «10.00–11.00». Tuesday and Thursday are «Kun timeavtale» on NAV-R. |
| 101 | Address | CONFIRMED | «Nordåsvegen 4, 2382 BRUMUNDDAL» on NAV-R and in KV. RK has «Nordåsvegen 4, Brumunddal» without a postcode. Brugata 2 at the foot of RK is the kommune's own address. |
| 101 | Phone and phone hours | CONFIRMED | «55 55 33 33» and «Telefontid hverdager kl. 9–15.» on NAV-R. RK has the same number. |
| 101 | Website | CONFIRMED | The seeded address is the office's own page. |
| 101 | Categories and descriptions | CONFIRMED | NAV-R and RK list financial assistance, work, temporary housing and money advice. |
| 20 | Drop-in hours | CONFIRMED | NAV-G and GK: Monday, Wednesday and Friday 09:00–11:00. Tuesday and Thursday are «Kun timeavtale» on NAV-G. |
| 20 | Address | CONFIRMED | «Parkgata 10A, 2821 GJØVIK» on NAV-G and in KV. GK still prints 2815. |
| 20 | Phone and phone hours | CONFIRMED | The same number and hours on NAV-G and GK. |
| 20 | Website | CONFIRMED | The seeded address is the office's own page. |
| 20 | Categories and descriptions | CONFIRMED | NAV-G and GK list financial assistance, work, housing and money advice. |
| Both | nb against en | CONFIRMED | The hours and the descriptions make the same claims in both languages. |
| Both | Quotes | CONFIRMED | Every quote from the pages is on the page the doc names. |
| Both | Closed day in January, Ringsaker | CONFIRMED | NAV-R says 27.01.2027 and RK says 29.01.2027, as the doc describes. |
| Both | Why the old hours were wrong | MISMATCH | The doc said both offices had changed their hours. Row 20's old value was the phone hours. **Fixed 23.12.2026.** |

## Notes

- **Christmas week in Gjøvik.** Drop-in is 11:00–13:00 on 28 and 30 December, not 09:00–11:00, and the
  office is closed on 24 and 31 December. The doc leaves single days to nav.no, and the card links there.
- I did not open the forms the pages link to.
