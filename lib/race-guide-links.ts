/**
 * The Abu Dhabi guide is evergreen. It is linked from any season of the
 * Yas Marina race from 2026 onward, and from the authored 2026 slug. The 2025
 * race page is intentionally absent.
 * The 7 Dec 2027 text swap stays in the guide markdown; this map does not
 * need to change for that swap unless the race slug changes.
 */
const RACE_SLUG_TO_GUIDE: Record<string, string> = {
  "abu-dhabi-grand-prix-2026-f1-2026": "abu-dhabi-grand-prix-travel-guide"
}

/** Circuit-keyed lookup, so a later season of the same race still links. */
const CIRCUIT_NAME_TO_GUIDE: Record<string, string> = {
  "Yas Marina Circuit": "abu-dhabi-grand-prix-travel-guide"
}

/** Earliest season that should link to the circuit guide. */
const CIRCUIT_GUIDE_MIN_SEASON = 2026

export type RaceGuideInput =
  | string
  | {
      slug?: string | null
      circuitName?: string | null
      season?: number | null
      /** Series slug, e.g. "f1". The circuit guides are F1 guides. */
      seriesSlug?: string | null
    }
  | null
  | undefined

export function guideSlugForRace(race: RaceGuideInput): string | null {
  if (!race) return null
  if (typeof race === "string") return RACE_SLUG_TO_GUIDE[race] ?? null

  const isF1 = !race.seriesSlug || race.seriesSlug === "f1"
  if (isF1 && race.circuitName) {
    const guide = CIRCUIT_NAME_TO_GUIDE[race.circuitName]
    if (
      guide &&
      typeof race.season === "number" &&
      race.season >= CIRCUIT_GUIDE_MIN_SEASON
    ) {
      return guide
    }
  }

  if (race.slug) return RACE_SLUG_TO_GUIDE[race.slug] ?? null
  return null
}
