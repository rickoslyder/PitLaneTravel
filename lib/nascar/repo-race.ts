/**
 * NASCAR races served from the data files when the database has no row for
 * them. A race page needs a race row and a circuit row; until the seed has
 * been applied (see db/seeds/nascar-2027-cup.sql) these are built from the
 * same functions that write the seed, so the page shows the same schedule and
 * nothing the schedule does not say. A stored row always wins: callers ask the
 * database first and come here only when it has no such race.
 *
 * Ids are fixed values derived from the slug, valid as UUIDs, so lookups that
 * are keyed by race or circuit id find no rows instead of failing.
 */

import { createHash } from "node:crypto"
import { NASCAR_VENUE_COORDINATES } from "@/data/nascar/venue-coordinates"
import { nascarCircuitLocation, nascarCircuitName } from "@/lib/nascar/circuits"
import {
  nascarSeedRaces,
  nascarSeedSeries,
  NASCAR_SEED_COUNTRY
} from "@/lib/nascar/seed"
import { NASCAR_SEASON, nascarWeekendBySlug } from "@/lib/nascar/weekends"
import type { RaceWithCircuitAndSeries } from "@/types/database"

/** A stable UUID (version 5 layout) for a name. */
function stableUuid(name: string): string {
  const hex = createHash("sha1").update(`pitlane:${name}`).digest("hex")
  const variant = ((parseInt(hex.slice(16, 18), 16) & 0x3f) | 0x80)
    .toString(16)
    .padStart(2, "0")
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-${variant}${hex.slice(18, 20)}-${hex.slice(20, 32)}`
}

const raceIdFor = (slug: string) => stableUuid(`nascar-race:${slug}`)
const circuitIdFor = (venueSlug: string) =>
  stableUuid(`nascar-circuit:${venueSlug}`)
const seriesId = () => stableUuid("nascar-series")

/** The day the data files were read, as an instant. */
const FILES_READ_AT = "2026-12-15T00:00:00.000Z"

/** A race of the 2027 schedule by its page slug, or null. */
export function nascarRepoRace(
  slug: string | null | undefined
): RaceWithCircuitAndSeries | null {
  const weekend = nascarWeekendBySlug(slug)
  if (!weekend) return null
  const seed = nascarSeedRaces().find(race => race.slug === weekend.slug)
  const coordinates = NASCAR_VENUE_COORDINATES[weekend.venue.trackId]
  if (!seed || !coordinates) return null

  const series = nascarSeedSeries()
  const raceId = raceIdFor(weekend.slug)
  return {
    id: raceId,
    circuit_id: circuitIdFor(weekend.venue.slug),
    series_id: seriesId(),
    series: {
      id: seriesId(),
      name: series.name,
      short_name: series.shortName,
      slug: series.slug,
      event_noun: series.eventNoun,
      accent_color: series.accentColor
    },
    name: seed.name,
    date: seed.date,
    season: NASCAR_SEASON,
    round: seed.round,
    planned_round: null,
    country: NASCAR_SEED_COUNTRY,
    description: seed.description,
    cancellation_reason: null,
    weekend_start: null,
    weekend_end: null,
    status: "upcoming",
    slug: weekend.slug,
    is_sprint_weekend: false,
    openf1_meeting_key: null,
    openf1_session_key: null,
    created_at: FILES_READ_AT,
    updated_at: FILES_READ_AT,
    circuit: {
      id: circuitIdFor(weekend.venue.slug),
      name: nascarCircuitName(weekend.venue),
      country: NASCAR_SEED_COUNTRY,
      location: nascarCircuitLocation(weekend.venue),
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      image_url: null,
      track_map_url: null,
      openf1_key: null,
      openf1_short_name: null,
      timezone_id: weekend.venue.timeZone,
      timezone_name: null,
      website_url: weekend.venue.track.siteUrl,
      created_at: FILES_READ_AT,
      updated_at: FILES_READ_AT
    },
    supporting_series: weekend.duels.map((duel, index) => ({
      id: stableUuid(`nascar-duel:${weekend.slug}:${index + 1}`),
      race_id: raceId,
      series: duel.name.replace(/\bDAYTONA\b/, "Daytona"),
      round: index + 1,
      created_at: FILES_READ_AT,
      updated_at: FILES_READ_AT,
      start_time: null,
      end_time: null,
      openf1_session_key: null
    }))
  }
}

/** True for a race that `nascarRepoRace` built, never for a stored row. */
export function isNascarRepoRace(race: { id?: string | null }): boolean {
  const id = race.id
  if (!id) return false
  return nascarSeedRaces().some(seed => raceIdFor(seed.slug) === id)
}

/**
 * The circuit of a repo-served race in the shape the circuit lookup returns,
 * with no details, locations, attractions or transport rows: none are stored
 * for it, and none are made up.
 */
export function nascarRepoCircuit(race: RaceWithCircuitAndSeries) {
  const circuit = race.circuit
  if (!circuit) return null
  return {
    id: circuit.id,
    name: circuit.name,
    location: circuit.location,
    country: circuit.country,
    latitude: String(circuit.latitude),
    longitude: String(circuit.longitude),
    imageUrl: circuit.image_url,
    trackMapUrl: circuit.track_map_url,
    openf1Key: circuit.openf1_key,
    openf1ShortName: circuit.openf1_short_name,
    timezoneId: circuit.timezone_id,
    timezoneName: circuit.timezone_name,
    websiteUrl: circuit.website_url,
    createdAt: new Date(circuit.created_at),
    updatedAt: new Date(circuit.updated_at),
    details: undefined,
    airports: [],
    local_attractions: [],
    transport_info: [],
    locations: []
  }
}

/** Slugs of every race the data files can serve, in round order. */
export function nascarRepoRaceSlugs(): string[] {
  return nascarSeedRaces().map(race => race.slug)
}
