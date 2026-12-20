/** Each series' own calendar page, for a circuit with no dated race yet. */
const SERIES_CALENDARS: Record<string, { label: string; href: string }> = {
  f1: {
    label: "Official Formula 1 calendar",
    href: "https://www.formula1.com/en/racing/2027"
  },
  "formula-e": {
    label: "Official Formula E calendar",
    href: "https://www.fiaformulae.com/en/calendar"
  },
  motogp: {
    label: "Official MotoGP calendar",
    href: "https://www.motogp.com/en/calendar/2027"
  },
  indycar: {
    label: "Official IndyCar schedule",
    href: "https://www.indycar.com/Schedule"
  },
  wec: {
    label: "Official WEC calendar",
    href: "https://www.fiawec.com/en/season/2027"
  },
  nascar: {
    label: "Official NASCAR schedule",
    href: "https://www.nascar.com/schedule/"
  }
}

export interface SeriesCalendarLink {
  label: string
  href: string
}

/** The official calendar pages for the series racing at a circuit. */
export function seriesCalendarLinks(
  series: readonly { slug: string }[]
): SeriesCalendarLink[] {
  return series.flatMap(entry => {
    const link = SERIES_CALENDARS[entry.slug]
    return link ? [link] : []
  })
}
