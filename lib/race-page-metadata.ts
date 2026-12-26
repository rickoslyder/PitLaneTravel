import type { Metadata } from "next"
import { raceShareTitle } from "@/lib/race-share-card"
import { seriesDisplayName, type SeriesDisplayInput } from "@/lib/series"

export const RACE_PAGE_NOT_FOUND_TITLE = "Race Details | PitLane Travel"

export const RACE_PAGE_NOT_FOUND_DESCRIPTION =
  "Get comprehensive information about this race weekend, including circuit details, local attractions, and travel tips."

export const RACE_HISTORY_NOT_FOUND_TITLE = "Race History | PitLane Travel"

export const RACE_HISTORY_NOT_FOUND_DESCRIPTION =
  "Explore the history and memorable moments of this race."

export interface RacePageCopyInput {
  raceName: string
  series?: SeriesDisplayInput | null
  circuitName?: string | null
  circuitLocation?: string | null
  /** Season year, used to date a short name that carries no year. */
  season?: number | null
}

export interface RacePageCopy {
  title: string
  description: string
  openGraph: {
    title: string
    description: string
  }
  /** Series label shown with the race-page heading. Null when the series is unknown. */
  seriesHeading: string | null
}

/**
 * Race-page document title, description, and Open Graph copy.
 * The title uses the race name. Series labels come from the race's series,
 * never a hardcoded "F1".
 */
/**
 * Add the JSON twin's `<link rel="alternate" type="application/json">` to a
 * race page's alternates metadata. Races without a slug have no twin URL, so
 * their alternates stay unchanged.
 */
export function racePageAlternates(
  alternates: Metadata["alternates"],
  slug: string | null | undefined
): Metadata["alternates"] {
  const trimmed = slug?.trim()
  if (!trimmed) return alternates
  const href = `/races/${trimmed}.json`
  return {
    ...alternates,
    types: {
      ...(alternates && "types" in alternates ? alternates.types : undefined),
      "application/json": href
    }
  }
}

export function buildRacePageMetadata(input: RacePageCopyInput): RacePageCopy {
  const title = `${input.raceName}: Race Weekend Guide`
  const seriesHeading = seriesDisplayName(input.series)
  const circuitName = input.circuitName?.trim() || "the circuit"
  const location = input.circuitLocation?.trim()
  const locationInfo = location ? ` in ${location}` : ""
  const weekendLabel = seriesHeading
    ? `${seriesHeading} weekend`
    : "race weekend"
  const description = `Plan your ${input.raceName} experience at ${circuitName}${locationInfo}. Get tickets, plan your travel and see what is on around the circuit for an unforgettable ${weekendLabel}.`

  // Share copy names only what every race page renders: tickets, the race
  // weekend and travel.
  const shortName = raceShareTitle(input.raceName, input.season)
  const shareDescription = `Plan your trip to the ${shortName} at ${circuitName}${locationInfo}: tickets, the race weekend and travel.`

  return {
    title,
    description,
    openGraph: {
      title: shortName,
      description: shareDescription
    },
    seriesHeading
  }
}

export function buildRaceHistoryHeading(
  series: SeriesDisplayInput | null | undefined
): string {
  const seriesHeading = seriesDisplayName(series)
  if (!seriesHeading) {
    return "Explore the fascinating history and memorable moments of this race."
  }
  return `Explore the fascinating history and memorable moments of this ${seriesHeading} race.`
}

export function buildRaceHistoryDescription(input: {
  raceName: string
  series?: SeriesDisplayInput | null
  metaDescription?: string | null
}): string {
  const stored = input.metaDescription?.trim()
  if (stored) return stored
  const seriesHeading = seriesDisplayName(input.series)
  const seriesSuffix = seriesHeading ? ` (${seriesHeading})` : ""
  return `Discover the rich history, memorable moments, and fascinating facts about the ${input.raceName}${seriesSuffix}. Explore past winners, records, and iconic moments.`
}
