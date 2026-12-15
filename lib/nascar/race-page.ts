/**
 * What a stored NASCAR race row needs from the data files to render its page:
 * the weekend it belongs to and the hero built from it. Rows of other series
 * return null, so callers can ask without checking the series first.
 */

import type { RaceVenueHero } from "@/components/races/hero/race-venue-hero"
import { nascarHeroModel } from "@/lib/nascar/model"
import { NASCAR_SERIES_SLUG, nascarWeekendForRace } from "@/lib/nascar/weekends"
import type { NascarWeekend } from "@/lib/nascar/types"

type NascarRaceRow = {
  slug?: string | null
  date?: string | Date | null
  season?: number | null
  round?: number | null
  series?: { slug?: string | null } | null
  circuit?: { name?: string | null } | null
}

export function nascarWeekendForRaceRow(
  race: NascarRaceRow
): NascarWeekend | null {
  if (race.series?.slug !== NASCAR_SERIES_SLUG) return null
  return nascarWeekendForRace(race)
}

/** Hero of a NASCAR race page, or null for every other race. */
export function nascarHeroForRaceRow(
  race: NascarRaceRow
): RaceVenueHero | null {
  const weekend = nascarWeekendForRaceRow(race)
  return weekend ? nascarHeroModel(weekend) : null
}
