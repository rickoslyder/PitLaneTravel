import type { RaceCalendarEntry } from "@/lib/companion/schemas"
import { todayIso } from "@/lib/companion/dates"
import {
  SERIES_NAMES,
  SERIES_SLUGS,
  circuitName,
  countryName,
  formatWeekend,
  matchCircuits,
  matchRaces,
  normalizeSeries,
  resolveCountryCode,
  type SeriesSlug
} from "@/lib/mcp/catalog"
import { failure, type McpCandidate, type ToolFailure } from "@/lib/mcp/results"
import { racePageUrl } from "@/lib/mcp/site"

/** Turns what a caller typed into one race, circuit or country. */

export type RaceSummary = {
  race_slug: string
  event: string
  series: SeriesSlug
  series_name: string
  circuit_slug: string
  circuit_name: string
  country_code: string
  country: string
  start: string
  end: string
  dates: string
  url: string
}

export function raceSummary(race: RaceCalendarEntry): RaceSummary {
  return {
    race_slug: race.race_slug,
    event: race.event,
    series: race.series,
    series_name: SERIES_NAMES[race.series],
    circuit_slug: race.circuit_slug,
    circuit_name: circuitName(race.circuit_slug),
    country_code: race.country_code,
    country: countryName(race.country_code),
    start: race.start,
    end: race.end,
    dates: formatWeekend(race.start, race.end),
    url: racePageUrl(race.race_slug)
  }
}

export function raceLine(race: RaceSummary): string {
  return `${race.event} (${race.series_name}), ${race.dates}, ${race.circuit_name}, ${race.country} [${race.race_slug}]`
}

const raceCandidate = (race: RaceCalendarEntry): McpCandidate => ({
  value: race.race_slug,
  label: raceLine(raceSummary(race))
})

export function seriesFailure(input: string): ToolFailure {
  return failure(
    "McpInvalidInputError",
    `"${input}" is not a series we cover.`,
    `Use one of: ${SERIES_SLUGS.join(", ")}.`
  )
}

export function parseSeries(
  input: string | undefined
): { ok: true; series: SeriesSlug | null } | ToolFailure {
  if (input === undefined) return { ok: true, series: null }
  const series = normalizeSeries(input)
  return series ? { ok: true, series } : seriesFailure(input)
}

export type RaceLookup =
  | {
      ok: true
      race: RaceCalendarEntry
      /** Other races at the same circuit that the query also matched. */
      alternatives: RaceCalendarEntry[]
    }
  | ToolFailure

const MAX_CANDIDATES = 10

/**
 * One race for a query. Several races at one circuit resolve to the next
 * upcoming one, with the others listed; several circuits is an ambiguity the
 * caller has to settle.
 */
export function lookupRace(
  query: string,
  seriesInput: string | undefined,
  now: Date
): RaceLookup {
  const series = parseSeries(seriesInput)
  if (!series.ok) return series
  const matches = matchRaces(query, series.series)
  if (matches.length === 0) {
    return failure(
      "McpNotFoundError",
      `No race on the calendar matches "${query}".`,
      "Call find_races (for example with a series or country) and pass a race_slug from the result."
    )
  }
  const circuits = new Set(matches.map(race => race.circuit_slug))
  if (circuits.size > 1) {
    return failure(
      "McpAmbiguousQueryError",
      `"${query}" matches races at ${circuits.size} circuits.`,
      "Call again with one of these race slugs.",
      matches.slice(0, MAX_CANDIDATES).map(raceCandidate)
    )
  }
  const today = todayIso(now)
  const race = matches.find(r => r.end >= today) ?? matches[matches.length - 1]
  return {
    ok: true,
    race,
    alternatives: matches.filter(r => r.race_slug !== race.race_slug)
  }
}

export function alternativesNotice(
  race: RaceCalendarEntry,
  alternatives: RaceCalendarEntry[]
): string | null {
  if (alternatives.length === 0) return null
  const others = alternatives
    .slice(0, 5)
    .map(r => `${r.event}, ${formatWeekend(r.start, r.end)} (${r.race_slug})`)
    .join("; ")
  return `Showing the next race at this circuit, ${race.event}. Also matched: ${others}. Pass a race slug or series to pick another.`
}

export type PlaceLookup =
  | {
      ok: true
      kind: "circuit"
      circuit_slug: string
      circuit_name: string
      country_code: string | null
      races: RaceCalendarEntry[]
    }
  | { ok: true; kind: "country"; country_code: string }
  | ToolFailure

/** A circuit where the query names one venue, otherwise a country. */
export function lookupPlace(query: string): PlaceLookup {
  // Two letters are a country code, never a word from a circuit name.
  const isCode = query.trim().length === 2
  const circuits = isCode ? [] : matchCircuits(query)
  if (circuits.length === 1) {
    const [hit] = circuits
    return {
      ok: true,
      kind: "circuit",
      circuit_slug: hit.slug,
      circuit_name: hit.name,
      country_code: hit.races[0]?.country_code ?? null,
      races: hit.races
    }
  }
  const code = resolveCountryCode(query)
  if (code) return { ok: true, kind: "country", country_code: code }
  if (circuits.length > 1) {
    return failure(
      "McpAmbiguousQueryError",
      `"${query}" matches ${circuits.length} circuits.`,
      "Call again with one circuit slug.",
      circuits
        .slice(0, MAX_CANDIDATES)
        .map(c => ({ value: c.slug, label: c.name }))
    )
  }
  return failure(
    "McpNotFoundError",
    `No race, circuit or country matches "${query}".`,
    "Pass a race slug from find_races, a circuit name such as Monza, or a country name or two-letter code."
  )
}
