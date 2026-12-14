import { formatCalendarDayRange } from "@/lib/format-date"

/**
 * Which support series race on each Formula 1 weekend, for the 2026 and 2027
 * seasons. Presence only: Formula 2, Formula 3, F1 Academy and Porsche Supercup
 * publish the weekend, not the day, so nothing here says which day they run.
 *
 * A series counts as on a weekend when its own official calendar lists a round
 * at that venue in that weekend. Each row carries the official page for every
 * series. Cancelled rounds have no support list.
 */

export const F1_SUPPORT_SEASONS = [2026, 2027] as const
export type F1SupportSeason = (typeof F1_SUPPORT_SEASONS)[number]

/** The five things this data covers, in the order they are shown. */
export const SUPPORT_SERIES_KEYS = [
  "sprint",
  "f2",
  "f3",
  "f1Academy",
  "supercup"
] as const
export type SupportSeriesKey = (typeof SUPPORT_SERIES_KEYS)[number]

/** true: on the weekend. false: not on it. null: not listed yet. */
export type SupportFlag = boolean | null

export type SupportSeriesInfo = {
  key: SupportSeriesKey
  /** Name used in lists and table headings. */
  label: string
  /** Short heading for the narrow matrix columns. */
  shortLabel: string
  /** One plain line on what it is. */
  summary: string
  /** Who publishes the calendar the flags come from. */
  publisher: string
}

export const SUPPORT_SERIES: readonly SupportSeriesInfo[] = [
  {
    key: "sprint",
    label: "F1 Sprint",
    shortLabel: "Sprint",
    summary:
      "A short F1 race of about 100 km (62 miles), on top of the Grand Prix.",
    publisher: "Formula 1"
  },
  {
    key: "f2",
    label: "Formula 2",
    shortLabel: "F2",
    summary: "Single-seater series one step below F1.",
    publisher: "FIA Formula 2"
  },
  {
    key: "f3",
    label: "Formula 3",
    shortLabel: "F3",
    summary: "Single-seater series one step below F2.",
    publisher: "FIA Formula 3"
  },
  {
    key: "f1Academy",
    label: "F1 Academy",
    shortLabel: "F1 Academy",
    summary: "Single-seater series for women drivers.",
    publisher: "F1 Academy"
  },
  {
    key: "supercup",
    label: "Porsche Supercup",
    shortLabel: "Supercup",
    summary: "One-make series for Porsche 911 race cars.",
    publisher: "Porsche Motorsport"
  }
]

export function supportSeriesInfo(key: SupportSeriesKey): SupportSeriesInfo {
  return SUPPORT_SERIES.find(series => series.key === key)!
}

/** Date every row was last compared with the official calendars. */
export const SUPPORT_SERIES_CHECKED = "2026-12-14"
export const SUPPORT_SERIES_CHECKED_LABEL = "December 14, 2026"

export type SupportSeriesSources = Record<SupportSeriesKey, string>

/** Official page each season's flags come from. */
export const SUPPORT_SERIES_SOURCES: Record<
  F1SupportSeason,
  SupportSeriesSources
> = {
  2026: {
    sprint:
      "https://corp.formula1.com/formula-1-and-fia-announce-2026-sprint-calendar/",
    f2: "https://www.fiaformula2.com/Calendar",
    f3: "https://www.fiaformula3.com/Calendar",
    f1Academy: "https://www.f1academy.com/Racing-Series/Calendar",
    supercup: "https://racing.porsche.com/mobil-1-supercup/results-season-2026"
  },
  2027: {
    sprint:
      "https://corp.formula1.com/2027-calendar-announced-with-10-sprint-events/",
    f2: "https://www.fia.com/news/fia-formula-2-and-formula-3-championships-announce-2027-calendars",
    f3: "https://www.fia.com/news/fia-formula-2-and-formula-3-championships-announce-2027-calendars",
    f1Academy:
      "https://www.f1academy.com/Latest/20wcZgebNyW8DEsTvASDqz/f1-academy-reveals-2027-calendar",
    supercup: "https://racing.porsche.com/mobil-1-supercup/race-calendar"
  }
}

