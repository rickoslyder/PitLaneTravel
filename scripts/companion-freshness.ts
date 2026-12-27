/**
 * Run the companion freshness checks and print the report.
 *
 *   npm run companion:freshness
 *   npm run companion:freshness -- --json
 *   npm run companion:freshness -- --today 2027-01-15 --skip-links
 *   npm run companion:freshness -- --out /tmp/companion-freshness
 *
 * The script only reads repo records, the two cache tables and (unless
 * `--skip-links`) official links. It never writes to the database, sends a
 * message or calls an analytics service.
 */
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"
import { isRealIsoDate, todayIso } from "@/lib/companion/dates"
import {
  formatFreshnessReport,
  runFreshnessChecks
} from "@/lib/companion/freshness-checks"

function readFlag(args: string[], name: string): string | undefined {
  const at = args.indexOf(name)
  return at === -1 ? undefined : args[at + 1]
}

const args = process.argv.slice(2)
const today = readFlag(args, "--today") ?? todayIso()
if (!isRealIsoDate(today)) {
  console.error(`--today must be a real YYYY-MM-DD date, got ${today}`)
  process.exit(2)
}

async function main() {
  const report = await runFreshnessChecks({
    now: new Date(),
    today,
    skipLinks: args.includes("--skip-links")
  })

  const summary = formatFreshnessReport(report)
  const json = JSON.stringify(report, null, 2)

  const outDir = readFlag(args, "--out")
  if (outDir) {
    mkdirSync(outDir, { recursive: true })
    writeFileSync(path.join(outDir, "companion-freshness.json"), `${json}\n`)
    writeFileSync(path.join(outDir, "companion-freshness.txt"), `${summary}\n`)
  }

  console.log(args.includes("--json") ? json : summary)
}

void main()
