# Pit Lane Travel — Agent Backlog

Prioritized work queue for autonomous T3 runs and lead-loop execution. Read [`AGENTS.md`](../../AGENTS.md) and [`docs/agents/DECISIONS.md`](./DECISIONS.md) before acting.

- **Last synced with live GitHub PRs:** 2026-12-14 15:25 UTC (`main` at `4dd5267c` after `#321` merged; 17 open PRs: 9 existing PRs, the rolling state PR `#284`, 3 draft gap-fill PRs `#311`/`#312`/`#317`, feature PR `#320`, design PR `#323`, draft infra PR `#324`, and newsletter follow-up PR `#325` opened by the lead. GitHub CI is green on 16 of 17: only `#320` `e2e` is red, on a runner package-repository 403 that broke the Playwright browser install. Vercel deployments failed on `#320` and `#323`. `#223`, `#261`, `#311`, and `#312` are `conflicting`. No worker thread is active in this repo.)
- **Allowed statuses:** `todo` | `in-progress` (with branch or PR) | `blocked-on-Richard` (with exact question + options) | `done`.
- **Preview access status:** Vercel Authentication was turned off on 2026-12-11 and previews are public. Vercel's Ignored Build Step skipped preview builds on `#282`, `#313`, `#315`, drafts `#311`, `#312`, `#317`, `#324`, and the non-draft `#325`, so the skip is not draft-only. Vercel deployments **failed** on `#320` (`455a5989`) and `#323` (`30a7c98d`) while the same heads passed the CI `build` job. `#283`, `#232`, and `#258` have Ready previews and were checked on December 13.
- **Rules gate:** `/workspace/state/bin/pitlane-rules-check --diff origin/main...HEAD --repo . --mode merge` should run on every PR before it is handed to Richard or merged. PRs `#258`, `#291`, `#292`, `#262`, `#293`, `#295`, `#298`, `#303`, `#311`, `#312`, `#317`, `#320`, `#323`, `#324`, and `#325` returned `RESULT PASS`; the merged newsletter stack hit only the expected `BLOCK PLACEHOLDER` on the intentional `[POSTAL ADDRESS PENDING]` fail-closed sentinel.

## Priority queue overview

