/**
 * Checked facts and wording for individual race pages, applied in code where
 * the stored row is stale or describes another series. No database writes.
 * Client-safe: no server-only imports.
 */

import { trackMapForSlug } from "@/data/track-maps"
import { slugify } from "@/lib/series"
import { transportRowsForSeries } from "@/lib/series-travel-content"
import type { RaceWithDetails } from "@/types/race"

export const SPA_WEC_2027_SLUG =
  "totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027"
export const GERMANY_MOTOGP_2027_SLUG = "grand-prix-of-germany-2027-motogp-2027"
export const BAHRAIN_IN_MALAYSIA_2026_SLUG =
  "bahrain-grand-prix-in-malaysia-2026-f1-2026"
export const BAHRAIN_SAKHIR_2026_SLUG = "bahrain-grand-prix-2026-f1-2026"

const SPA_WEC_2027_SOURCE =
  "https://www.fiawec.com/en/race/totalenergies-6-hours-of-spa-francorchamps-2027"

export interface RaceAtAGlance {
  raceStart: string
  sessionsNote: string
  lengthKm: number
  turns: number
  sourceName: string
  sourceUrl: string
}

const AT_A_GLANCE: Record<string, RaceAtAGlance> = {
  [SPA_WEC_2027_SLUG]: {
    raceStart: "Saturday, May 15, 2027, 2:00 PM local time",
    sessionsNote:
      "Thursday and Friday session times have not been published yet.",
    lengthKm: 7.004,
    turns: 20,
    sourceName: "FIA WEC",
    sourceUrl: SPA_WEC_2027_SOURCE
  }
}

export function raceAtAGlance(
  slug: string | null | undefined
): RaceAtAGlance | null {
  return slug ? (AT_A_GLANCE[slug] ?? null) : null
}

/** Pages that show the plain no-photo hero, without a line about a photo. */
export function hidesPhotoPendingNote(
  slug: string | null | undefined
): boolean {
  return slug === SPA_WEC_2027_SLUG
}

const PUBLIC_NAMES: Record<string, string> = {
  [BAHRAIN_IN_MALAYSIA_2026_SLUG]: "Bahrain Grand Prix in Malaysia 2026"
}

/** The race name for the page title and heading. */
export function withPublicRaceName<
  T extends { slug?: string | null; name: string }
>(race: T): T {
  const name = race.slug ? PUBLIC_NAMES[race.slug] : undefined
  return name ? { ...race, name } : race
}

const DESCRIPTIONS: Record<string, string> = {
  [GERMANY_MOTOGP_2027_SLUG]:
    "The 2027 Grand Prix of Germany is on July 9–11, 2027 on the [official MotoGP calendar](https://www.motogp.com/en/calendar/2027), checked December 7, 2026. Session times have not been announced yet."
}

function withSeriesTransport(race: RaceWithDetails): RaceWithDetails {
  const circuit = race.circuit
  if (!circuit) return race
  const transport = transportRowsForSeries(circuit.transport_info, {
    circuitSlug: slugify(circuit.name),
    seriesSlug: race.series?.slug,
    season: race.season
  })
  if (transport === circuit.transport_info) return race
  return { ...race, circuit: { ...circuit, transport_info: transport } }
}

/**
 * Track figures, diagram, transport and description for the race page panels.
 */
export function withRacePageOverrides(input: RaceWithDetails): RaceWithDetails {
  const race = withSeriesTransport(input)
  const description = race.slug ? DESCRIPTIONS[race.slug] : undefined
  const glance = raceAtAGlance(race.slug)
  const named = description ? { ...race, description } : race
  if (!glance || !named.circuit) return named

  const details = named.circuit.details
  return {
    ...named,
    circuit: {
      ...named.circuit,
      // The stored diagram is the Formula 1 graphic with DRS zones drawn in.
      track_map_url: trackMapForSlug(slugify(named.circuit.name))?.src ?? null,
      details: details
        ? {
            ...details,
            length: glance.lengthKm,
            corners: glance.turns,
            drs_zones: 0
          }
        : details
    }
  }
}
