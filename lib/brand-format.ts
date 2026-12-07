/**
 * Display formatting for prose that comes from the database. The stored copy
 * is never changed; this only rewrites how it reads on the page, so every
 * date follows the site style: month first, full month name, en dash ranges
 * ("September 16, 2026", "May 29–30, 2027").
 */

export { withMiles } from "@/lib/format-distance"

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

/** Rewrites day-first dates in display text as month-first US dates. */
export function formatDisplayDates(text: string): string {
  return text.replace(DAY_FIRST, (match, first, second, word, year) => {
    const month = monthName(word)
    if (!month || !validDay(first)) return match
    if (second != null) {
      if (!validDay(second) || Number(second) <= Number(first)) return match
      return `${month} ${Number(first)}\u2013${Number(second)}, ${year}`
    }
    return `${month} ${Number(first)}, ${year}`
  })
}