/** Further official pages for a series, shown beside its main source. */
export const SUPPORT_SERIES_MORE_SOURCES: Record<
  F1SupportSeason,
  Partial<Record<SupportSeriesKey, readonly { label: string; url: string }[]>>
> = {
  2026: {
    supercup: [
      {
        label: "Porsche Supercup 2026 race calendar",
        url: "https://racing.porsche.com/mobil-1-supercup/race-calendar-2026"
      }
    ]
  },
  2027: {}
}

/** Things a reader needs to know about one series in one season. */
export const SUPPORT_SERIES_SEASON_NOTES: Record<
  F1SupportSeason,
  readonly { series: SupportSeriesKey; text: string }[]
> = {
  2026: [
    {
      series: "f3",
      text: "Formula 3 planned 10 rounds in 2026. The Sakhir round in April was called off, so nine ran."
    }
  ],
  2027: []
}

/** Official Formula 1 calendar for each season. */
export const F1_CALENDAR_SOURCES: Record<F1SupportSeason, string> = {
  2026: "https://www.formula1.com/en/racing/2026",
  2027: "https://www.formula1.com/en/racing/2027"
}

type WeekendBase = {
  /** Race page slug: /races/<slug>. */
  slug: string
  season: F1SupportSeason
  /** Official F1 round number. Null for a cancelled round. */
  round: number | null
  name: string
  /** Country and venue, as shown in the matrix. */
  place: string
  /** First and last day of the F1 weekend, as YYYY-MM-DD. */
  start: string
  end: string
  /** Something a fan should know about this weekend. */
  note?: string
  checked: typeof SUPPORT_SERIES_CHECKED
}

export type ScheduledSupportWeekend = WeekendBase & {
  status: "scheduled"
  series: Record<SupportSeriesKey, SupportFlag>
  sources: SupportSeriesSources
  /** Porsche Supercup races on the weekend, when it is not one. */
  supercupRaces?: number
}

export type CancelledSupportWeekend = WeekendBase & {
  status: "cancelled"
  series: null
  sources: null
}

export type F1SupportWeekend = ScheduledSupportWeekend | CancelledSupportWeekend

function weekend(
  season: F1SupportSeason,
  round: number | null,
  slug: string,
  name: string,
  place: string,
  start: string,
  end: string,
  running: readonly SupportSeriesKey[],
  options: { note?: string; supercupRaces?: number; cancelled?: true } = {}
): F1SupportWeekend {
  const base: WeekendBase = {
    slug,
    season,
    round,
    name,
    place,
    start,
    end,
    checked: SUPPORT_SERIES_CHECKED,
    ...(options.note ? { note: options.note } : {})
  }
  if (options.cancelled) {
    return { ...base, status: "cancelled", series: null, sources: null }
  }
  return {
    ...base,
    status: "scheduled",
    series: {
      sprint: running.includes("sprint"),
      f2: running.includes("f2"),
      f3: running.includes("f3"),
      f1Academy: running.includes("f1Academy"),
      supercup: running.includes("supercup")
    },
    sources: SUPPORT_SERIES_SOURCES[season],
    ...(options.supercupRaces ? { supercupRaces: options.supercupRaces } : {})
  }
}

