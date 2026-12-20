/**
 * The days a visitor should plan to be there, for the travel plan strip and
 * the flight search. A month-long calendar (the Indianapolis 500's month of
 * May) is the attendance days around race day, never the whole month.
 */

const DAY_MS = 86_400_000

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function shift(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS)
}

export interface StayWindow {
  /** `yyyy-MM-dd`, the day to arrive. */
  arrive: string
  /** `yyyy-MM-dd`, the day to leave. */
  leave: string
}

export function stayWindow(input: {
  date: string | Date
  weekendStart?: string | Date | null
  weekendEnd?: string | Date | null
  /** The calendar is a month long: use the days around race day. */
  monthLong?: boolean
}): StayWindow | null {
  const raceDay = new Date(input.date)
  if (Number.isNaN(raceDay.getTime())) return null
  if (input.monthLong) {
    return {
      arrive: isoDay(shift(raceDay, -3)),
      leave: isoDay(shift(raceDay, 1))
    }
  }
  const start = input.weekendStart ? new Date(input.weekendStart) : raceDay
  const end = input.weekendEnd ? new Date(input.weekendEnd) : raceDay
  const first = Number.isNaN(start.getTime()) ? raceDay : start
  const last = Number.isNaN(end.getTime()) ? raceDay : end
  return { arrive: isoDay(shift(first, -1)), leave: isoDay(shift(last, 1)) }
}
