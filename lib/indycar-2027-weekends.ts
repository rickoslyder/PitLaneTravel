import { INDYCAR_2027_WEEKENDS } from "@/data/indycar-2027-weekends"

type WeekendRace = {
  slug?: string | null
  name: string
  weekend_start?: string | null
  weekend_end?: string | null
}

/**
 * Overlays verified 2027 IndyCar weekend dates and official names onto a
 * display-mapped race row, keyed by slug. The race day (`date`) and the slug
 * are never changed; races with no overlay entry pass through unchanged.
 */
export function applyIndycar2027Overlay<T extends WeekendRace>(race: T): T {
  const overlay = race.slug ? INDYCAR_2027_WEEKENDS[race.slug] : undefined
  if (!overlay) return race
  return Object.assign({}, race, {
    name: overlay.officialName ?? race.name,
    weekend_start: overlay.weekendStart ?? race.weekend_start,
    weekend_end: overlay.weekendEnd ?? race.weekend_end
  })
}
