/**
 * One date format for the site: US month-first.
 *
 * - Single dates: "May 15, 2027".
 * - Ranges: "July 9–11, 2027" (en dash, no spaces around the dash).
 *   Same-month ranges keep the month once; cross-month ranges read
 *   "March 30–April 1, 2027"; cross-year ranges read
 *   "December 31, 2026–January 2, 2027". One day: "May 15, 2027".
 *
 * ISO date-only values ("2026-11-28") stay ISO in source and are formatted
 * here at display time. The implementations live in lib/race-datetime.ts,
 * where the time-zone-aware race helpers also live; this module is the one
 * obvious import for month-first dates anywhere on the site.
 */
export {
  formatCalendarDay,
  formatCalendarDayRange,
  formatIsoCalendarDay,
  formatDayFirstDatesInText,
  type CalendarDay
} from "@/lib/race-datetime"
