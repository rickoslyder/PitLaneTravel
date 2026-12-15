/**
 * Display overlay for the 2027 NASCAR Cup Series race rows, the same pattern
 * as lib/indycar-2027-weekends.ts: the stored race names carry the season year
 * so every slug reads "{name}-2027-nascar-2027" (Search Console can filter on
 * "nascar"), and the overlay swaps in the clean official name for display.
 * The race day (`date`) and the slug are never changed; rows with no overlay
 * entry pass through unchanged. The names come from the calendar seed file,
 * the single source of truth for the season.
 */

import calendarData from "@/data/seeds/nascar-2027-calendar.json"
import { buildRaceSlug } from "@/lib/series"

interface Nascar2027Weekend {
  officialName?: string
}

function slugFor(race: { name: string; country: string }): string {
  return buildRaceSlug(
    {
      slug: "nascar",
      name: "NASCAR Cup Series",
      shortName: "NASCAR",
      eventNoun: "Race"
    },
    { name: race.name, country: race.country, season: calendarData.season }
  )
}

export const NASCAR_2027_WEEKENDS: Record<string, Nascar2027Weekend> =
  Object.fromEntries(
    calendarData.races.map(race => [
      slugFor(race),
      { officialName: race.displayName ?? race.name }
    ])
  )

export function applyNascar2027Overlay<
  T extends { slug?: string | null; name: string }
>(race: T): T {
  const overlay = race.slug ? NASCAR_2027_WEEKENDS[race.slug] : undefined
  if (!overlay) return race
  return Object.assign({}, race, {
    name: overlay.officialName ?? race.name
  })
}
