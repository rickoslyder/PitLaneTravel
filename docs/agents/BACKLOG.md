# Pit Lane Travel — Agent Backlog

Prioritized work queue for autonomous T3 runs and lead-loop execution. Read [`AGENTS.md`](../../AGENTS.md) and [`docs/agents/DECISIONS.md`](./DECISIONS.md) before acting.

- **Last synced with live GitHub PRs:** 2026-12-13 09:55 UTC (`main` at `0b3443fc`, 11 open PRs).
- **Allowed statuses:** `todo` | `in-progress` (with branch or PR) | `blocked-on-Richard` (with exact question + options) | `done`.
- **Preview access status:** Vercel Authentication was turned off on 2026-12-11 and previews are public. Note: Vercel's Ignored Build Step skipped the refreshed preview builds on PRs `#282` (`bd1aecd2`) and `#262` (`a3ae94e6`) (`Canceled by Ignored Build Step`), so neither can be preview-verified on its current head until a fresh preview builds. PR `#287` (pushed December 13) deployed normally.

## Priority queue overview

| Priority | ID | Summary | Status | Owner thread |
|---|---|---|---|---|
| 1 | `BL-01` | Guide redesign PR (#280 merged) + follow-up guide intro width PR (#282) | `done` (#280 merged); follow-up #282 `blocked-on-Richard` (design PR) | `7e42e5b8` |
| 2 | `BL-02` | Preview-check & merge Richard-approved PRs (#276, #275, #255, #271) | `done` (all four merged) | `7e42e5b8` / `c0705784` |
| 3 | `BL-03` | Land updated content PRs (#279, #269, #278, #277 merged; #258 remaining) | `in-progress` (#258 refresh running) | worker `lead-20261213-0922-pr258-refresh` |
| 4 | `BL-04` | Refresh actionable stale PRs (#262, #223) against `origin/main` | `done` (#262 preview deploy pending) | `7e42e5b8` / `4cf5f77c` |
| 5 | `BL-05` | Owner merge/close decisions: close #261/#90; merge #282/#283/#232/#223/#88/#89; clear #262 preview skip | `blocked-on-Richard` | `7e42e5b8` |
| 6 | `BL-06` | Small polish PR: `"mi"` guard, `/image-credits` title suffix, home single `<h1>` | `in-progress` (PR #283 open, merge for Richard) | `7e42e5b8` |
| 7 | `BL-07` | Fill remaining photo slots from free, usable-licence sources | `in-progress` (research running; slot list re-audited) | worker `lead-20261213-0938-bl07-research` |
| 8 | `BL-08` | Close remaining 2027 IndyCar venue build-out gaps | `todo` | unassigned |
| 9 | `BL-09` | Verify `/guides/f1-which-day-to-go` and `/guides/f1-race-trip-cost-2027` on the new guide template | `done` (audited December 13, nothing thin) | `7e42e5b8` |
| 10 | `BL-10` | Guide "Where next" lists as prose (PR #287) | `done` (merged by Richard) | `7e42e5b8` |

---

## Items

### `BL-01` — Guide redesign PR (full-width visual layout for all guides)

- **Goal:** Ship the shared full-width visual guide template across the shared-template guides and race-hub article subpages.
- **Done criteria:** CI green; preview verified; Richard approves and merges PR #280.
- **Status:** `done` — [PR #280](https://github.com/rickoslyder/PitLaneTravel/pull/280) merged to `main` (`c6531ab5`).
- **Follow-up design PR (leave merge for Richard):** [PR #282](https://github.com/rickoslyder/PitLaneTravel/pull/282) (`polish/guide-intro-width` @ `bd1aecd2`, open, `mergeable`, 12 behind `main`, CI green, Vercel `Canceled by Ignored Build Step`; before/after local screenshots exist at `/workspace/state/review/guide-intro-width-20261213/`). Tracked for owner merge in `BL-05`.

### `BL-02` — Preview-check and merge Richard-approved PRs (#276, #275, #271, #255)

- **Goal:** Capture 1440px and 390px Vercel preview screenshots for PRs #276, #275, #271, and #255, confirm photo venue/licence compliance, resolve PR #271's empty View/Price columns, and merge per [`docs/agents/DECISIONS.md`](./DECISIONS.md).
- **Done criteria:** All four PRs verified and merged to `main`.
- **Status:** `done` — all four merged:
  - [PR #276](https://github.com/rickoslyder/PitLaneTravel/pull/276) merged (`d29d2893`).
  - [PR #275](https://github.com/rickoslyder/PitLaneTravel/pull/275) merged (`3abd3f60`).
  - [PR #255](https://github.com/rickoslyder/PitLaneTravel/pull/255) refreshed, all 11 photos verified on Wikimedia Commons/Flickr + visually, 1440px/390px previews checked (`/workspace/state/review/pitlane-lead/2026-12-13/pr-255/`), merged (`fa1dc1df`).
  - [PR #271](https://github.com/rickoslyder/PitLaneTravel/pull/271) refreshed via worker `c0705784` with verified official MotoGP Thailand View (5/5, 4/5) and Price (`Premium`, `Mid-range`, `Budget`) values + empty-column guard in `GrandstandComparison`, both Chang photos verified, 1440px/390px previews checked (`/workspace/state/review/pitlane-lead/2026-12-13/pr-271/`), merged (`8e37d54c`).

### `BL-03` — Land updated content PRs (#279, #269, #278, #277, #258)

- **Goal:** Finish and land the five content/IndyCar PRs cleanly in order with CI green, photo verification, and 1440px/390px preview checks.
- **Done criteria:** All eligible content PRs merged; any non-content diffs scoped or handed to Richard.
- **Status:** `in-progress` — 4 of 5 merged on 2026-12-13; only PR #258 remains:
  - [PR #279](https://github.com/rickoslyder/PitLaneTravel/pull/279) — verified (`/workspace/state/review/pitlane-lead/2026-12-13/pr-279/`), **merged** (`2d18fd46`).
  - [PR #269](https://github.com/rickoslyder/PitLaneTravel/pull/269) — verified (`/workspace/state/review/pitlane-lead/2026-12-13/pr-269/`), **merged** (`d10c4939`).
  - [PR #278](https://github.com/rickoslyder/PitLaneTravel/pull/278) — merged `origin/main` (keeping `#255`'s hero scrim), verified Sepang 2014 photo (`Box Repsol`, CC BY 2.0) + OSM hero maps, verified 1440px/390px previews (`/workspace/state/review/pitlane-lead/2026-12-13/pr-278/`), **merged** (`0cdb6b14`).
  - [PR #277](https://github.com/rickoslyder/PitLaneTravel/pull/277) — reconciled two unpushed Dec 7 commits (`e0a10537`, `5bf401fb`) + merged `origin/main` (full-width guide template & month-first dates), verified 1440px/390px previews (`/workspace/state/review/pitlane-lead/2026-12-13/pr-277/`), **merged** (`11b1a1ed`).
  - [PR #258](https://github.com/rickoslyder/PitLaneTravel/pull/258) (`cursor/licensed-track-maps-3e72` @ `bcc81fe9`, 16 behind `main`, `conflicting`) — **refresh in progress (09:22 UTC).** Worker `lead-20261213-0922-pr258-refresh` (model `zai-coding-plan/glm-5.4`, worktree `/home/box/.t3/worktrees/PitLaneTravel/t3-a7fbb240-f894563cc6c17311`, local branch `lead/pr-258-refresh`) is merging `origin/main` into the branch (30 conflicted files: IndyCar components/tests, five guide MDX files, `race-key-facts`, `image-credits`, `coming-soon`), keeping only the PR's unique track-map work (`scripts/build-track-maps.ts`, `data/track-map-facts.ts`, `components/races/track-map-facts.tsx`, `track-map-visual.tsx`, `kansas-speedway.svg`, `track-map.tsx` / `circuit-seating-map.tsx` additions; `main` already holds 62 track-map SVGs and `data/track-maps.ts`), restoring `app/api/flights/book/route.ts` to `main` (unrelated flights-API diff dropped), and fixing the unresolved Codex P2 finding on `scripts/build-track-maps.ts` (keep existing SVGs and catalogue entries when a fetch fails; non-zero exit). Notes go to `/workspace/state/review/pitlane-lead/2026-12-13/pr-258/refresh-notes.md`. **Next for the lead once the worker reports:** review the diff against `main`, wait for green CI and a Ready Vercel preview, capture 1440px/390px screenshots of a race page and a grandstand guide that show a track map, then merge under content merge rights.
- **Owner thread:** worker `lead-20261213-0922-pr258-refresh` (lead: `7e42e5b8`).

### `BL-04` — Refresh actionable stale PRs (#262, #223) against `origin/main`

- **Goal:** Refresh PR #262 (keep `main`'s Lusail/IMS/Bahrain Main photos, retain verified unique additions, mark ready) and PR #223 (merge `origin/main` so CI & e2e run on current `app/layout.tsx`).
- **Done criteria:** Both branches merged with `origin/main` (no force-push), CI green on new heads, `#262` marked ready for review, `#223` handed to `BL-05` for Richard's merge approval.
- **Status:** `done` (refresh complete; `#262` preview deploy pending):
  - [PR #223](https://github.com/rickoslyder/PitLaneTravel/pull/223) (`fix/races-hydration-418` @ `5e84784c`) — merged `origin/main`, CI (`quality`, `build`, `dependency-audit`, `e2e`, GitGuardian) and Vercel Ready all green. Preview checked on December 13 (`/workspace/state/review/pitlane-lead/2026-12-13/pr-223/`): `/races` at 1440px and 390px loads with one `h1`, no broken images, no overflow, no console or hydration errors on cold load, warm reload, and a client navigation from `/`. Handed to `BL-05` for Richard's merge.
  - [PR #262](https://github.com/rickoslyder/PitLaneTravel/pull/262) (`fix/photo-rights-bahrain-ims-stands-lusail` @ `a3ae94e6`) — refreshed via worker `4cf5f77c`, 0 behind `main` at the time, `mergeable`, marked ready for review (`isDraft: false`), all 7 retained photos verified on Wikimedia Commons/Flickr + visually, CI (`quality`, `build`, `dependency-audit`, `e2e`, GitGuardian) and Codex review all green. **Preview blocker:** Vercel reported `Canceled by Ignored Build Step` on `a3ae94e6`, so a fresh Vercel preview build is needed before lead can capture 1440px/390px preview screenshots and merge.
- **Owner thread:** `7e42e5b8` / `4cf5f77c` (completed).

### `BL-05` — Owner merge/close decisions (#282, #283, #262 preview, #261, #90, #232, #223, #88, #89)

- **Goal:** Resolve open design/non-content PR merges and stale-PR close decisions that require Richard's explicit yes.
- **Done criteria:** Richard decides close vs keep for `#261` and `#90`, approves/merges `#282`, `#283`, `#232`, `#223`, `#88`, `#89`, and clears Vercel preview build skipping on `#262` (or merges directly).
- **Status:** `blocked-on-Richard` — none closed. (#287 was merged by Richard on December 13 at 09:33 UTC after the lead's visual review pass.)
- **Exact questions for Richard:**
  1. **Design / home-hero PRs ready for owner merge:**
     - `#282` (`polish/guide-intro-width`, green CI, local before/after renders in `/workspace/state/review/guide-intro-width-20261213/`): **(A) Merge** / **(B) Request changes**
     - `#283` (`fix/polish-image-credits-title-home-h1`, `BL-06` polish PR touching home hero Suspense fallback): **(A) Merge once green** / **(B) Hold**
  2. **PR #262 preview build (`Canceled by Ignored Build Step`):** CI and all 7 retained photos are green/verified at `a3ae94e6`, but Vercel skipped deploying the preview. **(A) Trigger/redeploy PR #262 in Vercel (or adjust Ignored Build Step) so lead can screenshot-check and merge**, or **(B) Merge #262 directly**.
  3. **Stale PR close decisions (denylist requires owner yes):**
     - `#261` (`conflicting` in 59 files, 30 behind; mostly overtaken by `#236`/`#242`/`#195`/`#276`): **(A) Close #261** and re-cut unique fan-report attribution + "Know before you go" cleanly, or **(B) Keep open**.
     - `#90` (draft, 190 behind; RLS analysis superseded by `#91` / migration `0010`): **(A) Close #90**, or **(B) Keep open**.
  4. **Clean non-content PRs — approve merge for each?**
     - `#223` (`/races` hydration fix, refreshed & green at `5e84784c`, preview checked): **(A) Merge** / **(B) Hold**
     - `#232` (`/plan` hydration guard, clean, 51 behind, preview checked on December 13 — `/plan` at 1440px and 390px loads clean with no hydration errors): **(A) Merge** / **(B) Hold**
     - `#88` (`docs: Gootickets access & park Muse`, clean, 190 behind): **(A) Merge** / **(B) Hold**
     - `#89` (`fix: Silverstone Becketts covered + big screen`, clean, 190 behind, 2-line change in `data/seeds/grandstands.json`; grandstand pages read DB rows first, so the live Silverstone Becketts row changes only after the grandstand seed script is re-run, which is ask-first): **(A) Merge** / **(B) Hold**

### `BL-06` — Small polish PR: `"mi"` unit labels, `/image-credits` title suffix, home page dual `<h1>`

- **Goal:** Ship one small, focused PR fixing three site-wide polish items (confirming zero `"mi"` unit labels + regression test, adding `| PitLane Travel` suffix + canonical/social metadata to `/image-credits`, and fixing streaming SSR dual `<h1>` on `/`).
- **Done criteria:** Unit tests covering all three items; CI green; 1440px/390px Vercel preview screenshots checked; owner merges (touches home hero).
- **Status:** `in-progress` — [PR #283](https://github.com/rickoslyder/PitLaneTravel/pull/283) (`fix/polish-image-credits-title-home-h1` @ `b8564199`, open, `mergeable`, 6 behind `main`, CI green, Vercel Ready, 1440px/390px previews checked under `/workspace/state/review/pitlane-lead/2026-12-13/pr-283/` — confirmed raw SSR `<h1>` count `1` on `/` and `Photograph credits | PitLane Travel` on `/image-credits`). Left open for Richard to merge (touches marketing home hero).
- **Owner thread:** `7e42e5b8`.

### `BL-07` — Fill remaining photo slots from free, usable-licence sources

- **Goal:** Source, verify licences on source file pages, optimize, wire, and credit free-licensed venue photographs (zero reuse across races/circuits) for the slots still unfilled or still on stand-in photos. **Slot list re-audited against `main` on December 13:** no "coming soon" photo placeholder strings remain in `data/`, `content/`, `components/` or `app/`; what remains is interim imagery:
  - **Madring:** hub `photo-hero` and `photo-overview`(-mobile) show IFEMA buildings (the complex the circuit runs around), not the circuit. Want the circuit itself — track, cars, grandstands, the banked Monumental corner — from the 2026 Spanish Grand Prix weekend, earlier events or construction. Spanish Grand Prix 2026/2027 race pages have no race-card photo of their own in `data/race-card-photos.ts`. Grandstand photos for Silver 6, Silver 7 and Silver 8.
  - **Lusail:** the Formula 1 Qatar Grand Prix cards (2025, 2026, 2027) share `lusail-motogp.webp`, a 2015 MotoGP photo. Want Formula 1 cars at Lusail, plus a WEC race-card photo and a T3 stand photo.
  - **Bahrain:** done — the Gulf Air A320 getting-there photo is staged in ready PR #262 (do not duplicate).
  - **IndyCar stand-ins (lower priority, to re-audit in `data/indycar-venue-photos.ts`):** Streets of Arlington getting-there, St. Petersburg at higher resolution. Portland now has 2018 IndyCar testing photos, the 2009 entrance and the Delta Park MAX station.
  - **Trip-cost guide imagery:** dropped. `/guides/f1-race-trip-cost-2027` already carries three credited circuit photo cards (Silverstone, Spa-Francorchamps, Red Bull Ring) and the guide template has no hero photo.
- **Done criteria:** Every photo shows the actual venue, licence verified on its file page, zero reuse, credited in data registries and visible on `/image-credits`; CI green; 1440px/390px preview screenshots verified; lead confirms venue + licence before merge.
- **Status:** `in-progress` — research-only worker `lead-20261213-0938-bl07-research` (model `zai-coding-plan/glm-5.4`, started 09:38 UTC) is finding and verifying candidates for Madring and Lusail, then the IndyCar stand-ins. Output: `/workspace/state/review/pitlane-lead/2026-12-13/bl-07-research/photo-candidates.md` plus image previews. **Next:** a wiring worker turns the verified shortlist into a PR (branch off `origin/main`, registries, optimized files, credits), then lead verifies each image and preview.
- **Owner thread:** worker `lead-20261213-0938-bl07-research` (lead: `7e42e5b8`).

### `BL-08` — Close remaining 2027 IndyCar venue build-out gaps

- **Goal:** Ensure every 2027 IndyCar venue has a complete, visually designed guide covering race page, circuit guide, getting there, where to stay, tickets, imagery, and maps.
- **Done criteria:** All 17 2027 IndyCar venues (18 rounds with Milwaukee doubleheader) audited page-by-page; any thin/placeholder sections, missing weekend metadata (e.g. Markham dates, Portland weekend entry in `data/indycar-2027-weekends.ts`), or missing custom getting-there/zone maps beyond IMS and Barcelona-Catalunya filled; CI green; 1440px/390px preview screenshots checked; merged under IndyCar merge rights.
- **Status:** `todo` (`#279` and `#278` landed early polish and map/card fallbacks; custom getting-there/zone maps in `data/indycar-venue-maps.ts` still cover only IMS and Barcelona-Catalunya).
- **Owner thread:** unassigned

### `BL-09` — Rebuild `/guides/f1-which-day-to-go` and `/guides/f1-race-trip-cost-2027` on the new guide template

- **Goal:** Now that `BL-01` (PR #280) is merged on `main`, complete the visual and content audit/upgrade of `/guides/f1-which-day-to-go` and `/guides/f1-race-trip-cost-2027` on the full-width template.
- **Done criteria:** Both guides browsed at 1440px and 390px; any remaining thin sections expanded and new trip-cost photography from `BL-07` wired in; CI green; preview screenshots verified.
- **Status:** `done` — audited December 13 at 1440px and 390px on the Vercel preview of `main` + #287 (head `ab40956c`): both guides load with one `h1`, no broken images, no horizontal page scroll, no console errors, and no thin sections. `f1-which-day-to-go`: fact strip, quick answer, day picker tabs, three-circuit comparison with credited photos, cost bars, tables, FAQ cards. `f1-race-trip-cost-2027`: fact strip, quick answer, five-cost breakdown, ticket tiers, tier table, three credited photo cards, camping price table, two totals with bars, worked examples, FAQ cards. Evidence: `/workspace/state/review/pitlane-lead/2026-12-13/bl-09/`. Only open polish is the intro-width change in #282 (`BL-05`). Content facts were refreshed by PR #285 the same morning.
- **Owner thread:** `7e42e5b8`.

### `BL-10` — Guide "Where next" lists as prose (PR #287)

- **Goal:** Replace the card grid on guide "Where next" / "Related guides" lists (which let sentence text spill out of the cards on phones) with a normal bulleted list and inline links, and name each link's destination.
- **Done criteria:** CI green; 1440px/390px visual review of all ten guides that use the list; owner merges (design PR).
- **Status:** `done` — [PR #287](https://github.com/rickoslyder/PitLaneTravel/pull/287) (`fix/guide-link-list-prose` @ `ab40956c`): CI green; lead visual review at 1440px and 390px on all ten guides found no blocking issue (0 links outside their list item, 0 overlaps, one `h1`, no broken images, no console errors). Evidence `/workspace/state/review/pitlane-lead/2026-12-13/pr-287/`. **Merged by Richard** (`0b3443fc`, 09:33 UTC). One non-blocking nit was left on the PR: the F1 hospitality guide's last Where next item has no closing full stop.

---

## Live open PR snapshot (2026-12-13 09:55 UTC)

All 11 open PRs in `rickoslyder/PitLaneTravel` checked against GitHub on 2026-12-13 (`main` @ `0b3443fc`):

| PR | Branch | State | Behind `main` | Mergeability | CI | Backlog |
|---|---|---|---|---|---|---|
| [#284](https://github.com/rickoslyder/PitLaneTravel/pull/284) | `docs/lead-state` | open | 0 after this sync | `mergeable` | passing | rolling state PR |
| [#283](https://github.com/rickoslyder/PitLaneTravel/pull/283) | `fix/polish-image-credits-title-home-h1` | open | 6 | `mergeable` | passing | `BL-06` / `BL-05` |
| [#282](https://github.com/rickoslyder/PitLaneTravel/pull/282) | `polish/guide-intro-width` | open | 12 | `mergeable` | passing (Vercel skipped) | `BL-01` / `BL-05` |
| [#262](https://github.com/rickoslyder/PitLaneTravel/pull/262) | `fix/photo-rights-bahrain-ims-stands-lusail` | open | 6 | `mergeable` | passing (Vercel skipped) | `BL-04` / `BL-05` |
| [#258](https://github.com/rickoslyder/PitLaneTravel/pull/258) | `cursor/licensed-track-maps-3e72` | open | 16 | `conflicting` (refresh running) | passing (stale head) | `BL-03` |
| [#223](https://github.com/rickoslyder/PitLaneTravel/pull/223) | `fix/races-hydration-418` | open | 10 | `mergeable` | passing | `BL-04` / `BL-05` |
| [#261](https://github.com/rickoslyder/PitLaneTravel/pull/261) | `fix/brand-copy-pass` | open | 30 | `conflicting` | passing (stale head) | `BL-05` |
| [#232](https://github.com/rickoslyder/PitLaneTravel/pull/232) | `fix/account-tool-links-hydration` | open | 51 | `mergeable` | passing | `BL-05` |
| [#90](https://github.com/rickoslyder/PitLaneTravel/pull/90) | `cursor/rls-impact-analysis-f73b` | draft | 190 | `mergeable` | passing | `BL-05` |
| [#89](https://github.com/rickoslyder/PitLaneTravel/pull/89) | `fix/silverstone-becketts-facilities` | open | 190 | `mergeable` | passing | `BL-05` |
| [#88](https://github.com/rickoslyder/PitLaneTravel/pull/88) | `docs/plt-next-setup` | open | 190 | `mergeable` | passing | `BL-05` |

### Operational notes surfaced during live checks

- **Production Clerk warning (observed 2026-12-09):** `www.pitlanetravel.com` logs `"Clerk has been loaded with development keys"` in the browser console. Production env var changes are on the denylist — flag to Richard, do not change autonomously. The same warning appears on every Vercel preview (expected there).
- **Vercel Ignored Build Step (observed 2026-12-13):** Vercel reported `Canceled by Ignored Build Step` on PR `#282` (`bd1aecd2`) and refreshed PR `#262` (`a3ae94e6`), preventing fresh preview URLs from updating. Flagged in `BL-05`.
- **Shared checkouts carry unstaged deletions (observed 2026-12-13):** `/workspace/t3/PitLaneTravel` (on `main`) and `/workspace/t3/worktrees/feat-licensed-track-maps` both show six deleted-in-working-tree files (`app/admin/coverage/page.tsx`, `app/admin/coverage/_components/coverage-table.tsx`, `components/coverage/coverage-badge.tsx` + test, `components/coverage/freshness-note.tsx`, `components/coverage/public-coverage-wiring.test.ts`). Left untouched (never discard uncommitted edits in a shared checkout). Richard: **(A) these deletions are intended and should be committed as their own PR**, or **(B) they are leftovers and you will restore them**.
- **Local branch `feat/newsletter-p1-schema`:** exists locally at `11b1a1ed` with no commits and no PR; its worker thread failed on December 13 at 07:31 UTC. Schema and migration work is a Richard-only merge; not picked up by the lead loop.
