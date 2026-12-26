import type { RaceCompanionInput } from "@/lib/companion/race-companion"

export type RaceCompanionSubject = {
  id: string
  slug: string | null
  date: string
  country?: string | null
  circuit?: {
    name?: string | null
    country?: string | null
  } | null
}

/**
 * The companion read input for one race, shared by the race page, the JSON
 * twin and the plain-text corpus so all three read the same companion record.
 * Callers that loaded a fuller circuit record may pass its `country` and
 * `circuitName`; otherwise the race row's own circuit fields are used.
 */
export function raceCompanionInputForRace(
  race: RaceCompanionSubject,
  options: {
    now?: Date
    country?: string | null
    circuitName?: string | null
  } = {}
): RaceCompanionInput {
  return {
    raceId: race.id,
    raceSlug: race.slug,
    raceDate: race.date,
    country: options.country ?? race.circuit?.country ?? race.country ?? null,
    circuitName: options.circuitName ?? race.circuit?.name ?? null,
    now: options.now
  }
}
