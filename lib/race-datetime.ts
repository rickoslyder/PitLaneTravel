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

/**
 * True only when both ends of an event's own date range are known and fall on
 * the same calendar day. A missing or unreadable end is not a one-day event.
 */
export function isSingleDayRange(
  start: RaceDateInput,
  end: RaceDateInput,
  timeZoneId?: string | null
): boolean {
  const first = raceCalendarDay(start, timeZoneId)
  const last = raceCalendarDay(end, timeZoneId)
  return first !== null && last !== null && sameDay(first, last)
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

const MONTH_INDEX: Record<string, number> = {
  january: 1,
  jan: 1,
  february: 2,
  feb: 2,
  march: 3,
  mar: 3,
  april: 4,
  apr: 4,
  may: 5,
  june: 6,
  jun: 6,
  july: 7,
  jul: 7,
  august: 8,
  aug: 8,
  september: 9,
  sept: 9,
  sep: 9,
  october: 10,
  oct: 10,
  november: 11,
  nov: 11,
  december: 12,
  dec: 12
}

const MONTH_ABBR = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec"
] as const

const MONTH_TOKEN =
  "January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec"

const WEEKDAY_TOKEN =
  "Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Mon|Tue|Tues|Wed|Thu|Thur|Thurs|Fri|Sat|Sun"

/** Keep a full month name full, and an abbreviation abbreviated. */
function monthLabel(token: string): string {
  const month = MONTH_INDEX[token.toLowerCase()]
  if (!month) return token
  const full = MONTH_NAMES[month - 1] ?? token
  if (token.toLowerCase() === full.toLowerCase()) return full
  if (token.toLowerCase() === "sept") return "Sept"
  return MONTH_ABBR[month - 1] ?? token
}

function withYear(label: string, year: string | undefined): string {
  return year ? `${label}, ${year}` : label
}

/**
 * Rewrite day-first English dates in already-written copy to US month-first.
 * The month keeps its spelling (full or abbreviated) and the year stays when
 * it is present. Dates that are already month-first are left alone.
 *
 * - "14 March 2026" -> "March 14, 2026"
 * - "28 Nov" -> "Nov 28"
 * - "13–15 May" -> "May 13–15"
 * - "9 and 10 November" -> "November 9 and 10"
 * - "6 and 8–13 Jun" -> "Jun 6 and 8–13"
 * - "Wednesday 9 December 2026" -> "Wednesday, December 9, 2026"
 */
