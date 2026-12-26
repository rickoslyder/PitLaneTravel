import {
  getRaceByIdAction,
  getRaceBySlugAction
} from "@/actions/db/races-actions"
import { nascarRepoRace } from "@/lib/nascar/repo-race"
import {
  withCheckedDescription,
  withCheckedWeekend,
  withPublicRaceName
} from "@/lib/race-page-overrides"
import { isSlugForm } from "@/lib/slug-form"
import type { RaceWithCircuitAndSeries } from "@/types/database"

export type RacePageData = {
  race: RaceWithCircuitAndSeries
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** The race record as every public race surface reads it. */
export function publicRaceRecord<T extends RaceWithCircuitAndSeries>(
  race: T
): T {
  return withCheckedDescription(withCheckedWeekend(withPublicRaceName(race)))
}

function wrapRace(raceData: RaceWithCircuitAndSeries): RacePageData {
  return { race: publicRaceRecord(raceData) }
}

/**
 * Race lookup for the race page: a UUID primary key or a slug (series- and
 * season-agnostic). A NASCAR race with no stored row is served from the data
 * files; a stored row always wins. Both readers throw when the database fails,
 * so only a race that is really missing falls through to the other reader, the
 * data files or null.
 */
export async function loadRaceRecordForPage(
  id: string
): Promise<RacePageData | null> {
  let raceResult
  if (UUID_RE.test(id)) {
    raceResult = await getRaceByIdAction(id)
    if (!raceResult.isSuccess) {
      raceResult = await getRaceBySlugAction(id)
    }
  } else {
    raceResult = await getRaceBySlugAction(id)
    if (!raceResult.isSuccess) {
      raceResult = await getRaceByIdAction(id)
    }
  }

  const stored =
    raceResult.isSuccess && raceResult.data.circuit ? raceResult.data : null
  const raceData = stored ?? (UUID_RE.test(id) ? null : nascarRepoRace(id))
  return raceData ? wrapRace(raceData) : null
}

/**
 * Slug-only lookup for the JSON twin. A UUID or any other non-slug value is
 * not accepted, matching the sitemap's slug guard. Unknown slugs return null.
 */
export async function loadRaceRecordBySlug(
  slug: string
): Promise<RacePageData | null> {
  if (!isSlugForm(slug)) return null
  const raceResult = await getRaceBySlugAction(slug)
  const stored =
    raceResult.isSuccess && raceResult.data.circuit ? raceResult.data : null
  const raceData = stored ?? nascarRepoRace(slug)
  return raceData ? wrapRace(raceData) : null
}
