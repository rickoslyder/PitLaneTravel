/**
 * A stored instant at exactly 00:00:00.000Z is a date-only calendar day and
 * stays on that UTC day. Any other time is a real start instant and is
 * formatted in the circuit's IANA zone, or UTC when that zone is missing.
 * The zone is always passed to Intl, so server and browser output match.
 */

export type RaceDateInput = string | Date | number | null | undefined

function toInstant(value: RaceDateInput): Date | null {
  if (value == null || value === "") return null
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date
}

/** True when the instant is UTC midnight, including zero milliseconds. */
export function isUtcDateOnlyInstant(date: Date): boolean {
  return (
    date.getUTCHours() === 0 &&
    date.getUTCMinutes() === 0 &&
    date.getUTCSeconds() === 0 &&
    date.getUTCMilliseconds() === 0
  )
}

export function raceCalendarZone(
  date: Date,
  timeZoneId?: string | null
): string {
  if (isUtcDateOnlyInstant(date)) return "UTC"
  if (!timeZoneId) return "UTC"
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timeZoneId }).format(date)
    return timeZoneId
  } catch {
    return "UTC"
  }
}

export function formatRaceCalendarDate(
  value: RaceDateInput,
  options?: Intl.DateTimeFormatOptions,
  timeZoneId?: string | null
): string {
  const date = toInstant(value)
  if (!date) return ""
  const formatOptions =
    options ??
    ({
      month: "long",
      day: "numeric",
      year: "numeric"
    } satisfies Intl.DateTimeFormatOptions)
  return new Intl.DateTimeFormat("en-US", {
    ...formatOptions,
    timeZone: raceCalendarZone(date, timeZoneId)
  }).format(date)
}

/** A calendar day: four-digit year, month 1–12, day of month. */
export interface CalendarDay {
  year: number
  month: number
  day: number
}

const MONTH_NAMES = [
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

const EN_DASH = "\u2013"

function sameDay(a: CalendarDay, b: CalendarDay): boolean {
  return a.year === b.year && a.month === b.month && a.day === b.day
}

function monthName(day: CalendarDay): string {
  return MONTH_NAMES[day.month - 1] ?? ""
}

/** "March 21, 2027". */
export function formatCalendarDay(day: CalendarDay): string {
  return `${monthName(day)} ${day.day}, ${day.year}`
}

/**
 * The one date-range format on the site, with an en dash and no spaces:
 * - same month: "March 19–21, 2027"
 * - across months: "March 30–April 1, 2027"
 * - across years: "December 30, 2026–January 1, 2027"
 * - one day: "March 21, 2027"
 * An end before the start is treated as the same pair swapped.
 */
export function formatCalendarDayRange(
  start: CalendarDay,
  end: CalendarDay
): string {
  const [first, last] =
    Date.UTC(end.year, end.month - 1, end.day) <
    Date.UTC(start.year, start.month - 1, start.day)
      ? [end, start]
      : [start, end]
  if (sameDay(first, last)) return formatCalendarDay(first)
  if (first.year !== last.year) {
    return `${formatCalendarDay(first)}${EN_DASH}${formatCalendarDay(last)}`
  }
  if (first.month !== last.month) {
    return `${monthName(first)} ${first.day}${EN_DASH}${monthName(last)} ${last.day}, ${last.year}`
  }
  return `${monthName(first)} ${first.day}${EN_DASH}${last.day}, ${last.year}`
}

/** A `yyyy-MM-dd` string (or a longer ISO stamp) as "November 28, 2026". */
export function formatIsoCalendarDay(value: string | null | undefined): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value?.trim() ?? "")
  if (!match) return value?.trim() ?? ""
  const day = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3])
  }
  if (day.month < 1 || day.month > 12 || day.day < 1 || day.day > 31) {
    return value?.trim() ?? ""
  }
  return formatCalendarDay(day)
}

/** The calendar day of a stored race instant, in the same zone rule as above. */
export function raceCalendarDay(
  value: RaceDateInput,
  timeZoneId?: string | null
): CalendarDay | null {
  const date = toInstant(value)
  if (!date) return null
  const parts = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone: raceCalendarZone(date, timeZoneId)
  }).formatToParts(date)
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find(part => part.type === type)?.value)
  const day = { year: pick("year"), month: pick("month"), day: pick("day") }
  if (![day.year, day.month, day.day].every(Number.isFinite)) return null
  return day
}

