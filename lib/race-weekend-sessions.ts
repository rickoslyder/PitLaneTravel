import { subDays } from "date-fns"
import { SPA_WEC_2027_SLUG } from "@/lib/race-page-overrides"

export interface RaceWeekendSession {
  date: Date
  description: string
  /** False for a day with no published sessions. */
  onTrack?: boolean
}

interface PublishedProgramme {
  /** Day labels for the four days ending on race day. */
  days: readonly { description: string; onTrack?: boolean }[]
  source: { name: string; url: string; checkedOn: string }
}

/** Programmes an official source publishes, in place of the generic labels. */
const PUBLISHED: Record<string, PublishedProgramme> = {
  [SPA_WEC_2027_SLUG]: {
    days: [
      {
        description: "No track sessions published by FIA WEC",
        onTrack: false
      },
      {
        description:
          "Free Practice 1 and Free Practice 2: times not yet published"
      },
      {
        description:
          "Free Practice 3, then Qualifying and Hyperpole for LMGT3 and Hypercar: times not yet published"
      },
      { description: "Race, 2:00 PM local time" }
    ],
    source: {
      name: "FIA WEC",
      url: "https://www.fiawec.com/en/race/totalenergies-6-hours-of-spa-francorchamps-2027",
      checkedOn: "December 7, 2026"
    }
  }
}

export function raceWeekendSource(
  slug: string | null | undefined
): PublishedProgramme["source"] | null {
  return slug ? (PUBLISHED[slug]?.source ?? null) : null
}

/**
 * Session list the travel search shows. A race with a published programme uses
 * it. The rest get day labels, not official start times.
 */
export function raceWeekendSessions(
  raceDate: Date,
  slug?: string | null
): RaceWeekendSession[] {
  const published = slug ? PUBLISHED[slug] : undefined
  if (published) {
    return published.days.map((day, index) => ({
      date: subDays(raceDate, published.days.length - 1 - index),
      ...day
    }))
  }
  const unpublished = "Session times not yet published by the organizer"
  return [
    {
      date: subDays(raceDate, 3),
      description: unpublished
    },
    {
      date: subDays(raceDate, 2),
      description: "Practice Sessions"
    },
    {
      date: subDays(raceDate, 1),
      description: unpublished
    },
    {
      date: raceDate,
      description: "Race Day"
    }
  ]
}
