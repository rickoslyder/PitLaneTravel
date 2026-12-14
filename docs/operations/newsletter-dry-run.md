# Newsletter dry-run harness

`scripts/newsletter-dry-run.ts` exercises three consecutive weekly runs of the PitLane Travel newsletter orchestrator (`lib/newsletter/run-weekly-issue.ts`) completely offline using in-memory fakes. It writes rendered emails, gate reports, leak-scan outputs, and a pass/fail summary to a local output directory without touching any database or sending any email.

## Safety guards

- The script does not import the database client or the Resend client.
- It refuses to start if `DATABASE_URL` or `RESEND_API_KEY` is set in the environment.
- It uses a transport that throws if ever invoked; all three dry runs must complete with `0` transport calls.
- All fixture subscribers use reserved `example.test` addresses covering every status (`active`, `pending`, `unsubscribed`, `bounced`, `complained`, `suppressed`) and varied series, circuit, and change-type preferences.
- Output directories are written outside the repository and must never be committed.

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

- `<out>/summary.json` and `<out>/summary.md`: one row per run (`weekly-2026-12-17`, `weekly-2026-12-24`, `weekly-2026-12-31`) with `PASS` or `FAIL` for each check, separating expected dry-run gate failures from unexpected failures.
- `<out>/run-1/`, `<out>/run-2/`, `<out>/run-3/`:
  - `digest.html` and `digest.txt`: rendered weekly digest output.
  - `subject.txt`, `preview.txt`, and `metadata.json`: envelope fields, sample `List-Unsubscribe` headers, and per-check outcomes.
  - `gate-report.json`: every evaluated gate (`passed`, `expectedDryRunFailures`, `unexpectedFailures`).
  - `leak-scan.json`: leak-scan results across subject, preheader, HTML, plain text, image alt text, and link URLs.
  - `recipients.json`: total, eligible, excluded, and per-subscriber slice counts.
  - `settings-counter.json`: `dry_run_issues_remaining` before and after the run (`3 -> 2 -> 1 -> 0`).

## Expected vs unexpected gate failures

During a dry run, two send-readiness gates fail by design and are reported under `expectedDryRunFailures`:

1. `g6_footer`: the postal address is still `[POSTAL ADDRESS PENDING]`.
2. `g8_kill_switch`: `sending_enabled` is `false` and `NEWSLETTER_SENDING_ENABLED` is unset.

Any content gate failure (`g1_source_fresh`, `g2_live_page`, `g3_links`, `g4_leak_scan`, `g5_database_match`, `g7_confidence`) or any other footer failure is reported under `unexpectedFailures` and causes a non-zero exit code.

## Automated test coverage

Run the harness Vitest suite (which also verifies a fourth run with sending enabled and a fake postal address through the canary path against an in-memory fake transport):

```bash
npx vitest run scripts/newsletter-dry-run.test.ts
```
