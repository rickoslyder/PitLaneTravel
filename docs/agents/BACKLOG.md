# Pit Lane Travel — Agent Backlog

Prioritized work queue for autonomous T3 runs and lead-loop execution. Read [`AGENTS.md`](../../AGENTS.md) and [`docs/agents/DECISIONS.md`](./DECISIONS.md) before acting.

- **Last synced with live GitHub PRs:** 2026-12-11 (`main` at `0b3422f6` / PR #274).
- **Allowed statuses:** `todo` | `in-progress` (with branch or PR) | `blocked-on-Richard` (with exact question + options) | `done`.
- **Shared preview blocker (2026-12-11):** Vercel preview URLs currently redirect to `vercel.com/sso-api` (Vercel Authentication) on machines without a logged-in Vercel session, blocking automated 1440px/390px preview screenshot checks across `BL-01`, `BL-02`, and `BL-03`.

## Priority queue overview

| Priority | ID | Summary | Status | Owner thread |
|---|---|---|---|---|
| 1 | `BL-01` | Guide redesign PR (full-width visual layout for all guides) | `blocked-on-Richard` (PR #280, green) | `a6a505a6` (completed) |
| 2 | `BL-02` | Preview-check & merge Richard-approved PRs (#276, #275, #271, #255) | `blocked-on-Richard` (PRs #276, #275, #271, #255, green) | `407f5542` (completed) |
| 3 | `BL-03` | Land updated content PRs (#278, #277, #269, #258) & IndyCar polish (#279) | `in-progress` (PRs #279, #278, #277, #269, #258, green) | `407f5542` / unassigned |
| 4 | `BL-04` | Refresh actionable stale PRs (#262 draft, #223) against `origin/main` | `todo` (PRs #262, #223) | unassigned |
| 5 | `BL-05` | Stale-PR owner decisions: close #261/#90, approve #232/#223/#88/#89 | `blocked-on-Richard` (PRs #261, #90, #232, #223, #88, #89) | `407f5542` (triage done) |
| 6 | `BL-06` | Small polish PR: `"mi"` labels, `/image-credits` title suffix, home dual `<h1>` | `todo` | unassigned |
| 7 | `BL-07` | Fill remaining photo slots from free, usable-licence sources | `todo` | unassigned |
| 8 | `BL-08` | Close remaining 2027 IndyCar venue build-out gaps | `todo` | unassigned |
| 9 | `BL-09` | Verify & expand `/guides/f1-which-day-to-go` and `/guides/f1-race-trip-cost-2027` after `BL-01` lands | `todo` (depends on `BL-01`) | unassigned |

---

## Items

### `BL-01` — Guide redesign PR (full-width visual layout for all guides)

- **Goal:** Ship the shared full-width visual guide template (fact strip, sticky desktop contents / mobile jump menu, styled comparison tables with mobile card conversion for 3+ columns, FAQ cards, callouts, charts, day picker, and credited photo cards) across the 14 shared-template guides and race-hub article subpages.
- **Done criteria:** CI green; 1440px and 390px Vercel preview screenshots captured and verified; Richard approves design choices and merges PR #280.
- **Status:** `blocked-on-Richard` — [PR #280](https://github.com/rickoslyder/PitLaneTravel/pull/280) (`design/guide-template-visual` @ `0d73181a`), open, non-draft, `mergeable`, 0 commits behind `main`, CI green (`quality`, `build`, `dependency-audit`, `e2e`, GitGuardian), Vercel deployment ready.
- **Owner thread:** `a6a505a6` (`Guide redesign: fix lint hook, push, open PR`, completed 2026-12-09).
- **Live state & exact question for Richard:**
  - Local dev-server renders (1440px & 390px) for `/guides/f1-which-day-to-go` and `/guides/f1-race-trip-cost-2027` are saved under `/workspace/state/review/guide-redesign-20261209/local-render-dev-server/`, and the automated review's scroll-offset finding is fixed in `0d73181a`.
  - **Blocked on Richard (design PR + preview auth):**
    1. **Preview access:** (A) provide a Vercel share link for PR #280 (or sign in to Vercel in T3's preview browser / disable preview auth) so real preview screenshots can be captured, or (B) accept the local renders and review directly.
    2. **Two design questions from the PR body:**
       - Title-block dates: (A) keep full month-first dates (`December 7, 2026`) or (B) match short dates (`Dec 7, 2026`)?
       - Race-hub subpages: (A) keep the new published/updated line under the title or (B) remove it?
    3. **Merge decision:** (A) approve and merge PR #280 now, or (B) request changes first.

### `BL-02` — Preview-check and merge Richard-approved PRs (#276, #275, #271, #255)

- **Goal:** Capture 1440px and 390px Vercel preview screenshots for PRs #276, #275, #271, and #255, verify no visual regressions, and merge them per Richard's conditional approval in [`docs/agents/DECISIONS.md`](./DECISIONS.md).
- **Done criteria:** 1440px/390px preview screenshots saved and checked for all four PRs; any branch conflicts created after earlier merges resolved with green CI; all four PRs merged to `main`.
- **Status:** `blocked-on-Richard` — all four PRs are open, non-draft, `mergeable`, CI green, and Vercel-deployed:
  - [PR #276](https://github.com/rickoslyder/PitLaneTravel/pull/276) (`fix/month-first-dates-sitemap-hub-p2s` @ `8c25cd19`, 0 behind `main`) — note PR description text still ends `"Draft; do not merge."` although GitHub status is non-draft.
  - [PR #275](https://github.com/rickoslyder/PitLaneTravel/pull/275) (`content/seat-views-spa-yas` @ `3629d44e`, 0 behind `main`) — stacked on merged #272; overlaps circuit/hero/credits files with #255, #278, #258.
  - [PR #271](https://github.com/rickoslyder/PitLaneTravel/pull/271) (`cursor/chang-grandstands-guide` @ `0f52d1a8`, 6 behind `main`) — note PR description says `"Not ready to merge until review."`
  - [PR #255](https://github.com/rickoslyder/PitLaneTravel/pull/255) (`fix/madring-race-card-photo` @ `e4939471`, 3 behind `main`) — overlaps circuit/hero/credits files with #275, #278, #258.
- **Owner thread:** `407f5542` (completed 2026-12-09; ready-to-run capture harness at `/workspace/state/review/pr-previews-20261209/_tooling/run_all.py`).
- **Exact question for Richard:**
  - **Vercel preview access is blocking screenshot verification across #276, #275, #271, #255 (and future lead runs). Choose one:**
    - **Option A:** Share Vercel Shareable Links for each PR deployment (or one project-wide preview bypass link).
    - **Option B:** Sign in to Vercel inside T3's preview browser profile on this host.
    - **Option C:** Disable Vercel Authentication on Preview deployments for `pit-lane-travel`.
  - Suggested conflict-minimizing merge order once previews are verified: `#255` → update & merge `#275` → `#271` → `#276`.

### `BL-03` — Land updated content PRs (#278, #277, #269, #258) and IndyCar polish PR (#279)

- **Goal:** Finish and land the five green content PRs (#279, #278, #277, #269, #258) cleanly in order, reconciling any unpushed commits and preview checks.
- **Done criteria:** PR #277's unpushed local commits reconciled; `main` merged into any PR that becomes conflicting after `BL-02` lands; CI green; 1440px/390px Vercel preview screenshots checked; IndyCar/content PRs merged under merge rights (non-content changes flagged to Richard).
- **Status:** `in-progress` — all five PRs are open, non-draft, `mergeable`, 0 commits behind `main`, CI green, Vercel deployed (preview checks share the `BL-02` Vercel Auth gate):
  - [PR #279](https://github.com/rickoslyder/PitLaneTravel/pull/279) (`fix/indycar-polish-checked-guides-airport` @ `1ab254e3`) — IndyCar polish (trip-cost repeated date, related guides on IndyCar hubs, price-card currency duplication, Phoenix airport). **Eligible for lead merge** under IndyCar/content rights once preview screenshots pass.
  - [PR #278](https://github.com/rickoslyder/PitLaneTravel/pull/278) (`content/placeholder-slot-fills` @ `f854087d`) — `main` merged by `407f5542`. Overlaps `RaceHero.tsx` with #258 and depends on #255's photo-hero overlay contrast.
  - [PR #277](https://github.com/rickoslyder/PitLaneTravel/pull/277) (`content/four-2027-race-planners` @ `bd1cd390`) — `main` merged by `407f5542`. **Unpushed work to inspect:** local worktree `content-four-2027-race--c4c3083d3fccfafa` holds two unpushed Dec 7 content commits (`5bf401fb`, `e0a10537`) that diverged from origin; reconcile before preview/merge. Note PR body says pages stay in draft until review.
  - [PR #269](https://github.com/rickoslyder/PitLaneTravel/pull/269) (`content/f1-2027-openers-fans-say` @ `7005fb6f`) — `main` merged by `407f5542`.
  - [PR #258](https://github.com/rickoslyder/PitLaneTravel/pull/258) (`cursor/licensed-track-maps-3e72` @ `bcc81fe9`) — `main` merged by `407f5542`. Overlaps placeholder/hero files with #278; whichever merges second must merge `main` again.
- **Owner thread:** `407f5542` (Dec 9 rebases done); unassigned for #279 preview check and #277 unpushed-commit check.

### `BL-04` — Refresh actionable stale PRs (#262 draft, #223) against `origin/main`

- **Goal:** Execute the non-destructive refresh recommendations from `/workspace/state/review/pitlane-stale-pr-triage-20261209.md`:
  - [PR #262](https://github.com/rickoslyder/PitLaneTravel/pull/262) (`fix/photo-rights-bahrain-ims-stands-lusail`, draft, `conflicting` in 8 files, 14 behind): merge `origin/main`, keep `main`'s Lusail and IMS hub photos (already landed in #259/#268), retain unique Bahrain getting-there / stand photos / Indy 500 race-card photo, coordinate with #255/#275/#278/#258, then mark ready.
  - [PR #223](https://github.com/rickoslyder/PitLaneTravel/pull/223) (`fix/races-hydration-418`, open, `mergeable`, 46 behind): merge `origin/main` so CI and e2e run on the current `app/layout.tsx` before Richard merges.
- **Done criteria:** Both branches merged with `origin/main` (no force-push), CI green on new heads, `#262` marked ready for review, `#223` handed to `BL-05` for Richard's merge approval.
- **Status:** `todo`
- **Owner thread:** unassigned

### `BL-05` — Stale-PR owner decisions: close #261/#90, approve merges for #232/#223/#88/#89

- **Goal:** Resolve the remaining stale PRs triaged in `/workspace/state/review/pitlane-stale-pr-triage-20261209.md` that require Richard's yes (closing PRs is on the denylist; non-content PRs require owner approval).
- **Done criteria:** Richard decides close vs keep for `#261` and `#90`, and approve vs hold for `#232`, `#223`, `#88`, and `#89`; if `#261` is closed, open a clean follow-up PR for its unique fan-report attribution and "Know before you go" changes after `#276` lands.
- **Status:** `blocked-on-Richard` — PRs [#261](https://github.com/rickoslyder/PitLaneTravel/pull/261), [#90](https://github.com/rickoslyder/PitLaneTravel/pull/90), [#232](https://github.com/rickoslyder/PitLaneTravel/pull/232), [#223](https://github.com/rickoslyder/PitLaneTravel/pull/223), [#88](https://github.com/rickoslyder/PitLaneTravel/pull/88), [#89](https://github.com/rickoslyder/PitLaneTravel/pull/89) (none closed).
- **Owner thread:** `407f5542` (triage report complete).
- **Exact questions for Richard:**
  1. **PR #261** (`conflicting` in 35 files; mostly overtaken by #236/#242/#195 and overlaps #276): **(A) Close #261** and re-cut unique fan-report attribution + "Know before you go" after #276, or **(B) Keep open**.
  2. **PR #90** (draft, 174 behind; RLS analysis superseded by #91 / migration `0010`): **(A) Close #90**, or **(B) Refresh references and merge as archive doc**.
  3. **Clean non-content PRs — approve merge for each?**
     - `#232` (`/plan` hydration guard, clean, 35 behind): **(A) Merge** / **(B) Hold**
     - `#223` (`/races` hydration fix, after `BL-04` refresh): **(A) Merge** / **(B) Hold**
     - `#88` (`docs: Gootickets access & park Muse`, clean, 174 behind; owner skim pending): **(A) Merge** / **(B) Hold**
     - `#89` (`fix: Silverstone Becketts seed sync`, clean, 174 behind, 4-line diff): **(A) Merge** / **(B) Hold**

### `BL-06` — Small polish PR: `"mi"` unit labels, `/image-credits` title suffix, home page dual `<h1>`

- **Goal:** Open one small, focused PR fixing three site-wide polish bugs:
  1. Spell out remaining `"mi"` unit labels as `mile`/`miles` (on `main`, 14 occurrences remain across `content/circuit-hubs/{barber-motorsports-park,portland-international-raceway,weathertech-raceway-laguna-seca,circuito-de-jerez-angel-nieto}.json` — PR #276 covers those four; sweep any remaining `"mi"` across `app/`, `components/`, `content/`, `data/`).
  2. Add the `| PitLane Travel` brand suffix to `app/(marketing)/image-credits/page.tsx` metadata `title` (currently `"Photograph credits"`).
  3. Fix the home page emitting two `<h1>` tags in streaming SSR HTML (`app/(marketing)/page.tsx` renders `<HeroSection>` inside both `<Suspense fallback>` and `<HomeHero>`).
- **Done criteria:** Unit/e2e tests covering all three fixes; CI green; 1440px/390px Vercel preview screenshots checked; PR open (coordinate with #276 if not yet merged).
- **Status:** `todo`
- **Owner thread:** unassigned

### `BL-07` — Fill remaining photo slots from free, usable-licence sources

- **Goal:** Source, verify licences on source file pages, optimize, wire, and credit free-licensed venue photographs (zero reuse across races/circuits) for:
  - **Madring:** hero, Spanish GP race heroes, and Silver 6/7/8 grandstand.
  - **Lusail:** T3 stand, F1 and WEC heroes.
  - **Bahrain:** getting-there photograph (coordinate with draft PR #262's Gulf Air A320 photo to avoid duplicating work).
  - **IndyCar stand-ins:** Portland overview and getting-there, Arlington getting-there, St. Petersburg at higher resolution.
  - **Trip-cost guide:** imagery for `/guides/f1-race-trip-cost-2027` (and related trip-cost visuals).
- **Done criteria:** Every photo shows the actual venue, licence verified on its file page, zero reuse, credited in data registries and visible on `/image-credits`; CI green; 1440px/390px preview screenshots verified.
- **Status:** `todo`
- **Owner thread:** unassigned

### `BL-08` — Close remaining 2027 IndyCar venue build-out gaps

- **Goal:** Ensure every 2027 IndyCar venue has a complete, visually designed guide covering race page, circuit guide, getting there, where to stay, tickets, imagery, and maps.
- **Done criteria:** All 17 2027 IndyCar venues (18 rounds with Milwaukee doubleheader) audited page-by-page; any thin/placeholder sections, missing weekend metadata (e.g. Markham dates, Portland weekend entry in `data/indycar-2027-weekends.ts`), or missing custom getting-there/zone maps beyond IMS and Barcelona-Catalunya filled; CI green; 1440px/390px preview screenshots checked; merged under IndyCar merge rights.
- **Status:** `todo` (`content/indycar-venues/index.ts` has all 17 venue modules marked `status: "built"`, PR #279 handles early polish, and `data/indycar-venue-maps.ts` currently covers only IMS and Barcelona-Catalunya).
- **Owner thread:** unassigned

### `BL-09` — Rebuild `/guides/f1-which-day-to-go` and `/guides/f1-race-trip-cost-2027` on the new guide template

- **Goal:** Once `BL-01` (PR #280) lands on `main`, complete the visual and content upgrade of `/guides/f1-which-day-to-go` and `/guides/f1-race-trip-cost-2027` on the new full-width template.
- **Done criteria:** PR #280 merged; both guides browsed at 1440px and 390px; any remaining thin sections expanded and new trip-cost photography from `BL-07` wired in; CI green; preview screenshots verified.
- **Status:** `todo` (depends on `BL-01` / PR #280 landing; note PR #280 already adds structured visual blocks — fact strip, day picker, charts, photo cards, FAQ cards — to both guides without altering their `.mdx` text).
- **Owner thread:** unassigned

---

## Live open PR snapshot (2026-12-11)

All 17 open PRs in `rickoslyder/PitLaneTravel` checked against GitHub on 2026-12-11:

| PR | Branch | State | Behind `main` | Mergeability | CI | Backlog |
|---|---|---|---|---|---|---|
| [#280](https://github.com/rickoslyder/PitLaneTravel/pull/280) | `design/guide-template-visual` | open | 0 | `mergeable` | passing | `BL-01` |
| [#279](https://github.com/rickoslyder/PitLaneTravel/pull/279) | `fix/indycar-polish-checked-guides-airport` | open | 0 | `mergeable` | passing | `BL-03` |
| [#278](https://github.com/rickoslyder/PitLaneTravel/pull/278) | `content/placeholder-slot-fills` | open | 0 | `mergeable` | passing | `BL-03` |
| [#277](https://github.com/rickoslyder/PitLaneTravel/pull/277) | `content/four-2027-race-planners` | open | 0 | `mergeable` | passing | `BL-03` |
| [#276](https://github.com/rickoslyder/PitLaneTravel/pull/276) | `fix/month-first-dates-sitemap-hub-p2s` | open | 0 | `mergeable` | passing | `BL-02` |
| [#275](https://github.com/rickoslyder/PitLaneTravel/pull/275) | `content/seat-views-spa-yas` | open | 0 | `mergeable` | passing | `BL-02` |
| [#271](https://github.com/rickoslyder/PitLaneTravel/pull/271) | `cursor/chang-grandstands-guide` | open | 6 | `mergeable` | passing | `BL-02` |
| [#269](https://github.com/rickoslyder/PitLaneTravel/pull/269) | `content/f1-2027-openers-fans-say` | open | 0 | `mergeable` | passing | `BL-03` |
| [#262](https://github.com/rickoslyder/PitLaneTravel/pull/262) | `fix/photo-rights-bahrain-ims-stands-lusail` | draft | 14 | `conflicting` | passing (stale head) | `BL-04` |
| [#261](https://github.com/rickoslyder/PitLaneTravel/pull/261) | `fix/brand-copy-pass` | open | 14 | `conflicting` | passing (stale head) | `BL-05` |
| [#258](https://github.com/rickoslyder/PitLaneTravel/pull/258) | `cursor/licensed-track-maps-3e72` | open | 0 | `mergeable` | passing | `BL-03` |
| [#255](https://github.com/rickoslyder/PitLaneTravel/pull/255) | `fix/madring-race-card-photo` | open | 3 | `mergeable` | passing | `BL-02` |
| [#232](https://github.com/rickoslyder/PitLaneTravel/pull/232) | `fix/account-tool-links-hydration` | open | 35 | `mergeable` | passing | `BL-05` |
| [#223](https://github.com/rickoslyder/PitLaneTravel/pull/223) | `fix/races-hydration-418` | open | 46 | `mergeable` | passing | `BL-04` / `BL-05` |
| [#90](https://github.com/rickoslyder/PitLaneTravel/pull/90) | `cursor/rls-impact-analysis-f73b` | draft | 174 | `mergeable` | passing | `BL-05` |
| [#89](https://github.com/rickoslyder/PitLaneTravel/pull/89) | `fix/silverstone-becketts-facilities` | open | 174 | `mergeable` | passing | `BL-05` |
| [#88](https://github.com/rickoslyder/PitLaneTravel/pull/88) | `docs/plt-next-setup` | open | 174 | `mergeable` | passing | `BL-05` |

### Operational notes surfaced during live checks

- **Production Clerk warning (observed 2026-12-09):** `www.pitlanetravel.com` logs `"Clerk has been loaded with development keys"` in the browser console. Production env var changes are on the denylist — flag to Richard, do not change autonomously.
