import { daysBetween } from "@/lib/companion/dates"
import type { CompanionDataset } from "@/lib/companion/schemas"

export const DEFAULT_EXPIRY_WINDOW_DAYS = 30

export type CompanionRecordKind =
  | "country"
  | "country_plugs"
  | "plug_type"
  | "circuit"
  | "practicality_note"
  | "packing_list"
  | "race_companion"
  | "circuit_climate"
  | "circuit_note"
  | "bag_policy"
  | "race_calendar"
  | "universal_packing_list"

export type CompanionRecordRef = {
  kind: CompanionRecordKind
  id: string
  verified_at: string
  review_by: string
  /** Hard stop for dated notes. Counts as `review_by` when it comes first. */
  expires_on?: string
}

export type StaleEntry = CompanionRecordRef & {
  /** The date that decides the bucket: the earlier of review_by and expires_on. */
  due_on: string
  /** Negative when overdue, 0 on the day, positive when still ahead. */
  days_left: number
}

export type StaleReport = {
  today: string
  window_days: number
  summary: {
    total: number
    overdue: number
    expiring_soon: number
    fresh: number
  }
  overdue: StaleEntry[]
  expiring_soon: StaleEntry[]
}

/** Flatten a dataset into one reference per factual record. */
export function listCompanionRecords(
  dataset: CompanionDataset
): CompanionRecordRef[] {
  const refs: CompanionRecordRef[] = []
  for (const record of dataset.countries) {
    refs.push({ kind: "country", id: record.code, ...dates(record) })
  }
  for (const record of dataset.country_plugs) {
    refs.push({ kind: "country_plugs", id: record.code, ...dates(record) })
  }
  for (const record of dataset.plug_types) {
    refs.push({ kind: "plug_type", id: record.letter, ...dates(record) })
  }
  for (const record of dataset.circuits) {
    refs.push({ kind: "circuit", id: record.slug, ...dates(record) })
  }
  for (const record of dataset.practicality_notes) {
    refs.push({
      kind: "practicality_note",
      id: record.id,
      ...dates(record),
      ...(record.expires_on ? { expires_on: record.expires_on } : {})
    })
  }
  for (const record of dataset.packing_lists) {
    refs.push({ kind: "packing_list", id: record.id, ...dates(record) })
  }
  for (const record of dataset.race_companions) {
    refs.push({
      kind: "race_companion",
      id: record.race_slug,
      ...dates(record)
    })
  }
  for (const record of dataset.circuit_climates) {
    refs.push({
      kind: "circuit_climate",
      id: record.circuit_slug,
      ...dates(record)
    })
  }
  for (const record of dataset.circuit_notes) {
    refs.push({
      kind: "circuit_note",
      id: record.circuit_slug,
      ...dates(record)
    })
    if (record.bag_policy) {
      refs.push({
        kind: "bag_policy",
        id: record.circuit_slug,
        ...dates(record.bag_policy)
      })
    }
  }
  for (const record of dataset.race_calendar) {
    refs.push({ kind: "race_calendar", id: record.race_slug, ...dates(record) })
  }
  for (const record of dataset.universal_packing_lists) {
    refs.push({
      kind: "universal_packing_list",
      id: record.id,
      ...dates(record)
    })
  }
  return refs
}

function dates(record: { verified_at: string; review_by: string }) {
  return { verified_at: record.verified_at, review_by: record.review_by }
}

/**
 * Pure: bucket records by how close they are to `review_by`.
 * Overdue means `due_on` is before `today`. Expiring soon means it falls on
 * `today` or within `windowDays` after it.
 */
export function buildStaleReport(
  records: readonly CompanionRecordRef[],
  today: string,
  windowDays: number = DEFAULT_EXPIRY_WINDOW_DAYS
): StaleReport {
  const overdue: StaleEntry[] = []
  const expiringSoon: StaleEntry[] = []
  for (const record of records) {
    const due_on =
      record.expires_on && record.expires_on < record.review_by
        ? record.expires_on
        : record.review_by
    const days_left = daysBetween(today, due_on)
    const entry: StaleEntry = { ...record, due_on, days_left }
    if (days_left < 0) overdue.push(entry)
    else if (days_left <= windowDays) expiringSoon.push(entry)
  }
  const byDue = (a: StaleEntry, b: StaleEntry) =>
    a.due_on.localeCompare(b.due_on) ||
    a.kind.localeCompare(b.kind) ||
    a.id.localeCompare(b.id)
  overdue.sort(byDue)
  expiringSoon.sort(byDue)
  return {
    today,
    window_days: windowDays,
    summary: {
      total: records.length,
      overdue: overdue.length,
      expiring_soon: expiringSoon.length,
      fresh: records.length - overdue.length - expiringSoon.length
    },
    overdue,
    expiring_soon: expiringSoon
  }
}

function table(title: string, entries: readonly StaleEntry[]): string[] {
  if (entries.length === 0) return [`${title}: none`]
  const rows = entries.map(entry => [
    entry.kind,
    entry.id,
    entry.verified_at,
    entry.due_on,
    String(entry.days_left)
  ])
  const header = ["kind", "id", "verified_at", "due_on", "days_left"]
  const widths = header.map((label, i) =>
    Math.max(label.length, ...rows.map(row => row[i].length))
  )
  const line = (cells: string[]) =>
    cells
      .map((cell, i) => cell.padEnd(widths[i]))
      .join("  ")
      .trimEnd()
  return [
    `${title}:`,
    line(header),
    line(widths.map(width => "-".repeat(width))),
    ...rows.map(line)
  ]
}

export function formatStaleReport(report: StaleReport): string {
  const { summary } = report
  return [
    `Companion stale report for ${report.today} (window ${report.window_days} days)`,
    `total ${summary.total}, overdue ${summary.overdue}, expiring soon ${summary.expiring_soon}, fresh ${summary.fresh}`,
    "",
    ...table("Overdue", report.overdue),
    "",
    ...table("Expiring soon", report.expiring_soon)
  ].join("\n")
}