| Priority | ID | Summary | Status | Owner thread |
|---|---|---|---|---|
| 1 | `BL-01` | Guide redesign PR (#280 merged) + follow-up guide intro width PR (#282) | `done` (#280 merged); follow-up #282 `blocked-on-Richard` (design PR) | `7e42e5b8` |
| 2 | `BL-02` | Preview-check & merge Richard-approved PRs (#276, #275, #255, #271) | `done` (all four merged) | `7e42e5b8` / `c0705784` |
| 3 | `BL-03` | Land updated content PRs (#279, #269, #278, #277 merged; #258 refreshed) | #258 `blocked-on-Richard` (shared templates: owner merge) | `7e42e5b8` |
| 4 | `BL-04` | Refresh actionable stale PRs (#262, #223) against `origin/main` | `done` (#262 preview-verified & merged `b59391e5`; #223 in `BL-05`) | `7e42e5b8` / `4cf5f77c` |
| 5 | `BL-05` | Owner merge/close decisions: close #261/#90/#223; merge #258/#282/#283/#232/#88/#89 | `blocked-on-Richard` | `7e42e5b8` |
| 6 | `BL-06` | Small polish PR: `"mi"` guard, `/image-credits` title suffix, home single `<h1>` | `in-progress` (PR #283 open, preview-verified, merge for Richard) | `7e42e5b8` |
| 7 | `BL-07` | Fill remaining photo slots from free, usable-licence sources | IndyCar PR #291 `done` (merged `e1a47e7b`); Madring + Lusail `blocked-on-Richard` | `7e42e5b8` |
| 8 | `BL-08` | Close remaining 2027 IndyCar venue build-out gaps | `done` (PR #292 merged `23589dc9` + #294 merged `2da52bca`; custom maps follow-up after #258) | `7e42e5b8` |
| 9 | `BL-09` | Verify `/guides/f1-which-day-to-go` and `/guides/f1-race-trip-cost-2027` on the new guide template | `done` (audited December 13, nothing thin) | `7e42e5b8` |
| 10 | `BL-10` | Guide "Where next" lists as prose (PR #287) | `done` (merged by Richard) | `7e42e5b8` |
| 11 | `BL-11` | `/image-credits` is a 73,000-pixel single column (design) | `todo` (design PR; wait for #258/#283/#317 to avoid 4-way conflict on `image-credits/page.tsx`) | unassigned |
| 12 | `BL-12` | Production React `#418` hydration error on 6 IndyCar race pages (Cloudflare Email Obfuscation) | `blocked-on-Richard` (Cloudflare Scrape Shield setting) | `7e42e5b8` |
| 13 | `BL-13` | Newsletter Phase 1 (PR `#321` with the whole stack) | `done` (`#321` merged `4dd5267c`; two follow-ups in `BL-16`) | newsletter campaign (`1a020675`) |
| 14 | `BL-14` | Site gap-fill campaign (`#309`/`#314`/`#319`/`#322` merged; draft PRs `#311`, `#312`, `#317`) | `blocked-on-Richard` (draft PRs: `#311`/`#312` conflict on `lib/race-page-overrides.ts` + photo-reuse P1; `#317` P2 + Vercel skipped) | `d8a69e6c` / `86c0d894` / `001a10b8` |
| 15 | `BL-15` | F1 support-series weekend card and `/f1-support-races` matrix (PR `#320`) | `blocked-on-Richard` (owner merge; new head `455a5989` needs `e2e` re-run and a Vercel redeploy, then a fresh preview check) | `92d64bb7` (completed) |
| 16 | `BL-16` | Newsletter follow-ups after `#321` (pending-subscriber expiry vs append-only consents; confirmation email one-click header, PR `#325`) | expiry fix `blocked-on-Richard` (retention decision); PR `#325` open for owner merge | `7e42e5b8` |
| 17 | `BL-17` | Build-time DB timeouts on static pages (draft PR `#324`) | `blocked-on-Richard` (draft infra PR: owner review & merge; two review notes) | `9a6f2709` (completed) |
| 18 | `BL-18` | Circuit page and hub redesign, candidate C (PR `#323`) | `blocked-on-Richard` (design PR; Vercel deployment failed; 1 open Codex P2) | not a thread on this server |

---

## Items

### `BL-01` — Guide redesign PR (full-width visual layout for all guides)

- **Goal:** Ship the shared full-width visual guide template across the shared-template guides and race-hub article subpages.
- **Done criteria:** CI green; preview verified; Richard approves and merges PR #280.
- **Status:** `done` — [PR #280](https://github.com/rickoslyder/PitLaneTravel/pull/280) merged to `main` (`c6531ab5`).
- **Follow-up design PR (leave merge for Richard):** [PR #282](https://github.com/rickoslyder/PitLaneTravel/pull/282) (`polish/guide-intro-width` @ `bd1aecd2`, open, `mergeable`, 22 behind `main`, CI green, Vercel `Canceled by Ignored Build Step`; before/after local screenshots exist at `/workspace/state/review/guide-intro-width-20261213/`). Tracked for owner merge in `BL-05`.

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
- **Status:** 4 of 5 merged on 2026-12-13. [PR #258](https://github.com/rickoslyder/PitLaneTravel/pull/258) is refreshed, green and preview-verified, and now waits on Richard (`BL-05`) because it changes shared race-page and grandstand templates:
  - [PR #279](https://github.com/rickoslyder/PitLaneTravel/pull/279) — verified (`/workspace/state/review/pitlane-lead/2026-12-13/pr-279/`), **merged** (`2d18fd46`).
  - [PR #269](https://github.com/rickoslyder/PitLaneTravel/pull/269) — verified (`/workspace/state/review/pitlane-lead/2026-12-13/pr-269/`), **merged** (`d10c4939`).
  - [PR #278](https://github.com/rickoslyder/PitLaneTravel/pull/278) — verified 1440px/390px previews (`/workspace/state/review/pitlane-lead/2026-12-13/pr-278/`), **merged** (`0cdb6b14`).
  - [PR #277](https://github.com/rickoslyder/PitLaneTravel/pull/277) — verified 1440px/390px previews (`/workspace/state/review/pitlane-lead/2026-12-13/pr-277/`), **merged** (`11b1a1ed`).
  - [PR #258](https://github.com/rickoslyder/PitLaneTravel/pull/258) (`cursor/licensed-track-maps-3e72` @ `4ea268ee`, 10 behind `main`, `mergeable`, CI green, rules gate PASS):
    - Worker `lead-20261213-0922-pr258-refresh` merged `origin/main` (30 conflicted files, `main`'s side kept throughout), returned `app/api/flights/book/route.ts` to `main`, and fixed the Codex P2 finding on `scripts/build-track-maps.ts` (existing drawings and catalogue entries survive a failed fetch; non-zero exit). Notes: `/workspace/state/review/pitlane-lead/2026-12-13/pr-258/refresh-notes.md`.
    - Lead review found and fixed three defects: Formula 1 race pages fell back to "We don't have a map of this layout yet" although licensed outlines exist (now `raceTrackMap` falls back to the licensed outline for Formula 1 when no stored diagram is passed); 38 `usedOn` links pointed at grandstand guides that are 404 in production (removed, the script no longer adds them for circuits outside the grandstand seeds, a test guards it); the new `/image-credits` track-map section was a 100,000-pixel column (now a three-column grid of about 7,900 pixels). Also removed the unused `TrackMapVisual` component.
    - 1440px/390px previews checked on Monaco, Spanish GP, Sanya E-Prix, Markham and Kansas race pages (Information tab), the Bahrain grandstand guide, the Kansas circuit guide and `/image-credits`: `/workspace/state/review/pitlane-lead/2026-12-13/pr-258/`.
    - Open question on the PR for Richard: circuit cards on the circuit explorer, the travel-hub circuit finder and the trip AI tab still pass the stored Formula 1 diagram URL for Formula 1 races.
- **Owner thread:** `7e42e5b8`.

### `BL-04` — Refresh actionable stale PRs (#262, #223) against `origin/main`

- **Goal:** Refresh PR #262 (keep `main`'s Lusail/IMS/Bahrain Main photos, retain verified unique additions, mark ready) and PR #223 (merge `origin/main` so CI & e2e run on current `app/layout.tsx`).
- **Done criteria:** Both branches merged with `origin/main` (no force-push), CI green on new heads, `#262` marked ready for review, `#223` handed to `BL-05` for Richard's merge approval.
- **Status:** `done`:
  - [PR #223](https://github.com/rickoslyder/PitLaneTravel/pull/223) (`fix/races-hydration-418` @ `5e84784c`) — was refreshed and preview-checked on December 13 (`/workspace/state/review/pitlane-lead/2026-12-13/pr-223/`), where neither the preview nor production reproduced hydration errors. Now `conflicting` (20 behind `main`) after PR `#296` (`1a28d002`) removed `next/headers` and the duplicate `<style data-races-critical>` / font preload from `app/layout.tsx` to enable ISR (enforced by `lib/public-cache.test.ts`). Moved to close/redesign decision in `BL-05`.
  - [PR #262](https://github.com/rickoslyder/PitLaneTravel/pull/262) (`fix/photo-rights-bahrain-ims-stands-lusail` @ `523188c5`) — refreshed against `main` (`23589dc9`), which cleared Vercel's Ignored Build Step and deployed a Ready preview; all 7 retained photos verified on Wikimedia Commons/Flickr source pages, rules gate PASS, 1440px/390px previews verified (`/workspace/state/review/pitlane-lead/2026-12-13/pr-262/`), **merged** (`b59391e5`).
- **Owner thread:** `7e42e5b8` / `4cf5f77c` (completed).

### `BL-05` — Owner merge/close decisions (#258, #282, #283, #261, #90, #223, #232, #88, #89)

- **Goal:** Resolve open design/infra/non-content PR merges and stale/superseded PR close decisions that require Richard's explicit yes.
- **Done criteria:** Richard decides close vs keep for `#261`, `#90`, and `#223`, and approves/merges `#258`, `#282`, `#283`, `#232`, `#88`, and `#89`.
- **Status:** `blocked-on-Richard` — none closed. (`#287`, `#293`, `#295`, `#296` (`1a28d002`), and `#297` (`c822e102`) merged to `main`; `#262` verified and merged by lead on December 13.)
- **Exact questions for Richard:**
  1. **PR #258 (licensed track maps, refreshed):** green, preview-verified at 1440px/390px, rules gate PASS. It changes the shared race-page Information tab (Track Map card on every race), grandstand guides (stored official graphics no longer shown) and `/image-credits`. **(A) Merge #258 as it stands**, **(B) Merge after also making the licensed outline win for Formula 1 on circuit cards, the travel-hub circuit finder and the trip AI tab (two-line change in `lib/race-track-map.ts` plus two tests)**, or **(C) Hold**.
  2. **Design / home-hero PRs ready for owner merge:**
     - `#282` (`polish/guide-intro-width`, green CI, Vercel skipped preview, local before/after renders in `/workspace/state/review/guide-intro-width-20261213/`): **(A) Merge** / **(B) Request changes**
     - `#283` (`fix/polish-image-credits-title-home-h1`, `BL-06` polish PR touching home hero Suspense fallback, green CI, Vercel preview verified): **(A) Merge** / **(B) Hold**
  3. **Stale / superseded PR close decisions (denylist requires owner yes):**
     - `#223` (`conflicting`, 20 behind `main`; relies on `next/headers` in `app/layout.tsx`, which PR `#296` removed and `lib/public-cache.test.ts` now forbids to preserve ISR; `#296` also removed the duplicate `<style data-races-critical>` and font preload from `app/layout.tsx`): **(A) Close #223 (recommended)**, **(B) Redesign without `next/headers` if a `/races` hydration mismatch reproduces on `main`**, or **(C) Keep open**.
     - `#261` (`conflicting` in 59 files, 40 behind; mostly overtaken by `#236`/`#242`/`#195`/`#276`): **(A) Close #261** and re-cut unique fan-report attribution + "Know before you go" cleanly, or **(B) Keep open**.
     - `#90` (draft, 200 behind; RLS analysis superseded by `#91` / migrations `0010`–`0011`): **(A) Close #90**, or **(B) Keep open**.
  4. **Clean non-content PRs — approve merge for each?**
     - `#232` (`/plan` hydration guard, clean, 61 behind, preview checked on December 13 at both widths with no hydration errors): **(A) Merge** / **(B) Hold**
     - `#88` (`docs: Gootickets access & park Muse`, clean, 200 behind): **(A) Merge** / **(B) Hold**
     - `#89` (`fix: Silverstone Becketts covered + big screen`, clean, 200 behind, 2-line change in `data/seeds/grandstands.json` aligning the seed file with the live Becketts row already updated separately; seeder skips existing rows): **(A) Merge** / **(B) Hold**

### `BL-06` — Small polish PR: `"mi"` unit labels, `/image-credits` title suffix, home page dual `<h1>`

- **Goal:** Ship one small, focused PR fixing three site-wide polish items (confirming zero `"mi"` unit labels + regression test, adding `| PitLane Travel` suffix + canonical/social metadata to `/image-credits`, and fixing streaming SSR dual `<h1>` on `/`).
- **Done criteria:** Unit tests covering all three items; CI green; 1440px/390px Vercel preview screenshots checked; owner merges (touches home hero).
- **Status:** `in-progress` — [PR #283](https://github.com/rickoslyder/PitLaneTravel/pull/283) (`fix/polish-image-credits-title-home-h1` @ `b8564199`, open, `mergeable`, 16 behind `main`, CI green, Vercel Ready, 1440px/390px previews checked under `/workspace/state/review/pitlane-lead/2026-12-13/pr-283/` — confirmed raw SSR `<h1>` count `1` on `/` and `Photograph credits | PitLane Travel` on `/image-credits`). Left open for Richard to merge (touches marketing home hero).
- **Owner thread:** `7e42e5b8`.

### `BL-07` — Fill remaining photo slots from free, usable-licence sources

- **Goal:** Source, verify licences on source file pages, optimize, wire, and credit free-licensed venue photographs (zero reuse across races/circuits) for the slots still unfilled or still on stand-in photos. Slot list re-audited against `main` on December 13: no "coming soon" photo placeholder strings remain in `data/`, `content/`, `components/` or `app/`.
- **Research result (December 13, `/workspace/state/review/pitlane-lead/2026-12-13/bl-07-research/photo-candidates.md`):**
  - **Madring (hub hero and overview, Formula 1 race cards, Silver 6/7/8 stand): no free-licensed photo of the circuit exists on Wikimedia Commons**, which was searched exhaustively (categories, full text, structured data on the venue QID, a 16-point geosearch across IFEMA to Valdebebas). Commons holds only logos, layout diagrams, one 856-pixel photo of a flag over the track and a politician at a launch event. Flickr's anonymous search, Openverse and the official site's accredited media area produced nothing usable; Unsplash, Pixabay and Pexels blocked automated access. The hub keeps the interim IFEMA building photos (both depict the complex the circuit runs around).
  - **Lusail:** Commons holds no Formula 1 photograph of the circuit at all, so the Qatar Grand Prix cards keep the 2015 MotoGP stand-in. WEC: one CC0 garage shot of a BMW Hypercar at the 2025 Prologue, medium confidence, which does not show the circuit. T3 stand: nothing that can be tied to that stand.
  - **IndyCar:** St. Petersburg overview has a high-confidence replacement (John O'Neill's 2012 Grand Prix panorama over Turn 10, CC BY-SA 3.0, 4555 pixels wide) and Arlington getting-there has one (Moki8's 2024 DFW Terminal D photo with the Skylink people mover, CC BY-SA 4.0). Portland's candidates are not real improvements over the current Delta Park MAX station photo.
  - Bahrain is done (Gulf Air A320 in PR #262). Trip-cost guide imagery dropped: the guide already carries three credited circuit photo cards.
- **Done criteria:** Every photo shows the actual venue, licence verified on its file page, zero reuse, credited in data registries and visible on `/image-credits`; CI green; 1440px/390px preview screenshots verified; lead confirms venue + licence before merge.
- **Status:** IndyCar photos `done`; Madring + Lusail Formula 1 `blocked-on-Richard`:
  - **Done (IndyCar):** [PR #291](https://github.com/rickoslyder/PitLaneTravel/pull/291) (`lead/bl-07-indycar-photos`, worker `lead-20261213-1432-bl07-wiring` + lead review polish tightening the St. Petersburg desktop crop to native `1800×1012` `(1480, 260, 3280, 1272)` and noting AirCal heritage livery in the Arlington caption): both Wikimedia Commons file pages & licences confirmed (`John O'Neill` CC BY-SA 3.0, `Moki8` CC BY-SA 4.0), CI green, rules gate PASS, 1440px/390px Vercel previews verified (`/workspace/state/review/pitlane-lead/2026-12-13/pr-291/`), **merged** (`e1a47e7b`).
  - **Blocked-on-Richard (Madring and Lusail Formula 1):** the free sources are exhausted. **(A) Approve outreach to the Madring press office and to photographers at the 2026 Spanish Grand Prix, and to Formula 1 or Lusail photographers, for photos under CC BY or CC BY-SA**, **(B) Approve using official press-kit photos under a written permission (credit only)**, or **(C) Keep the interim stand-ins and re-check Commons after the 2027 races**. Emailing rights-holders is the last resort under `AGENTS.md` and needs Richard's explicit yes; nobody has been contacted.
- **Owner thread:** `7e42e5b8`.

### `BL-08` — Close remaining 2027 IndyCar venue build-out gaps

- **Goal:** Ensure every 2027 IndyCar venue has a complete, visually designed guide covering race page, circuit guide, getting there, where to stay, tickets, imagery, and maps.
- **Done criteria:** All 17 2027 IndyCar venues (18 rounds with Milwaukee doubleheader) audited page-by-page; any thin/placeholder sections or missing custom getting-there/zone maps filled; CI green; 1440px/390px preview screenshots checked; merged under IndyCar merge rights.
- **Status:** `done` — all audit gaps closed and merged on December 13:
  - Full page-by-page live + codebase audit completed across all 18 rounds / 17 IndyCar race pages and 17 circuit hubs (`/workspace/state/review/pitlane-lead/2026-12-13/bl-08-audit/`).
  - [PR #292](https://github.com/rickoslyder/PitLaneTravel/pull/292) (`lead/bl-08-indycar-venue-gaps`, worker `lead-20261213-1756-bl08-venues` + lead refresh & Barber circuit-hub Atlanta airport alignment): added Portland and Markham weekend overlays (`July 30–August 1, 2027`, `OnlyBulls Grand Prix of Portland`; `August 13–15, 2027`), filled Airports + Where to base yourself cards on Phoenix, Arlington, Barber, Kansas Speedway, and Indianapolis Motor Speedway Road Course, removed empty `<figcaption>` tags in `IndyCarGettingThere`, CI green, rules gate PASS, 1440px/390px Vercel previews verified across all 8 changed routes (`/workspace/state/review/pitlane-lead/2026-12-13/pr-292/`), **merged** (`23589dc9`).
  - [PR #294](https://github.com/rickoslyder/PitLaneTravel/pull/294) also landed (`2da52bca`), updating Indianapolis airport distances and the Near the airport stay area on the circuit pages.
  - **Remaining follow-up after PR #258 merges:** custom OSM getting-there/zone maps in `data/indycar-venue-maps.ts` still cover only IMS and Barcelona-Catalunya, and three temporary street circuits (`streets-of-arlington`, `streets-of-long-beach`, `streets-of-markham`) have no licensed track outline in `data/track-maps.ts` (Kansas is added in PR #258).
- **Owner thread:** `7e42e5b8`.

### `BL-09` — Rebuild `/guides/f1-which-day-to-go` and `/guides/f1-race-trip-cost-2027` on the new guide template

- **Goal:** Now that `BL-01` (PR #280) is merged on `main`, complete the visual and content audit/upgrade of `/guides/f1-which-day-to-go` and `/guides/f1-race-trip-cost-2027` on the full-width template.
- **Done criteria:** Both guides browsed at 1440px and 390px; any remaining thin sections expanded and new trip-cost photography from `BL-07` wired in; CI green; preview screenshots verified.
- **Status:** `done` — audited December 13 at 1440px and 390px on the Vercel preview of `main` + #287 (head `ab40956c`): both guides load with one `h1`, no broken images, no horizontal page scroll, no console errors, and no thin sections. `f1-which-day-to-go`: fact strip, quick answer, day picker tabs, three-circuit comparison with credited photos, cost bars, tables, FAQ cards. `f1-race-trip-cost-2027`: fact strip, quick answer, five-cost breakdown, ticket tiers, tier table, three credited photo cards, camping price table, two totals with bars, worked examples, FAQ cards. Evidence: `/workspace/state/review/pitlane-lead/2026-12-13/bl-09/`. Only open polish is the intro-width change in #282 (`BL-05`). Content facts were refreshed by PR #285 the same morning.
- **Owner thread:** `7e42e5b8`.

### `BL-10` — Guide "Where next" lists as prose (PR #287)

- **Goal:** Replace the card grid on guide "Where next" / "Related guides" lists (which let sentence text spill out of the cards on phones) with a normal bulleted list and inline links, and name each link's destination.
- **Done criteria:** CI green; 1440px/390px visual review of all ten guides that use the list; owner merges (design PR).
- **Status:** `done` — [PR #287](https://github.com/rickoslyder/PitLaneTravel/pull/287) (`fix/guide-link-list-prose` @ `ab40956c`): CI green; lead visual review at 1440px and 390px on all ten guides found no blocking issue (0 links outside their list item, 0 overlaps, one `h1`, no broken images, no console errors). Evidence `/workspace/state/review/pitlane-lead/2026-12-13/pr-287/`. **Merged by Richard** (`0b3443fc`, 09:33 UTC). One non-blocking nit was left on the PR: the F1 hospitality guide's last Where next item has no closing full stop.

### `BL-11` — `/image-credits` is a 73,000-pixel single column

- **Goal:** Give the photograph credits on `/image-credits` a real layout (responsive grid of small cards, or grouped by circuit or series) instead of one 624-pixel column.
- **Done criteria:** 1440px and 390px design that keeps every credit and source link; CI green; preview verified; owner merges (design PR).
- **Status:** `todo` (surfaced December 13 while verifying PR #258; design PR: leave merge for Richard). On production at 1440px the page is 73,651 pixels tall: 156 credit entries in a single column 71,586 pixels tall. PR #258 adds its track-map grid in the same narrow column (three columns of about 190 pixels), which works but is cramped until this item lands. **Hold until `#258`, `#283`, and `#317` settle:** all three open PRs currently edit `app/(marketing)/image-credits/page.tsx`, so starting `BL-11` now would create a 4-way merge conflict.
- **Owner thread:** unassigned

### `BL-12` — Production React `#418` hydration error on 6 IndyCar race pages (Cloudflare Email Obfuscation)

- **Goal:** Eliminate `Minified React error #418 (args[]=text)` on `www.pitlanetravel.com` for pages containing plaintext contact email addresses (`sonsio-grand-prix-2027-indycar-2027`, `111th-running-of-the-indianapolis-500-2027-indycar-2027`, `detroit-grand-prix-2027-indycar-2027`, `indy-at-world-wide-technology-raceway-2027-indycar-2027`, `milwaukee-mile-race-1-2027-indycar-2027`, `milwaukee-mile-race-2-2027-indycar-2027`).
- **Root cause (confirmed December 13):** Comparing no-JS SSR DOM vs hydrated DOM on `www.pitlanetravel.com/races/sonsio-grand-prix-2027-indycar-2027` showed Cloudflare Scrape Shield **Email Address Obfuscation** rewriting plaintext email text (`Contact: ada@brickyard.com.`) into `<a class="__cf_email__">[email protected]</a>` in the SSR HTML before React hydrates. The identical route on the `.vercel.app` preview (without Cloudflare in front) logged zero hydration or console errors.
- **Status:** `blocked-on-Richard` (Cloudflare dashboard / proxy settings are owner-only under the denylist).
- **Exact question for Richard:** **(A) Disable Cloudflare Scrape Shield → Email Address Obfuscation on `pitlanetravel.com` (recommended — stops Cloudflare mutating Next.js SSR HTML)**, or **(B) Keep Cloudflare Email Obfuscation on and approve a code PR that avoids/wraps plaintext email addresses in rendered prose**.
- **Owner thread:** `7e42e5b8`.

### `BL-13` — Newsletter Phase 1 (PR `#321` carried the whole stack; merged)

- **Goal:** Review, reconcile stack overlaps and open review findings, and merge the Newsletter Phase 1 PR stack (schema/migration `0012`, tokens/settings kill switch, double opt-in signup, confirmation page/email, signup form + `/newsletter`, preferences page + `/n/*` analytics exclusion, unsubscribe page + RFC 8058 one-click endpoint, weekly digest template, item collector cron, send gates, leak scan, send pipeline, canary/dry-run orchestration, weekly/maintenance/resume cron routes, read-only `/admin/newsletter` overview, acceptance suite + offline collector-backed dry-run harness). All public signup/sending stays gated off behind `NEWSLETTER_SIGNUP_ENABLED` / `NEWSLETTER_SENDING_ENABLED`.
- **Status:** `done` — Richard merged [PR #321](https://github.com/rickoslyder/PitLaneTravel/pull/321) (`4dd5267c`, 12:59 UTC), which carried the whole stack, and the 17 superseded layer PRs `#298`–`#308`, `#310`, `#313`, `#315`, `#316`, and `#318` were closed at 13:22 UTC. Production redeployed from `4dd5267c` at 13:08 UTC. Two items were still open at merge time and moved to `BL-16`.
- **Preview & rules verification before the merge (2026-12-14):**
  - **PR #318 & #321** (`/workspace/state/review/pitlane-lead/2026-12-14/pr-{318,321}/`): both previews verified at 1440px and 390px with **0 broken images, 0 horizontal overflow, and 0 console/page/HTTP errors**. Live screenshots confirm the nested `<PublicShell>` defect from `#308`/`#316` is **fixed** on `/n/unsubscribe/test-token-check` (single navbar, single footer, single `#main-content`, analytics consent banner suppressed, `noindex, nofollow`, `no-referrer`, no canonical). Unauthenticated `GET /admin/newsletter` returns `307` -> `/login?redirect_url=%2Fadmin%2Fnewsletter`; `/robots.txt` disallows `/admin`; `/sitemap.xml` excludes `/newsletter` and `/admin/newsletter`; `/newsletter`, `/n/preferences/[token]`, and `/n/confirm/[token]` return `404` while flag-off; on `#321`, `GET`/`POST /api/cron/newsletter-resume` (and weekly/maintenance/items) fail closed with `503 Cron not configured` when `CRON_SECRET` is unset.
  - **Earlier stack previews (`#305`–`#308`, `#310`, `#316`):** verified earlier on 2026-12-14 (`/workspace/state/review/pitlane-lead/2026-12-14/pr-{305,306,307,308,310,316}/`); `#313` and `#315` skipped by Vercel's Ignored Build Step.
  - **Rules gate:** `#298` and `#303` return `RESULT PASS`; `#299`–`#302`, `#304`–`#308`, `#310`, `#313`, `#315`, `#316`, `#318`, and `#321` hit only the expected `BLOCK PLACEHOLDER` on the intentional `[POSTAL ADDRESS PENDING]` fail-closed sentinel (plus the CSS `color-scheme` heuristic warn on `#304`/`#308`/`#313`/`#315`/`#316`/`#318`/`#321`).
- **Resolved vs remaining pre-merge items on stack head (`#321` @ `6eccfd91`):**
  - **Resolved in `#318`/`#321`:** nested `<PublicShell>` double navbar/footer fixed; canary-wait and partially capped `sending`/`canary_sending` resumption added (`/api/cron/newsletter-resume` daily at `17:15 UTC`, plus weekly & maintenance crons); daily UTC send cap + mid-run kill-switch recheck + delivered-item `published` retirement enforced on weekly cron path; empty-slice recipients skipped; Collector / Gate 5 fact contract and ISO calendar-day normalization aligned.
  - **Still open on `main` (`4dd5267c`) after the merge, tracked in `BL-16`:**
    1. **`lib/newsletter/maintenance.ts:85`:** `expirePendingSubscribers` deletes expired pending `nl_subscribers` expecting `ON DELETE CASCADE` to `nl_consents`, which migration `0012`'s `nl_consents_append_only` `BEFORE UPDATE OR DELETE` trigger unconditionally rejects (rolling back the daily maintenance expiry job).
    2. **`lib/newsletter/confirmation-email.ts:251,273`:** confirmation email `List-Unsubscribe` header still points at `/n/unsubscribe/[token]` (`buildUnsubscribeUrl`) rather than `#307`'s RFC 8058 `/n/u/[token]` helper (`buildListUnsubscribeHeaders`).
- **Owner thread:** newsletter campaign (`1a020675` and `8e653406` completed).

### `BL-14` — Site gap-fill campaign (`#309`/`#314`/`#319`/`#322` merged; draft PRs `#311`, `#312`, `#317`)

- **Goal:** Track the multi-thread site gap-fill batch (series-aware circuit box, Formula E/Baku ticket updates, Brno/Le Mans/Nashville updates, completed-race state, 2026 race results across MotoGP/Formula E/WEC/IndyCar, and Madring/Le Mans/Formula E photos, maps & grandstands).
- **Status:** `blocked-on-Richard` — `#309` (`8a1c4628`), `#314` (`a60da5ad`), `#319` (`a13d1da9`), and `#322` (`51dfcb36`) are merged on `main`; three intentionally **draft** PRs remain open, all CI green on their last push, rules-check `RESULT PASS`, and all skipped by Vercel's Ignored Build Step:
  - [PR #311](https://github.com/rickoslyder/PitLaneTravel/pull/311) (`feat/completed-race-state` @ `46bd6723`, draft, **now `conflicting`** in `lib/race-page-overrides.ts` after `#319` merged, 5 behind `main`, owner thread `d8a69e6c` completed): adds shared completed-race UI (`app/races/[id]/page.tsx`, `completed-race-state.tsx`), 23 F1 2026 results, and 2025 F1 dead-link fixes. Touches shared race templates (overlaps `#258` and `#320` on `app/races/[id]/page.tsx`) and needs a Vercel preview check before leaving draft.
  - [PR #312](https://github.com/rickoslyder/PitLaneTravel/pull/312) (`content/completed-race-results` @ `ced3f056`, draft, stacked on `#311`, **now `conflicting`** in `lib/race-page-overrides.ts`, 5 behind `main`, owner thread `86c0d894` completed): adds 62 official 2026 results + 3 cancelled-race notices (MotoGP Australia + Sprint link, WEC Qatar & Bahrain). Carries 1 open **P1 review finding** inherited from `#311` (`lib/completed-race-hero.ts`): borrowing a photo assigned to another edition of the same circuit (e.g., Aragón 2027 photo on Aragón 2026) conflicts with `AGENTS.md`'s rule prohibiting photo reuse across another race.
  - [PR #317](https://github.com/rickoslyder/PitLaneTravel/pull/317) (`content/venue-photos-maps` @ `57942b67`, draft, `mergeable`, 5 behind `main`, owner thread `001a10b8` ended `failed` right after opening PR): adds Le Mans OSM track map + lap length, 10 Madring OSM grandstand diagrams + 4 newest stand details, and 5 new race-card photos (distinct files for Madring IFEMA `CC0`, Jeddah Yacht Club `CC0`, Monaco FE harbour `CC BY 2.0`, Shanghai aerial `CC BY-SA 4.0`, Sanya Haitang Bay `CC BY-SA 4.0`, with Jeddah/Monaco/Shanghai shared across Race 1 & Race 2 of each doubleheader). Carries 1 open **P2 review finding** (`data/seeds/grandstands.json:1557`: `Monumental 12A and 12B` marked uncovered/full sun despite description saying 12A gains a roof for 2027), needs Vercel preview + source-page/visual verification on all 5 added photos, and overlaps `BL-07` (replaces Spanish GP 2027's abstract Madrid map with a third IFEMA building photo).
- **Exact questions for Richard:**
  1. **Completed-race hero policy (`#311`/`#312` P1):** **(A) Keep the circuit drawing on completed 2026 races that lack their own distinct photo (strict `AGENTS.md` zero-reuse), then refresh `#311`/`#312` against `main`**, or **(B) Explicitly allow a past edition of a race to reuse the same circuit/series' 2027 race-card photo and refresh `#311`/`#312`**.
  2. **Draft PR `#317` follow-up (thread `001a10b8` failed):** **(A) Have lead fix the `Monumental 12A/12B` P2, verify all 5 photo file pages + Vercel preview, and ready `#317` (keeping/dropping Madring IFEMA per `BL-07`)**, or **(B) Leave `#317` draft for your review / original campaign**.
- **Owner thread:** `d8a69e6c` / `86c0d894` / `001a10b8` (lead tracking).

### `BL-15` — F1 support-series weekend card and `/f1-support-races` matrix (PR `#320`)

- **Goal:** Add a server-rendered "Racing this weekend" card on every Formula 1 race page (`app/races/[id]/page.tsx`) showing F1 Grand Prix, F1 Sprint, Formula 2, Formula 3, F1 Academy, and Porsche Supercup presence, plus `/f1-support-races` (2027) and `/f1-support-races/2026` matrix pages linked from `/series/f1`, `/sitemap.xml`, and three F1 guides.
- **Done criteria:** CI green; rules gate PASS; 1440px/390px Vercel preview verified; owner merges (feature/UI PR adding new routes and modifying shared race-page template + `GuideTableScroll`).
- **Status:** `blocked-on-Richard` — [PR #320](https://github.com/rickoslyder/PitLaneTravel/pull/320) (`feat/f1-support-series` @ `455a5989`, open, `mergeable`, 0 behind `main`, 0 Codex findings, `pitlane-rules-check` `RESULT PASS` with 0 blocks / 0 warns). The branch moved after the preview check below: `aeeff57b` ("Fit the matrix on phones and enlarge the card links") and a merge of `origin/main` (`455a5989`, 13:18 UTC).
  - **Head `455a5989` is not ready to merge yet.** `quality`, `build`, and `dependency-audit` pass. `e2e` failed before any test ran: `apt-get update` got `403 Forbidden` from `packages.microsoft.com` on the runner image, so `Failed to install browsers` (Actions run `49295651217`, 13:21 UTC). The Vercel deployment also failed (`dpl_6KoaXn6CPxV1XiVG7xrEhKZWfNBi`), so there is no preview for the new head.
  - **Lead cannot re-trigger either one:** the token on this machine cannot re-run Actions (`Resource not accessible by personal access token`) and the Vercel CLI is logged out.
  - The preview evidence below is for head `b9c936e6` and does not cover the phone matrix change in `aeeff57b`.
  - **1440px/390px preview verification (2026-12-14, `/workspace/state/review/pitlane-lead/2026-12-14/pr-320/`):** checked `/f1-support-races`, `/f1-support-races/2026`, `/races/british-grand-prix-2027-f1-2027`, `/races/monaco-grand-prix-2027-f1-2027`, `/guides/f1-which-day-to-go`, `/series/f1`, and `/sitemap.xml` (both matrix routes present). All pages return `200 OK`, 1 `h1`, 0 page-level horizontal overflow, 0 console/page/HTTP errors; US dates and spelled-out miles (`100 km (62 miles)`) verified. Race-page "Racing this weekend" card looks clean on both desktop and mobile.
  - **Mobile usability note (`390px` on `/f1-support-races`):** `GuideTableScroll` wraps the 24-row matrix in `max-h-[75vh] overflow-y-auto` with a sticky `Race` column whose multi-line session text spans almost the full 390px width, leaving narrow horizontal room for the scrollable series columns on phones.
- **Exact question for Richard:** **(A) Re-run the failed `e2e` job on `#320` and click Redeploy on the failed Vercel deployment (or push any commit to the branch); the lead then re-checks `/f1-support-races` and one race page at 1440px/390px on the new head and you merge**, **(B) Merge `#320` as it stands once CI is green, without a fresh preview check of `aeeff57b`**, or **(C) Hold**.
- **Owner thread:** `92d64bb7` (completed; lead preview-verified head `b9c936e6`).

### `BL-16` — Newsletter follow-ups after `#321` merged

- **Goal:** Close the two items that were still open when the Newsletter Phase 1 stack merged in `#321` (`4dd5267c`).
- **Done criteria:** (1) The nightly maintenance job can expire unconfirmed signups without failing, under a retention rule Richard chooses. (2) The confirmation email carries an RFC 8058 one-click `List-Unsubscribe` header. Both owner-merged (transactional email, user data).
- **Status:** item 2 is open as [PR #325](https://github.com/rickoslyder/PitLaneTravel/pull/325) (`nl/p1-followup-confirm-list-unsubscribe` @ `4674e06a`, 0 behind `main`). Item 1 is `blocked-on-Richard`.
  - **Item 2, fixed in `#325`:** `lib/newsletter/confirmation-email.ts` set `List-Unsubscribe-Post: List-Unsubscribe=One-Click` while pointing `List-Unsubscribe` at the unsubscribe page (`/n/unsubscribe/[token]`), which has no POST handler, so a one-click unsubscribe from a mailbox provider would fail. The PR builds both headers with the same helper the weekly digest uses (`buildListUnsubscribeHeaders`), so the one-click URL is `/n/u/[token]` and a `mailto:` is added. The body link still opens the unsubscribe page with the same token. Two files, 15 lines added and 6 removed; no schema, env, flag, route, or template change.
  - **`#325` checks:** CI green on `4674e06a` (`quality`, `build`, `dependency-audit`, `e2e`, GitGuardian). Locally `npm run lint -- --max-warnings=0`, `npm run type-check`, and `npm test` (307 files, 3,319 passed, 5 skipped) pass; `pitlane-rules-check` `RESULT PASS`. Vercel skipped the preview (Ignored Build Step), so there are no screenshots: no rendered route changes, and the behaviour is covered by `lib/newsletter/confirmation-email.test.ts`.
  - **Item 1, needs a decision:** `lib/newsletter/maintenance.ts:85` (`expirePendingSubscribers`) deletes `nl_subscribers` rows that are still `pending` after 30 days. Every signup also writes an `nl_consents` row; its `subscriber_id` foreign key is `ON DELETE CASCADE` (migration `0012`), and the `nl_consents_append_only` trigger rejects that cascaded delete. `runNewsletterMaintenance` does not catch it, so `/api/cron/newsletter-maintenance` (daily, 00:45 UTC) returns `500` from its first maintenance step (expiry) as soon as any unconfirmed signup is older than 30 days, and the reminders and suppression sync in that run do not run. Nothing is affected today: signup is flag-off and no pending subscribers exist. It must be fixed before `NEWSLETTER_SIGNUP_ENABLED` is turned on.
- **Exact question for Richard (item 1):** **(A) Mark instead of delete:** add `expired` to `nl_subscriber_status` (migration `0014`) and make expiry an `UPDATE` that sets it; consent rows and the email address stay on file. **(B) Mark and anonymise (recommended):** the same, plus replace the address with an undeliverable placeholder so unconfirmed email addresses are not kept; consent rows stay. **(C) Keep the delete and let it remove the consent rows of never-confirmed signups:** relax the trigger for foreign-key cascade deletes only, which removes their consent proof.
- **Exact question for Richard (item 2):** **(A) Merge `#325`** once CI is green, or **(B) Hold**.
- **Owner thread:** `7e42e5b8`.

### `BL-17` — Build-time DB timeouts on static pages (draft PR `#324`)

- **Goal:** Stop production and preview builds failing intermittently when static generation of DB-backed pages (`/`, `/races`, `/flights`, `/hotels`, `/circuits`, `/sitemap.xml`, `/admin/championships`) runs past Next's 60-second per-page limit.
- **Done criteria:** Richard reviews and merges `#324` (or a revised version); repeated production and preview builds stop failing.
- **Status:** `blocked-on-Richard` — [PR #324](https://github.com/rickoslyder/PitLaneTravel/pull/324) (`fix/build-db-timeouts` @ `4fe49fbc`, draft, `mergeable`, 0 behind `main`). GitHub CI green (`quality`, `build`, `dependency-audit`, `e2e`, GitGuardian); the `build` job runs `next build` against disposable Postgres. Codex review: 0 findings. Vercel skipped the preview (Ignored Build Step). `pitlane-rules-check` `RESULT PASS` (0 files in public content roots). It changes the DB client and `next.config.mjs`, so it is an infra PR for owner merge.
  - **Change:** `db/db.ts` sets `prepare: false` and `connection.statement_timeout: 15000` on the pooled client; `next.config.mjs` caps `experimental.staticGenerationMaxConcurrency` at 4. No env, schema, or pooler change.
  - **Review note 1 (runtime scope):** `statement_timeout` is set on every pooled connection, so the 15-second ceiling applies at runtime too, not only during `next build`: six of the ten cron routes import this client directly (`update-sessions`, `update-weather`, `update-exchange-rates`, `check-waitlist`, `cleanup-notifications`, `newsletter-items`), the others reach it through `lib/`, and 38 files under `actions/` use it (admin sync buttons, long Server Actions).
  - **Review note 2 (silent empty page):** the loaders in `actions/db/` catch errors and return empty results. With the timeout, a stalled read during `next build` now cancels, returns empty, and bakes an empty page that deploys, where today the build fails after 60 seconds and the previous deployment stays. A failed build is the louder and safer outcome.
  - **Related:** the failed Vercel deployments on `#320` and `#323` (same heads pass the CI `build` job) fit this pattern, but the lead cannot read the Vercel build logs from this machine to confirm it.
- **Exact question for Richard:** **(A) Mark `#324` ready and merge it as it stands**, **(B) Revise it first: keep `prepare: false` and the concurrency cap, and apply `statement_timeout` only outside the build phase (or drop it) so a stalled build-time read still fails the build**, or **(C) Hold**.
- **Owner thread:** `9a6f2709` (completed).

### `BL-18` — Circuit page and hub redesign, candidate C (PR `#323`)

- **Goal:** Richard compares redesign candidates for `/circuits/[slug]` and `/circuits` after the feedback that the circuit page is text-heavy. This item tracks candidate C only; the branch was not created by a thread on this server, so the lead does not push to it.
- **Done criteria:** Richard picks a candidate; the chosen PR has green CI, a Ready Vercel preview checked at 1440px and 390px, and no open review findings, then owner-merges.
- **Status:** `blocked-on-Richard` — [PR #323](https://github.com/rickoslyder/PitLaneTravel/pull/323) (`design/circuit-hub-candidate-c` @ `30a7c98d`, open, `mergeable`, 1 behind `main`). GitHub CI green (`quality`, `build`, `dependency-audit`, `e2e`, GitGuardian); `pitlane-rules-check` `RESULT PASS` (13 files, 0 blocks / 0 warns).
  - **No Vercel preview:** the deployment failed (`dpl_FtLWy5ytUXXj93LGUYFg4jg6euUg`, 11:28 UTC), so there are no 1440px/390px screenshots of this candidate yet. The PR body reports local checks at 375px and 1440px.
  - **1 open Codex P2** (`styles/circuit-hub.css:240`): section headings keep a 96px `scroll-mt-24` offset, but the new sticky section bar sits under the 64px site header, so jump-link destinations land behind the two bars.
  - **Scope:** 14 files, 3,134 added and 488 removed; redesigns `CircuitHubView`, `CircuitTravelSections`, `CircuitMapsShowcase`, and `CircuitSectionNav`, and the `/circuits` directory. Adds optional `variant` and `layout` props to `FactCard`, `TravelCard`, and `CircuitPicker` whose defaults leave IndyCar callers unchanged.
- **Exact question for Richard:** **(A) Lead merges `origin/main` into the branch to re-trigger the Vercel build, fixes the P2 anchor offsets, and captures 1440px/390px screenshots for your comparison**, **(B) You or the candidate's own thread re-triggers the preview and handles the P2**, or **(C) Drop candidate C**.
- **Owner thread:** not a thread on this server (the interrupted `4f736642` on `design/circuit-page-scannable` produced no PR).

---

## Live open PR snapshot (2026-12-14 15:25 UTC)

All 17 open PRs in `rickoslyder/PitLaneTravel` checked against GitHub on 2026-12-14 (`main` @ `4dd5267c`):

| PR | Branch | State | Behind `main` | Mergeability | CI / Vercel | Backlog |
|---|---|---|---|---|---|---|
| [#325](https://github.com/rickoslyder/PitLaneTravel/pull/325) | `nl/p1-followup-confirm-list-unsubscribe` | open | 0 | `mergeable` | passing / Vercel skipped | `BL-16` (confirmation email one-click header; owner merge) |
| [#324](https://github.com/rickoslyder/PitLaneTravel/pull/324) | `fix/build-db-timeouts` | draft | 0 | `mergeable` | passing (Vercel skipped) | `BL-17` (infra; 2 lead review notes) |
| [#323](https://github.com/rickoslyder/PitLaneTravel/pull/323) | `design/circuit-hub-candidate-c` | open | 1 | `mergeable` | passing / Vercel failed | `BL-18` (design candidate C; 1 Codex P2; no preview) |
| [#320](https://github.com/rickoslyder/PitLaneTravel/pull/320) | `feat/f1-support-series` | open | 0 | `mergeable` | `e2e` failing (runner 403) / Vercel failed | `BL-15` (new head `455a5989` has no preview check) |
| [#317](https://github.com/rickoslyder/PitLaneTravel/pull/317) | `content/venue-photos-maps` | draft | 5 | `mergeable` | passing (Vercel skipped) | `BL-14` (1 P2 on Monumental 12A/12B; 5 photos to verify) |
| [#312](https://github.com/rickoslyder/PitLaneTravel/pull/312) | `content/completed-race-results` | draft | 5 | `conflicting` | passing (Vercel skipped) | `BL-14` (stacked on `#311`; conflict `lib/race-page-overrides.ts` + 1 P1 photo reuse) |
| [#311](https://github.com/rickoslyder/PitLaneTravel/pull/311) | `feat/completed-race-state` | draft | 5 | `conflicting` | passing (Vercel skipped) | `BL-14` (conflict `lib/race-page-overrides.ts`; overlaps `#258`/`#320`) |
| [#284](https://github.com/rickoslyder/PitLaneTravel/pull/284) | `docs/lead-state` | open | 0 | `mergeable` | passing | rolling state PR |
| [#283](https://github.com/rickoslyder/PitLaneTravel/pull/283) | `fix/polish-image-credits-title-home-h1` | open | 19 | `mergeable` | passing / Ready | `BL-06` / `BL-05` |
| [#282](https://github.com/rickoslyder/PitLaneTravel/pull/282) | `polish/guide-intro-width` | open | 25 | `mergeable` | passing (Vercel skipped) | `BL-01` / `BL-05` |
| [#261](https://github.com/rickoslyder/PitLaneTravel/pull/261) | `fix/brand-copy-pass` | open | 43 | `conflicting` | passing (stale head) | `BL-05` |
| [#258](https://github.com/rickoslyder/PitLaneTravel/pull/258) | `cursor/licensed-track-maps-3e72` | open | 13 | `mergeable` | passing / Ready | `BL-03` / `BL-05` |
| [#232](https://github.com/rickoslyder/PitLaneTravel/pull/232) | `fix/account-tool-links-hydration` | open | 64 | `mergeable` | passing / Ready | `BL-05` |
| [#223](https://github.com/rickoslyder/PitLaneTravel/pull/223) | `fix/races-hydration-418` | open | 23 | `conflicting` | passing (pre-#296 head) | `BL-04` / `BL-05` (superseded by `#296`) |
| [#90](https://github.com/rickoslyder/PitLaneTravel/pull/90) | `cursor/rls-impact-analysis-f73b` | draft | 203 | `mergeable` | passing | `BL-05` |
| [#89](https://github.com/rickoslyder/PitLaneTravel/pull/89) | `fix/silverstone-becketts-facilities` | open | 203 | `mergeable` | passing | `BL-05` |
| [#88](https://github.com/rickoslyder/PitLaneTravel/pull/88) | `docs/plt-next-setup` | open | 203 | `mergeable` | passing | `BL-05` |

Closed since the 11:44 UTC snapshot: `#321` merged (`4dd5267c`); `#298`–`#308`, `#310`, `#313`, `#315`, `#316`, and `#318` closed as superseded by `#321`.

### Operational notes surfaced during live checks

- **Production Clerk warning (observed 2026-12-09):** `www.pitlanetravel.com` logs `"Clerk has been loaded with development keys"` in the browser console. Production env var changes are on the denylist — flag to Richard, do not change autonomously. The same warning appears on every Vercel preview (expected there).
- **Vercel Ignored Build Step (observed 2026-12-13/14):** Vercel reported `Canceled by Ignored Build Step` on `#282`, `#313`, `#315`, drafts `#311`, `#312`, `#317`, `#324`, and the non-draft `#325` (previously cleared on `#291`, `#292`, `#262`, `#293` after merge/trigger pushes). It is not draft-only: `#325` changes only two files under `lib/newsletter/`. The rule itself lives in the Vercel project settings, so the lead cannot see it from the repo.
- **Vercel preview deployments failing (observed 2026-12-14):** `#323` (`30a7c98d`, 11:28 UTC) and `#320` (`455a5989`, 13:24 UTC) both ended in `Deployment has failed` while the same heads passed the CI `build` job; the `#320` branch carries an earlier "Rebuild the preview after a build-time timeout on unrelated pages" commit. This matches the intermittent build-time DB timeouts that draft PR `#324` addresses (`BL-17`), but it is not confirmed because the build logs are only in Vercel. Production for `4dd5267c` deployed at 13:08 UTC.
- **Lead cannot re-run Actions or redeploy Vercel (observed 2026-12-14):** `gh run rerun` and the CI re-run tool both return `Resource not accessible by personal access token` (no `actions:write`), and the Vercel CLI on this machine is logged out. A failed job or deployment on a PR branch needs Richard (dashboard), or a real commit pushed to the branch. Logging the CLI in or changing token scopes is a credential change, so the lead does not do it.
- **CI runner package-repository 403 (observed 2026-12-14 13:21 UTC):** the `e2e` job on `#320` (run `49295651217`) failed before any test ran: `apt-get update` got `403 Forbidden` from `packages.microsoft.com` for Ubuntu 26.04 (`resolute`), so `npx playwright install --with-deps` ended with `Failed to install browsers`. The `e2e` job on `#324` passed seven minutes later, so it is transient and a re-run clears it.
- **Shared checkouts carry unstaged deletions (observed 2026-12-13):** `/workspace/t3/PitLaneTravel` (on `main`) and `/workspace/t3/worktrees/feat-licensed-track-maps` both show six deleted-in-working-tree files (`app/admin/coverage/page.tsx`, `app/admin/coverage/_components/coverage-table.tsx`, `components/coverage/coverage-badge.tsx` + test, `components/coverage/freshness-note.tsx`, `components/coverage/public-coverage-wiring.test.ts`). Left untouched (never discard uncommitted edits in a shared checkout). Richard: **(A) these deletions are intended and should be committed as their own PR**, or **(B) they are leftovers and you will restore them**.
- **Local branch `feat/newsletter-p1-schema`:** leftover empty branch at `11b1a1ed` from an earlier failed worker; superseded by the newsletter stack that merged in `#321`. The 17 `origin/nl/p1-*` branches are still on the remote after their PRs closed; deleting branches is on the denylist, so they stay until Richard removes them.
- **Machine memory:** this box has 16 GB with no swap. Free memory swung between about 1.2 GB and 5.4 GB within one run on December 14, so check `free -m` right before each heavy command. One `tsc` or `next build` at a time; workers were told to check `free -m` before heavy commands and to skip local `next build`. `npx vitest run --maxWorkers=2` needs `--minWorkers=1` on this repo's vitest 2.1.9. On this run `tsc --noEmit` took 31 seconds and the full unit suite 168 seconds with two workers.
- **Long stalls:** occasional tool calls still stall for ~1–2 hours with no repo changes during them. Check `date -u` before trusting relative timings.
- **Production React hydration `#418` (root-caused 2026-12-13 20:00 UTC):** tracked in `BL-12` above — caused by Cloudflare Scrape Shield Email Address Obfuscation mutating SSR HTML on pages containing plaintext `@` email addresses.
