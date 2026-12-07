/**
 * Every airport locator the race pages can draw, built through the same code
 * the pages use. Shared by the basemap generator and the label tests.
 *
 * data/travel-hub-maps/locator-circuits.json is a snapshot of each circuit's
 * coordinates and stored airport rows as the public race pages served them on
 * November 29, 2026. Add a circuit there before generating its basemap.
 */
import circuitData from "@/data/travel-hub-maps/locator-circuits.json"
import {
  locatorInput,
  type LocatorAirportInput
} from "@/components/travel/airport-locator-map"
import { OFFICIAL_CIRCUIT_AIRPORTS } from "@/lib/airport-transfer"
import { loadTravelContentForRace } from "@/lib/load-race-page-content"
import type { LocatorInput } from "@/lib/locator-crop"
import { buildRaceInfoFill } from "@/lib/race-info-fill"
import type { RaceWithDetails } from "@/types/race"

export type LocatorCircuit = {
  name: string
  latitude: number
  longitude: number
  airports: {
    name: string
    code: string | null
    latitude: string | null
    longitude: string | null
    distanceKm: string | null
  }[]
}

export const LOCATOR_CIRCUITS = circuitData as LocatorCircuit[]

/**
 * "stored": the page as served, with the stored airport rows.
 * "content": the same circuit with no stored rows.
 * "curated": the official circuit airport list alone, without travel copy.
 */
export type LocatorFixtureSource = "stored" | "content" | "curated"

export type LocatorFixture = {
  circuitName: string
  source: LocatorFixtureSource
  /** The rows the Getting there section hands to the map. */
  rows: LocatorAirportInput[]
  input: LocatorInput
}

function fixtureRace(circuit: LocatorCircuit, stored: boolean) {
  return {
    slug: "",
    name: circuit.name,
    status: "upcoming",
    series: null,
    supporting_series: [],
    circuit_hub_path: null,
    circuit: {
      id: circuit.name,
      name: circuit.name,
      latitude: circuit.latitude,
      longitude: circuit.longitude,
      transport_info: [],
      locations: (stored ? circuit.airports : []).map(airport => ({
        id: `${circuit.name}-${airport.code}`,
        circuitId: circuit.name,
        type: "airport",
        name: airport.name,
        airportCode: airport.code,
        latitude: airport.latitude,
        longitude: airport.longitude,
        distanceFromCircuit: airport.distanceKm,
        transferTime: null
      }))
    }
  } as unknown as RaceWithDetails
}

function fixture(
  circuit: LocatorCircuit,
  source: LocatorFixtureSource
): LocatorFixture {
  const race = fixtureRace(circuit, source === "stored")
  const travelContent =
    source === "curated" ? null : loadTravelContentForRace(race)
  const section = buildRaceInfoFill(race, { travelContent }).sections.find(
    entry => entry.id === "getting-there"
  )
  const rows = (section?.cards ?? [])
    .filter(card => card.kind === "airport")
    .map(card => ({
      name: card.title ?? card.label,
      code: card.code,
      label: card.label,
      distance: card.value
    }))
  return {
    circuitName: circuit.name,
    source,
    rows,
    input: locatorInput(circuit.name, circuit.latitude, circuit.longitude, rows)
  }
}

/** Locators with at least one airport card, which is when a page draws one. */
export function locatorFixtures(): LocatorFixture[] {
  return LOCATOR_CIRCUITS.flatMap(circuit => {
    const sources: LocatorFixtureSource[] = ["content"]
    if (circuit.airports.length > 0) sources.unshift("stored")
    if (OFFICIAL_CIRCUIT_AIRPORTS[circuit.name]) sources.push("curated")
    return sources.map(source => fixture(circuit, source))
  }).filter(entry => entry.rows.length > 0)
}
