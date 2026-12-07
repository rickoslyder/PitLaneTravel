import { BARBER_MOTORSPORTS_PARK } from "./barber-motorsports-park"
import { CIRCUIT_DE_BARCELONA_CATALUNYA } from "./circuit-de-barcelona-catalunya"
import { INDIANAPOLIS_MOTOR_SPEEDWAY } from "./indianapolis-motor-speedway"
import { INDIANAPOLIS_MOTOR_SPEEDWAY_ROAD_COURSE } from "./indianapolis-motor-speedway-road-course"
import { KANSAS_SPEEDWAY } from "./kansas-speedway"
import { MID_OHIO_SPORTS_CAR_COURSE } from "./mid-ohio-sports-car-course"
import { MILWAUKEE_MILE } from "./milwaukee-mile"
import { PHOENIX_RACEWAY } from "./phoenix-raceway"
import { PORTLAND_INTERNATIONAL_RACEWAY } from "./portland-international-raceway"
import { ROAD_AMERICA } from "./road-america"
import { STREETS_OF_ARLINGTON } from "./streets-of-arlington"
import { STREETS_OF_DETROIT } from "./streets-of-detroit"
import { STREETS_OF_LONG_BEACH } from "./streets-of-long-beach"
import { STREETS_OF_MARKHAM } from "./streets-of-markham"
import { STREETS_OF_ST_PETERSBURG } from "./streets-of-st-petersburg"
import { WEATHERTECH_RACEWAY_LAGUNA_SECA } from "./weathertech-raceway-laguna-seca"
import { WORLD_WIDE_TECHNOLOGY_RACEWAY } from "./world-wide-technology-raceway-gateway"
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
  STREETS_OF_ST_PETERSBURG,
  PHOENIX_RACEWAY,
  STREETS_OF_ARLINGTON,
  BARBER_MOTORSPORTS_PARK,
  STREETS_OF_LONG_BEACH,
  KANSAS_SPEEDWAY,
  INDIANAPOLIS_MOTOR_SPEEDWAY_ROAD_COURSE,
  INDIANAPOLIS_MOTOR_SPEEDWAY,
  STREETS_OF_DETROIT,
  WORLD_WIDE_TECHNOLOGY_RACEWAY,
  ROAD_AMERICA,
  MID_OHIO_SPORTS_CAR_COURSE,
  CIRCUIT_DE_BARCELONA_CATALUNYA,
  PORTLAND_INTERNATIONAL_RACEWAY,
  STREETS_OF_MARKHAM,
  MILWAUKEE_MILE,
  WEATHERTECH_RACEWAY_LAGUNA_SECA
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