export const F1_SUPPORT_WEEKENDS: readonly F1SupportWeekend[] = [
  weekend(
    2026,
    1,
    "australian-grand-prix-2026-f1-2026",
    "Australian Grand Prix",
    "Australia (Melbourne)",
    "2026-03-06",
    "2026-03-08",
    ["f2", "f3"]
  ),
  weekend(
    2026,
    2,
    "chinese-grand-prix-2026-f1-2026",
    "Chinese Grand Prix",
    "China (Shanghai)",
    "2026-03-13",
    "2026-03-15",
    ["sprint", "f1Academy"]
  ),
  weekend(
    2026,
    3,
    "japanese-grand-prix-2026-f1-2026",
    "Japanese Grand Prix",
    "Japan (Suzuka)",
    "2026-03-27",
    "2026-03-29",
    []
  ),
  weekend(
    2026,
    null,
    "bahrain-grand-prix-2026-f1-2026",
    "Bahrain Grand Prix",
    "Bahrain (Sakhir)",
    "2026-04-10",
    "2026-04-12",
    [],
    { cancelled: true }
  ),
  weekend(
    2026,
    null,
    "saudi-arabian-grand-prix-2026-f1-2026",
    "Saudi Arabian Grand Prix",
    "Saudi Arabia (Jeddah)",
    "2026-04-17",
    "2026-04-19",
    [],
    { cancelled: true }
  ),
  weekend(
    2026,
    4,
    "miami-grand-prix-2026-f1-2026",
    "Miami Grand Prix",
    "Miami",
    "2026-05-01",
    "2026-05-03",
    ["sprint", "f2"]
  ),
  weekend(
    2026,
    5,
    "canadian-grand-prix-2026-f1-2026",
    "Canadian Grand Prix",
    "Canada (Montreal)",
    "2026-05-22",
    "2026-05-24",
    ["sprint", "f2", "f1Academy"]
  ),
  weekend(
    2026,
    6,
    "monaco-grand-prix-2026-f1-2026",
    "Monaco Grand Prix",
    "Monaco",
    "2026-06-05",
    "2026-06-07",
    ["f2", "f3", "supercup"],
    {
      note: "Formula 2, Formula 3 and Porsche Supercup official dates began a day before the F1 weekend, on June 4."
    }
  ),
  weekend(
    2026,
    7,
    "barcelona-grand-prix-2026-f1-2026",
    "Barcelona Grand Prix",
    "Barcelona-Catalunya",
    "2026-06-12",
    "2026-06-14",
    ["f2", "f3", "supercup"]
  ),
  weekend(
    2026,
    8,
    "austrian-grand-prix-2026-f1-2026",
    "Austrian Grand Prix",
    "Austria (Spielberg)",
    "2026-06-26",
    "2026-06-28",
    ["f2", "f3", "supercup"]
  ),
  weekend(
    2026,
    9,
    "british-grand-prix-2026-f1-2026",
    "British Grand Prix",
    "Great Britain (Silverstone)",
    "2026-07-03",
    "2026-07-05",
    ["sprint", "f2", "f3", "f1Academy"]
  ),
  weekend(
    2026,
    10,
    "belgian-grand-prix-2026-f1-2026",
    "Belgian Grand Prix",
    "Belgium (Spa)",
    "2026-07-17",
    "2026-07-19",
    ["f2", "f3", "supercup"]
  ),
  weekend(
    2026,
    11,
    "hungarian-grand-prix-2026-f1-2026",
    "Hungarian Grand Prix",
    "Hungary (Budapest)",
    "2026-07-24",
    "2026-07-26",
    ["f2", "f3", "supercup"]
  ),
  weekend(
    2026,
    12,
    "dutch-grand-prix-2026-f1-2026",
    "Dutch Grand Prix",
    "Netherlands (Zandvoort)",
    "2026-08-21",
    "2026-08-23",
    ["sprint", "f1Academy", "supercup"],
    {
      note: "Porsche Supercup ran a double-header: two races on the same weekend.",
      supercupRaces: 2
    }
  ),
  weekend(
    2026,
    13,
    "italian-grand-prix-2026-f1-2026",
    "Italian Grand Prix",
    "Italy (Monza)",
    "2026-09-04",
    "2026-09-06",
    ["f2", "f3", "supercup"]
  ),
  weekend(
    2026,
    14,
    "spanish-grand-prix-2026-f1-2026",
    "Spanish Grand Prix",
    "Spain (Madrid)",
    "2026-09-11",
    "2026-09-13",
    ["f2", "f3"]
  ),
  weekend(
    2026,
    15,
    "azerbaijan-grand-prix-2026-f1-2026",
    "Azerbaijan Grand Prix",
    "Azerbaijan (Baku)",
    "2026-09-24",
    "2026-09-26",
    ["f2"]
  ),
  weekend(
    2026,
    16,
    "bahrain-grand-prix-in-malaysia-2026-f1-2026",
    "Bahrain Grand Prix at Sepang",
    "Malaysia (Sepang)",
    "2026-10-02",
    "2026-10-04",
    [],
    {
      note: "The Bahrain Grand Prix was held at Sepang in Malaysia. No support series is on any official calendar for this weekend."
    }
  ),
  weekend(
    2026,
    17,
    "singapore-grand-prix-2026-f1-2026",
    "Singapore Grand Prix",
    "Singapore",
    "2026-10-09",
    "2026-10-11",
    ["sprint"]
  ),
  weekend(
    2026,
    18,
    "united-states-grand-prix-2026-f1-2026",
    "United States Grand Prix",
    "USA (Austin)",
    "2026-10-23",
    "2026-10-25",
    ["f1Academy"],
    {
      note: "F1 Academy official dates began a day before the F1 weekend, on October 22."
    }
  ),
  weekend(
    2026,
    19,
    "mexico-city-grand-prix-2026-f1-2026",
    "Mexico City Grand Prix",
    "Mexico City",
    "2026-10-30",
    "2026-11-01",
    []
  ),
  weekend(
    2026,
    20,
    "brazilian-grand-prix-2026-f1-2026",
    "Brazilian Grand Prix",
    "Brazil (São Paulo)",
    "2026-11-06",
    "2026-11-08",
    []
  ),
  weekend(
    2026,
    21,
    "las-vegas-grand-prix-2026-f1-2026",
    "Las Vegas Grand Prix",
    "Las Vegas",
    "2026-11-19",
    "2026-11-21",
    ["f1Academy"]
  ),
  weekend(
    2026,
    22,
    "qatar-grand-prix-2026-f1-2026",
    "Qatar Grand Prix",
    "Qatar (Lusail)",
    "2026-11-27",
    "2026-11-29",
    ["f2"]
  ),
  weekend(
    2026,
    23,
    "abu-dhabi-grand-prix-2026-f1-2026",
    "Abu Dhabi Grand Prix",
    "Abu Dhabi (Yas Marina)",
    "2026-12-04",
    "2026-12-06",
    ["f2"]
  ),
  weekend(
    2027,
    1,
    "bahrain-grand-prix-2027-f1-2027",
    "Bahrain Grand Prix",
    "Bahrain (Sakhir)",
    "2027-03-12",
    "2027-03-14",
    ["sprint", "f2", "f3"]
  ),
  weekend(
    2027,
    2,
    "saudi-arabian-grand-prix-2027-f1-2027",
    "Saudi Arabian Grand Prix",
    "Saudi Arabia (Jeddah)",
    "2027-03-19",
    "2027-03-21",
    ["f2", "f3", "f1Academy"]
  ),
  weekend(
    2027,
    3,
    "australian-grand-prix-2027-f1-2027",
    "Australian Grand Prix",
    "Australia (Melbourne)",
    "2027-04-02",
    "2027-04-04",
    ["sprint", "f2", "f3"]
  ),
  weekend(
    2027,
    4,
    "japanese-grand-prix-2027-f1-2027",
    "Japanese Grand Prix",
    "Japan (Suzuka)",
    "2027-04-09",
    "2027-04-11",
    ["sprint"]
  ),
  weekend(
    2027,
    5,
    "chinese-grand-prix-2027-f1-2027",
    "Chinese Grand Prix",
    "China (Shanghai)",
    "2027-04-16",
    "2027-04-18",
    ["f1Academy"]
  ),
  weekend(
    2027,
    6,
    "miami-grand-prix-2027-f1-2027",
    "Miami Grand Prix",
    "Miami",
    "2027-04-30",
    "2027-05-02",
    []
  ),
  weekend(
    2027,
    7,
    "canadian-grand-prix-2027-f1-2027",
    "Canadian Grand Prix",
    "Canada (Montreal)",
    "2027-05-21",
    "2027-05-23",
    ["sprint", "f2", "f3", "f1Academy"],
    {
      note: "Formula 2 and Formula 3 official dates begin a day before the F1 weekend, on May 20."
    }
  ),
  weekend(
    2027,
    8,
    "monaco-grand-prix-2027-f1-2027",
    "Monaco Grand Prix",
    "Monaco",
    "2027-06-04",
    "2027-06-06",
    ["sprint", "f2", "f3", "supercup"],
    {
      note: "Formula 2, Formula 3 and Porsche Supercup official dates begin a day before the F1 weekend, on June 3."
    }
  ),
  weekend(
    2027,
    9,
    "portuguese-grand-prix-2027-f1-2027",
    "Portuguese Grand Prix",
    "Portugal (Portimão)",
    "2027-06-18",
    "2027-06-20",
    ["supercup"]
  ),
  weekend(
    2027,
    10,
    "british-grand-prix-2027-f1-2027",
    "British Grand Prix",
    "Great Britain (Silverstone)",
    "2027-07-02",
    "2027-07-04",
    ["sprint", "f2", "f3", "f1Academy"]
  ),
  weekend(
    2027,
    11,
    "austrian-grand-prix-2027-f1-2027",
    "Austrian Grand Prix",
    "Austria (Spielberg)",
    "2027-07-09",
    "2027-07-11",
    ["f2", "f3", "supercup"]
  ),
  weekend(
    2027,
    12,
    "belgian-grand-prix-2027-f1-2027",
    "Belgian Grand Prix",
    "Belgium (Spa)",
    "2027-07-23",
    "2027-07-25",
    ["supercup"]
  ),
  weekend(
    2027,
    13,
    "hungarian-grand-prix-2027-f1-2027",
    "Hungarian Grand Prix",
    "Hungary (Budapest)",
    "2027-07-30",
    "2027-08-01",
    ["f1Academy", "supercup"]
  ),
  weekend(
    2027,
    14,
    "italian-grand-prix-2027-f1-2027",
    "Italian Grand Prix",
    "Italy (Monza)",
    "2027-09-03",
    "2027-09-05",
    ["sprint", "f2", "f3", "supercup"]
  ),
  weekend(
    2027,
    15,
    "spanish-grand-prix-2027-f1-2027",
    "Spanish Grand Prix",
    "Spain (Madrid)",
    "2027-09-10",
    "2027-09-12",
    ["f2", "f3", "supercup"]
  ),
  weekend(
    2027,
    16,
    "azerbaijan-grand-prix-2027-f1-2027",
    "Azerbaijan Grand Prix",
    "Azerbaijan (Baku)",
    "2027-09-24",
    "2027-09-26",
    ["f2"]
  ),
  weekend(
    2027,
    17,
    "turkish-grand-prix-2027-f1-2027",
    "Turkish Grand Prix",
    "Türkiye (Istanbul)",
    "2027-10-01",
    "2027-10-03",
    ["f2", "f3", "supercup"],
    { note: "Formula 1 lists Istanbul as subject to FIA circuit homologation." }
  ),
  weekend(
    2027,
    18,
    "singapore-grand-prix-2027-f1-2027",
    "Singapore Grand Prix",
    "Singapore",
    "2027-10-08",
    "2027-10-10",
    []
  ),
  weekend(
    2027,
    19,
    "united-states-grand-prix-2027-f1-2027",
    "United States Grand Prix",
    "USA (Austin)",
    "2027-10-22",
    "2027-10-24",
    ["f1Academy"]
  ),
  weekend(
    2027,
    20,
    "mexico-city-grand-prix-2027-f1-2027",
    "Mexico City Grand Prix",
    "Mexico City",
    "2027-10-29",
    "2027-10-31",
    ["f2"]
  ),
  weekend(
    2027,
    21,
    "brazilian-grand-prix-2027-f1-2027",
    "Brazilian Grand Prix",
    "Brazil (São Paulo)",
    "2027-11-05",
    "2027-11-07",
    ["sprint"]
  ),
  weekend(
    2027,
    22,
    "las-vegas-grand-prix-2027-f1-2027",
    "Las Vegas Grand Prix",
    "Las Vegas",
    "2027-11-18",
    "2027-11-20",
    ["f1Academy"],
    {
      note: "The Las Vegas Grand Prix is a night race. Formula 1 lists its day on its own race page, in a time zone that can differ from Las Vegas."
    }
  ),
  weekend(
    2027,
    23,
    "qatar-grand-prix-2027-f1-2027",
    "Qatar Grand Prix",
    "Qatar (Lusail)",
    "2027-12-03",
    "2027-12-05",
    ["sprint", "f2"]
  ),
  weekend(
    2027,
    24,
    "abu-dhabi-grand-prix-2027-f1-2027",
    "Abu Dhabi Grand Prix",
    "Abu Dhabi (Yas Marina)",
    "2027-12-10",
    "2027-12-12",
    ["sprint", "f2"]
  )
]

