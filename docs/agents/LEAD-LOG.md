# Pit Lane Lead Log

Append-only 5-line run log written by the scheduled 3-hour `Pit Lane lead` loop (see [`LEAD.md`](./LEAD.md)). Newest entries at the bottom.

<!-- Entry format (strictly 5 lines per run):
### YYYY-MM-DD HH:MM UTC — Pit Lane lead
- Checked: <open PRs, CI/conflict summary>
- Acted: <fixes, merges, todo items started + worker thread IDs, or "none">
- Verified: </workspace/state/review/pitlane-lead/<date>/... or "none (blocked/docs-only)">
- Blocked / Next: <blocked-on-Richard item + exact ask, next top todo, or "nothing actionable — stopped">
-->

### 2026-12-13 04:49 UTC — Pit Lane lead
- Checked: 15 open PRs at start (10 open at end); resolved conflicts on #255, #271, #277, #278, #223, #262; #282 clean (design PR left for Richard); #258 conflicting (18 files, touches flights API).
- Acted: Merged #279, #269, #255, #271 (filled official Chang View/Price + empty-column guard via worker c0705784), #278, #277; refreshed #223 and #262 (ready via worker 4cf5f77c); opened BL-06 PR #283.
- Verified: /workspace/state/review/pitlane-lead/2026-12-13/pr-{279,269,255,271,278,277,283}/ (1440px + 390px Vercel previews + source-page licence & visual checks on all added photos).
- Blocked / Next: Blocked-on-Richard: merge #282/#283, BL-05 stale PR decisions (#261/#90/#232/#223/#88/#89), and Vercel Ignored Build Step blocking #262 preview; next todo: refresh #258 (drop flights API edit), then BL-07/BL-09.

