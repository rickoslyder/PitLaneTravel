# Pit Lane Travel — Agent Backlog

Prioritized work queue for autonomous T3 runs and lead-loop execution. Read [`AGENTS.md`](../../AGENTS.md) and [`docs/agents/DECISIONS.md`](./DECISIONS.md) before acting.

- **Last synced with live GitHub PRs:** 2026-12-13 04:49 UTC (`main` at `11b1a1ed` / PR #277).
- **Allowed statuses:** `todo` | `in-progress` (with branch or PR) | `blocked-on-Richard` (with exact question + options) | `done`.
- **Preview access status:** Vercel Authentication was turned off on 2026-12-11 and previews are public. Note: Vercel's Ignored Build Step skipped new preview builds on PRs `#282` and `#262` (`Canceled by Ignored Build Step`), so `#262` cannot be preview-verified on its refreshed head until a fresh preview builds.

## Priority queue overview

| Priority | ID | Summary | Status | Owner thread |
|---|---|---|---|---|
| 1 | `BL-01` | Guide redesign PR (#280 merged) + follow-up guide intro width PR (#282) | `done` (#280 merged); follow-up #282 `blocked-on-Richard` (design PR) | `7e42e5b8` |
| 2 | `BL-02` | Preview-check & merge Richard-approved PRs (#276, #275, #255, #271) | `done` (all four merged) | `7e42e5b8` / `c0705784` |
| 3 | `BL-03` | Land updated content PRs (#279, #269, #278, #277 merged; #258 remaining) | `in-progress` (#258 conflicting, 18 files) | unassigned |
| 4 | `BL-04` | Refresh actionable stale PRs (#262 ready, #223 green) against `origin/main` | `done` (#262 ready, awaiting preview deploy; #223 green -> `BL-05`) | `7e42e5b8` / `4cf5f77c` |
| 5 | `BL-05` | Owner merge/close decisions: close #261/#90; merge #282/#283/#232/#223/#88/#89 | `blocked-on-Richard` | `7e42e5b8` |
| 6 | `BL-06` | Small polish PR: `"mi"` guard, `/image-credits` title suffix, home single `<h1>` | `in-progress` (PR #283 open, merge for Richard) | `7e42e5b8` |
| 7 | `BL-07` | Fill remaining photo slots from free, usable-licence sources | `todo` | unassigned |
| 8 | `BL-08` | Close remaining 2027 IndyCar venue build-out gaps | `todo` | unassigned |
| 9 | `BL-09` | Verify & expand `/guides/f1-which-day-to-go` and `/guides/f1-race-trip-cost-2027` on the new guide template | `todo` (unblocked now that #280 merged) | unassigned |

---

## Items

### `BL-01` — Guide redesign PR (full-width visual layout for all guides)

- **Goal:** Ship the shared full-width visual guide template across the shared-template guides and race-hub article subpages.
- **Done criteria:** CI green; preview verified; Richard approves and merges PR #280.
- **Status:** `done` — [PR #280](https://github.com/rickoslyder/PitLaneTravel/pull/280) merged to `main` (`c6531ab5`).
- **Follow-up design PR (leave merge for Richard):** [PR #282](https://github.com/rickoslyder/PitLaneTravel/pull/282) (`polish/guide-intro-width` @ `bd1aecd2`, open, `mergeable`, 6 behind `main`, CI green, Vercel `Canceled by Ignored Build Step`; before/after local screenshots exist at `/workspace/state/review/guide-intro-width-20261213/`). Tracked for owner merge in `BL-05`.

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
  - [PR #258](https://github.com/rickoslyder/PitLaneTravel/pull/258) (`cursor/licensed-track-maps-3e72` @ `bcc81fe9`, 9 behind `main`, `conflicting` in 18 files) — **next actionable PR:** merge `origin/main` (preserving `#278`'s replacement of IndyCar/race-hero placeholders), retain unique additions (`kansas-speedway.svg`, `data/track-map-facts.ts`, `components/races/track-map-facts.tsx`, `components/races/track-map-visual.tsx`, `scripts/build-track-maps.ts`), fix the unresolved Codex P2 finding on `scripts/build-track-maps.ts` (preserve existing SVGs on fetch errors), and **drop the unrelated diff in `app/api/flights/book/route.ts`** (or leave merge for Richard if that API edit stays).
- **Owner thread:** unassigned for `#258`.

### `BL-04` — Refresh actionable stale PRs (#262, #223) against `origin/main`

- **Goal:** Refresh PR #262 (keep `main`'s Lusail/IMS/Bahrain Main photos, retain verified unique additions, mark ready) and PR #223 (merge `origin/main` so CI & e2e run on current `app/layout.tsx`).
- **Done criteria:** Both branches merged with `origin/main` (no force-push), CI green on new heads, `#262` marked ready for review, `#223` handed to `BL-05` for Richard's merge approval.
- **Status:** `done` (refresh complete; `#262` preview deploy pending):
  - [PR #223](https://github.com/rickoslyder/PitLaneTravel/pull/223) (`fix/races-hydration-418` @ `5e84784c`) — merged `origin/main`, CI (`quality`, `build`, `dependency-audit`, `e2e`, GitGuardian) and Vercel Ready all green. Handed to `BL-05` for Richard's merge.
  - [PR #262](https://github.com/rickoslyder/PitLaneTravel/pull/262) (`fix/photo-rights-bahrain-ims-stands-lusail` @ `a3ae94e6`) — refreshed via worker `4cf5f77c`, 0 behind `main`, `mergeable`, marked ready for review (`isDraft: false`), all 7 retained photos verified on Wikimedia Commons/Flickr + visually, CI (`quality`, `build`, `dependency-audit`, `e2e`, GitGuardian) and Codex review all green. **Preview blocker:** Vercel reported `Canceled by Ignored Build Step` on `a3ae94e6`, so a fresh Vercel preview build is needed before lead can capture 1440px/390px preview screenshots and merge.
- **Owner thread:** `7e42e5b8` / `4cf5f77c` (completed).

### `BL-05` — Owner merge/close decisions (#282, #283, #262 preview, #261, #90, #232, #223, #88, #89)

- **Goal:** Resolve open design/non-content PR merges and stale-PR close decisions that require Richard's explicit yes.
- **Done criteria:** Richard decides close vs keep for `#261` and `#90`, approves/merges `#282`, `#283`, `#232`, `#223`, `#88`, `#89`, and clears Vercel preview build skipping on `#262` (or merges directly).
- **Status:** `blocked-on-Richard` — none closed.
- **Exact questions for Richard:**
  1. **Design / home-hero PRs ready for owner merge:**
     - `#282` (`polish/guide-intro-width`, green CI, local before/after renders in `/workspace/state/review/guide-intro-width-20261213/`): **(A) Merge** / **(B) Request changes**
     - `#283` (`fix/polish-image-credits-title-home-h1`, `BL-06` polish PR touching home hero Suspense fallback): **(A) Merge once green** / **(B) Hold**
  2. **PR #262 preview build (`Canceled by Ignored Build Step`):** CI and all 7 retained photos are green/verified at `a3ae94e6`, but Vercel skipped deploying the preview. **(A) Trigger/redeploy PR #262 in Vercel (or adjust Ignored Build Step) so lead can screenshot-check and merge**, or **(B) Merge #262 directly**.
  3. **Stale PR close decisions (denylist requires owner yes):**
     - `#261` (`conflicting` in 59 files, 24 behind; mostly overtaken by `#236`/`#242`/`#195`/`#276`): **(A) Close #261** and re-cut unique fan-report attribution + "Know before you go" cleanly, or **(B) Keep open**.
     - `#90` (draft, 184 behind; RLS analysis superseded by `#91` / migration `0010`): **(A) Close #90**, or **(B) Keep open**.
  4. **Clean non-content PRs — approve merge for each?**
     - `#223` (`/races` hydration fix, refreshed & green at `5e84784c`): **(A) Merge** / **(B) Hold**
     - `#232` (`/plan` hydration guard, clean, 45 behind): **(A) Merge** / **(B) Hold**
     - `#88` (`docs: Gootickets access & park Muse`, clean, 184 behind): **(A) Merge** / **(B) Hold**
     - `#89` (`fix: Silverstone Becketts seed sync`, clean, 184 behind, 4-line diff): **(A) Merge** / **(B) Hold**

### `BL-06` — Small polish PR: `"mi"` unit labels, `/image-credits` title suffix, home page dual `<h1>`

- **Goal:** Ship one small, focused PR fixing three site-wide polish items (confirming zero `"mi"` unit labels + regression test, adding `| PitLane Travel` suffix + canonical/social metadata to `/image-credits`, and fixing streaming SSR dual `<h1>` on `/`).
- **Done criteria:** Unit tests covering all three items; CI green; 1440px/390px Vercel preview screenshots checked; owner merges (touches home hero).
- **Status:** `in-progress` — [PR #283](https://github.com/rickoslyder/PitLaneTravel/pull/283) (`fix/polish-image-credits-title-home-h1` @ `b8564199`, open, `mergeable`, 0 behind `main`, CI green, Vercel Ready, 1440px/390px previews checked under `/workspace/state/review/pitlane-lead/2026-12-13/pr-283/` — confirmed raw SSR `<h1>` count `1` on `/` and `Photograph credits | PitLane Travel` on `/image-credits`). Left open for Richard to merge (touches marketing home hero).
- **Owner thread:** `7e42e5b8`.

### `BL-07` — Fill remaining photo slots from free, usable-licence sources

- **Goal:** Source, verify licences on source file pages, optimize, wire, and credit free-licensed venue photographs (zero reuse across races/circuits) for:
  - **Madring:** hero, Spanish GP race heroes, and Silver 6/7/8 grandstand.
  - **Lusail:** T3 stand, F1 and WEC heroes.
  - **Bahrain:** getting-there Gulf Air A320 photo is staged in ready PR #262 (avoid duplicating).
  - **IndyCar stand-ins:** Portland overview and getting-there, Arlington getting-there, St. Petersburg at higher resolution.
  - **Trip-cost guide:** imagery for `/guides/f1-race-trip-cost-2027` (and related trip-cost visuals).
- **Done criteria:** Every photo shows the actual venue, licence verified on its file page, zero reuse, credited in data registries and visible on `/image-credits`; CI green; 1440px/390px preview screenshots verified.
- **Status:** `todo`
- **Owner thread:** unassigned

### `BL-08` — Close remaining 2027 IndyCar venue build-out gaps

- **Goal:** Ensure every 2027 IndyCar venue has a complete, visually designed guide covering race page, circuit guide, getting there, where to stay, tickets, imagery, and maps.
- **Done criteria:** All 17 2027 IndyCar venues (18 rounds with Milwaukee doubleheader) audited page-by-page; any thin/placeholder sections, missing weekend metadata (e.g. Markham dates, Portland weekend entry in `data/indycar-2027-weekends.ts`), or missing custom getting-there/zone maps beyond IMS and Barcelona-Catalunya filled; CI green; 1440px/390px preview screenshots checked; merged under IndyCar merge rights.
- **Status:** `todo` (`#279` and `#278` landed early polish and map/card fallbacks; custom getting-there/zone maps in `data/indycar-venue-maps.ts` still cover only IMS and Barcelona-Catalunya).
- **Owner thread:** unassigned

### `BL-09` — Rebuild `/guides/f1-which-day-to-go` and `/guides/f1-race-trip-cost-2027` on the new guide template

- **Goal:** Now that `BL-01` (PR #280) is merged on `main`, complete the visual and content audit/upgrade of `/guides/f1-which-day-to-go` and `/guides/f1-race-trip-cost-2027` on the full-width template.
- **Done criteria:** Both guides browsed at 1440px and 390px; any remaining thin sections expanded and new trip-cost photography from `BL-07` wired in; CI green; preview screenshots verified.
- **Status:** `todo` (unblocked now that PR #280 merged; coordinate with PR #282 intro-width polish and `BL-07` imagery).
- **Owner thread:** unassigned

---

## Live open PR snapshot (2026-12-13 04:49 UTC)

All 10 open PRs in `rickoslyder/PitLaneTravel` checked against GitHub on 2026-12-13 (`main` @ `11b1a1ed`):

| PR | Branch | State | Behind `main` | Mergeability | CI | Backlog |
|---|---|---|---|---|---|---|
| [#283](https://github.com/rickoslyder/PitLaneTravel/pull/283) | `fix/polish-image-credits-title-home-h1` | open | 0 | `mergeable` | passing | `BL-06` / `BL-05` |
| [#282](https://github.com/rickoslyder/PitLaneTravel/pull/282) | `polish/guide-intro-width` | open | 6 | `mergeable` | passing (Vercel skipped) | `BL-01` / `BL-05` |
| [#262](https://github.com/rickoslyder/PitLaneTravel/pull/262) | `fix/photo-rights-bahrain-ims-stands-lusail` | open | 0 | `mergeable` | passing (Vercel skipped) | `BL-04` / `BL-05` |
| [#258](https://github.com/rickoslyder/PitLaneTravel/pull/258) | `cursor/licensed-track-maps-3e72` | open | 9 | `conflicting` | passing (stale head) | `BL-03` |
| [#223](https://github.com/rickoslyder/PitLaneTravel/pull/223) | `fix/races-hydration-418` | open | 4 | `mergeable` | passing | `BL-04` / `BL-05` |
| [#261](https://github.com/rickoslyder/PitLaneTravel/pull/261) | `fix/brand-copy-pass` | open | 24 | `conflicting` | passing (stale head) | `BL-05` |
| [#232](https://github.com/rickoslyder/PitLaneTravel/pull/232) | `fix/account-tool-links-hydration` | open | 45 | `mergeable` | passing | `BL-05` |
| [#90](https://github.com/rickoslyder/PitLaneTravel/pull/90) | `cursor/rls-impact-analysis-f73b` | draft | 184 | `mergeable` | passing | `BL-05` |
| [#89](https://github.com/rickoslyder/PitLaneTravel/pull/89) | `fix/silverstone-becketts-facilities` | open | 184 | `mergeable` | passing | `BL-05` |
| [#88](https://github.com/rickoslyder/PitLaneTravel/pull/88) | `docs/plt-next-setup` | open | 184 | `mergeable` | passing | `BL-05` |

### Operational notes surfaced during live checks

- **Production Clerk warning (observed 2026-12-09):** `www.pitlanetravel.com` logs `"Clerk has been loaded with development keys"` in the browser console. Production env var changes are on the denylist — flag to Richard, do not change autonomously.
- **Vercel Ignored Build Step (observed 2026-12-13):** Vercel reported `Canceled by Ignored Build Step` on PR `#282` (`bd1aecd2`) and refreshed PR `#262` (`a3ae94e6`), preventing fresh preview URLs from updating. Flagged in `BL-05`.