const BY_SLUG: ReadonlyMap<string, F1SupportWeekend> = new Map(
  F1_SUPPORT_WEEKENDS.map(row => [row.slug, row])
)

/** The row for an F1 race page slug, or null when the data has none. */
export function getF1SupportWeekend(
  slug: string | null | undefined
): F1SupportWeekend | null {
  return slug ? (BY_SLUG.get(slug) ?? null) : null
}

/** Every weekend of one season in calendar order, cancelled rounds included. */
export function listF1SupportWeekends(
  season: F1SupportSeason
): F1SupportWeekend[] {
  return F1_SUPPORT_WEEKENDS.filter(row => row.season === season).sort((a, b) =>
    a.start.localeCompare(b.start)
  )
}

/** Where each season's matrix lives. 2027 is the main page. */
export function f1SupportMatrixPath(season: F1SupportSeason): string {
  return season === 2027 ? "/f1-support-races" : `/f1-support-races/${season}`
}

export function isF1SupportSeason(value: unknown): value is F1SupportSeason {
  return F1_SUPPORT_SEASONS.some(season => season === value)
}

/** How many of the five are on this weekend. Zero for a cancelled round. */
export function supportSeriesCount(weekend: F1SupportWeekend): number {
  if (!weekend.series) return 0
  return SUPPORT_SERIES_KEYS.filter(key => weekend.series[key] === true).length
}

