import { daysBetween } from "@/lib/companion/dates"
import type { Source } from "@/lib/companion/provenance"
import type { Provenance } from "@/lib/api/v1/schemas"

type RecordRef = {
  /** Short name used in `stale_records`. */
  label: string
  sources: readonly Source[]
  verified_at: string
  review_by: string
}

/**
 * Provenance for an answer built from sourced companion records: every
 * distinct source, the oldest check, the earliest review date, and which
 * records are past review.
 */
export function recordProvenance(
  records: readonly RecordRef[],
  today: string
): Extract<Provenance, { kind: "record" }> {
  if (records.length === 0) {
    throw new Error("recordProvenance needs at least one record")
  }
  const sources = new Map<string, Source>()
  for (const record of records) {
    for (const source of record.sources) {
      if (!sources.has(source.url)) sources.set(source.url, source)
    }
  }
  const stale = records.filter(record => record.review_by < today)
  return {
    kind: "record",
    sources: [...sources.values()],
    verified_at: records.reduce(
      (oldest, r) => (r.verified_at < oldest ? r.verified_at : oldest),
      records[0].verified_at
    ),
    review_by: records.reduce(
      (earliest, r) => (r.review_by < earliest ? r.review_by : earliest),
      records[0].review_by
    ),
    stale: stale.length > 0,
    stale_records: stale.map(record => record.label)
  }
}

/**
 * Checked facts about grandstands go stale after this many days. A PLACEHOLDER:
 * the venue pages carry no review date of their own.
 */
export const CHECKED_PAGES_STALE_AFTER_DAYS = 180

export function checkedPagesStale(
  checkedOn: string | null,
  today: string
): boolean {
  return (
    checkedOn === null ||
    daysBetween(checkedOn, today) > CHECKED_PAGES_STALE_AFTER_DAYS
  )
}