export function formatDayFirstDatesInText(text: string): string {
  const weekday = new RegExp(
    `\\b(${WEEKDAY_TOKEN})\\s+(\\d{1,2})\\s+(${MONTH_TOKEN})\\b(?:\\s+(\\d{4}))?`,
    "gi"
  )
  const dayAndRange = new RegExp(
    `\\b(\\d{1,2})\\s+and\\s+(\\d{1,2})\\s*([\\u2013-])\\s*(\\d{1,2})\\s+(${MONTH_TOKEN})\\b(?:\\s+(\\d{4}))?`,
    "gi"
  )
  const dayList = new RegExp(
    `\\b(\\d{1,2}(?:,\\s+\\d{1,2})+)\\s+and\\s+(\\d{1,2})\\s+(${MONTH_TOKEN})\\b(?:\\s+(\\d{4}))?`,
    "gi"
  )
  const dayAndDay = new RegExp(
    `\\b(\\d{1,2})\\s+and\\s+(\\d{1,2})\\s+(${MONTH_TOKEN})\\b(?:\\s+(\\d{4}))?`,
    "gi"
  )
  const range = new RegExp(
    `\\b(\\d{1,2})\\s*([\\u2013-])\\s*(\\d{1,2})\\s+(${MONTH_TOKEN})\\b(?:\\s+(\\d{4}))?`,
    "gi"
  )
  const weekdayRange = new RegExp(
    `\\b(${WEEKDAY_TOKEN})\\s+(\\d{1,2})\\s*([\\u2013-])\\s*(${WEEKDAY_TOKEN})\\s+(\\d{1,2})\\s+(${MONTH_TOKEN})\\b(?:\\s+(\\d{4}))?`,
    "gi"
  )
  const toRange = new RegExp(
    `\\b(\\d{1,2})\\s+to\\s+(\\d{1,2})\\s+(${MONTH_TOKEN})\\b(?:\\s+(\\d{4}))?`,
    "gi"
  )
  const dotted = /\b(\d{1,2})\.(\d{1,2})\.(\d{4})\b/g
  const single = new RegExp(
    `\\b(\\d{1,2})\\s+(${MONTH_TOKEN})\\b(?:\\s+(\\d{4}))?`,
    "gi"
  )

  let out = text.replace(
    weekdayRange,
    (
      _match,
      firstDay: string,
      first: string,
      dash: string,
      secondDay: string,
      second: string,
      month: string,
      year?: string
    ) =>
      `${firstDay}, ${monthLabel(month)} ${first}${dash}${secondDay}, ${withYear(
        `${monthLabel(month)} ${second}`,
        year
      )}`
  )
  // "Friday 4 June to midday on Monday 14 June 2027" ->
  // "Friday, June 4 to midday on Monday, June 14, 2027". After the weekday-range
  // rule, and before the single weekday and single-date rules.
  const weekdayToWeekday = new RegExp(
    `\\b(${WEEKDAY_TOKEN})\\s+(\\d{1,2})(?:\\s+(${MONTH_TOKEN})\\b)?(\\s+\\d{4})?(\\s+to\\s+(?:midday on\\s+|noon on\\s+)?(?:${WEEKDAY_TOKEN})),?\\s+(\\d{1,2})\\s+(${MONTH_TOKEN})\\b(?:\\s+(\\d{4}))?`,
    "gi"
  )
  out = out.replace(
    weekdayToWeekday,
    (
      _match,
      firstDay: string,
      first: string,
      firstMonth: string,
      firstYear: string | undefined,
      middle: string,
      second: string,
      secondMonth: string,
      secondYear: string | undefined
    ) =>
      `${firstDay}, ${withYear(`${monthLabel(firstMonth ?? secondMonth)} ${first}`, firstYear?.trim())}${middle}, ${withYear(
        `${monthLabel(secondMonth)} ${second}`,
        secondYear
      )}`
  )
  // "2 to 7 December" -> "December 2 to 7". Also before the single-date rule.
  out = out.replace(
    weekday,
    (_match, dayName: string, day: string, month: string, year?: string) =>
      `${dayName}, ${withYear(`${monthLabel(month)} ${day}`, year)}`
  )
  out = out.replace(
    dayAndRange,
    (
      _match,
      first: string,
      rangeStart: string,
      dash: string,
      rangeEnd: string,
      month: string,
      year?: string
    ) =>
      withYear(
        `${monthLabel(month)} ${first} and ${rangeStart}${dash}${rangeEnd}`,
        year
      )
  )
  out = out.replace(
    dayList,
    (_match, leading: string, last: string, month: string, year?: string) =>
      withYear(`${monthLabel(month)} ${leading} and ${last}`, year)
  )
  out = out.replace(
    dayAndDay,
    (_match, first: string, second: string, month: string, year?: string) =>
      withYear(`${monthLabel(month)} ${first} and ${second}`, year)
  )
  out = out.replace(
    range,
    (
      _match,
      start: string,
      dash: string,
      end: string,
      month: string,
      year?: string
    ) => withYear(`${monthLabel(month)} ${start}${dash}${end}`, year)
  )
  // "Thu 5–Fri 6 Nov 2026" -> "Thu, Nov 5–Fri, Nov 6, 2026". Runs before the
  // single-date rule, which would otherwise move only the second date.
  out = out.replace(
    toRange,
    (_match, first: string, second: string, month: string, year?: string) =>
      withYear(`${monthLabel(month)} ${first} to ${second}`, year)
  )
  out = out.replace(
    single,
    (_match, day: string, month: string, year?: string) =>
      withYear(`${monthLabel(month)} ${day}`, year)
  )
  // Dotted European dates, day.month.year: "30.11.2026" -> "November 30, 2026".
  out = out.replace(
    dotted,
    (match, day: string, month: string, year: string) => {
      const index = Number(month)
      const name = MONTH_NAMES[index - 1]
      if (!name || Number(day) < 1 || Number(day) > 31) return match
      return `${name} ${Number(day)}, ${year}`
    }
  )
  return out
}
