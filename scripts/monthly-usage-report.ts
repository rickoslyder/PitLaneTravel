/**
 * Generate the short monthly usage and citation report.
 *
 *   npm run report:monthly
 *   npm run report:monthly -- --month 2026-12
 *   npm run report:monthly -- --month 2026-12 --json
 *
 * Defaults to the previous UTC month. No usage or citation data source exists
 * yet, so those sections say "no data source yet" and list what is needed.
 */
import {
  buildMonthlyUsageReport,
  formatMonthlyUsageReport,
  isMonthIso,
  previousMonthIso
} from "@/lib/monthly-usage-report"

function readFlag(args: string[], name: string): string | undefined {
  const at = args.indexOf(name)
  return at === -1 ? undefined : args[at + 1]
}

const args = process.argv.slice(2)
const month = readFlag(args, "--month") ?? previousMonthIso(new Date())
if (!isMonthIso(month)) {
  console.error(`--month must be YYYY-MM, got ${month}`)
  process.exit(2)
}

const report = buildMonthlyUsageReport({ month, generatedAt: new Date() })
console.log(
  args.includes("--json")
    ? JSON.stringify(report, null, 2)
    : formatMonthlyUsageReport(report)
)