/** Weekends in a season where one series is on. Cancelled rounds never count. */
export function seasonSeriesCount(
  season: F1SupportSeason,
  key: SupportSeriesKey
): number {
  return listF1SupportWeekends(season).filter(row => row.series?.[key] === true)
    .length
}

/** Porsche Supercup races in a season, counting double-headers twice. */
export function seasonSupercupRaces(season: F1SupportSeason): number {
  return listF1SupportWeekends(season).reduce(
    (total, row) =>
      row.status === "scheduled" && row.series.supercup === true
        ? total + (row.supercupRaces ?? 1)
        : total,
    0
  )
}

function calendarDay(iso: string) {
  const [year, month, day] = iso.split("-").map(Number)
  return { year, month, day }
}

/** The F1 weekend as month-first dates, such as "July 2–4, 2027". */
export function supportWeekendDates(weekend: F1SupportWeekend): string {
  return formatCalendarDayRange(
    calendarDay(weekend.start),
    calendarDay(weekend.end)
  )
}

/** Each 2027 race's page on formula1.com, where its timetable is listed. */
const F1_RACE_PAGES_2027: Record<string, string> = {
  "bahrain-grand-prix-2027-f1-2027": "bahrain",
  "saudi-arabian-grand-prix-2027-f1-2027": "saudi-arabia",
  "australian-grand-prix-2027-f1-2027": "australia",
  "japanese-grand-prix-2027-f1-2027": "japan",
  "chinese-grand-prix-2027-f1-2027": "china",
  "miami-grand-prix-2027-f1-2027": "miami",
  "canadian-grand-prix-2027-f1-2027": "canada",
  "monaco-grand-prix-2027-f1-2027": "monaco",
  "portuguese-grand-prix-2027-f1-2027": "portugal",
  "british-grand-prix-2027-f1-2027": "great-britain",
  "austrian-grand-prix-2027-f1-2027": "austria",
  "belgian-grand-prix-2027-f1-2027": "belgium",
  "hungarian-grand-prix-2027-f1-2027": "hungary",
  "italian-grand-prix-2027-f1-2027": "italy",
  "spanish-grand-prix-2027-f1-2027": "spain",
  "azerbaijan-grand-prix-2027-f1-2027": "azerbaijan",
  "turkish-grand-prix-2027-f1-2027": "turkey",
  "singapore-grand-prix-2027-f1-2027": "singapore",
  "united-states-grand-prix-2027-f1-2027": "united-states",
  "mexico-city-grand-prix-2027-f1-2027": "mexico",
  "brazilian-grand-prix-2027-f1-2027": "brazil",
  "las-vegas-grand-prix-2027-f1-2027": "las-vegas",
  "qatar-grand-prix-2027-f1-2027": "qatar",
  "abu-dhabi-grand-prix-2027-f1-2027": "united-arab-emirates"
}

