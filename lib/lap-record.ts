import { F1_LAP_RECORDS } from "@/data/f1-lap-records"

/**
 * Structural input for {@link lapRecordForRace}. Accepts a race row (for example
 * `RaceWithDetails`) without importing the full type graph.
 */
export interface RaceLapRecordInput {
  series?: { slug: string } | null
  circuit?: {
    name?: string | null
    details?: {
      lap_record_time?: string | null
      lap_record_driver?: string | null
      lap_record_year?: number | null
    } | null
  } | null
}

export interface RaceLapRecord {
  time: string
  driver: string
  year: number
  /** Official source URL when the value came from the F1 map; null for database values. */
  sourceUrl: string | null
}

/**
 * Resolve the lap record to show for a race.
 *
 * Only F1 races have a lap record here. Non-F1 series (MotoGP, Formula E, …)
 * return null so the row is hidden entirely. For F1, the official formula1.com
 * values win over the database; otherwise the database values are used only when
 * all of time, driver and year are present.
 */
export function lapRecordForRace(
  race: RaceLapRecordInput
): RaceLapRecord | null {
  if (race.series?.slug !== "f1") return null

  const circuitName = race.circuit?.name
  const official = circuitName ? F1_LAP_RECORDS[circuitName] : undefined
  if (official) {
    return {
      time: official.time,
      driver: official.driver,
      year: official.year,
      sourceUrl: official.sourceUrl
    }
  }

  const details = race.circuit?.details
  if (
    details?.lap_record_time &&
    details.lap_record_driver &&
    details.lap_record_year
  ) {
    return {
      time: details.lap_record_time,
      driver: details.lap_record_driver,
      year: details.lap_record_year,
      sourceUrl: null
    }
  }

  return null
}
