# Runbook

How to run Varde's API as a container stack, deploy an image CI built and roll it back. The live
site does not use these stacks: it is static, and [development.md](development.md#deployment)
covers how it is deployed.

## The API in containers

The API and its database also run as a container stack, so a checkout needs nothing installed
but Docker or Podman. `compose.yml` starts two services: `api` on port 8080 and `db`, a
PostgreSQL 17 whose data lives in the named volume `postgres_data`. Only the API publishes a
port; the database is reachable from inside the compose network, under the hostname `db`.

```bash
cp .env.example .env          # once, then set a password
podman compose up -d --build  # start (docker compose works the same)
curl --fail http://localhost:8080/health
podman compose logs -f api    # follow the API log
podman compose down           # stop; the database keeps its data
podman compose down -v        # full reset: deletes the volume too
```

The API migrates the database itself at startup, so the first `up` fills an empty PostgreSQL
with the schema and the seed rows. Set `MIGRATE_ON_STARTUP=false` where that must be a
separate step. `.env` holds the database name, user and password and is never committed;
`.env.example` lists the variables the stack needs.

PostgreSQL 17 matches Neon, CI and the local service. A volume created by the older
PostgreSQL 16 image will not start under 17. Reset it once with `podman compose down -v` (or
`podman compose -f compose.prod.yml down -v` for prod-sim). Nothing is lost: the next `up`
migrates and seeds again.

## Deploy and rollback (prod-sim)

`compose.prod.yml` runs the image CI built instead of building one. It has its own project name,
containers (`varde-api-prod`, `varde-db-prod`) and volume (`varde_prod_data`), so it never
touches the dev stack's data. Both stacks publish port 8080: stop the dev stack first.

**Find the tag.** Actions, the latest green run on `main`, job "Build and push image to GHCR", step "Image tags"
(or Packages, `varde`, the version list). Use the `sha-…` tag, never `latest`: `latest` moves,
so it cannot tell you what runs or take you back.

**Deploy.** Two lines in `.env` decide what runs, and they are read together: `API_IMAGE` is
the name without a tag, `IMAGE_TAG` the tag. The same `IMAGE_TAG` also becomes the API's
`APP_VERSION`, so the image and `/health` cannot disagree.

```bash
podman compose down                            # dev stack off, port 8080 free
# .env: API_IMAGE=ghcr.io/malinfossum/varde and IMAGE_TAG=sha-<new>
podman compose -f compose.prod.yml config      # check the image: line shows the right tag
podman compose -f compose.prod.yml pull        # fetch the CI image, nothing is built
podman compose -f compose.prod.yml up -d
podman compose -f compose.prod.yml ps          # both services healthy?
curl --fail http://localhost:8080/health       # "version" must be sha-<new>
podman inspect varde-api-prod --format '{{.Config.Image}} {{.Image}}'   # tag + digest: proof of what runs
```

Write down the old tag and its digest before you change anything. The tag is the way back; CI
never pushes a sha tag twice, so it keeps pointing at the same digest.

### Rollback

What runs now: `curl -s http://localhost:8080/health` (the claim) and
`podman inspect varde-api-prod --format '{{.Config.Image}}'` (the proof).

1. `.env`: `IMAGE_TAG=sha-<previous good>`, taken from the [tag register](#tag-register) or `git log --oneline`
2. `podman compose -f compose.prod.yml pull && podman compose -f compose.prod.yml up -d`
3. Prove it with both commands above: `version` and the image tag both say `sha-<previous good>`

Rollback is the deploy flow with an older value. Nothing is rebuilt. If going back needs a
rebuild, it is a fix, not a rollback. The database volume is untouched by both deploy and
rollback, which is what makes going back possible at all. The one exception is a release whose
migration changed the schema: then the old image meets a newer schema, so check the migrations
before you roll back past one.

### Tag register

| Tag | Where | Role |
|---|---|---|
| `sha-83f4d70` | GHCR | Good. `/health` is back after the drill. Newer pushes to `main` each have their own tag |
| `sha-4e97289` | GHCR | Broken on purpose: `/health` renamed to `/status`. Green pipeline, red health gate |
| `sha-5156e25` | GHCR | Good. The rollback target in the drill |
| `sha-89f36a0` | GHCR | Good. Web dependency bump only |
| `sha-b8e13da` | GHCR | Good. Logs its version at startup |
| `sha-a581a64` | GHCR | Good. The first image CI built |
| `latest` | GHCR | Moves with every push to `main`. Never deploy it, it cannot take you back |

**Rollback drill, 01.10.2026:** round 1: 6.2 s · round 2: 5.6 s (from the `.env` edit until `/health` reports the old sha)

### Failure journal

| Error (short) | What I learned |
|---|---|
| `failed to resolve reference "…:sha-does-not-exist": not found` | `pull` fails before any container is swapped, so the old version keeps running. Read the tag off a green run, never from memory |
| `curl: (7) Couldn't connect to server` | Nobody listens on that port. Check `ps` and the port mapping |
| `curl: (22) The requested URL returned error: 404` | The app is alive and answered. Check the URL and the path |
| `dependency failed to start: container varde-db-prod has no healthcheck configured` | `condition: service_healthy` needs a healthcheck behind it. A condition with no check fails loudly or waits in silence |
| `Assert.Equal() Failure: Values differ` (build-test red) | A red test stops the delivery: the merge is blocked and no image is built |
| `/health` 404 while every check is green | Tests check logic, not the HTTP surface. The health gate catches what nobody tested for |

Stuck? Read `podman compose -f compose.prod.yml logs api` before guessing. A tag that does not
exist shows up as `not found` or `manifest unknown` on pull. `denied` usually means a private
package, but GHCR can say it about a missing tag too, so check the tag first.
