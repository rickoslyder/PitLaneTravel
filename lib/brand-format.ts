/**
 * Display formatting for prose that comes from the database. The stored copy
 * is never changed; this only rewrites how it reads on the page, so every
 * date follows the site style: month first, full month name, en dash ranges
 * ("September 16, 2026", "May 29–30, 2027"). Travel-hub helpers add distances
 * as km with miles and weekend labels for circuit hubs.
 */
import { withMiles, type DistanceUnitStyle } from "@/lib/format-distance"
import { formatIsoCalendarDay, formatRaceDateRange } from "@/lib/race-datetime"

export { withMiles }

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
] as const

function monthName(token: string): string | null {
  const key = token.toLowerCase().replace(/\.$/, "")
  if (key.length < 3) return null
  const month = MONTHS.find(name => {
    const lower = name.toLowerCase()
    // "Sept" is a common short form too.
    return (
      lower === key ||
      lower.slice(0, 3) === key ||
      (key === "sept" && lower === "september")
    )
  })
  return month ?? null
}

function validDay(day: string): boolean {
  const n = Number(day)
  return Number.isInteger(n) && n >= 1 && n <= 31
}

// "16 Sep 2026", "16 September 2026", "29-30 May 2027", "29–30 May 2027".
// A day, optional day range, a month word, then a four-digit year.
const DAY_FIRST =
  /\b(\d{1,2})(?:\s*[-\u2013]\s*(\d{1,2}))?\s+([A-Za-z]{3,9}\.?)\s+(\d{4})\b/g

/** A weekday written straight before a day-first date, with no comma. */
const WEEKDAY_BEFORE_DAY_FIRST =
  /\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\s+(?=\d{1,2}(?:\s*[-\u2013]\s*\d{1,2})?\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}\b)/g

/** Rewrites day-first dates in display text as month-first US dates. */
export function formatDisplayDates(text: string): string {
  const spaced = text.replace(WEEKDAY_BEFORE_DAY_FIRST, "$1, ")
  return spaced.replace(DAY_FIRST, (match, first, second, word, year) => {
    const month = monthName(word)
    if (!month || !validDay(first)) return match
    if (second != null) {
      if (!validDay(second) || Number(second) <= Number(first)) return match
      return `${month} ${Number(first)}\u2013${Number(second)}, ${year}`
    }
    return `${month} ${Number(first)}, ${year}`
  })
}

export function formatTravelDistance(
  displayKm: string,
  style: DistanceUnitStyle = "short"
): string {
  return withMiles(displayKm, style)
}

/** Map tags use a middle dot, not brackets: "18 miles · 29 km". */
export function formatTravelMapDistance(displayKm: string): string {
  return withMiles(displayKm, "short").replace(
    /(\d[^()]*?miles?) \(([^)]*km)\)/g,
    "$1 · $2"
  )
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
