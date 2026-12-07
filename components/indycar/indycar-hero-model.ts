import type { RaceVenueHero } from "@/components/races/hero/race-venue-hero"
import {
  getBuiltIndyCarVenueForRace,
  INDYCAR_2027_ROUNDS,
  type IndyCarVenue
} from "@/content/indycar-venues"
import { circuitTypeForSlug } from "@/data/indycar-circuit-types"
import { INDYCAR_VENUE_PHOTOS } from "@/data/indycar-venue-photos"
import { circuitHubPath } from "@/lib/circuit-hubs"

type HeroRace = {
  season?: number | null
  round?: number | null
  series?: { slug?: string | null } | null
  circuit?: { name?: string | null } | null
}

/** The built venue of a 2027 IndyCar race, from its stored circuit name. */
export function indyCarVenueForRaceRow(race: HeroRace): IndyCarVenue | null {
  const name = race.circuit?.name?.trim()
  return getBuiltIndyCarVenueForRace({
    seriesSlug: race.series?.slug,
    season: race.season,
    circuitHubPath: name ? circuitHubPath(name) : null
  })
}

/** The venue guide's "Dates" line for the key facts, when it has one. */
export function indyCarKeyFactsDates(race: HeroRace): string | null {
  return indyCarVenueForRaceRow(race)?.template?.keyFactsDates ?? null
}

/** Hero data of a venue race page, or null for every other race. */
export function indyCarHeroModel(race: HeroRace): RaceVenueHero | null {
  const venue = indyCarVenueForRaceRow(race)
  const page = venue?.racePage
  const template = venue?.template
  if (!venue || !page || !template) return null
  const photos = INDYCAR_VENUE_PHOTOS[venue.slug]
  return {
    title: page.title,
    eyebrow: race.round
      ? `IndyCar · Round ${race.round} of ${INDYCAR_2027_ROUNDS}`
      : "IndyCar",
    lead: page.statusText,
    dateText: template.heroDateText,
    placeText: template.placeText,
    circuitType: circuitTypeForSlug(venue.slug),
    photo: photos?.hero ?? null,
    mobilePhoto: photos?.["hero-mobile"] ?? null
  }
}