/**
 * A race weekend such as "June 10–14, 2026", or "May 8, 2027" for a one-day
 * event. Each end is read in its own calendar zone (see raceCalendarZone), so
 * the label never repeats a date. A missing end falls back to the other one.
 */
export function formatRaceDateRange(
  start: RaceDateInput,
  end: RaceDateInput,
  timeZoneId?: string | null
): string {
  const first = raceCalendarDay(start, timeZoneId)
  const last = raceCalendarDay(end, timeZoneId)
  if (first && last) return formatCalendarDayRange(first, last)
  const only = last ?? first
  return only ? formatCalendarDay(only) : ""
}

/** The weekend range when one is stored, otherwise the race day. */
export function formatRaceWeekendLabel(race: {
  date?: RaceDateInput
  weekend_start?: string | null
  weekend_end?: string | null
  circuit?: { timezone_id?: string | null } | null
}): string {
  const timeZoneId = race.circuit?.timezone_id
  if (race.weekend_start && race.weekend_end) {
    return formatRaceDateRange(race.weekend_start, race.weekend_end, timeZoneId)
  }
  return formatRaceCalendarDate(race.date, undefined, timeZoneId)
}

export function formatRaceCalendarMonth(
  value: RaceDateInput,
  timeZoneId?: string | null
): string {
  return formatRaceCalendarDate(value, { month: "long" }, timeZoneId)
}

/** `yyyy-MM-dd` in UTC, for date inputs that round-trip through `new Date("YYYY-MM-DD")`. */
export function formatRaceCalendarInput(value: RaceDateInput): string {
  const date = toInstant(value)
  if (!date) return ""
  return date.toISOString().slice(0, 10)
}

export function addRaceCalendarDays(
  value: RaceDateInput,
  days: number
): Date | null {
  const date = toInstant(value)
  if (!date) return null
  const next = new Date(date.getTime())
  next.setUTCDate(next.getUTCDate() + days)
  return next
}

function shortZoneName(
  timeZone: string,
  instant: Date,
  locale: string
): string | undefined {
  const parts = new Intl.DateTimeFormat(locale, {
    timeZone,
    timeZoneName: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(instant)
  return parts.find(part => part.type === "timeZoneName")?.value
}

/**
 * en-US says PST but GMT+1 for Paris. en-GB says CET but GMT-8 for Las Vegas.
 * Prefer a letter abbreviation from either locale, and keep plain GMT.
 */
function zoneAbbreviation(timeZone: string, instant: Date): string {
  let us: string | undefined
  let gb: string | undefined
  try {
    us = shortZoneName(timeZone, instant, "en-US")
    gb = shortZoneName(timeZone, instant, "en-GB")
  } catch {
    return "UTC"
  }
  const named = [us, gb].find(
    value => value && value !== "GMT" && !/^GMT[+-]/.test(value)
  )
  return named || us || gb || "UTC"
}

export function raceTimeZoneLabel(
  timeZoneId: string | null | undefined,
  at?: RaceDateInput
): string {
  if (!timeZoneId) return "UTC"
  const instant = toInstant(at)
  if (!instant) return "UTC"
  if (timeZoneId === "UTC") return "UTC"
  return zoneAbbreviation(timeZoneId, instant)
}

/** Clock string such as "15:00", labeled from the session's own instant. */
export function formatSessionClock(
  clock: string,
  timeZoneId: string | null | undefined,
  at?: RaceDateInput
): string {
  const trimmed = clock.trim()
  if (!trimmed) return ""
  return `${trimmed} ${raceTimeZoneLabel(timeZoneId, at)}`
}

/** Instant formatted in an explicit zone, including the short zone name. */
export function formatRaceSessionDateTime(
  value: RaceDateInput,
  timeZoneId: string | null | undefined
): string {
  const date = toInstant(value)
  if (!date) return ""
  const timeZone = raceCalendarZone(date, timeZoneId)
  const clock = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone
  }).format(date)
  return `${clock} ${raceTimeZoneLabel(timeZone, date)}`
}
