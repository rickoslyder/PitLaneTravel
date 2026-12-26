import { slugify } from "@/lib/series"

/** The race fields analytics needs. Satisfied by every race type in the app. */
export type AnalyticsRaceLike = {
  slug?: string | null
  season?: number | null
  series?: { slug?: string | null } | null
  circuit?: { name?: string | null } | null
}

export type RaceAnalyticsContext = {
  race_slug?: string
  series?: string
  circuit_slug?: string
  season?: number
}

/**
 * Public content identifiers for a race: race slug, series slug, circuit slug
 * and season. Missing values are omitted. Never includes a database id.
 */
export function raceAnalyticsContext(
  race: AnalyticsRaceLike | null | undefined
): RaceAnalyticsContext {
  if (!race) return {}
  const circuitName = race.circuit?.name
  const circuit_slug = circuitName ? slugify(circuitName) : undefined
  return {
    race_slug: race.slug || undefined,
    series: race.series?.slug || undefined,
    circuit_slug: circuit_slug || undefined,
    season: race.season ?? undefined
  }
}
