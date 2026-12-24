import { isRealIsoDate } from "@/lib/companion/dates"

/**
 * Display helpers for companion facts: month-first dates, miles and inches
 * ahead of the metric figure, and plain lists joined with "and". Pure and
 * locale-independent, so a server render and a test read the same text.
 */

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

/** `2026-12-24` as `December 24, 2026`. Anything else is returned as given. */
export function formatCompanionDay(value: string): string {
  const day = value.slice(0, 10)
  if (!isRealIsoDate(day)) return value
  const [year, month, date] = day.split("-").map(Number)
  return `${MONTHS[month - 1]} ${date}, ${year}`
}

/** A UTC timestamp as `December 24, 2026 at 06:00 UTC`. */
export function formatCompanionTimestamp(value: string): string {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  const hh = String(parsed.getUTCHours()).padStart(2, "0")
  const mm = String(parsed.getUTCMinutes()).padStart(2, "0")
  return `${MONTHS[parsed.getUTCMonth()]} ${parsed.getUTCDate()}, ${parsed.getUTCFullYear()} at ${hh}:${mm} UTC`
}

/** `Friday, June 25` for a forecast row. */
export function formatCompanionWeekday(day: string): string {
  if (!isRealIsoDate(day)) return day
  const [year, month, date] = day.split("-").map(Number)
  const weekday = new Date(Date.UTC(year, month - 1, date)).getUTCDay()
  const name = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
  ][weekday]
  return `${name}, ${MONTHS[month - 1]} ${date}`
}

export function monthNameOf(month: number): string {
  return MONTHS[month - 1] ?? ""
}

/** `a`, `a and b`, `a, b and c`. */
export function joinWithAnd(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? ""
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`
}

function trimNumber(value: number, digits: number): string {
  return String(Number(value.toFixed(digits)))
}

/** `24°C (75°F)`: both scales, because visitors read either. */
export function formatTemperature(celsius: number): string {
  const fahrenheit = Math.round((celsius * 9) / 5 + 32)
  return `${trimNumber(celsius, 0)}°C (${fahrenheit}°F)`
}

/** `91 mm (3.6 inches)`. */
export function formatRainfall(millimetres: number): string {
  const inches = trimNumber(millimetres / 25.4, 1)
  return `${trimNumber(millimetres, 0)} mm (${inches} ${inches === "1" ? "inch" : "inches"})`
}

/** `15.7 × 11.8 × 7.9 inches (40 × 30 × 20 cm)`: inches first. */
export function formatBagSize(
  lengthCm: number,
  widthCm: number,
  heightCm: number
): string {
  const inches = [lengthCm, widthCm, heightCm]
    .map(cm => trimNumber(cm / 2.54, 1))
    .join(" × ")
  const metric = [lengthCm, widthCm, heightCm]
    .map(cm => trimNumber(cm, 1))
    .join(" × ")
  return `${inches} inches (${metric} cm)`
}

/** `UTC+2` for a time zone on a given day, so daylight saving is the race's. */
export function formatUtcOffset(timeZone: string, day: string): string | null {
  if (!isRealIsoDate(day)) return null
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      timeZoneName: "longOffset"
    }).formatToParts(new Date(`${day}T12:00:00Z`))
    const raw = parts.find(part => part.type === "timeZoneName")?.value
    if (!raw) return null
    if (raw === "GMT") return "UTC+0"
    const match = /^GMT([+-])(\d{2}):(\d{2})$/.exec(raw)
    if (!match) return null
    const hours = String(Number(match[2]))
    return `UTC${match[1]}${hours}${match[3] === "00" ? "" : `:${match[3]}`}`
  } catch {
    return null
  }
}

/** `£1`, `$1`, `€1` for the three base currencies, else the code. */
export function currencyUnit(code: string): string {
  const symbol: Record<string, string> = { GBP: "£", USD: "$", EUR: "€" }
  return symbol[code] ? `${symbol[code]}1` : `1 ${code}`
}
