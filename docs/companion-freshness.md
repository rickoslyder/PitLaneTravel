# Companion freshness checks

`lib/companion/freshness-checks.ts` builds one structured report with four sections and marks every item that needs a human. It reads repo records, the `race_weather` and `currency_rates` cache tables (read-only) and official links. It never sends email, pushes notifications or messages, writes to the database, or calls third-party analytics.

## Policy (`FRESHNESS_POLICY`)

All thresholds live in one object in `lib/companion/freshness-checks.ts`.

| Setting                          | Value | Meaning                                                                                                                           |
| -------------------------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------- |
| `reviewWindowDays`               | 30    | Companion records past `review_by` are overdue; those due within this many days are expiring soon. Shared with `companion:stale`. |
| `ticketCheckedMaxAgeDays`        | 30    | A ticket-status row whose `checkedOn` is more than 30 days before today needs a recheck.                                          |
| `raceDayWindowDays`              | 14    | An upcoming race on the companion calendar whose race day (`end`) is 14 days or fewer away gets a ticket-status check task.       |
| `links.maxUrlsPerRun`            | 20    | At most 20 unique official URLs are fetched per run. Selection rotates by day so every URL is covered over several days.          |
| `links.concurrency`              | 4     | At most 4 link requests in flight at once.                                                                                        |
| `links.timeoutMs`                | 5000  | Per-request timeout for the HEAD and GET attempts.                                                                                |
| `cache.weatherStaleAfterHours`   | 36    | Weather cache rows older than 36 hours are stale (one missed daily run).                                                          |
| `cache.weatherMaxUsableAgeHours` | 120   | Shared with the weather reader's maximum usable forecast age.                                                                     |
| `cache.fxStaleAfterHours`        | 36    | Exchange-rate rows older than 36 hours are stale.                                                                                 |
| `cache.fxMaxUsableAgeHours`      | 336   | Shared with the exchange-rate reader's hide threshold (14 days).                                                                  |

## Report sections

1. **Companion records** — the existing stale report (`buildStaleReport`) with overdue and expiring-soon records. Overdue records need a human; expiring-soon records are informational.
2. **Ticket status** — entries from `data/race-ticket-status/` in three buckets:
   - `stale_checks`: `checkedOn` older than `ticketCheckedMaxAgeDays`.
   - `passed_on_sale_dates`: an `onSaleDate` or `singleDayOnSaleDate` before today while `status` is still not `on_sale`.
   - `races_within_window`: upcoming races matched by race slug to the companion `race_calendar` whose race day is within `raceDayWindowDays`. Entries without a calendar row are skipped here; the date is never guessed from the slug.
3. **Official links** — unique HTTP(S) URLs from every companion record's `sources`, circuit note sources and bag-policy source, plus ticket `sellerUrl`, `onSaleSourceUrl` and `singleDayOnSaleSourceUrl`.
   - Checked with `HEAD` first, then `GET` when `HEAD` does not return 2xx/3xx.
   - Only `404`/`410` on the `GET` response is `broken` (needs a human).
   - `401`/`403`/`429` (blocked), `5xx`, timeouts and network failures are `unknown`, never `broken`.
   - `--skip-links` and `runFreshnessChecks({ skipLinks: true })` skip network work; tests inject `linkFetch`.
4. **Feed cache health** — last successful fetch age for `race_weather` (`max(updated_at)`) and active `currency_rates` (`max(last_fetch_success)`), plus `currency_rates` rows with `last_fetch_error`. `race_weather` has no error column, so weather reports only age and row count. States are `ok`, `stale`, `failed`, `empty` or `unknown`. If the cache tables cannot be read, both feeds degrade to `unknown` with `database_unreadable`; the error stays in the server log and never appears in the report. Any non-`ok` state needs a human.

## Scheduling and commands

- **Cron:** `GET /api/cron/companion-freshness` in `app/api/cron/companion-freshness/route.ts`, protected by `verifyCronRequest` (401 without the bearer secret, 503 when `CRON_SECRET` is not configured). `vercel.json` adds one daily entry at `0 7 * * *` (Hobby-compatible, once daily). A routine run logs one JSON line (`event: "companion_freshness"`) and returns the report. It does not send notifications or messages.
- **CLI:** `npm run companion:freshness` prints the short human summary; `-- --json` prints the JSON report; `-- --today YYYY-MM-DD` freezes the day for date buckets; `-- --skip-links` skips network checks; `-- --out DIR` writes `companion-freshness.json` and `companion-freshness.txt`. The CLI output is the routine log for local runs.
- Exit code is 0 even when items need a human; the report marks them. The cron returns 500 only if the check itself throws.

## Monthly usage and citation report

`npm run report:monthly` (script `scripts/monthly-usage-report.ts`) produces a short report for the previous UTC month (`-- --month YYYY-MM` to choose, `-- --json` for JSON). Usage and citation sections are read-only. No stored usage counters or citation logs exist yet, so both sections say `no data source yet` and list what would be needed: stored request counters or server logs per public surface and month, and server-side referrer/citation events or an owned citation endpoint. No third-party analytics calls or paid services are used.
