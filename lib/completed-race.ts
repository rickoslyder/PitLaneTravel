import { raceHasFinished, type FinishedRaceInput } from "@/lib/finished-race"
import { roundWasReplaced } from "@/lib/replaced-rounds"
import type { FinishedRaceFollowOn } from "@/lib/finished-race-next-edition"
import { ABU_DHABI_2026_RACE_SLUG } from "@/data/races/abu-dhabi-grand-prix-2026-result"

/** What a completed race page shows when a result is not on file. */
export const RESULT_NOT_LISTED = "Not listed yet"

/** True once the race has run. A round that was called off never ran. */
export function raceHasRun(
  race: FinishedRaceInput & { slug?: string | null },
  now: Date
): boolean {
  return !roundWasReplaced(race.slug) && raceHasFinished(race, now)
}

/**
 * True when the page should show the completed-race block: the race has run,
 * was not called off, and does not have its own post-race page. The Abu Dhabi
 * 2026 page keeps its own layout, which already holds a result block.
 */
export function showsCompletedRaceState(
  race: FinishedRaceInput & { slug?: string | null },
  now: Date
): boolean {
  if (race.slug === ABU_DHABI_2026_RACE_SLUG) return false
  return raceHasRun(race, now)
}

export type CompletedRaceNextLink = {
  kind: "next-edition" | "next-race"
  href: string
  name: string
}

/**
 * Where a finished race sends the reader next: the same race's next edition
 * when there is one in the same series, otherwise the series' next race.
 */
export function completedRaceNextLink(
  followOn: FinishedRaceFollowOn | null | undefined
): CompletedRaceNextLink | null {
  const edition = followOn?.nextEdition
  if (edition?.sameSeries) {
    return { kind: "next-edition", href: edition.href, name: edition.name }
  }
  const next = followOn?.nextInSeries
  if (next) return { kind: "next-race", href: next.href, name: next.name }
  return null
}
