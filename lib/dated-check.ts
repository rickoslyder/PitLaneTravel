/**
 * The dated-check line: every fact that comes from a seller, a venue or a
 * series page carries the day it was last read, and every gap says so with
 * the same day. Use these helpers for the wording so the lines read alike on
 * every page, and store the source address and the `yyyy-MM-dd` day next to
 * the fact it supports.
 *
 *   checkedLine("2026-12-15")      "Checked December 15, 2026"
 *   notAnnouncedYet("2026-12-15")  "Not announced yet (checked December 15, 2026)"
 *   notOnSaleYet("2026-12-15")     "Not on sale yet (checked December 15, 2026)"
 */

import { formatIsoCalendarDay } from "@/lib/race-datetime"

/** An official or primary page, with the day it was read (`yyyy-MM-dd`). */
export interface DatedSource {
  url: string
  checkedOn: string
  /** Short name of the page's owner, for the link text. */
  label?: string
}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/

/** "December 15, 2026" from `yyyy-MM-dd`. Anything else is returned as is. */
export function formatCheckedOn(checkedOn: string): string {
  return ISO_DAY.test(checkedOn.trim())
    ? formatIsoCalendarDay(checkedOn.trim())
    : checkedOn.trim()
}

/** "Checked December 15, 2026". */
export function checkedLine(checkedOn: string): string {
  return `Checked ${formatCheckedOn(checkedOn)}`
}

/** "Not announced yet (checked December 15, 2026)". */
export function notAnnouncedYet(checkedOn: string): string {
  return `Not announced yet (checked ${formatCheckedOn(checkedOn)})`
}

/** "Not on sale yet (checked December 15, 2026)". */
export function notOnSaleYet(checkedOn: string): string {
  return `Not on sale yet (checked ${formatCheckedOn(checkedOn)})`
}

/** The most recent `yyyy-MM-dd` of a list, or null for an empty list. */
export function latestCheckedOn(
  days: readonly (string | null | undefined)[]
): string | null {
  const valid = days.filter(
    (day): day is string => typeof day === "string" && ISO_DAY.test(day)
  )
  if (valid.length === 0) return null
  return [...valid].sort().at(-1) ?? null
}

/** Host of a source address without "www.", for link text. */
export function sourceHostName(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}
