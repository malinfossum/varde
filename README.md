# Varde

A bilingual (Norwegian/English) directory of social services in Norway. Find the right
service in the right kommune, with contact details you can trust in a crisis.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/banner-dark.png">
  <img src="docs/brand/banner-light.png" alt="Varde: hjelpetjenester i Norge. Finn riktig hjelp, der du bor." width="1280">
</picture>

---

**Live:** https://varde.pages.dev

Named after the *varde*: the stone cairns that mark Norwegian mountain routes so you can
find your way when visibility is poor.

## Why

Built from social-work practice. This is the tool I needed as a sosionom and never had.
Service directories go stale, and a dead phone number fails exactly when someone finally
dials it. Varde treats contact data as safety-critical.

---

## Quick start

> **Requires:** Node.js 22 or newer

```bash
cd web
npm install
mkdir -p public/data && cp e2e/fixtures/data/*.json public/data/
npm run dev
```

This runs the site on a committed snapshot of the real data. Running it with the API and
PostgreSQL: [docs/development.md](docs/development.md#run-locally).

---

## What it does

- **Search first.** One box searches name, category and municipality, with suggestions and a
  national toggle. Below it are two featured categories over a grid of eight.
- **Acute strip.** The four emergency numbers sit above every page and render before any
  JavaScript or data loads.
- **After hours.** The search page points to the fastlege in office hours and to legevakt the
  rest of the time.
- **Quick exit.** A header button replaces the history entry, so the visit does not survive the
  back button.
- **Private.** No analytics or telemetry. Search runs in the browser over a small JSON index.
- **For everyone.** Bilingual throughout, mobile-first and built for keyboard access. The theme
  follows the system setting until you choose one.

Lighthouse ≥ 95 on the simulated phone is the definition of done, and the measured numbers
are in each PR. On the live site (23.09.2026), performance is 98 on the landing page, 99 on
`/sok` and 95 on resource and kommune pages. Accessibility, best practices and SEO are 100.

---

## Status

157 services: 9 municipalities (Innlandet and Oslo) plus national services, described in
Norwegian and English. All three phases are complete: the API, the web frontend and
deployment. The site went live 04.09.2026, got its current design (light-first,
self-hosted type) 09.09.2026 and went static on Cloudflare Pages 18.09.2026.

Every page is prerendered from the database once a day and on every push, so nothing waits on
a server.

---

## Data verification

Every service was verified against official sources before entering the database: two
independent verification passes, with conflicts resolved by source hierarchy (a service's
own site outranks a re-listing) and unconfirmable details left empty rather than guessed.
The full audit trail is in [docs/verification/](docs/verification/).

Phone numbers belonging to named individuals are never published, and shelters that withhold
their address for safety are listed without one by design.

Acute lines (krisesentre, legevakt and nødtjenester) are re-verified against their source every
three months, and every other row every six months. The date shown as "Sist bekreftet" is the
date of that check. Only a pass that re-reads every field of a row moves that date.

The four numbers on the acute strip live in `web/src/services/emergency.ts` as constants
(the landing page fetches nothing) and are re-verified in the same three-month pass as the
acute rows. A test keeps them identical to seed rows 3 and 23–25. Once the national pipeline
takes a kommune over, its own schedule replaces the manual pass there.

**Report an error.** Every resource page has a "report wrong information" `mailto:` link
that goes to a forwarding alias, `varde.purely709@passmail.com`, so a stale number or
address reaches me without exposing my own inbox.

---

## Stack

- API: ASP.NET Core (.NET 10), EF Core, PostgreSQL 17
- Web: React 19, TypeScript, Vite, Tailwind v4, react-aria-components
- Tests: xUnit, Vitest, Playwright
- Hosting: Cloudflare Pages, database on Neon
- CI: GitHub Actions and [Ward](https://github.com/malinfossum/ward)

---

## Development

- Local setup, tests, API endpoints, workflows and deployment: [docs/development.md](docs/development.md)
- The API in containers, deploy and rollback: [docs/runbook.md](docs/runbook.md)
- How the parts fit together, as one overview and six domain stories: [docs/domain-stories/](docs/domain-stories/)
- The words Varde uses for its own parts: [docs/glossary.md](docs/glossary.md)

---

## Links

- [Live site](https://varde.pages.dev)
- [Report an issue with the code](https://github.com/malinfossum/varde/issues)

## License

Code: MIT. The Varde name and mark: all rights reserved, see [LICENSE](LICENSE).
