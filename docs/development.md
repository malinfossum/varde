# Development

Folder layout, local setup, tests, workflows and deployment. The container stacks have their own
[runbook](runbook.md).

## Folders

| Folder | What is in it |
|---|---|
| `api/` | The ASP.NET Core API, the EF Core migrations, the seed data and the API tests |
| `web/` | The React site, the export and prerender scripts, and the unit and browser tests |
| `pipeline/` | The national data pipeline, see its [README](../pipeline/README.md) |
| `data/` | The pipeline's committed output and its sources, see its [README](../data/README.md) |
| `docs/` | Glossary, domain stories, seed research, verification records, brand and design specs |

## Run locally

The [quick start](../README.md#quick-start) needs only Node.js: it runs the site on the snapshot
the browser tests use. To run the site on data from the API, you need the .NET 10 SDK, Node.js and
PostgreSQL 17 on localhost.

The API needs a connection string. Set it once. It is stored outside the repo:

```bash
cd api
dotnet user-secrets set "ConnectionStrings:VardeDb" \
  "Host=localhost;Database=varde;Username=postgres;Password=postgres" --project Varde.Api
dotnet run --project Varde.Api
```

The first start creates the database, applies the migrations and adds the seed rows. The API then
answers on `http://localhost:5005`. In a second terminal:

```bash
cd web
npm install
npm run data
npm run dev
```

`npm run data` exports the API's data into `web/public/data/`, so the dev server has something to
search over. Run it again whenever the underlying data changes.

## Tests

| Command | Folder | What it runs |
|---|---|---|
| `dotnet test` | `api/` | Unit and integration tests |
| `npm test` | `web/` | Unit and component tests |
| `npm run e2e` | `web/` | The full site build, then the browser tests |
| `npm test` | `pipeline/` | Unit, gate and golden tests |

The API tests create disposable `varde_test_<guid>` databases. The connection defaults to the
standard local development setup (`localhost`, `postgres`/`postgres`). Override it with the
`VARDE_TEST_PG` environment variable.

The browser tests need data in `web/public/data/`, from the quick start's snapshot or from
`npm run data`. Install their browser once with `npx playwright install chromium`.

## Add a kommune

When I add a kommune to the C# seed (`api/Varde.Data/Seed/SeedData.cs`), I add its row to
`web/data/places.json` in the same PR, because `tests/places.test.ts` and the deploy's export fail
otherwise. Then `npm run towns` adds its towns to the Sted field.

## Full site build

`npm run build:site` does the full prerender. It builds the client and server bundles and writes a
static `web/dist/` with one page per URL, matching what the deploy workflow produces.

`vite preview` over that `dist/` can't validate routing. It serves the file-form pages directly by
path, but only Cloudflare Pages' asset server applies the clean-URL and trailing-slash redirect
rules the prerendered pages depend on. Check routing against the real deploy, not a local preview.

## Fonts

Fraunces and Figtree are vendored into `web/public/fonts/`, so `npm install` is enough for a normal
checkout. Only run `npm run fonts` if you bump the `@fontsource/*` package versions. It copies the
woff2 files from `node_modules` again, and a drift test catches a checkout that forgets to.

## API

- `GET /api/resources`: text search, municipality and category filters, stable paging; `?lang=nb|en`
- `GET /api/resources/{id}`
- `GET /api/categories`
- `GET /api/municipalities`

Municipality filters include services that *serve* a kommune without being located in it.
Interkommunale krisesentre are the motivating case. The API is rate-limited, and application logs
record result counts, never search terms.

## Workflows

Five GitHub Actions workflows drive the repo:

| Workflow | Trigger | Does |
|---|---|---|
| `ci.yml` | every pull request | API tests against Postgres (`api-tests`, a required merge check), Playwright layout checks (`web-e2e`), and the pipeline's lint, types, tests and data check (`pipeline`) |
| `build-test.yml` | pull request and push to `main` | format check, API build and unit tests, vulnerable-package report; on `main` it also pushes the API image to GHCR |
| `deploy-web.yml` | push to `main`, daily cron, manual dispatch | web lint and unit tests, then run the API against Neon, export data, build, prerender, deploy to Cloudflare Pages and tell IndexNow which pages changed |
| `ward.yml` | pull request, push to `main`, weekly cron, manual dispatch | shared CI and security checks via `malinfossum/ward` (`ward / gate`, a required merge check), the web unit tests, lint and build among them; CodeQL; auto-merges Dependabot PRs |
| `repo-hygiene.yml` | README changes, releases, manual dispatch | check the repo's public face (description, topics, homepage, versions, links) against the README, via `malinfossum/ward` |

## Deployment

Varde deploys via a single workflow, `deploy-web.yml`, on a push to `main`, a daily cron at 04:00
UTC, and manual dispatch. The workflow starts the API inside the runner against **Neon**
(PostgreSQL 17, Frankfurt, `nb-NO` ICU collation). That startup applies the EF Core migrations and
seed data. The workflow exports the data as JSON, builds and prerenders the site, then deploys the
resulting `web/dist` to **Cloudflare Pages**. Nothing user-facing ever talks to the API. It exists
only as a build-time step.

Deploy credentials live in the GitHub `production` environment: secrets `NEON_CONNECTION_STRING`,
`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and variable `SITE_ORIGIN`. The repo itself
contains no database hostnames or secrets.

By design there is no analytics or telemetry, and HTTP logging is off. See the privacy posture in
the [base design](superpowers/specs/2026-08-12-varde-design.md). The current deployment design is
[static first](superpowers/specs/2026-09-15-varde-static-first-design.md). The earlier
[Azure design](superpowers/specs/2026-08-19-varde-deploy-design.md) is kept as a record and no
longer describes production.
