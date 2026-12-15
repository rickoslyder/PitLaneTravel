import {
  formatCalendarDayRange,
  formatIsoCalendarDay,
  type CalendarDay
} from "@/lib/race-datetime"
import type { SeasonVenue } from "@/data/series-season-facts"

function isoDay(value: string): CalendarDay {
  const [year, month, day] = value.split("-").map(Number)
  return { year, month, day }
}

/** "June 4–6, 2027", or one day: "May 30, 2027". */
export function formatIsoRange(start: string, end: string): string {
  return formatCalendarDayRange(isoDay(start), isoDay(end))
}

/** The dates on a venue card, with "Race day" where only that day is listed. */
export function venueDatesLabel(venue: SeasonVenue): string {
  const dates = formatIsoRange(venue.start, venue.end)
  return venue.dateKind === "race-day" ? `Race day ${dates}` : dates
}

/** "checked December 15, 2026". */
export function checkedLabel(checkedOn: string): string {
  return `checked ${formatIsoCalendarDay(checkedOn)}`
}
