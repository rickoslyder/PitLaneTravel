/**
 * Day grouping for the Race weekend timeline and the month-long split for
 * calendars like the Indianapolis 500's month of May.
 */

import type { RaceFactsSession } from "@/lib/race-facts"

export interface WeekendDay {
  /** `yyyy-MM-dd`, the local calendar day. */
  date: string
  sessions: RaceFactsSession[]
}

/** The local calendar day of a session, from its local start time. */
export function sessionLocalDay(session: RaceFactsSession): string | null {
  return /^(\d{4}-\d{2}-\d{2})/.exec(session.start_local)?.[1] ?? null
}

/** Sessions grouped by local day, days and sessions in time order. */
export function groupSessionsByDay(
  sessions: readonly RaceFactsSession[]
): WeekendDay[] {
  const days = new Map<string, RaceFactsSession[]>()
  for (const session of sessions) {
    const day = sessionLocalDay(session)
    if (!day) continue
    days.set(day, [...(days.get(day) ?? []), session])
  }
  return [...days.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, list]) => ({
      date,
      sessions: [...list].sort((a, b) => a.start_utc.localeCompare(b.start_utc))
    }))
}

function shiftDay(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number)
  const shifted = new Date(Date.UTC(year, month - 1, day + days))
  return shifted.toISOString().slice(0, 10)
}

/** A calendar of more than this many dates is month-long. */
export const MONTH_LONG_DAYS = 6

/**
 * Splits a long calendar into the days a visitor attends (three days before
 * the first race day to the day after the last) and the rest. A short
 * calendar, or one with no race day, is not split.
 */
export function splitAttendanceDays<T extends { date: string }>(
  days: readonly T[],
  raceDays: readonly string[] | null | undefined
): { attendance: T[]; rest: T[]; split: boolean } {
  if (days.length <= MONTH_LONG_DAYS || !raceDays || raceDays.length === 0) {
    return { attendance: [...days], rest: [], split: false }
  }
  const sorted = [...raceDays].sort()
  const from = shiftDay(sorted[0], -3)
  const to = shiftDay(sorted[sorted.length - 1], 1)
  const attendance = days.filter(day => day.date >= from && day.date <= to)
  if (attendance.length === 0 || attendance.length === days.length) {
    return { attendance: [...days], rest: [], split: false }
  }
  return {
    attendance,
    rest: days.filter(day => !attendance.includes(day)),
    split: true
  }
}

/** The window flights should cover: the attendance days, never the month. */
export function attendanceWindow(
  raceDays: readonly string[] | null | undefined
): { from: string; to: string } | null {
  if (!raceDays || raceDays.length === 0) return null
  const sorted = [...raceDays].sort()
  return {
    from: shiftDay(sorted[0], -3),
    to: shiftDay(sorted[sorted.length - 1], 1)
  }
}
