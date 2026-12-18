# Pit Lane Agent Decisions

Dated owner decisions governing autonomous T3 execution, quality bar, model policy, and merge rights for Pit Lane Travel. Newest first.

Historical architecture, payment, hosting, and partner decisions remain in the root [`DECISIONS.md`](../../DECISIONS.md).

---

## 2026-12-15 — NASCAR Cup Series is the sixth series

- **Approved by:** Richard Bankole (2026-12-15, "go to all").
- **Decision:**
  - NASCAR Cup Series is added as the sixth series, after F1, MotoGP, IndyCar, WEC and Formula E in the config. The "No 6th series" boundary now reads "No 7th series".
  - Series slug `nascar`; race slugs end `-nascar-2027`. The 36 points races are rounds 1 to 36 in date order; the Clash is round 37 and the All-Star Race is round 38. The Duels belong to the Daytona 500 weekend and have no page.
  - Every NASCAR fact comes from NASCAR's own schedule and track feeds or the venue's own pages, stored with its address and a `yyyy-MM-dd` check date in `data/nascar/`. A missing fact reads "Not announced yet (checked <date>)".
  - The series row is written to the database by the series seed after review, never by an agent on production. Until then `/series/nascar` renders from the config.

---

## 2026-12-11 — In-repo agent context, backlog, and 3-hour lead loop

- **Approved by:** Richard Bankole (seeded 2026-12-11).
- **Decision:** Encode standing Pit Lane Travel rules in `AGENTS.md` (with `CLAUDE.md` pointing to it), maintain a live prioritized queue in `docs/agents/BACKLOG.md`, and run a scheduled 3-hour `Pit Lane lead` loop (`docs/agents/LEAD.md` / `docs/agents/LEAD-LOG.md`) so any T3 agent on any machine can continue work with no outside briefing.

## 2026-12-11 — Merge rights: IndyCar/content PRs vs design/other PRs

- **Approved by:** Richard Bankole (autonomy seed, 2026-12-11).
- **Decision:**
  - **Lead may merge:** IndyCar and content PRs **only once** all CI checks are green **and** 1440px desktop + 390px mobile Vercel preview screenshots have been checked.
  - **Leave open for Richard** (or Grawk with Richard's explicit yes): design/layout PRs (including PR #280), auth/payment/schema/infra PRs, and anything outside IndyCar/content.
  - **Hard stops:** Never merge your own red PR; never close others' PRs without Richard's explicit yes.

## 2026-12-09 — Conditional merge approval for PRs #276, #275, #271, and #255

- **Approved by:** Richard Bankole (captured in 2026-12-11 autonomy seed).
- **Decision:** PRs [#276](https://github.com/rickoslyder/PitLaneTravel/pull/276), [#275](https://github.com/rickoslyder/PitLaneTravel/pull/275), [#271](https://github.com/rickoslyder/PitLaneTravel/pull/271), and [#255](https://github.com/rickoslyder/PitLaneTravel/pull/255) are approved to merge **after** a Vercel preview check passes with 1440px/390px screenshots and green CI.
- **Current status (2026-12-11):** All four PRs are open, `mergeable`, and CI-green, but preview capture is blocked on Vercel Authentication (`vercel.com/sso-api`). Tracked under `BL-02` in [`BACKLOG.md`](./BACKLOG.md).

## 2026-12-09 — Stale-PR triage only; no autonomous closing

- **Scope:** PRs #261, #262, #232, #223, #88, #89, and #90.
- **Decision:** Triage recommendations are recorded in `/workspace/state/review/pitlane-stale-pr-triage-20261209.md`, and no PR is closed without Richard's explicit yes (closing others' PRs is on the denylist). Tracked under `BL-04` and `BL-05`.

## 2026-12-07 — Free image sources first; parallel execution

- **Approved by:** Richard Bankole (repeated owner correction, 2026-12-07).
- **Decision:**
  - Exhaust all free, usable-licence photo sources (Wikimedia Commons, Openverse, Flickr CC, Unsplash, Pixabay, Pexels, public-domain archives, official press kits) before proposing rights-holder outreach. Emailing rights-holders is the absolute last resort and requires Richard.
  - Every photo must depict the actual venue, have a verified licence on its file page, never be reused across races/circuits, and be credited on `/image-credits`.
  - Run work in parallel (up to 3 concurrent T3 threads) instead of pacing in human weeks.

## 2026-11-29 — Visual design bar & no fast fixes

- **Approved by:** Richard Bankole (2026-11-29).
- **Decision:**
  - Content pages, guides, and hubs must have real visual design (full-width layouts, cards, at-a-glance facts, imagery, maps/pickers, tables, clear hierarchy). Walls of text in the middle third fail review even when copy is accurate; fix shared templates rather than page by page.
  - Missing, thin, or placeholder content must be built end-to-end (research → draft → design → ship). Hiding or deleting is allowed only as a temporary holding state while the real build is scheduled and tracked, and is never reported as "fixed".

## 2026-11-28 — Direct model providers only; no launch-date deferral

- **Approved by:** Richard Bankole (2026-11-28).
- **Decision:**
  - Always use direct provider connections (`zai-coding-plan/glm-5.4`, `zai-coding-plan/glm-5.3-flash`, `deepseek/deepseek-flash`, `deepseek/deepseek-v4-pro`), never `openrouter/` copies and never free fallback models (`opencode/big-pickle`) for shipped work. Claude runs only on Mac mini, Aegis, or Dockerhost — never `rkb-mac`.
  - The Dec 8 launch date was dropped; do not defer reversible improvements on pre-launch grounds.

## 2026-11-16 — No fake caution & zero internal references in public copy

- **Approved by:** Richard Bankole (2026-11-16).
- **Decision:**
  - Because the site has no users yet, make reversible improvements immediately; raise caution only for credentials, money, irreversible data loss, legal exposure, or real users affected.
  - Public copy must cite only public official sources and never contain agent/bot/tool names, internal claim/audit IDs, or `/workspace` paths (enforced in CI by `lib/public-content-hygiene.ts` and `tests/e2e/content-hygiene.spec.ts`).

## 2026-10-31 — Denylist and standing commercial guardrails

- **Approved by:** Richard Bankole (2026-10-31; reinforced across all T3 handoffs).
- **Decision:** Irreversible deletion, DB restore/drop, auth/firewall/SSH/credential changes, public service exposure, spending money, sending emails/messages/social posts, force-pushing `main`, `--no-verify`, closing others' PRs, and production env var changes require Richard's explicit yes across all models and machines. Money-moving flags (`FLIGHTS_BOOKING_ENABLED`, `RECONCILE_AUTO_REFUND`) stay off.
