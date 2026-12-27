import { describe, expect, it } from "vitest"
import { daysBetween, todayIso } from "@/lib/companion/dates"
import {
  DEFAULT_EXPIRY_WINDOW_DAYS,
  buildStaleReport,
  formatStaleReport,
  listCompanionRecords,
  type CompanionRecordRef
} from "@/lib/companion/stale-report"
import { getCompanionDataset } from "@/lib/companion/loader"

const record = (
  id: string,
  review_by: string,
  extra: Partial<CompanionRecordRef> = {}
): CompanionRecordRef => ({
  kind: "country",
  id,
  verified_at: "2026-01-01",
  review_by,
  ...extra
})

describe("buildStaleReport", () => {
  const today = "2026-12-24"
  const records = [
    record("OLD", "2026-12-01"),
    record("YESTERDAY", "2026-12-23"),
    record("TODAY", "2026-12-24"),
    record("SOON", "2027-01-23"),
    record("EDGE", "2027-01-23"),
    record("LATER", "2027-01-24"),
    record("FAR", "2028-01-01")
  ]

  it("buckets by review_by with a 30 day default window", () => {
    expect(DEFAULT_EXPIRY_WINDOW_DAYS).toBe(30)
    const report = buildStaleReport(records, today)
    expect(report.overdue.map(r => r.id)).toEqual(["OLD", "YESTERDAY"])
    expect(report.expiring_soon.map(r => r.id)).toEqual([
      "TODAY",
      "EDGE",
      "SOON"
    ])
    expect(report.summary).toEqual({
      total: 7,
      overdue: 2,
      expiring_soon: 3,
      fresh: 2
    })
  })

  it("reports days left, negative when overdue", () => {
    const report = buildStaleReport(records, today)
    expect(report.overdue.find(r => r.id === "OLD")?.days_left).toBe(-23)
    expect(report.expiring_soon.find(r => r.id === "TODAY")?.days_left).toBe(0)
  })

  it("honours a custom window", () => {
    const report = buildStaleReport(records, today, 400)
    expect(report.summary.fresh).toBe(0)
    expect(
      buildStaleReport(records, today, 0).expiring_soon.map(r => r.id)
    ).toEqual(["TODAY"])
  })

  it("uses expires_on when it falls before review_by", () => {
    const report = buildStaleReport(
      [
        record("NOTE", "2027-06-01", {
          kind: "practicality_note",
          expires_on: "2027-03-01"
        })
      ],
      today
    )
    expect(report.expiring_soon).toHaveLength(0)
    expect(report.summary.fresh).toBe(1)
    const sooner = buildStaleReport(
      [
        record("NOTE", "2027-06-01", {
          kind: "practicality_note",
          expires_on: "2026-12-20"
        })
      ],
      today
    )
    expect(sooner.overdue[0]).toMatchObject({
      id: "NOTE",
      due_on: "2026-12-20"
    })
  })

  it("is serialisable as JSON and has a readable table", () => {
    const report = buildStaleReport(records, today)
    expect(JSON.parse(JSON.stringify(report))).toEqual(report)
    const text = formatStaleReport(report)
    expect(text).toContain("total 7, overdue 2, expiring soon 3, fresh 2")
    expect(text).toMatch(
      /Overdue:\nkind\s+id\s+verified_at\s+due_on\s+days_left/
    )
    expect(text).toContain("OLD")
    expect(formatStaleReport(buildStaleReport([], today))).toContain(
      "Overdue: none"
    )
  })
})

describe("repo dataset", () => {
  it("lists one reference per record and is fresh on the day it was verified", () => {
    const dataset = getCompanionDataset()
    const refs = listCompanionRecords(dataset)
    expect(refs).toHaveLength(
      dataset.countries.length +
        dataset.country_plugs.length +
        dataset.plug_types.length +
        dataset.circuits.length +
        dataset.practicality_notes.length +
        dataset.packing_lists.length +
        dataset.race_companions.length +
        dataset.circuit_climates.length +
        dataset.circuit_notes.length +
        dataset.circuit_notes.filter(n => n.bag_policy).length +
        dataset.race_calendar.length +
        dataset.universal_packing_lists.length
    )
    const report = buildStaleReport(refs, "2026-12-24")
    expect(report.summary.overdue).toBe(0)
    expect(buildStaleReport(refs, "2028-01-01").summary.fresh).toBe(0)
  })
})

describe("dates", () => {
  it("counts whole days across month and leap boundaries", () => {
    expect(daysBetween("2026-12-24", "2027-01-24")).toBe(31)
    expect(daysBetween("2028-02-28", "2028-03-01")).toBe(2)
    expect(daysBetween("2027-01-01", "2026-12-31")).toBe(-1)
    expect(todayIso(new Date("2026-12-24T23:59:59Z"))).toBe("2026-12-24")
  })
})