### 2026-12-13 15:08 UTC — Pit Lane lead
- Checked: 12 open PRs at start (11 at end); #287 CI green; #258 conflicting in 30 files; #223 and #232 previews clean; #261 still conflicting; #262 and #282 still skipped by Vercel's Ignored Build Step; #283 unchanged.
- Acted: Reviewed #287 at 1440px/390px (Richard merged it at 09:33 UTC); refreshed #258 via worker lead-20261213-0922-pr258-refresh (flights-API edit dropped, Codex P2 fixed) and fixed three review findings on it; audited BL-09 (done); finished BL-07 research and started a two-photo IndyCar PR via worker lead-20261213-1432-bl07-wiring; no lead merges this run.
- Verified: /workspace/state/review/pitlane-lead/2026-12-13/pr-{287,223,232,258}/, bl-09/, bl-07-research/, prod-baseline/ (1440px + 390px Vercel previews, hydration checks, Commons licence checks, rules-check PASS on #258).
- Blocked / Next: Blocked-on-Richard: merge #258 (green and preview-verified, but it changes shared templates), #282, #283, #232, #223, #88, #89, close #261/#90, clear the #262 preview skip, and BL-07 Madring/Lusail Formula 1 photography (no free-licensed photo exists: approve outreach, press-kit permission, or keep stand-ins). Next todo: verify and merge the BL-07 IndyCar photo PR when its worker reports, then BL-08.

### 2026-12-13 17:58 UTC — Pit Lane lead
- Checked: 11 open PRs on main (0b3443fc), all CI green (#284 now passing); #261 still conflicting; #262 and #282 still Vercel Ignored Build Step; #258/#283/#223/#232/#88/#89/#90 unchanged (all owner-decision PRs); BL-07 worker lead-20261213-1432-bl07-wiring still wrapping up.
- Acted: Completed full page-by-page live + codebase audit of all 18 rounds / 17 2027 IndyCar race pages and 17 circuit hubs for BL-08; started BL-08 worker lead-20261213-1756-bl08-venues (branch lead/bl-08-indycar-venue-gaps) to fix missing Portland/Markham weekend overlays, blank Getting There right columns on Kansas and IMS Road Course, missing airports/stay areas on Phoenix/Arlington/Barber, and empty map figcaptions; deferred BL-11 until #258/#283 merge to avoid 3-way conflict on image-credits/page.tsx; no merges this run.
- Verified: /workspace/state/review/pitlane-lead/2026-12-13/bl-08-audit/ (1440px + 390px live check across all 18 IndyCar race pages and 17 circuit hubs; also logged React #418 hydration error on 6 IndyCar race pages).
- Blocked / Next: Blocked-on-Richard unchanged (BL-05 merges/closes for #258, #282, #283, #262 preview skip, #223, #232, #88, #89, #261/#90, plus BL-07 Madring/Lusail photo decision). Next: review, preview-verify, and merge the BL-07 and BL-08 IndyCar PRs once their workers finish, then investigate the 6-race React #418 hydration error and pick up BL-11 after #258/#283 land.

### 2026-12-13 20:28 UTC — Pit Lane lead
- Checked: 12 open PRs at start (11 at end on main b59391e5); all CI green; #293 (auth/security) opened and marked ready (Richard-only merge); #261 still conflicting; #282 still Vercel Ignored Build Step; #258/#283/#223/#232/#88/#89/#90 unchanged.
- Acted: Reviewed, tightened St. Petersburg desktop crop + AirCal livery caption, preview-verified, and merged BL-07 PR #291 (e1a47e7b); refreshed against main, aligned Barber Atlanta airport name, preview-verified, and merged BL-08 PR #292 (23589dc9); refreshed against main (clearing Vercel Ignored Build Step), verified all 7 source file pages + previews, and merged PR #262 (b59391e5); root-caused the 6-race production React #418 hydration error to Cloudflare Email Address Obfuscation rewriting plaintext emails in SSR HTML (added BL-12).
- Verified: /workspace/state/review/pitlane-lead/2026-12-13/pr-{291,292,262}/ (1440px + 390px Vercel previews, Wikimedia Commons/Flickr source-page licence checks, rules-check PASS on all three).
- Blocked / Next: Blocked-on-Richard: BL-05 merges/closes (#293, #258, #282, #283, #223, #232, #88, #89, close #261/#90), BL-07 Madring/Lusail F1 photography, and BL-12 Cloudflare Email Address Obfuscation on pitlanetravel.com; BL-11 waits on #258/#283 — nothing actionable remains, stopped.

### 2026-12-13 20:44 UTC — Pit Lane lead
- Checked: 11 open PRs on main (15631c17); #293 preview-verified and merged to main by owner; #295 (auth follow-ups) opened with CI pending and Vercel Ignored Build Step; #284/#258/#283/#223/#282/#232/#89/#88/#90 passing; #261 still conflicting.
- Acted: Preview-verified PR #293 (d54338f4) at 1440px/390px and live API guards before merge, ran pitlane-rules-check on #293 and #295 (both PASS), synced docs/lead-state with origin/main (15631c17), and updated BACKLOG.md; no lead merges (no eligible IndyCar/content PRs open).
- Verified: /workspace/state/review/pitlane-lead/2026-12-13/pr-293/ (1440px + 390px Vercel previews across /, /races, /races/monaco-grand-prix-2027-f1-2027, /flights, /plan + live unauthenticated API guard checks; rules-check PASS on #293 and #295).
- Blocked / Next: Blocked-on-Richard: BL-05 merges/closes (#295, #258, #282, #283, #223, #232, #88, #89, close #261/#90), BL-07 Madring/Lusail F1 photography, and BL-12 Cloudflare Email Address Obfuscation on pitlanetravel.com; BL-11 waits on #258/#283 — nothing actionable remains, stopped.

### 2026-12-13 23:05 UTC — Pit Lane lead
- Checked: 11 open PRs on main (7afdc39a after #295 merged); #296 (perf/cache-public-reads) has e2e failing (other checks + Vercel Ready passing) and is actively owned by worker thread efe82c22; #284/#258/#283/#223/#282/#232/#89/#88/#90 passing; #261 conflicting.
- Acted: Synced docs/lead-state with origin/main (7afdc39a), updated BACKLOG.md for #295 merge and #296 in-flight status, and appended run log; no lead merges or new workers (no eligible IndyCar/content PRs or unblocked todo items).
- Verified: none (docs-only state sync; all ready non-docs PRs #258/#283/#223/#232 already preview-verified on 2026-12-13, #282 Vercel skipped, #296 still failing e2e under active worker efe82c22).
- Blocked / Next: Blocked-on-Richard: BL-05 merges/closes (#258, #282, #283, #223, #232, #88, #89, close #261/#90; #296 once green), BL-07 Madring/Lusail F1 photography, and BL-12 Cloudflare Email Address Obfuscation on pitlanetravel.com; BL-11 waits on #258/#283 — nothing actionable, stopped.

### 2026-12-14 02:23 UTC — Pit Lane lead
- Checked: 10 open PRs on main (c822e102 after #296 and #297 merged); all 10 passing CI on their current heads; #223 now conflicting with #296 on app/layout.tsx (requires headerless root layout for ISR) and #261 still conflicting in 59 files; #282 still Vercel skipped; #284/#258/#283/#232/#89/#88/#90 clean.
- Acted: Synced docs/lead-state with origin/main (c822e102), updated BACKLOG.md for #296/#297 merges and #223 conflict/superseded recommendation, and appended run log; no lead merges or new workers (no eligible IndyCar/content PRs or unblocked todo items).
- Verified: none (docs-only state sync; ready non-docs PRs #258/#283/#232 already preview-verified on 2026-12-13, #282 Vercel skipped, #223 conflicting/superseded by #296).
- Blocked / Next: Blocked-on-Richard: BL-05 merges/closes (#258, #282, #283, #232, #88, #89; close #223/#261/#90), BL-07 Madring/Lusail F1 photography, and BL-12 Cloudflare Email Address Obfuscation on pitlanetravel.com; BL-11 waits on #258/#283 — nothing actionable, stopped.

### 2026-12-14 05:26 UTC — Pit Lane lead
- Checked: 20 open PRs on main (c822e102); 10 existing PRs unchanged (#223/#261 conflicting, #282 Vercel skipped) plus 10 new stacked Newsletter Phase 1 PRs (#298–#307, all 0 behind main, mergeable, CI green, Vercel Ready; NL-05 thread 54ebfa98 actively running).
- Acted: Preview-verified #307 (/n/unsubscribe/[token] + /n/u/[token] 302), #305, and #306 at 1440px/390px; ran pitlane-rules-check across #298–#307; recorded 4 newsletter stack integration items (analytics banner on #307 without #305, overlapping /n layouts across #305/#306/#307, List-Unsubscribe URL mismatch #306 vs #307, 2 unresolved review findings on #301 g2-live-page.ts); updated BACKLOG.md and LEAD-LOG.md on docs/lead-state; no lead merges (no eligible IndyCar/content PRs).
- Verified: /workspace/state/review/pitlane-lead/2026-12-14/pr-{307,305,306}/ (1440px + 390px Vercel previews + HTTP/header checks; pitlane-rules-check PASS on #298/#303 and intentional [POSTAL ADDRESS PENDING] sentinel only on #299–#302/#304–#307).
- Blocked / Next: Blocked-on-Richard: BL-05 merges/closes (#258, #282, #283, #232, #88, #89; close #223/#261/#90), BL-13 Newsletter Phase 1 owner review/integration (#298–#307), BL-07 Madring/Lusail F1 photography, and BL-12 Cloudflare Email Address Obfuscation; BL-11 waits on #258/#283 — nothing actionable, stopped.

### 2026-12-14 08:33 UTC — Pit Lane lead
- Checked: 28 open PRs on main (a60da5ad after #309 and #314 merged), all 28 CI green; 10 existing PRs unchanged (#223/#261 conflicting, #282 Vercel skipped), 15 Newsletter Phase 1 PRs (#298–#308/#310/#313/#315/#316, NL-16 thread 8e653406 running; #313/#315 Vercel skipped), and 3 new draft gap-fill PRs (#311/#312/#317, all Vercel skipped).
- Acted: Preview-verified ready Vercel deployments #310, #308, and #316 at 1440px/390px + HTTP probes (confirmed live double navbar/footer on /n/unsubscribe/[token] in #308/#316 from nested PublicShell layouts, /admin/newsletter 307 guard on #316, and /newsletter 404 on #310); ran pitlane-rules-check across #308/#310–#313/#315–#317; synced docs/lead-state with origin/main (a60da5ad) and updated BACKLOG.md (added BL-14 for #311/#312/#317 and expanded BL-13); no lead merges (no eligible ready IndyCar/content PRs).
- Verified: /workspace/state/review/pitlane-lead/2026-12-14/pr-{310,308,316}/ (1440px + 390px Vercel previews + HTTP checks; rules-check PASS on #311/#312/#317 and intentional [POSTAL ADDRESS PENDING] sentinel only on #308/#310/#313/#315/#316).
- Blocked / Next: Blocked-on-Richard: BL-05 merges/closes (#258, #282, #283, #232, #88, #89; close #223/#261/#90), BL-13 Newsletter Phase 1 reconciliation/merge (live nested PublicShell on #308/#316 + P1/P2 review findings), BL-14 draft gap-fill PRs (#311/#312 photo-reuse P1, #317 Monumental 12A/12B P2 & photo checks), BL-07 Madring/Lusail F1 photography, and BL-12 Cloudflare Email Obfuscation; BL-11 waits on #258/#283/#317 — nothing actionable, stopped.

### 2026-12-14 11:44 UTC — Pit Lane lead
- Checked: 31 open PRs on main (51dfcb36 after #319 and #322 merged), all 31 CI green; 10 existing PRs unchanged (#223/#261 conflicting, #282 Vercel skipped), 17 Newsletter Phase 1 PRs (#298–#308/#310/#313/#315/#316/#318/#321; worker 1a020675 actively updating #321), 3 draft gap-fill PRs (#311/#312 now conflicting in lib/race-page-overrides.ts after #319; #317 mergeable; all Vercel skipped), and new F1 support-series PR #320 (clean, Vercel Ready).
- Acted: Preview-verified #318, #321, and #320 at 1440px/390px + HTTP/sitemap probes (confirmed nested PublicShell double navbar/footer fixed live on #318/#321, /api/cron/newsletter-resume fails closed 503 on #321, #320 race-page card renders cleanly with a mobile sticky-column width note on /f1-support-races); ran pitlane-rules-check on #318/#320/#321; verified two remaining pre-merge newsletter items on #321 (maintenance.ts delete cascade vs nl_consents trigger, confirmation-email.ts List-Unsubscribe URL); synced docs/lead-state with origin/main (51dfcb36) and updated BACKLOG.md (added BL-15); no lead merges (no eligible ready IndyCar/content PRs).
- Verified: /workspace/state/review/pitlane-lead/2026-12-14/pr-{318,320,321}/ (1440px + 390px Vercel previews + HTTP/sitemap checks; pitlane-rules-check PASS on #320 and intentional [POSTAL ADDRESS PENDING] sentinel only on #318/#321).
- Blocked / Next: Blocked-on-Richard: BL-05 merges/closes (#258, #282, #283, #232, #88, #89; close #223/#261/#90), BL-13 Newsletter Phase 1 (#321 once worker 1a020675 finishes + maintenance.ts trigger / confirmation-email.ts List-Unsubscribe notes), BL-14 drafts (#311/#312 conflict + photo-reuse P1; #317 Monumental 12A/12B P2 & photos), BL-15 (#320 F1 support-series merge + mobile matrix column note), BL-07 Madring/Lusail F1 photos, and BL-12 Cloudflare Email Obfuscation; BL-11 waits on #258/#283/#317 — nothing actionable, stopped.

### 2026-12-14 16:06 UTC — Pit Lane lead
- Checked: 17 open PRs on main (4dd5267c after #321 merged and the 17 superseded newsletter layer PRs closed); GitHub CI green on 16 (#320 e2e red on a runner packages.microsoft.com 403 that broke the Playwright browser install); Vercel deployments failed on #320 and #323; #223/#261/#311/#312 conflicting.
- Acted: Opened #325 (confirmation email RFC 8058 one-click List-Unsubscribe, a follow-up to #321; CI green, rules-check PASS) for owner merge; left lead review notes on #320, #323, and #324; could not re-run #320 e2e or redeploy Vercel (token lacks actions:write, Vercel CLI logged out); updated BACKLOG.md (BL-13 done, BL-14/BL-15 refreshed, new BL-16/BL-17/BL-18); no lead merges (no eligible ready IndyCar/content PRs).
- Verified: none this run (#325 has no Vercel preview — Ignored Build Step — and changes no rendered route; covered by lint, type-check, and the full unit suite, 3,319 passed; #320's new head 455a5989 has no preview because its Vercel deployment failed).
- Blocked / Next: Blocked-on-Richard: BL-16 pending-subscriber expiry vs append-only nl_consents (A/B/C) + merge #325, BL-17 #324 (two review notes), BL-18 #323 (redeploy + P2), BL-15 #320 (e2e re-run + redeploy + fresh preview check), BL-05 merges/closes, BL-14 drafts, BL-07 Madring/Lusail photos, BL-12 Cloudflare Email Obfuscation; BL-11 still waits on #258/#283/#317 — nothing else actionable, stopped.

### 2026-12-14 18:12 UTC — Pit Lane lead
- Checked: 18 open PRs on main (4dd5267c); #324 moved to a7ebee47 and both lead review notes are resolved; #320 still has `e2e` red (runner 403) and a failed Vercel deployment, but its previous commit aeeff57b has a Ready preview that the branch alias serves; #323 Vercel failed; #223/#261/#311/#312 conflicting; no worker thread active.
- Acted: Preview-verified the whole PR diff of #320 on the aeeff57b deployment (phone matrix fix confirmed) and left a follow-up comment on the PR; re-checked #324's new head (rules-check PASS); traced the "Invalid time value" line in the #320 build log to `lib/public-cache.ts` and opened #326 (2 files, 2 tests) for owner merge; no worker threads; no lead merges (no eligible ready IndyCar/content PRs).
- Verified: /workspace/state/review/pitlane-lead/2026-12-14/pr-320/head-aeeff57b/ (1440px + 390px on 8 routes, matrix also at 360px; 0 console errors, 0 failed requests, 0 hydration errors); production checks for BL-12 (Cloudflare email rewrite still present) and BL-19 (72 hubs listed, all indexable).
- Blocked / Next: Blocked-on-Richard: BL-19 merge #326 and find the odd timestamp row, BL-17 #324 (A/B), BL-15 #320 (re-run `e2e`, then merge), BL-16 (#325 merge; expiry A/B/C), BL-18 #323, BL-05 merges/closes, BL-14 drafts, BL-07 Madring/Lusail photos, BL-12 Cloudflare; BL-11 still waits on #258/#283/#317 — nothing else actionable, stopped.
