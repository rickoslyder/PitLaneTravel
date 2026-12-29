/**
 * Which day or days a ticket price covers.
 *
 * Days are calendar dates (yyyy-MM-dd), so a test day or a practice day in an
 * earlier week is never mistaken for race day. Use `unknownCoverage` whenever
 * the seller does not say which days a price covers: unknown is never treated
 * as race-day entry.
 */
export type TicketCoverage =
  /** One named day. */
  | { kind: "day"; date: string }
  /** One ticket that covers several days, such as a "3-day pass". */
  | { kind: "pass"; name: string; dates: readonly string[] }
  | { kind: "unknown" }

export const unknownCoverage: TicketCoverage = { kind: "unknown" }

export function onDay(date: string): TicketCoverage {
  return { kind: "day", date }
}

/** Every calendar date from `first` to `last`, both included. */
export function dateRange(first: string, last: string): string[] {
  const end = Date.parse(`${last}T00:00:00Z`)
  const dates: string[] = []
  for (
    let time = Date.parse(`${first}T00:00:00Z`);
    time <= end;
    time += 86_400_000
  ) {
    dates.push(new Date(time).toISOString().slice(0, 10))
  }
  return dates
}

/** A pass over consecutive days, named "3-day pass" unless a name is given. */
export function passFor(
  first: string,
  last: string,
  name?: string
): TicketCoverage {
  const dates = dateRange(first, last)
  return { kind: "pass", name: name ?? `${dates.length}-day pass`, dates }
}

/** The pass name when a price buys several days at once, otherwise null. */
export function passName(coverage: TicketCoverage): string | null {
  return coverage.kind === "pass" ? coverage.name : null
}

/**
 * True only when the coverage is known and includes one of the race's dates.
 * Unknown coverage never does.
 */
export function coversRaceDay(
  coverage: TicketCoverage,
  raceDates: readonly string[]
): boolean {
  if (coverage.kind === "unknown") return false
  const dates = coverage.kind === "day" ? [coverage.date] : coverage.dates
  return dates.some(date => raceDates.includes(date))
}

const WEEKDAY =
  /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi

/** True when a ticket's own name already says it covers more than one day. */
export function statesMultiDay(name: string): boolean {
  if (
    /\b(?:\d+|two|three|four)[- ]days?\b|\bweekend\b|\bfull week\b|\d\s*[–-]\s*\d+, \d{4}/i.test(
      name
    )
  ) {
    return true
  }
  const days = new Set(
    (name.match(WEEKDAY) ?? []).map(day => day.toLowerCase())
  )
  return days.size > 1
}

/** The words to add beside a pass whose name does not say it is one. */
export function passNote(
  name: string,
  coverage: TicketCoverage
): string | null {
  return statesMultiDay(name) ? null : passName(coverage)
}

const WEEKDAY_NAMES = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday"
]

/**
 * Coverage of a stored ticket row. Its `days_included` names weekdays, which
 * are placed on the dates of the week that ends on race day. The list is not
 * used when it is empty or disagrees with what the ticket's title says.
 */
export function coverageFromStoredDays(input: {
  title: string
  days: readonly string[]
  raceDates: readonly string[]
}): TicketCoverage {
  const lastRaceDate = input.raceDates[input.raceDates.length - 1]
  const last = Date.parse(`${lastRaceDate}T00:00:00Z`)
  const days = [...new Set(input.days.map(day => day.trim().toLowerCase()))]
  if (Number.isNaN(last) || days.length === 0) return unknownCoverage
  if (days.some(day => !WEEKDAY_NAMES.includes(day))) return unknownCoverage

  const titled = (input.title.match(WEEKDAY) ?? []).map(day =>
    day.toLowerCase()
  )
  if (titled.some(day => !days.includes(day))) return unknownCoverage
  // A title naming one day cannot be a ticket for several.
  if (new Set(titled).size === 1 && days.length > 1) return unknownCoverage
  const counted = /\b([2-4]|two|three|four)[- ]days?\b/i.exec(input.title)?.[1]
  if (counted) {
    const count =
      { two: 2, three: 3, four: 4 }[counted.toLowerCase()] ?? Number(counted)
    if (count !== days.length) return unknownCoverage
  }

  const lastWeekday = new Date(last).getUTCDay()
  const dates = days
    .map(day => {
      const back = (lastWeekday - WEEKDAY_NAMES.indexOf(day) + 7) % 7
      return new Date(last - back * 86_400_000).toISOString().slice(0, 10)
    })
    .sort()
  return dates.length === 1
    ? { kind: "day", date: dates[0] }
    : { kind: "pass", name: `${dates.length}-day pass`, dates }
}
