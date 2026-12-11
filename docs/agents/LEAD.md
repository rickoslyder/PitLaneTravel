# Pit Lane Lead — Scheduled 3-Hour Runbook

Instructions for the scheduled **`Pit Lane lead`** run (every 3 hours). Any T3 agent on any machine executes this loop using only the repository docs and live GitHub/Vercel state.

## Hard rules

- Obey [`AGENTS.md`](../../AGENTS.md) in full — especially the **Denylist**, **Merge rights**, **Image rules**, **Quality bar**, and **Models** sections.
- **Never** perform any denylist action (irreversible deletion, DB drop/restore, auth/firewall/SSH/credential changes, public exposure, spending money, sending emails/messages or posting socially, force-push, `--no-verify`, closing others' PRs, production env var changes).
- **Never** write secrets, tokens, or credentials into repo files, PRs, logs, or reports.
- **Stop cleanly when nothing is actionable.** Do not invent busywork or make drive-by refactors.

## Run loop (execute in order)

### 1. Sync and read state

1. Pull latest refs without force (`git fetch origin` and fast-forward `main` or branch from `origin/main`). Never discard existing uncommitted edits in a shared checkout.
2. Read [`AGENTS.md`](../../AGENTS.md) and [`docs/agents/DECISIONS.md`](./DECISIONS.md) from `origin/main`.
3. Read [`docs/agents/BACKLOG.md`](./BACKLOG.md) and [`docs/agents/LEAD-LOG.md`](./LEAD-LOG.md) from the shared state branch **`origin/docs/lead-state`** whenever it exists and is ahead of `origin/main` (otherwise read from `origin/main`), so every machine sees in-flight ownership and prior run logs even before a state PR merges.
4. Check active T3 threads/workers so you respect the concurrency limit: **maximum 3 concurrent threads** (**2** if `npm ci` or `npm run build` is running on the same machine).

### 2. Tend in-flight PRs

1. Inspect all open PRs for CI status (`quality`, `build`, `dependency-audit`, `e2e`, GitGuardian), Vercel preview deployment state, merge conflicts, and review comments.
2. For any in-flight PR with **failing CI** or **merge conflicts** (and not already owned by an active worker):
   - Merge `origin/main` into the PR branch (never force-push) or fix the CI failure, verify locally with `npm run lint -- --max-warnings=0` and `npm run check`, and push once with Richard's git identity (no tool/model names or co-author trailers; never `--no-verify`).
3. Do not close stale or conflicting PRs — record recommendations and mark `blocked-on-Richard` instead.

### 3. Verify previews with screenshots

1. For every ready non-docs PR with green CI and a Ready Vercel deployment, capture **desktop (`1440px`) and mobile (`390px`)** screenshots of all materially changed routes on the Vercel preview.
2. Save screenshots and a short JSON/Markdown check summary under:
   ```text
   /workspace/state/review/pitlane-lead/<YYYY-MM-DD>/pr-<number>/
   ```
3. Visually inspect the screenshots against the quality bar in `AGENTS.md`: full-width visual hierarchy (no middle-third wall of text), no broken images or uncredited photos, no horizontal overflow, no console/hydration errors, US month-first dates, and spelled-out miles.
4. **If Vercel Authentication (`vercel.com/sso-api`) blocks preview access:** do not try to bypass it and do not mark the PR verified. Mark the backlog item `blocked-on-Richard` with the exact share-link / login options and skip merging that PR.

### 4. Merge only what merge rights allow

1. Check `AGENTS.md` (Merge rights) and `docs/agents/DECISIONS.md`:
   - **May merge:** IndyCar/content PRs, plus PRs explicitly pre-approved by Richard in `docs/agents/DECISIONS.md`, **only after** CI is green **and** 1440px/390px preview screenshots are saved and verified.
   - **Must stay open:** Design/layout PRs, auth/payment/schema/infra PRs, anything outside IndyCar/content, and any red or unverified PR. Never merge your own red PR.
2. When merging overlapping PRs, merge one at a time in dependency order and refresh the next PR against `origin/main` before evaluating it.

### 5. Pick top 1–2 actionable `todo` items

1. Scan `docs/agents/BACKLOG.md` from top to bottom and select the top **1–2 actionable `todo` items** (skip `blocked-on-Richard` items unless the blocker has cleared, and skip items already `in-progress` with an active owner thread).
2. Either:
   - **Execute directly** in a clean branch/worktree off `origin/main`, OR
   - **Start worker threads** (when available), staying within the **max 3 concurrent** limit and using the model table in `AGENTS.md` (direct `zai-coding-plan/glm-5.4`, `zai-coding-plan/glm-5.3-flash`, `deepseek/deepseek-flash`, `deepseek/deepseek-v4-pro`; Claude only on Mac mini, Aegis, or Dockerhost — never `rkb-mac`; never `openrouter/` copies).
3. Give every worker a self-contained brief: goal, branch off `origin/main`, exact scope, done criteria (`lint`, `check`, green CI, preview screenshots), denylist, Richard's git identity with no tool/model names, and output format. Record the worker thread ID in `BACKLOG.md`.
4. If an item hits a Richard-only decision, credential/preview gate, or denylist boundary, stop on that item and mark it `blocked-on-Richard` in `BACKLOG.md` with the **exact question and concrete options (A/B/C)**.

### 6. Update backlog and append 5-line run log

1. Update `docs/agents/BACKLOG.md` with any status changes, PR numbers/SHAs, owner threads, or newly surfaced blockers.
2. Append exactly one **5-line entry** to [`docs/agents/LEAD-LOG.md`](./LEAD-LOG.md):
   ```markdown
   ### YYYY-MM-DD HH:MM UTC — Pit Lane lead
   - Checked: <count of open PRs, CI/conflict summary>
   - Acted: <PRs fixed/merged, todo items started + worker thread IDs, or "none">
   - Verified: </workspace/state/review/pitlane-lead/<date>/... or "none (blocked/docs-only)">
   - Blocked / Next: <blocked-on-Richard item + exact ask, next top todo, or "nothing actionable — stopped">
   ```
3. Persist updates to `docs/agents/BACKLOG.md` and `docs/agents/LEAD-LOG.md` on the canonical shared docs branch **`docs/lead-state`** (create from `origin/main` if absent, or fast-forward / merge `origin/main` into `origin/docs/lead-state` before committing — never force-push and never push directly to `main`), then push `origin/docs/lead-state` so the next run on any machine reads the updated state in Step 1. Keep one rolling small docs PR open from `docs/lead-state` into `main` (or open a small PR per update) so state lands cleanly on `main`.
4. If nothing was actionable across steps 2–5, still append the 5-line log entry on `docs/lead-state` and push it (without opening duplicate PRs) and stop.

### 7. Final report

Report concisely per `AGENTS.md`: lead with the outcome in two sentences, list PR URLs, CI status, screenshot directory path, and end with **What needs my attention?** or **Nothing requires your attention.**
