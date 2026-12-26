import { describe, expect, it } from "vitest"
import {
  MONTHLY_REPORT_NEEDED,
  MONTHLY_REPORT_NO_DATA,
  buildMonthlyUsageReport,
  formatMonthlyUsageReport,
  isMonthIso,
  previousMonthIso
} from "@/lib/monthly-usage-report"

describe("monthly usage and citation report", () => {
  const NOW = new Date("2027-01-05T10:00:00.000Z")

  it("defaults to the previous UTC month across a year boundary", () => {
    expect(previousMonthIso(NOW)).toBe("2026-12")
    expect(previousMonthIso(new Date("2027-03-15T12:00:00.000Z"))).toBe(
      "2027-02"
    )
    expect(isMonthIso("2026-12")).toBe(true)
    expect(isMonthIso("2026-13")).toBe(false)
    expect(isMonthIso("2026-1")).toBe(false)
  })

  it("marks sections as no data source yet and lists what is needed", () => {
    const report = buildMonthlyUsageReport({
      month: "2026-12",
      generatedAt: NOW
    })
    expect(report.month).toBe("2026-12")
    expect(report.sections.usage.status).toBe("no_data_source_yet")
    expect(report.sections.usage.message).toBe(MONTHLY_REPORT_NO_DATA)
    expect(report.sections.usage.needed).toEqual([
      ...MONTHLY_REPORT_NEEDED.usage
    ])
    expect(report.sections.citations.status).toBe("no_data_source_yet")
    expect(report.sections.citations.message).toBe("no data source yet")
    expect(report.sections.citations.needed.length).toBeGreaterThan(0)
    expect(JSON.parse(JSON.stringify(report))).toEqual(report)

    const text = formatMonthlyUsageReport(report)
    expect(text).toContain("Monthly usage and citation report for 2026-12")
    expect(text).toContain("Usage: no data source yet")
    expect(text).toContain("Citations: no data source yet")
    expect(text).toContain("needed:")
    expect(text).toContain("No third-party analytics calls")
  })

  it("formats injected rows when a data source exists", () => {
    const report = buildMonthlyUsageReport({
      month: "2026-12",
      generatedAt: NOW,
      data: {
        usage: [
          { label: "llms.txt", count: 12 },
          { label: "REST API", count: 4 }
        ],
        citations: [{ label: "assistant answer", count: 2 }]
      }
    })
    expect(report.sections.usage.status).toBe("reported")
    expect(report.sections.usage.rows.map(row => row.label)).toEqual([
      "llms.txt",
      "REST API"
    ])
    const text = formatMonthlyUsageReport(report)
    expect(text).toContain("Usage: 2 rows")
    expect(text).toContain("- llms.txt: 12")
    expect(text).toContain("Citations: 1 rows")
  })

  it("rejects an invalid month", () => {
    expect(() =>
      buildMonthlyUsageReport({ month: "2026-13", generatedAt: NOW })
    ).toThrow("month must be YYYY-MM")
  })
})
