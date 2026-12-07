import { CIRCUIT_DE_BARCELONA_CATALUNYA } from "./circuit-de-barcelona-catalunya"
import { INDIANAPOLIS_MOTOR_SPEEDWAY } from "./indianapolis-motor-speedway"
import { INDIANAPOLIS_MOTOR_SPEEDWAY_ROAD_COURSE } from "./indianapolis-motor-speedway-road-course"
import { MID_OHIO_SPORTS_CAR_COURSE } from "./mid-ohio-sports-car-course"
import { ROAD_AMERICA } from "./road-america"
import { STREETS_OF_DETROIT } from "./streets-of-detroit"
import { STREETS_OF_MARKHAM } from "./streets-of-markham"
import type { IndyCarVenue } from "./types"

export type * from "./types"

/** Series slug and season the venue guides cover. */
export const INDYCAR_SERIES_SLUG = "indycar"
export const INDYCAR_VENUE_SEASON = 2027
/** Races on the 2027 calendar. */
export const INDYCAR_2027_ROUNDS = 18

/**
 * One entry per 2027 IndyCar circuit, keyed by circuit hub slug. A venue is
 * "pending" until its guide is written; a pending venue renders nothing
 * beyond its existing circuit page. Each venue lives in its own file.
 */
const pending = (slug: string, name: string): IndyCarVenue => ({
  slug,
  name,
  status: "pending"
})

export const INDYCAR_VENUES: readonly IndyCarVenue[] = [
  pending("streets-of-st-petersburg", "Streets of St. Petersburg"),
  pending("phoenix-raceway", "Phoenix Raceway"),
  pending("streets-of-arlington", "Streets of Arlington"),
  pending("barber-motorsports-park", "Barber Motorsports Park"),
  pending("streets-of-long-beach", "Streets of Long Beach"),
  pending("kansas-speedway", "Kansas Speedway"),
  INDIANAPOLIS_MOTOR_SPEEDWAY_ROAD_COURSE,
  INDIANAPOLIS_MOTOR_SPEEDWAY,
  STREETS_OF_DETROIT,
  pending(
    "world-wide-technology-raceway-gateway",
    "World Wide Technology Raceway"
  ),
  ROAD_AMERICA,
  MID_OHIO_SPORTS_CAR_COURSE,
  CIRCUIT_DE_BARCELONA_CATALUNYA,
  pending("portland-international-raceway", "Portland International Raceway"),
  STREETS_OF_MARKHAM,
  pending("milwaukee-mile", "Milwaukee Mile"),
  pending("weathertech-raceway-laguna-seca", "WeatherTech Raceway Laguna Seca")
]

/** The registered venue for a circuit hub slug, built or not. */
export function getIndyCarVenue(
  slug: string | null | undefined,
  registry: readonly IndyCarVenue[] = INDYCAR_VENUES
): IndyCarVenue | null {
  if (!slug) return null
  return registry.find(venue => venue.slug === slug) ?? null
}

/** The venue, only when its guide has been built. */
export function getBuiltIndyCarVenue(
  slug: string | null | undefined,
  registry: readonly IndyCarVenue[] = INDYCAR_VENUES
): IndyCarVenue | null {
  const venue = getIndyCarVenue(slug, registry)
  return venue?.status === "built" ? venue : null
}

/** `/circuits/<slug>` or `/circuits/<slug>#section` to the slug, else null. */
export function circuitSlugFromHubPath(
  path: string | null | undefined
): string | null {
  const match = /^\/circuits\/([a-z0-9-]+)(?:[/?#]|$)/.exec(path?.trim() ?? "")
  return match ? match[1] : null
}

/** Built venue for a 2027 IndyCar race, from its circuit hub path. */
export function getBuiltIndyCarVenueForRace(
  race: {
    seriesSlug?: string | null
    season?: number | null
    circuitHubPath?: string | null
  },
  registry: readonly IndyCarVenue[] = INDYCAR_VENUES
): IndyCarVenue | null {
  if (race.seriesSlug !== INDYCAR_SERIES_SLUG) return null
  if (race.season !== INDYCAR_VENUE_SEASON) return null
  return getBuiltIndyCarVenue(
    circuitSlugFromHubPath(race.circuitHubPath),
    registry
  )
}
