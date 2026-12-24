/**
 * Report companion records past `review_by` or expiring soon.
 *
 *   npm run companion:stale
 *   npm run companion:stale -- --json
 *   npm run companion:stale -- --days 60 --today 2027-04-01
 *   npm run companion:stale -- --fail-on-overdue
 *
 * Exit code is 0 unless `--fail-on-overdue` is set and something is overdue,
 * so a date passing never breaks CI on its own.
 */
import { todayIso, isRealIsoDate } from "@/lib/companion/dates"
import { getCompanionDataset } from "@/lib/companion/loader"
import {
  DEFAULT_EXPIRY_WINDOW_DAYS,
  buildStaleReport,
  formatStaleReport,
  listCompanionRecords
} from "@/lib/companion/stale-report"

function readFlag(args: string[], name: string): string | undefined {
  const at = args.indexOf(name)
  return at === -1 ? undefined : args[at + 1]
}

const args = process.argv.slice(2)
const today = readFlag(args, "--today") ?? todayIso()
const daysFlag = readFlag(args, "--days")
const windowDays =
  daysFlag === undefined ? DEFAULT_EXPIRY_WINDOW_DAYS : Number(daysFlag)

if (!isRealIsoDate(today)) {
  console.error(`--today must be a real YYYY-MM-DD date, got ${today}`)
  process.exit(2)
}
if (!Number.isInteger(windowDays) || windowDays < 0) {
  console.error(`--days must be a whole number of days, got ${daysFlag}`)
  process.exit(2)
}

const report = buildStaleReport(
  listCompanionRecords(getCompanionDataset()),
  today,
  windowDays
)

console.log(
  args.includes("--json")
    ? JSON.stringify(report, null, 2)
    : formatStaleReport(report)
)

if (args.includes("--fail-on-overdue") && report.summary.overdue > 0) {
  process.exit(1)
}
