# AGENTS.md

Authoritative runbook for Pit Lane Travel (`www.pitlanetravel.com`). Any T3 agent on any machine should be able to continue work from this file and `docs/agents/` with no outside briefing.

## Authority & agent docs

When documents disagree, use this order:
1. **`AGENTS.md`** — product rules, architecture, commands, quality bar, models, denylist, merge rights.
2. **`docs/agents/DECISIONS.md`** (autonomy & merge approvals) and **`DECISIONS.md`** (revamp/architecture log).
3. **`docs/agents/BACKLOG.md`** — prioritized queue and live PR state.
4. **`docs/agents/LEAD.md`** — scheduled 3-hour lead loop (`docs/agents/LEAD-LOG.md` for run logs).
5. `SPEC.md` (historical 2026 revamp record) and `README.md` (human onboarding) do not override this file. `MASTER_PLAN.md` is not an authority. `CLAUDE.md` and `.cursorrules` point here.

## Product purpose & boundaries

- **Product:** Motorsport race-trip planning and travel guides owned by Richard Bankole across **six series**: Formula 1, IndyCar, NASCAR Cup Series, WEC, MotoGP, and Formula E.
- **No users yet (no fake caution):** Make reversible improvements now; do not defer for pre-launch caution. Raise caution only for concrete reasons (credentials, money, irreversible data loss, legal exposure, or real users affected).
- **US-facing public copy:** Month-first dates (`May 15, 2027`; ranges `July 9–11, 2027`), miles paired with km (`29 km (18 miles)` — spell out `mile`/`miles`, never `mi`; one decimal under 5 miles via `lib/format-distance.ts`).
- **Zero internal references in public copy:** Public pages cite only official public sources — never bot/agent names, model/tool names, fact-check/audit IDs, or `/workspace` paths. Enforced by `lib/public-content-hygiene.ts` and `tests/e2e/content-hygiene.spec.ts`.
- **Standing commercial boundaries (until Richard decides otherwise):** No 7th series (NASCAR Cup Series became the sixth on 2026-12-15), no community/social product, no custom model/LoRA, no merchant-of-record flight booking (`FLIGHTS_BOOKING_ENABLED` stays off), no automatic refunds (`RECONCILE_AUTO_REFUND` stays off), no recurring subscription, no generic guide generation, no B2B widget. The read-only public REST API v1 (`/api/v1/*`, signed keys) and the public MCP server (`/api/mcp`) are approved (Richard, 2026-12-26). Models draft, extract, and explain — they never move money, decide event status, or send externally without a human or deterministic verifier.

## Architecture map

Stack: Next.js 15 App Router, TypeScript, Tailwind + shadcn (`components/ui` — do not casually edit), Postgres/Supabase via Drizzle ORM (`db/db.ts`), Clerk auth, Stripe (money flags off), PostHog, Vitest, Playwright, Vercel. Conventions: `@/` imports, kebab-case filenames, fetch in Server Components, mutate via Server Actions.

| Path | Role |
|---|---|
| `app/` | App Router routes: `(marketing)/` (home, guides, image-credits, faq, legal), `races/`, `circuits/`, `series/`, `flights/`, `hotels/`, `transport/`, `plan/`, `api/`, `sitemap.ts`. |
| `actions/db/` | Drizzle Server Actions for database reads/writes. |
| `components/` | Shared UI (`guides/`, `races/`, `circuits/`, `grandstands/`, `indycar/`, `travel-hubs/`, `maps/`, `photos/`, `landing/`, `ui/`). |
| `content/` | Editorial copy: `guides/*.mdx` (17 guides), `race-hub-subpages/`, `circuit-hubs/*.json` (72 circuits), `indycar-venues/*.ts` (17 venues), `race-facts/`, `fan-tips/`, `travel-hubs/`, `attraction-details/`. |
| `data/` | Structured data & media registries: `guides/` (FAQs, tables, trackers), `circuit-photos.ts`, `race-card-photos.ts`, `indycar-venue-photos.ts`, `track-maps.ts`, `indycar-venue-maps.ts`, `circuit-seating-maps/`, `indycar-2027-weekends.ts`, `seeds/`. |
| `lib/` | Loaders, formatters, SEO/JSON-LD, `guides.ts`, `load-race-page-content.ts`, `circuit-hub-data.ts`, `image-credits.ts`, `format-distance.ts`, `public-content-hygiene.ts`, plus colocated `*.test.ts`. |
| `db/` | Drizzle schema (`db/schema/`) and split migrations (`db/migrations/`). |
| `lib/companion/`, `data/companion/` | Traveller companion facts (countries, plug types, circuits, notes, packing lists) as typed, sourced repo records behind strict Zod schemas, plus the `world_plugs` bridge. Every factual record needs `sources`, `verified_at` and `review_by`. See `docs/companion-data.md`. |
| `public/` | Static assets (`images/circuits/`, `images/race-cards/`, `images/guides/`, `images/track-maps/`, `maps/locators/`, `maps/indycar/`). |
| `config/`, `scripts/`, `tests/e2e/`, `types/`, `docs/agents/` | Brand/feature config, operational scripts, Playwright e2e specs, shared types, agent docs. |

