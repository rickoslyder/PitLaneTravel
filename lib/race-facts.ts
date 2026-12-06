/** Public, already-published race facts. Safe to import from client code. */

export type RaceFactsSessionStatus = "cancelled"

export type RaceFactsSession = {
  name: string
  start_local: string
  start_utc: string
  tz: string
  source_url?: string | null
  status?: RaceFactsSessionStatus | string | null
}

export type RaceFactsPodiumPlace = {
  pos: number
  driver: string
  team?: string | null
  time_or_gap?: string | null
}

export type RaceFactsPole = {
  driver: string
  team?: string | null
  time?: string | null
  note?: string | null
  source_url?: string | null
  session?: string | null
}

export type RaceFactsFastestLap = {
  driver: string | null
  team?: string | null
  time?: string | null
  source_url?: string | null
  lap?: number | null
}

export type RaceFactsLapRecord = {
  time: string
  holder: string
  year?: number | null
  definition?: string | null
}

export type RaceFactsResultsStatus = "final" | "provisional" | "n/a"

export type RaceFactsResults = {
  status: RaceFactsResultsStatus | string
  note?: string | null
  note_source_url?: string | null
  podium: RaceFactsPodiumPlace[]
  pole?: RaceFactsPole | null
  fastest_lap?: RaceFactsFastestLap | null
  laps_completed?: number | null
  laps_source_url?: string | null
  classification_url?: string | null
  source_url?: string | null
}

export type RaceFactsCircuit = {
  length_km: number | null
  laps: number | null
  lap_record?: RaceFactsLapRecord | null
  source_url?: string | null
  note?: string | null
  length_mi?: number | null
}

export type RaceFacts = {
  race_slug: string
  series?: string
  season?: string | number
  round?: number | null
  circuit_slug?: string
  weekend_start?: string | null
  weekend_end?: string | null
  sessions: RaceFactsSession[]
  results: RaceFactsResults
  circuit: RaceFactsCircuit
}

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/

/** Format a calendar date (YYYY-MM-DD) without shifting it across time zones. */
export function formatFactsCalendarDate(value: string): string {
  const match = DATE_ONLY.exec(value.trim())
  if (!match) return ""
  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12)
  )
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC"
  }).format(date)
}

export function formatFactsWeekendLabel(
  start: string | null | undefined,
  end: string | null | undefined
): string {
  if (!start || !end) return ""
  const startLabel = formatFactsCalendarDate(start)
  const endLabel = formatFactsCalendarDate(end)
  if (!startLabel || !endLabel) return ""
  return start === end ? startLabel : `${startLabel} - ${endLabel}`
}

export function httpsSourceUrl(href: string | null | undefined): string | null {
  if (!href?.startsWith("https://")) return null
  if (href.endsWith("-")) return null
  try {
    const url = new URL(href)
    if (url.protocol !== "https:") return null
    return href
  } catch {
    return null
  }
}

/**
 * Show a pole note only when pole is not simply the fastest qualifier.
 */
export function poleDiffersFromFastestQualifier(
  note: string | null | undefined
): boolean {
  const text = note?.trim()
  if (!text) return false
  if (/^pole\s*=\s*q2\s+fastest/i.test(text)) return false
  return true
}

export function raceFactsHasCancelledGrandPrix(facts: RaceFacts): boolean {
  const note = facts.results.note ?? ""
  if (/grand prix.*cancelled|cancelled.*grand prix/i.test(note)) return true
  return facts.sessions.some(
    session =>
      session.status === "cancelled" &&
      /grand prix|gp race|^race$/i.test(session.name)
  )
}

export function raceFactsHasListedResults(facts: RaceFacts): boolean {
  const status = facts.results.status
  if (status === "final" || status === "provisional") return true
  return raceFactsHasCancelledGrandPrix(facts)
}

export function officialSessionRows(
  facts: RaceFacts | null | undefined
): RaceFactsSession[] {
  return (facts?.sessions ?? []).filter(
    session =>
      Boolean(session.name?.trim()) &&
      Boolean(session.start_utc || session.start_local)
  )
}
