import { CompanionFailure, companionErrors } from "@/lib/companion/errors"
import { getCompanionDataset } from "@/lib/companion/loader"
import { monthName, raceMonth } from "@/lib/companion/packing-compose"
import type {
  CircuitClimate,
  CircuitNote,
  CompanionDataset,
  PackingList,
  RaceCalendarEntry,
  UniversalPackingList
} from "@/lib/companion/schemas"

/**
 * Read API for packing lists and climate profiles. Plain, JSON-serialisable
 * values, so the race page, the JSON twin, the API and the MCP tools can all
 * return them as they are. Every read throws a tagged `CompanionFailure` for
 * an unknown slug or month.
 */

export const CLIMATE_DISCLAIMER =
  "Historical climate normals, not a forecast. Conditions on the day can differ."

/** The base list every race trip starts from. */
export function getUniversalPackingList(): UniversalPackingList {
  const [list] = getCompanionDataset().universal_packing_lists
  return list
}

export type CircuitClimateProfile = {
  circuit_slug: string
  month: number
  month_name: string
  /** `historical_normals`: a long-run average for the month, never a forecast. */
  kind: "historical_normals"
  disclaimer: string
  basis: CircuitClimate["basis"]
  reference_period: string
  station: CircuitClimate["station"]
  normals: CircuitClimate["months"][number]
  caveat: string | null
  sources: CircuitClimate["sources"]
  verified_at: string
  review_by: string
}

/** One circuit's climate normals for one month (1 to 12). */
export function getCircuitClimateProfile(
  circuitSlug: string,
  month: number
): CircuitClimateProfile {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new CompanionFailure(
      companionErrors.validation("climate month", `got ${month}, want 1 to 12`)
    )
  }
  const record = getCompanionDataset().circuit_climates.find(
    c => c.circuit_slug === circuitSlug
  )
  if (!record) {
    throw new CompanionFailure(
      companionErrors.notFound("circuit climate", circuitSlug)
    )
  }
  return {
    circuit_slug: record.circuit_slug,
    month,
    month_name: monthName(month),
    kind: "historical_normals",
    disclaimer: CLIMATE_DISCLAIMER,
    basis: record.basis,
    reference_period: record.reference_period,
    station: record.station,
    normals: record.months[month - 1],
    caveat: record.caveat ?? null,
    sources: record.sources,
    verified_at: record.verified_at,
    review_by: record.review_by
  }
}

/** The official bag policy and venue notes for a circuit, when one was verified. */
export function getCircuitNotes(circuitSlug: string): CircuitNote | null {
  return (
    getCompanionDataset().circuit_notes.find(
      n => n.circuit_slug === circuitSlug
    ) ?? null
  )
}

export type RacePackingList = {
  race: RaceCalendarEntry
  list: PackingList
  /** Climate for the month of race day. */
  climate: CircuitClimateProfile
}

/** The composed packing list for one race, with its race and climate context. */
export function getRacePackingList(raceSlug: string): RacePackingList {
  const dataset = getCompanionDataset()
  const race = dataset.race_calendar.find(r => r.race_slug === raceSlug)
  const list = dataset.packing_lists.find(
    l => l.scope.type === "race" && l.scope.race_slug === raceSlug
  )
  if (!race || !list) {
    throw new CompanionFailure(companionErrors.notFound("race", raceSlug))
  }
  return {
    race,
    list,
    climate: getCircuitClimateProfile(race.circuit_slug, raceMonth(race))
  }
}

/**
 * Circuits on the calendar that still lack an official bag policy, as a to-do
 * list for `npm run companion:validate`. Never a failure: a missing policy is
 * reported here instead of being guessed.
 */
export function listPackingCoverageGaps(dataset: CompanionDataset): string[] {
  const hosting = new Set(dataset.race_calendar.map(r => r.circuit_slug))
  const withPolicy = new Set(
    dataset.circuit_notes.flatMap(n => (n.bag_policy ? [n.circuit_slug] : []))
  )
  return [...hosting]
    .filter(slug => !withPolicy.has(slug))
    .sort()
    .map(slug => `circuit ${slug}: no verified official bag policy`)
}
