/**
 * The official calendar each series publishes its session times on. Used to
 * explain, on a race page with no published session times, that the times
 * have not been announced yet and where they will appear. `checkedOn` is the
 * date the calendar was last checked and found to list no session times.
 */

export interface SeriesSessionSource {
  name: string
  calendarUrl: string
  checkedOn: string
}

export const SERIES_SESSION_SOURCES: Record<string, SeriesSessionSource> = {
  f1: {
    name: "Formula 1",
    calendarUrl: "https://www.formula1.com/en/racing/2027",
    checkedOn: "2026-12-15"
  },
  motogp: {
    name: "MotoGP",
    calendarUrl: "https://www.motogp.com/en/calendar/2027",
    checkedOn: "2026-12-15"
  },
  indycar: {
    name: "IndyCar",
    calendarUrl: "https://www.indycar.com/schedule",
    checkedOn: "2026-12-15"
  },
  "formula-e": {
    name: "Formula E",
    calendarUrl: "https://www.fiaformulae.com/en/calendar",
    checkedOn: "2026-12-15"
  },
  wec: {
    name: "FIA WEC",
    calendarUrl: "https://www.fiawec.com/en/calendar",
    checkedOn: "2026-12-15"
  }
}

export function seriesSessionSource(
  seriesSlug: string | null | undefined
): SeriesSessionSource | null {
  const slug = seriesSlug?.trim().toLowerCase()
  return slug ? (SERIES_SESSION_SOURCES[slug] ?? null) : null
}
