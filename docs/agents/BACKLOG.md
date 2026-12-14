# Pit Lane Travel — Agent Backlog

Prioritized work queue for autonomous T3 runs and lead-loop execution. Read [`AGENTS.md`](../../AGENTS.md) and [`docs/agents/DECISIONS.md`](./DECISIONS.md) before acting.

- **Last synced with live GitHub PRs:** 2026-12-14 05:26 UTC (`main` at `c822e102`, 20 open PRs: 10 existing PRs plus 10 stacked Newsletter Phase 1 PRs `#298`–`#307`; all 20 passing CI on their current heads; `#223` and `#261` remain `conflicting`; `NL-05` signup-form worker `54ebfa98` actively running).
- **Allowed statuses:** `todo` | `in-progress` (with branch or PR) | `blocked-on-Richard` (with exact question + options) | `done`.
- **Preview access status:** Vercel Authentication was turned off on 2026-12-11 and previews are public. Note: Vercel's Ignored Build Step skipped the initial preview build on PR `#282` (`bd1aecd2`).
- **Rules gate:** `/workspace/state/bin/pitlane-rules-check --diff origin/main...HEAD --repo . --mode merge` should run on every PR before it is handed to Richard or merged. PRs `#258`, `#291`, `#292`, `#262`, `#293`, `#295`, `#298`, and `#303` returned `RESULT PASS`; `#299`–`#302` and `#304`–`#307` hit only the expected `BLOCK PLACEHOLDER` on the intentional `[POSTAL ADDRESS PENDING]` fail-closed sentinel (plus one CSS `color-scheme` false-positive warn on `#304`).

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
| 11 | `BL-11` | `/image-credits` is a 73,000-pixel single column (design) | `todo` (design PR; wait for #258/#283 to avoid 3-way conflict on `image-credits/page.tsx`) | unassigned |
| 12 | `BL-12` | Production React `#418` hydration error on 6 IndyCar race pages (Cloudflare Email Obfuscation) | `blocked-on-Richard` (Cloudflare Scrape Shield setting) | `7e42e5b8` |
| 13 | `BL-13` | Newsletter Phase 1 stacked PRs (`#298`–`#307` + active `NL-05` worker `54ebfa98`) | `blocked-on-Richard` (schema/auth/email/routes: owner review & merge) | newsletter campaign (`54ebfa98`) |

---

## Items

### `BL-01` — Guide redesign PR (full-width visual layout for all guides)

- **Goal:** Ship the shared full-width visual guide template across the shared-template guides and race-hub article subpages.
- **Done criteria:** CI green; preview verified; Richard approves and merges PR #280.
- **Status:** `done` — [PR #280](https://github.com/rickoslyder/PitLaneTravel/pull/280) merged to `main` (`c6531ab5`).
- **Follow-up design PR (leave merge for Richard):** [PR #282](https://github.com/rickoslyder/PitLaneTravel/pull/282) (`polish/guide-intro-width` @ `bd1aecd2`, open, `mergeable`, 20 behind `main`, CI green, Vercel `Canceled by Ignored Build Step`; before/after local screenshots exist at `/workspace/state/review/guide-intro-width-20261213/`). Tracked for owner merge in `BL-05`.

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
  - [PR #258](https://github.com/rickoslyder/PitLaneTravel/pull/258) (`cursor/licensed-track-maps-3e72` @ `4ea268ee`, 8 behind `main`, `mergeable`, CI green, rules gate PASS):
    - Worker `lead-20261213-0922-pr258-refresh` merged `origin/main` (30 conflicted files, `main`'s side kept throughout), returned `app/api/flights/book/route.ts` to `main`, and fixed the Codex P2 finding on `scripts/build-track-maps.ts` (existing drawings and catalogue entries survive a failed fetch; non-zero exit). Notes: `/workspace/state/review/pitlane-lead/2026-12-13/pr-258/refresh-notes.md`.
    - Lead review found and fixed three defects: Formula 1 race pages fell back to "We don't have a map of this layout yet" although licensed outlines exist (now `raceTrackMap` falls back to the licensed outline for Formula 1 when no stored diagram is passed); 38 `usedOn` links pointed at grandstand guides that are 404 in production (removed, the script no longer adds them for circuits outside the grandstand seeds, a test guards it); the new `/image-credits` track-map section was a 100,000-pixel column (now a three-column grid of about 7,900 pixels). Also removed the unused `TrackMapVisual` component.
    - 1440px/390px previews checked on Monaco, Spanish GP, Sanya E-Prix, Markham and Kansas race pages (Information tab), the Bahrain grandstand guide, the Kansas circuit guide and `/image-credits`: `/workspace/state/review/pitlane-lead/2026-12-13/pr-258/`.
    - Open question on the PR for Richard: circuit cards on the circuit explorer, the travel-hub circuit finder and the trip AI tab still pass the stored Formula 1 diagram URL for Formula 1 races.
- **Owner thread:** `7e42e5b8`.

### `BL-04` — Refresh actionable stale PRs (#262, #223) against `origin/main`

- **Goal:** Refresh PR #262 (keep `main`'s Lusail/IMS/Bahrain Main photos, retain verified unique additions, mark ready) and PR #223 (merge `origin/main` so CI & e2e run on current `app/layout.tsx`).
- **Done criteria:** Both branches merged with `origin/main` (no force-push), CI green on new heads, `#262` marked ready for review, `#223` handed to `BL-05` for Richard's merge approval.
- **Status:** `done`:
  - [PR #223](https://github.com/rickoslyder/PitLaneTravel/pull/223) (`fix/races-hydration-418` @ `5e84784c`) — was refreshed and preview-checked on December 13 (`/workspace/state/review/pitlane-lead/2026-12-13/pr-223/`), where neither the preview nor production reproduced hydration errors. Now `conflicting` (18 behind `main`) after PR `#296` (`1a28d002`) removed `next/headers` and the duplicate `<style data-races-critical>` / font preload from `app/layout.tsx` to enable ISR (enforced by `lib/public-cache.test.ts`). Moved to close/redesign decision in `BL-05`.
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
     - `#223` (`conflicting`, 18 behind `main`; relies on `next/headers` in `app/layout.tsx`, which PR `#296` removed and `lib/public-cache.test.ts` now forbids to preserve ISR; `#296` also removed the duplicate `<style data-races-critical>` and font preload from `app/layout.tsx`): **(A) Close #223 (recommended)**, **(B) Redesign without `next/headers` if a `/races` hydration mismatch reproduces on `main`**, or **(C) Keep open**.
     - `#261` (`conflicting` in 59 files, 38 behind; mostly overtaken by `#236`/`#242`/`#195`/`#276`): **(A) Close #261** and re-cut unique fan-report attribution + "Know before you go" cleanly, or **(B) Keep open**.
     - `#90` (draft, 198 behind; RLS analysis superseded by `#91` / migrations `0010`–`0011`): **(A) Close #90**, or **(B) Keep open**.
  4. **Clean non-content PRs — approve merge for each?**
     - `#232` (`/plan` hydration guard, clean, 59 behind, preview checked on December 13 at both widths with no hydration errors): **(A) Merge** / **(B) Hold**
     - `#88` (`docs: Gootickets access & park Muse`, clean, 198 behind): **(A) Merge** / **(B) Hold**
     - `#89` (`fix: Silverstone Becketts covered + big screen`, clean, 198 behind, 2-line change in `data/seeds/grandstands.json` aligning the seed file with the live Becketts row already updated separately; seeder skips existing rows): **(A) Merge** / **(B) Hold**

### `BL-06` — Small polish PR: `"mi"` unit labels, `/image-credits` title suffix, home page dual `<h1>`

- **Goal:** Ship one small, focused PR fixing three site-wide polish items (confirming zero `"mi"` unit labels + regression test, adding `| PitLane Travel` suffix + canonical/social metadata to `/image-credits`, and fixing streaming SSR dual `<h1>` on `/`).
- **Done criteria:** Unit tests covering all three items; CI green; 1440px/390px Vercel preview screenshots checked; owner merges (touches home hero).
- **Status:** `in-progress` — [PR #283](https://github.com/rickoslyder/PitLaneTravel/pull/283) (`fix/polish-image-credits-title-home-h1` @ `b8564199`, open, `mergeable`, 14 behind `main`, CI green, Vercel Ready, 1440px/390px previews checked under `/workspace/state/review/pitlane-lead/2026-12-13/pr-283/` — confirmed raw SSR `<h1>` count `1` on `/` and `Photograph credits | PitLane Travel` on `/image-credits`). Left open for Richard to merge (touches marketing home hero).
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
- **Status:** `todo` (surfaced December 13 while verifying PR #258; design PR: leave merge for Richard). On production at 1440px the page is 73,651 pixels tall: 156 credit entries in a single column 71,586 pixels tall. PR #258 adds its track-map grid in the same narrow column (three columns of about 190 pixels), which works but is cramped until this item lands. **Hold until `#258` and `#283` merge:** both open PRs currently edit `app/(marketing)/image-credits/page.tsx`, so starting `BL-11` now would create a 3-way merge conflict.
- **Owner thread:** unassigned

### `BL-12` — Production React `#418` hydration error on 6 IndyCar race pages (Cloudflare Email Obfuscation)

- **Goal:** Eliminate `Minified React error #418 (args[]=text)` on `www.pitlanetravel.com` for pages containing plaintext contact email addresses (`sonsio-grand-prix-2027-indycar-2027`, `111th-running-of-the-indianapolis-500-2027-indycar-2027`, `detroit-grand-prix-2027-indycar-2027`, `indy-at-world-wide-technology-raceway-2027-indycar-2027`, `milwaukee-mile-race-1-2027-indycar-2027`, `milwaukee-mile-race-2-2027-indycar-2027`).
- **Root cause (confirmed December 13):** Comparing no-JS SSR DOM vs hydrated DOM on `www.pitlanetravel.com/races/sonsio-grand-prix-2027-indycar-2027` showed Cloudflare Scrape Shield **Email Address Obfuscation** rewriting plaintext email text (`Contact: ada@brickyard.com.`) into `<a class="__cf_email__">[email protected]</a>` in the SSR HTML before React hydrates. The identical route on the `.vercel.app` preview (without Cloudflare in front) logged zero hydration or console errors.
- **Status:** `blocked-on-Richard` (Cloudflare dashboard / proxy settings are owner-only under the denylist).
- **Exact question for Richard:** **(A) Disable Cloudflare Scrape Shield → Email Address Obfuscation on `pitlanetravel.com` (recommended — stops Cloudflare mutating Next.js SSR HTML)**, or **(B) Keep Cloudflare Email Obfuscation on and approve a code PR that avoids/wraps plaintext email addresses in rendered prose**.
- **Owner thread:** `7e42e5b8`.

### `BL-13` — Newsletter Phase 1 stacked PRs (`#298`–`#307` + active `NL-05` worker)

- **Goal:** Review, reconcile stack overlaps, and merge the Newsletter Phase 1 PR stack (schema/migration `0012`, tokens/settings kill switch, double opt-in signup, confirmation page/email, preferences page + `/n/*` analytics exclusion, unsubscribe page + RFC 8058 one-click endpoint, weekly digest template, item collector cron, send gates, and leak scan). All public signup/sending stays gated off behind `NEWSLETTER_SIGNUP_ENABLED` / `NEWSLETTER_SENDING_ENABLED` and `[POSTAL ADDRESS PENDING]`.
- **Status:** `blocked-on-Richard` (schema, migrations, auth/user consent, transactional email, analytics suppression, and new `/n/*` routes are strictly owner-merge outside IndyCar/content merge rights; `NL-05` signup-form worker `54ebfa98` is still actively running).
- **Preview & rules verification (2026-12-14):**
  - **PR #307** (`/workspace/state/review/pitlane-lead/2026-12-14/pr-307/`): `/n/unsubscribe/test-token-check` renders cleanly at 1440px and 390px (200 OK, 1 `h1`, 0 overflow, 0 console/page/HTTP errors, `noindex, nofollow`, `no-referrer`, no canonical); `GET /n/u/test-token-check` returns `302` to `/n/unsubscribe/test-token-check` with `X-Robots-Tag: noindex, nofollow`.
  - **PR #305 & #306** (`/workspace/state/review/pitlane-lead/2026-12-14/pr-{305,306}/`): `/n/preferences/test-token-check` and `/n/confirm/test-token-check` return `404` while `NEWSLETTER_SIGNUP_ENABLED` is off; `/` and `/races` render cleanly at 1440px/390px with zero console/page/HTTP errors.
  - **Rules gate:** `#298` and `#303` return `RESULT PASS`; `#299`–`#302` and `#304`–`#307` hit only the expected `BLOCK PLACEHOLDER` on the intentional `[POSTAL ADDRESS PENDING]` fail-closed sentinel.
- **Four stack integration items surfaced before merging `#298`–`#307` together:**
  1. **Analytics banner on `#307` (`/n/unsubscribe/[token]`):** Because `#307` is stacked on `#300` without `#305`'s `lib/analytics/excluded-routes.ts`, the "Usage analytics" consent banner renders on `/n/unsubscribe/[token]`. Accepting analytics there before `#305` lands would transmit the tokenized URL. Merge `#305` (or its `/n/*` analytics exclusion) with or before `#307` and `#306`.
  2. **Overlapping `PublicShell` layouts across `#305`, `#306`, `#307`:** `#306` adds `app/n/layout.tsx`, while `#305` (`app/n/preferences/layout.tsx`) and `#307` (`app/n/unsubscribe/layout.tsx`) each add route-scoped `PublicShell` layouts. Reconcile before merging together so `/n/preferences` and `/n/unsubscribe` do not render nested headers/footers.
  3. **`List-Unsubscribe` endpoint mismatch (`#306` vs `#307`):** `#306` sets confirmation email `List-Unsubscribe` to `/n/unsubscribe/[token]` without `mailto:`, whereas `#307` implements RFC 8058 one-click `POST` at `/n/u/[token]` via `lib/newsletter/list-unsubscribe.ts`. Wire `#306` to `#307`'s helper during integration.
  4. **Two unresolved P2 review threads on `#301` (`lib/newsletter/gates/g2-live-page.ts`, inherited from `#299`):** (a) `EventScheduled` normalizes to `"scheduled"` rather than the DB's `"upcoming"`, causing Gate 2 and Gate 5 to disagree; (b) `weekend_start` reads `SportsEvent.startDate`, which `app/races/[id]/page.tsx` populates from `raceRow.date` rather than `weekend_start`.
- **Exact question for Richard:** **(A) Wait for `NL-05` to finish, then have the newsletter stack reconcile items 1–4 before owner merge in dependency order (`#298` -> `#300` -> `#299`/`#301`/`#302`/`#303`/`#304` -> `#305`/`#306`/`#307`)**, or **(B) Start merging base PRs `#298` and `#300` now and resolve items 1–4 on top of `main`**.
- **Owner thread:** newsletter campaign (`54ebfa98` active for `NL-05`).

---

## Live open PR snapshot (2026-12-14 05:26 UTC)

All 20 open PRs in `rickoslyder/PitLaneTravel` checked against GitHub on 2026-12-14 (`main` @ `c822e102`):

| PR | Branch | State | Behind `main` | Mergeability | CI | Backlog |
|---|---|---|---|---|---|---|
| [#284](https://github.com/rickoslyder/PitLaneTravel/pull/284) | `docs/lead-state` | open | 0 | `mergeable` | passing | rolling state PR |
| [#298](https://github.com/rickoslyder/PitLaneTravel/pull/298) | `nl/p1-01-schema` | open | 0 | `mergeable` | passing | `BL-13` (Newsletter P1 base schema) |
| [#299](https://github.com/rickoslyder/PitLaneTravel/pull/299) | `nl/p1-10-gates` | open | 0 | `mergeable` | passing | `BL-13` (Newsletter P1 send gates) |
| [#300](https://github.com/rickoslyder/PitLaneTravel/pull/300) | `nl/p1-02-tokens` | open | 0 | `mergeable` | passing | `BL-13` (Newsletter P1 tokens/settings) |
| [#301](https://github.com/rickoslyder/PitLaneTravel/pull/301) | `nl/p1-11-leak-scan` | open | 0 | `mergeable` | passing | `BL-13` (Newsletter P1 leak scan; 2 open P2s on `g2-live-page.ts`) |
| [#302](https://github.com/rickoslyder/PitLaneTravel/pull/302) | `nl/p1-03-signup` | open | 0 | `mergeable` | passing | `BL-13` (Newsletter P1 signup action) |
| [#303](https://github.com/rickoslyder/PitLaneTravel/pull/303) | `nl/p1-09-item-collector` | open | 0 | `mergeable` | passing | `BL-13` (Newsletter P1 item collector cron) |
| [#304](https://github.com/rickoslyder/PitLaneTravel/pull/304) | `nl/p1-08-digest-template` | open | 0 | `mergeable` | passing | `BL-13` (Newsletter P1 digest template) |
| [#305](https://github.com/rickoslyder/PitLaneTravel/pull/305) | `nl/p1-06-preferences` | open | 0 | `mergeable` | passing | `BL-13` (Newsletter P1 preferences + `/n/*` analytics exclusion) |
| [#306](https://github.com/rickoslyder/PitLaneTravel/pull/306) | `nl/p1-04-confirm` | open | 0 | `mergeable` | passing | `BL-13` (Newsletter P1 confirm page/email) |
| [#307](https://github.com/rickoslyder/PitLaneTravel/pull/307) | `nl/p1-07-unsubscribe` | open | 0 | `mergeable` | passing | `BL-13` (Newsletter P1 unsubscribe; preview-verified) |
| [#258](https://github.com/rickoslyder/PitLaneTravel/pull/258) | `cursor/licensed-track-maps-3e72` | open | 8 | `mergeable` | passing | `BL-03` / `BL-05` |
| [#283](https://github.com/rickoslyder/PitLaneTravel/pull/283) | `fix/polish-image-credits-title-home-h1` | open | 14 | `mergeable` | passing | `BL-06` / `BL-05` |
| [#223](https://github.com/rickoslyder/PitLaneTravel/pull/223) | `fix/races-hydration-418` | open | 18 | `conflicting` | passing (pre-#296 head) | `BL-04` / `BL-05` (superseded by `#296`) |
| [#282](https://github.com/rickoslyder/PitLaneTravel/pull/282) | `polish/guide-intro-width` | open | 20 | `mergeable` | passing (Vercel skipped) | `BL-01` / `BL-05` |
| [#261](https://github.com/rickoslyder/PitLaneTravel/pull/261) | `fix/brand-copy-pass` | open | 38 | `conflicting` | passing (stale head) | `BL-05` |
| [#232](https://github.com/rickoslyder/PitLaneTravel/pull/232) | `fix/account-tool-links-hydration` | open | 59 | `mergeable` | passing | `BL-05` |
| [#90](https://github.com/rickoslyder/PitLaneTravel/pull/90) | `cursor/rls-impact-analysis-f73b` | draft | 198 | `mergeable` | passing | `BL-05` |
| [#89](https://github.com/rickoslyder/PitLaneTravel/pull/89) | `fix/silverstone-becketts-facilities` | open | 198 | `mergeable` | passing | `BL-05` |
| [#88](https://github.com/rickoslyder/PitLaneTravel/pull/88) | `docs/plt-next-setup` | open | 198 | `mergeable` | passing | `BL-05` |

### Operational notes surfaced during live checks

- **Production Clerk warning (observed 2026-12-09):** `www.pitlanetravel.com` logs `"Clerk has been loaded with development keys"` in the browser console. Production env var changes are on the denylist — flag to Richard, do not change autonomously. The same warning appears on every Vercel preview (expected there).
- **Vercel Ignored Build Step (observed 2026-12-13):** Vercel reported `Canceled by Ignored Build Step` on the initial pushes of PRs `#282`, `#291`, `#292`, `#293`, `#295`, and on `#262`'s test-only commit (`a3ae94e6`). Subsequent real/merge/trigger pushes on `#291`, `#292`, `#262`, and `#293` deployed normally to Ready previews; `#295` merged to `main` (`7afdc39a`). `#282` remains on its initial skipped head; `#296` and `#298`–`#307` deployed Ready.
- **Shared checkouts carry unstaged deletions (observed 2026-12-13):** `/workspace/t3/PitLaneTravel` (on `main`) and `/workspace/t3/worktrees/feat-licensed-track-maps` both show six deleted-in-working-tree files (`app/admin/coverage/page.tsx`, `app/admin/coverage/_components/coverage-table.tsx`, `components/coverage/coverage-badge.tsx` + test, `components/coverage/freshness-note.tsx`, `components/coverage/public-coverage-wiring.test.ts`). Left untouched (never discard uncommitted edits in a shared checkout). Richard: **(A) these deletions are intended and should be committed as their own PR**, or **(B) they are leftovers and you will restore them**.
- **Local branch `feat/newsletter-p1-schema`:** leftover empty branch at `11b1a1ed` from an earlier failed worker; superseded by the active `nl/p1-*` PR stack (`#298`–`#307`, tracked in `BL-13`).
- **Machine memory:** this box has 16 GB with about 3 to 7 GB free. One `tsc` or `next build` at a time; workers were told to check `free -m` before heavy commands and to skip local `next build`. `npx vitest run --maxWorkers=2` needs `--minWorkers=1` on this repo's vitest 2.1.9.
- **Long stalls:** occasional tool calls still stall for ~1–2 hours with no repo changes during them. Check `date -u` before trusting relative timings.
- **Production React hydration `#418` (root-caused 2026-12-13 20:00 UTC):** tracked in `BL-12` above — caused by Cloudflare Scrape Shield Email Address Obfuscation mutating SSR HTML on pages containing plaintext `@` email addresses.