### How core pages are built

- **Guides (`/guides/[slug]` & `/guides/[slug]/[subpage]`):** `content/guides/*.mdx` is parsed by `lib/guides.ts` and paired with FAQ/data modules in `data/guides/*` in `app/(marketing)/guides/[slug]/page.tsx` (shared markdown/visual layout, or dedicated IndyCar templates). Race-hub subpages live in `content/race-hub-subpages/` and render at `app/(marketing)/guides/[slug]/[subpage]/page.tsx` (unpublished drafts build on preview/local only).
- **Race pages (`/races/[id]`):** `app/races/[id]/page.tsx` fetches DB race/circuit/grandstand data via `actions/db/`, applies `lib/race-page-overrides.ts` and `data/indycar-2027-weekends.ts`, merges travel/facts/fan-tips via `lib/load-race-page-content.ts` (`content/circuit-hubs/`, `content/race-facts/`, `content/fan-tips/`), and renders `RaceHeroIsland` + `RaceDetailsPage`.
- **Circuit hubs & grandstands (`/circuits/[slug]`, `/circuits/[slug]/grandstands`):** Circuits have no DB `slug` column and resolve via `slugify(circuit.name)`. `app/circuits/[slug]/page.tsx` combines DB rows with `content/circuit-hubs/*.json`, `content/indycar-venues/*.ts`, and photo/map registries through `lib/circuit-hub-data.ts` → `CircuitHubView`. Grandstand pages combine DB rows (`data/seeds/grandstands.json`), `data/circuit-seating-maps/`, and `content/grandstand-fan-notes.ts`.

## Dev commands, CI & build caveats

| Command | Purpose & caveats |
|---|---|
| `npm ci` | Lockfile-faithful install (required in fresh worktrees for pre-commit hooks). Do not mutate `package-lock.json` without Richard's ask. |
| `npm run dev` | Local preview server (no `preview` script exists; pushing a PR deploys a Vercel preview). |
| `npm run lint -- --max-warnings=0` | ESLint check matching CI. |
| `npm run type-check` | `tsc --noEmit`. |
| `npm test` | `vitest run` (`npm run test:watch` for watch). |
| `npm run check` | `type-check` then `test` — preferred local verification. |
| `npm run companion:validate` / `npm run companion:stale` | Validate every companion record against its schema; report records past or near `review_by` (`-- --json`, `--days N`, `--fail-on-overdue`). `npm test` runs the same guard. |
| `npm run format:check` | Prettier check. Do not run `clean`/`format:write`/`lint:fix` repo-wide as a drive-by. |
| `npm run build` | **Env-sensitive:** compiles, then fails page-data collection without runtime env (`DATABASE_URL`, `CLERK_WEBHOOK_SECRET`, etc. — see `.env.example` / `.env.test.example`). Compile-only is not a green build. |
| `npm run test:e2e` | `npm run build && playwright test` against disposable Postgres (`PLAYWRIGHT_E2E_ALLOW_DISPOSABLE_DB=true`). |

- **CI (`.github/workflows/ci.yml`):** Secret-free workflow running 4 jobs on PRs and `main`: `quality` (`npm ci`, `lint -- --max-warnings=0`, `check`), `build` (disposable `postgres:16` + `db:migrate:all` + synthetic sentinels + `next build`), `dependency-audit`, and `e2e`.
- **Split DB migrations (ask-first before running):** A fresh DB needs BOTH `npm run db:migrate` (journalled Drizzle `0000`–`0002`) AND `npm run db:migrate-sql` (additive/idempotent hand-authored SQL `0003+`), or `npm run db:migrate:all`. Schema changes must include a migration under `db/migrations/`; never skip migrations and never use `db:push`.
- **Git identity & hooks:** Use Richard's existing repo-local git identity (`git config user.name` / `user.email` matching `git log`). Never include tool/model names or `Co-authored-by:` trailers in commits, PRs, or public files. Pre-commit runs `npx lint-staged`; never use `--no-verify`.

## Quality bar & content rules