export type F1SessionDays = {
  /** The Sprint's day, as YYYY-MM-DD. Null when the weekend has no Sprint. */
  sprint: string | null
  /**
   * The Grand Prix day, as YYYY-MM-DD. Null for Las Vegas, a night race whose
   * day Formula 1 lists in a different time zone from the one it runs in.
   */
  race: string | null
  /** The race's timetable page on formula1.com. */
  page: string
}

function dayBefore(iso: string): string {
  const date = new Date(`${iso}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() - 1)
  return date.toISOString().slice(0, 10)
}

/**
 * The days Formula 1 lists for the Sprint and the Grand Prix on a 2027
 * weekend. Its race pages list the Grand Prix on the last day of the weekend
 * and the Sprint, where there is one, on the day before. Formula 2, Formula 3,
 * F1 Academy and Porsche Supercup publish the weekend only, so they have no
 * days here.
 */
export function f1SessionDays(weekend: F1SupportWeekend): F1SessionDays | null {
  if (weekend.status !== "scheduled") return null
  const name = F1_RACE_PAGES_2027[weekend.slug]
  if (!name) return null
  const nightRace = weekend.slug === "las-vegas-grand-prix-2027-f1-2027"
  return {
    sprint: weekend.series.sprint === true ? dayBefore(weekend.end) : null,
    race: nightRace ? null : weekend.end,
    page: `https://www.formula1.com/en/racing/2027/${name}`
  }
}

