# Newsletter dry-run harness

`scripts/newsletter-dry-run.ts` exercises three consecutive weekly runs of the PitLane Travel newsletter pipeline completely offline using in-memory fakes. Each run diffs before/after fixture snapshots through the real item collector (`collectNewsletterItems` in `lib/newsletter/collect-items.ts`), promotes or holds each candidate through gate 7 (confidence) and gate 1 (fresh official and secondary sources), and runs the weekly orchestrator (`lib/newsletter/run-weekly-issue.ts`) through all eight send gates against fixture fetch, race, ticket, and grandstand lookups. It writes rendered emails, gate reports, leak-scan outputs, and a pass/fail summary to a local output directory without touching any database or sending any email.

## Safety guards

- The script does not import the database client or the Resend client.
- It refuses to start if `DATABASE_URL` or `RESEND_API_KEY` is set in the environment.
- It uses a transport that throws if ever invoked; all three dry runs must complete with `0` transport calls.
- All fixture subscribers and source URLs use reserved `example.test` domains covering every subscriber status (`active`, `pending`, `unsubscribed`, `bounced`, `complained`, `suppressed`) and varied series, circuit, and change-type preferences.
- Output directories are written outside the repository and must never be committed.

## Collector-backed flow

For each of the three Thursdays (`weekly-2026-12-17`, `weekly-2026-12-24`, `weekly-2026-12-31`):

1. `collectNewsletterItems` diffs the week's `before` and `after` race, ticket, and circuit grandstand snapshots, emitting real `race_status`, `date`, `ticket_status`, and `grandstands` candidates across all five series (`f1`, `motogp`, `wec`, `indycar`, `formula-e`).
2. Each candidate is checked by gate 7 (`checkConfidence`) and gate 1 (`checkSourceFresh`) against fixture `example.test` sources. High-confidence candidates with fresh sources are promoted to `verified`; medium- and low-confidence candidates (such as a date move or cancellation missing a secondary source, or an on-sale change with no official source URL) are marked `held` with their reason and excluded from the issue.
3. `runWeeklyIssue` builds the weekly issue from the `verified` collector items and evaluates all eight send gates using the `after` snapshot for gate 2 (live-page JSON-LD) and gate 5 (race, ticket, and grandstand lookups).

## Running the harness

Unset `DATABASE_URL` and `RESEND_API_KEY` if they are present in your shell, then run:

```bash
env -u DATABASE_URL -u RESEND_API_KEY npx tsx scripts/newsletter-dry-run.ts
```

By default, output is written to `<os-tmpdir>/newsletter-dry-runs`. Pass `--out <dir>` to choose another directory:

```bash
env -u DATABASE_URL -u RESEND_API_KEY npx tsx scripts/newsletter-dry-run.ts --out /tmp/newsletter-dry-runs
```

The command exits with code `0` when every run passes all checks and non-zero if any unexpected check fails.

## Generated files

- `<out>/summary.json` and `<out>/summary.md`: one row per run (`weekly-2026-12-17`, `weekly-2026-12-24`, `weekly-2026-12-31`) with `PASS` or `FAIL` for each check, separating expected dry-run gate failures from unexpected failures. Each run's detail block reports items collected, items held and why, items in the issue, and confirms that every issue item came from collector output.
- `<out>/run-1/`, `<out>/run-2/`, `<out>/run-3/`:
  - `digest.html` and `digest.txt`: rendered weekly digest output.
  - `subject.txt`, `preview.txt`, and `metadata.json`: envelope fields, collector counts (`itemsCollected`, `itemsHeld`, `itemsInIssue`, `allIssueItemsFromCollector`), sample `List-Unsubscribe` headers, and per-check outcomes.
  - `gate-report.json`: every evaluated gate (`passed`, `expectedDryRunFailures`, `unexpectedFailures`).
  - `leak-scan.json`: leak-scan results across subject, preheader, HTML, plain text, image alt text, and link URLs.
  - `recipients.json`: total, eligible, excluded, and per-subscriber slice counts.
  - `settings-counter.json`: `dry_run_issues_remaining` before and after the run (`3 -> 2 -> 1 -> 0`).

## Expected vs unexpected gate failures

During a dry run, only one send-readiness gate fails by design and is reported under `expectedDryRunFailures`:

1. `g8_kill_switch`: `sending_enabled` is `false` and `NEWSLETTER_SENDING_ENABLED` is unset.

Gate 6 (`g6_footer`) passes because the configured postal address (`NEWSLETTER_POSTAL_ADDRESS` in `config/newsletter.ts`) is populated in the footer. Any content gate failure (`g1_source_fresh`, `g2_live_page`, `g3_links`, `g4_leak_scan`, `g5_database_match`, `g6_footer`, `g7_confidence`), any non-collector item, or missing hold-path exercise is reported under `unexpectedFailures` / check failures and causes a non-zero exit code.

## Automated test coverage

Run the harness Vitest suite (which also verifies a fourth collector-backed run with sending enabled through the canary send and due-canary resumption path against an in-memory fake transport):

```bash
npx vitest run scripts/newsletter-dry-run.test.ts
```
