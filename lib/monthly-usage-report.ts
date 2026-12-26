/**
 * Short monthly usage and citation report for the public agent-layer surfaces.
 *
 * No stored usage counters or citation logs exist in the repository or database
 * yet, so both sections are marked "no data source yet" and list what would be
 * needed. This module never calls third-party analytics or a paid service.
 */

export const MONTHLY_REPORT_NO_DATA = "no data source yet"

export type MonthlyReportRow = {
  label: string
  count: number
}

export type MonthlyUsageData = {
  usage?: MonthlyReportRow[]
  citations?: MonthlyReportRow[]
}

export type MonthlyReportSection = {
  status: "reported" | "no_data_source_yet"
  message: string | null
  rows: MonthlyReportRow[]
  needed: string[]
}

export type MonthlyUsageReport = {
  schema_version: 1
  month: string
  generated_at: string
  sections: {
    usage: MonthlyReportSection
    citations: MonthlyReportSection
  }
  notes: string[]
}

export const MONTHLY_REPORT_NEEDED = {
  usage: [
    "Stored request counters or server logs for llms.txt, the JSON twin, the REST API, public MCP tools and public pages, grouped by surface and month.",
    "A read-only file or database table with those counts; no personal data and no third-party analytics call."
  ],
  citations: [
    "Server-side referrer or citation events that name Pit Lane Travel as a cited source, or an owned citation endpoint.",
    "A read-only file or database table listing the citing surface, page or answer, and count per month."
  ]
} as const

export function isMonthIso(value: string): boolean {
  if (!/^\d{4}-\d{2}$/.test(value)) return false
  const month = Number(value.slice(5, 7))
  return month >= 1 && month <= 12
}

/** The UTC month before `now`, as `YYYY-MM`. */
export function previousMonthIso(now: Date = new Date()): string {
  const year = now.getUTCFullYear()
  const monthIndex = now.getUTCMonth() - 1
  const date = new Date(Date.UTC(year, monthIndex, 1))
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`
}

function section(
  rows: MonthlyReportRow[] | undefined,
  needed: readonly string[]
): MonthlyReportSection {
  if (!rows) {
    return {
      status: "no_data_source_yet",
      message: MONTHLY_REPORT_NO_DATA,
      rows: [],
      needed: [...needed]
    }
  }
  return {
    status: "reported",
    message: null,
    rows: [...rows].sort((a, b) => a.label.localeCompare(b.label)),
    needed: []
  }
}

export function buildMonthlyUsageReport(input: {
  month: string
  generatedAt?: Date
  data?: MonthlyUsageData
}): MonthlyUsageReport {
  if (!isMonthIso(input.month)) {
    throw new Error(`month must be YYYY-MM, got ${input.month}`)
  }
  const generatedAt = input.generatedAt ?? new Date()
  return {
    schema_version: 1,
    month: input.month,
    generated_at: generatedAt.toISOString(),
    sections: {
      usage: section(input.data?.usage, MONTHLY_REPORT_NEEDED.usage),
      citations: section(input.data?.citations, MONTHLY_REPORT_NEEDED.citations)
    },
    notes: [
      "Read-only report. No third-party analytics calls and no paid services.",
      "No usage or citation source is configured yet; each section says what would be needed."
    ]
  }
}

export function formatMonthlyUsageReport(report: MonthlyUsageReport): string {
  const lines = [
    `Monthly usage and citation report for ${report.month}`,
    `Generated ${report.generated_at}`,
    ""
  ]
  for (const [name, sectionValue] of [
    ["Usage", report.sections.usage],
    ["Citations", report.sections.citations]
  ] as const) {
    lines.push(
      `${name}: ${sectionValue.status === "reported" ? `${sectionValue.rows.length} rows` : sectionValue.message}`
    )
    if (sectionValue.status === "no_data_source_yet") {
      for (const item of sectionValue.needed) lines.push(`  - needed: ${item}`)
    } else {
      for (const row of sectionValue.rows) {
        lines.push(`  - ${row.label}: ${row.count}`)
      }
    }
  }
  lines.push("", ...report.notes.map(note => `Note: ${note}`))
  return lines.join("\n")
}