/** "Saturday, July 3". */
export function formatSupportDay(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC"
  })
}

/**
 * "Sprint: Saturday, July 3. Grand Prix: Sunday, July 4." for a weekend whose
 * days Formula 1 lists. Null when it lists none.
 */
export function f1SessionDaysLine(weekend: F1SupportWeekend): string | null {
  const days = f1SessionDays(weekend)
  if (!days) return null
  const parts: string[] = []
  if (days.sprint) parts.push(`Sprint: ${formatSupportDay(days.sprint)}.`)
  if (days.race) parts.push(`Grand Prix: ${formatSupportDay(days.race)}.`)
  return parts.length > 0 ? parts.join(" ") : null
}

/** Link text for each official page, by address. */
export const SUPPORT_SOURCE_NAMES: Record<string, string> = {
  "https://corp.formula1.com/formula-1-and-fia-announce-2026-sprint-calendar/":
    "Formula 1 2026 Sprint calendar",
  "https://corp.formula1.com/2027-calendar-announced-with-10-sprint-events/":
    "Formula 1 2027 calendar announcement",
  "https://www.fiaformula2.com/Calendar": "FIA Formula 2 calendar",
  "https://www.fiaformula3.com/Calendar": "FIA Formula 3 calendar",
  "https://www.fia.com/news/fia-formula-2-and-formula-3-championships-announce-2027-calendars":
    "FIA Formula 2 and Formula 3 2027 calendars",
  "https://www.f1academy.com/Racing-Series/Calendar":
    "F1 Academy 2026 calendar",
  "https://www.f1academy.com/Latest/20wcZgebNyW8DEsTvASDqz/f1-academy-reveals-2027-calendar":
    "F1 Academy 2027 calendar",
  "https://racing.porsche.com/mobil-1-supercup/results-season-2026":
    "Porsche Motorsport Supercup 2026 results",
  "https://racing.porsche.com/mobil-1-supercup/race-calendar-2026":
    "Porsche Motorsport Supercup 2026 race calendar",
  "https://racing.porsche.com/mobil-1-supercup/race-calendar":
    "Porsche Motorsport Supercup 2027 race calendar",
  "https://www.formula1.com/en/racing/2026": "Formula 1 2026 race calendar",
  "https://www.formula1.com/en/racing/2027": "Formula 1 2027 race calendar"
}

/** The publisher's name for an official page, for use as link text. */
export function supportSourceName(url: string): string {
  return (
    SUPPORT_SOURCE_NAMES[url] ?? new URL(url).hostname.replace(/^www\./, "")
  )
}
