/**
 * Travel-hub helpers on top of the shared brand formatters: distances as km
 * with miles, and weekend dates like "March 19–21, 2027".
 */
import { withMiles, type DistanceUnitStyle } from "@/lib/format-distance"
import { formatIsoCalendarDay, formatRaceDateRange } from "@/lib/race-datetime"

export function formatTravelDistance(
  displayKm: string,
  style: DistanceUnitStyle = "short"
): string {
  return withMiles(displayKm, style)
}

/** Map tags use a middle dot, not brackets: "29 km · 18 mi". */
export function formatTravelMapDistance(displayKm: string): string {
  return withMiles(displayKm, "short").replace(/\s*\(([^)]+ mi)\)/g, " · $1")
}

export function formatTravelDateRange(label: string): string {
  const iso = label.match(/\d{4}-\d{2}-\d{2}/g)
  if (iso?.length === 2) return formatRaceDateRange(iso[0], iso[1])
  if (iso?.length === 1) return formatIsoCalendarDay(iso[0])
  return label
}

const WEEKDAY = "Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday"
const MONTH_LONG =
  "January|February|March|April|May|June|July|August|September|October|November|December"
const MONTH_SHORT: Record<string, string> = {
  jan: "January",
  feb: "February",
  mar: "March",
  apr: "April",
  may: "May",
  jun: "June",
  jul: "July",
  aug: "August",
  sep: "September",
  sept: "September",
  oct: "October",
  nov: "November",
  dec: "December"
}

function titleCaseWord(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
}

/**
 * Rewrite UK-style dates in already-worded copy, e.g. "25 Sep 2026" or
 * "Friday 9 April 2027", as US display dates ("September 25, 2026").
 * Leaves ISO dates and already-US "November 29, 2026" alone.
 */
export function formatUkDatesInText(text: string): string {
  let out = text
  out = out.replace(
    new RegExp(
      `\\b(${WEEKDAY}),?\\s+(\\d{1,2})\\s+(${MONTH_LONG})\\s+(\\d{4})\\b`,
      "gi"
    ),
    (_match, day: string, d: string, month: string, year: string) =>
      `${titleCaseWord(day)}, ${titleCaseWord(month)} ${Number(d)}, ${year}`
  )
  out = out.replace(
    new RegExp(`\\b(\\d{1,2})\\s+(${MONTH_LONG})\\s+(\\d{4})\\b`, "gi"),
    (_match, d: string, month: string, year: string) =>
      `${titleCaseWord(month)} ${Number(d)}, ${year}`
  )
  out = out.replace(
    /\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.?\s+(\d{4})\b/gi,
    (_match, d: string, mon: string, year: string) => {
      const key = mon.replace(/\.$/, "").toLowerCase()
      const month = MONTH_SHORT[key] ?? mon
      return `${month} ${Number(d)}, ${year}`
    }
  )
  return out
}

/** Capitalise a standalone travel fragment such as "by hire car." */
export function sentenceCaseTravelNote(note: string): string {
  let text = note.replace(/^and\s+/i, "").trim()
  text = text.replace(/^away\.\s*/i, "")
  if (!text) return text
  return text.charAt(0).toUpperCase() + text.slice(1)
}