- **Real visual design:** Every content/hub/guide page needs visual design — full-width layout, cards, at-a-glance facts, imagery, maps or pickers, styled tables, and clear hierarchy. Walls of text in the middle third fail review even when the copy is accurate. Fix shared templates rather than patching page by page.
- **No fast fixes:** When content is missing, thin, or placeholder, build the real content (research → draft → design → ship). Hiding or noindexing is allowed only as a temporary holding state while the real build is tracked in `docs/agents/BACKLOG.md`, and is never reported as "fixed".
- **Honest review:** Never describe the site as good without a page-by-page browse checking design consistency, navigation, readability, and completeness.

## Image rules

- Every photograph must depict the **actual venue**, carry a **verified usable licence on its source file page**, and **never be reused** across another race or circuit.
- Register every image with photographer, licence, and source file URL in `data/circuit-photos.ts`, `data/race-card-photos.ts`, `data/indycar-venue-photos.ts`, or `data/guides/` so it appears on `/image-credits` (`lib/image-credits.ts`).
- Exhaust free, usable-licence sources first: Wikimedia Commons, Openverse, Flickr CC, Unsplash, Pixabay, Pexels, public-domain archives, and official press kits.
- Emailing rights-holders is the absolute last resort and requires Richard's approval.

## Definition of done

- **Code, content, or UI PRs:**
  1. All CI jobs green (`quality`, `build`, `dependency-audit`, `e2e`, GitGuardian).
  2. Vercel preview checked with **desktop (`1440px`) and mobile (`390px`)** screenshots (no broken images, layout overflow, or console errors). If Vercel Authentication blocks preview access, report the blocker explicitly and do not claim preview-verified.
  3. Concise report delivered (see **How to report**).
- **Docs-only PRs:** CI green + concise report; screenshots not required.

## Models

Always use direct provider connections — **never** `openrouter/` copies (`openrouter/z-ai/...`, `openrouter/deepseek/...`), and never free fallback models (`opencode/big-pickle`) for shipped work.

| Workload | Model ID |
|---|---|
| General work, lead loop, audits, content refreshes | `zai-coding-plan/glm-5.4` (`zai-coding-plan/glm-5.3-flash` for quick jobs) |
| Mechanical / well-specified bugfixes, lint, CI fixes | `deepseek/deepseek-flash` |
| Harder mechanical work or larger refactors | `deepseek/deepseek-v4-pro` |
| Ambiguous/multi-file features, auth/payments/user data, visual design | Claude Sonnet/Opus (**only on Mac mini, Aegis, or Dockerhost — never `rkb-mac`**) or Gemini 4 |

Check `orchestrator_capabilities` if a model ID stops resolving.

## Denylist & ask-first boundaries

**Hard denylist (all models, all machines — requires Richard's explicit yes; stop and report if needed):**
- Irreversible deletion of data, files, branches, volumes, or backups.
- Database restore, drop, or destructive scripts (`db:drop`, `db:push`, `db:rename`, `supasync`, `supasync:include-all`).
- Auth, firewall, SSH, or credential changes; production environment variable changes.
- Public exposure of services, ports, or DNS.
- Spending money, live Stripe/Duffel orders, or enabling `FLIGHTS_BOOKING_ENABLED` / `RECONCILE_AUTO_REFUND`.
- Sending emails/messages or posting socially.
- Force-push to `main` (or force-pushing PRs), `--no-verify`, or closing others' PRs.

**Ask-first writes:** Running DB migrations or seed scripts against any target DB, adding/changing dependencies or `package-lock.json`, `npm run gen-types`.

**Secrets:** Never write credentials, API keys, or tokens into files, commits, logs, or reports. `.env.example` is the inventory; local values live in `.env.local` only.

## Merge rights

- **Lead may merge:** IndyCar and content PRs **only when** CI is green **and** 1440px/390px Vercel preview screenshots are checked — plus any PRs explicitly pre-approved by Richard in `docs/agents/DECISIONS.md` once their conditions are satisfied.
- **Leave open for Richard** (or Grawk with Richard's explicit yes): design/layout PRs, auth/payment/schema/infra PRs, and anything outside IndyCar/content.
- **Never** merge a red/failing PR, never merge your own red PR, and never close others' PRs without Richard's yes.

## How to report

- Lead with the outcome in the first two sentences. Use short sentences; separate facts, assumptions, and recommendations.
- Include PR URL(s), CI status, preview/screenshot paths (or exact blocker), risks, and next owner.
- When blocked on Richard, state the exact question with concrete tap-to-choose options.
- End with **What needs my attention?** or **Nothing requires your attention.**
