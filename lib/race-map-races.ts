/**
 * Input for the race map list. Only the fields the filter and sort read are
 * required, so callers can pass the full race rows unchanged.
 */
export type RaceMapRaceLike = {
  date: string
  season?: number | null
}

function seasonOf(race: RaceMapRaceLike): number | null {
  if (typeof race.season === "number" && Number.isFinite(race.season)) {
    return race.season
  }
  const timestamp = Date.parse(race.date)
  if (Number.isNaN(timestamp)) return null
  return new Date(timestamp).getUTCFullYear()
}

function timestampOf(race: RaceMapRaceLike): number {
  const timestamp = Date.parse(race.date)
  return Number.isNaN(timestamp) ? Number.POSITIVE_INFINITY : timestamp
}

/**
 * Keeps races in the current or next season, so the map does not open on a
 * season that has already gone by. Unfinished races (date on or after the
 * start of today, UTC) come first, soonest first; finished races follow,
 * earliest first. `now` is passed in so the result is stable within a request.
 */
export function raceMapRaces<T extends RaceMapRaceLike>(
  races: readonly T[],
  now: Date
): T[] {
  const currentYear = now.getUTCFullYear()
  const nextYear = currentYear + 1
  const startOfTodayUtc = Date.UTC(
    currentYear,
    now.getUTCMonth(),
    now.getUTCDate()
  )

  return races
    .filter(race => {
      const season = seasonOf(race)
      return season === currentYear || season === nextYear
    })
    .map(race => ({ race, timestamp: timestampOf(race) }))
    .sort((a, b) => {
      const aUpcoming = a.timestamp >= startOfTodayUtc
      const bUpcoming = b.timestamp >= startOfTodayUtc
      if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1
      return a.timestamp - b.timestamp
    })
    .map(entry => entry.race)
}
