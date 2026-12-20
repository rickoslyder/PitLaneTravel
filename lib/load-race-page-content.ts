import {
  airportsForCircuit,
  curatedAirportMeta,
  displayDistanceKm
} from "@/lib/airport-transfer"
import { circuitHubHasGettingThere } from "@/lib/circuit-hub-data"
import {
  applyStoredAirports,
  getCircuitTravelContent,
  type CircuitTravelContent,
  type StoredAirportInput
} from "@/lib/circuit-travel-content"
import { getRaceFactsContent } from "@/lib/race-facts-content"
import { officialSessionRows, type RaceFacts } from "@/lib/race-facts"
import {
  nascarRaceFactsFor,
  nascarTravelContentFor
} from "@/lib/nascar/info-content"
import { nascarWeekendForRaceRow } from "@/lib/nascar/race-page"
import { slugify } from "@/lib/series"
import { travelContentForSeries } from "@/lib/series-travel-content"
import type { TransportInfoRow } from "@/lib/transport-info"
import type { RaceWithDetails } from "@/types/race"
import type { SelectCircuitLocation } from "@/db/schema"
import type { RaceScheduleSession } from "@/components/races/tabs/race-tab-visibility"

function clean(value: string | null | undefined): string | null {
  const text = value?.trim()
  return text ? text : null
}

export function circuitContentSlug(race: RaceWithDetails): string | null {
  const path = clean(race.circuit_hub_path)
  if (path?.startsWith("/circuits/")) {
    const slug = path.slice("/circuits/".length).replace(/\/+$/, "")
    if (slug && !slug.includes("/")) return slug
  }
  const name = clean(race.circuit?.name)
  return name ? slugify(name) : null
}

function storedAirportInput(
  airport: SelectCircuitLocation,
  circuitName: string | null | undefined
): StoredAirportInput {
  const meta = curatedAirportMeta(circuitName, airport.airportCode)
  return {
    name: airport.name,
    code: airport.airportCode ?? null,
    distance:
      displayDistanceKm(airport.distanceFromCircuit) ??
      displayDistanceKm(meta?.distanceKm ?? null)
  }
}

function officialDistancePhrase(distanceKm: number | null): string | null {
  const distance = displayDistanceKm(distanceKm)
  return distance ? `about ${distance}` : null
}

/**
 * When published travel copy has no distance, fill the official curated
 * figure and record its source. Draft overrides still block stored/DB
 * numbers from appearing beside the card.
 */
function applyOfficialCuratedDistances(
  content: CircuitTravelContent,
  circuitName: string | null | undefined
): CircuitTravelContent {
  const sources = [...content.sources]
  let changed = false
  const nearestAirports = content.keyFacts.nearestAirports.map(row => {
    if (clean(row.distance)) return row
    const meta = curatedAirportMeta(circuitName, row.code ?? null)
    const distance = officialDistancePhrase(meta?.distanceKm ?? null)
    if (!distance || !meta?.sourceUrl?.startsWith("https://")) return row
    if (!sources.includes(meta.sourceUrl)) sources.push(meta.sourceUrl)
    changed = true
    return {
      ...row,
      distance,
      distanceSource: "official" as const
    }
  })
  if (!changed) return content
  return {
    ...content,
    sources,
    keyFacts: {
      ...content.keyFacts,
      nearestAirports
    }
  }
}

export function loadTravelContentForRace(
  race: RaceWithDetails
): CircuitTravelContent | null {
  const slug = circuitContentSlug(race)
  const published = slug ? getCircuitTravelContent(slug) : null
  if (!published) return null
  const raw = travelContentForSeries(published, {
    seriesSlug: race.series?.slug,
    season: race.season
  })
  const airports = airportsForCircuit(race.circuit)
  return applyOfficialCuratedDistances(
    applyStoredAirports(
      raw,
      airports.map(airport => storedAirportInput(airport, race.circuit?.name))
    ),
    race.circuit?.name
  )
}

export function hubHasGettingThereForRace(race: RaceWithDetails): boolean {
  const circuit = race.circuit
  if (!circuit?.id || !circuit.name) return false
  return circuitHubHasGettingThere({
    circuit: { id: circuit.id, name: circuit.name },
    locations: circuit.locations ?? [],
    transport: (circuit.transport_info ?? []) as TransportInfoRow[],
    series: race.series?.slug ? [{ slug: race.series.slug }] : []
  })
}

export function scheduleSessionsFromFacts(
  facts: RaceFacts | null
): RaceScheduleSession[] {
  return officialSessionRows(facts ?? undefined).map(session => ({
    startTime: session.start_utc,
    start_time: session.start_utc,
    time: session.start_utc
  }))
}

export type RacePageContent = {
  travelContent: CircuitTravelContent | null
  hubHasTravel: boolean
  raceFacts: RaceFacts | null
  scheduleSessions: RaceScheduleSession[]
}

/** Server-only loader for race page Information and Schedule tabs. */
export function loadRacePageContent(race: RaceWithDetails): RacePageContent {
  const nascarWeekend = nascarWeekendForRaceRow(race)
  if (nascarWeekend) {
    // A NASCAR weekend is described by the schedule and venue data files.
    const raceFacts = nascarRaceFactsFor(nascarWeekend)
    return {
      travelContent: nascarTravelContentFor(nascarWeekend),
      hubHasTravel: hubHasGettingThereForRace(race),
      raceFacts,
      scheduleSessions: scheduleSessionsFromFacts(raceFacts)
    }
  }
  const travelContent = loadTravelContentForRace(race)
  const raceFacts = race.slug ? getRaceFactsContent(race.slug) : null
  return {
    travelContent,
    hubHasTravel: hubHasGettingThereForRace(race),
    raceFacts,
    scheduleSessions: scheduleSessionsFromFacts(raceFacts)
  }
}
