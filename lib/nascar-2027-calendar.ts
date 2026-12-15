/**
 * Loader and validation for the 2027 NASCAR Cup Series calendar stored in
 * data/seeds/nascar-2027-calendar.json. The file is the single source of truth
 * for the season: the seed script writes the races from it, the diff script
 * compares it with the live official feed, and the tests validate it.
 *
 * Round convention (documented in the seed file too): the 36 points races are
 * rounds 1-36 in official schedule feed order, the Wheatley Vodka Clash is
 * round 37 and the All-Star Race is round 38 (both non-points events), and the
 * two Duels are supporting events of the Daytona 500 rather than rounds.
 */

import { readFileSync } from "node:fs"
import path from "node:path"
import { buildRaceSlug, type SeriesLike } from "@/lib/series"

export type Nascar2027RaceKind = "points" | "non-points"

export interface Nascar2027Source {
  url: string
  checkedOn: string
  role: string
}

export interface Nascar2027Race {
  round: number
  feedRaceId: number
  kind: Nascar2027RaceKind
  /**
   * Stored name, matching the NASCAR template's display name so the seeded
   * row, the race page and the hub agree on one name and one slug.
   */
  name: string
  /** The official event title from the schedule announcement, where it names one. */
  officialName: string | null
  feedName: string
  announcementName: string
  circuit: string
  location: string
  country: string
  date: string
  dayOfWeek: string
  tvNetwork: string | null
  tvPartner: string
  tvSource: "feed" | "announcement"
  playoffRound: 0 | 1
  startTime: string
  description: string
  notes: string[]
  laps?: number
  distanceMiles?: number
  sources: Nascar2027Source[]
}

export interface Nascar2027Venue {
  location: string
  country: string
  latitude: number | null
  longitude: number | null
  websiteUrl: string
}

export interface Nascar2027SupportingEvent {
  parentRound: number
  parentName: string
  feedRaceId: number
  series: string
  round: number
  circuit: string
  date: string
  dayOfWeek: string
  tvNetwork: string | null
  tvPartner: string
  laps: number
  distanceMiles: number
  startTime: string
  description: string
  sources: Nascar2027Source[]
}

export interface Nascar2027Calendar {
  _note: string
  checkedOn: string
  season: number
  series: { slug: string; name: string }
  sources: Record<string, Nascar2027Source>
  races: Nascar2027Race[]
  supportingEvents: Nascar2027SupportingEvent[]
  venues: Record<string, Nascar2027Venue>
}

export const NASCAR_2027_CALENDAR_FILE = path.join(
  process.cwd(),
  "data",
  "seeds",
  "nascar-2027-calendar.json"
)

/**
 * Circuits that already have a row on the site, so the seed reuses them and
 * needs no coordinates. Every other NASCAR venue must carry real coordinates.
 */
export const EXISTING_NASCAR_CIRCUITS = [
  "Circuit of The Americas",
  "Indianapolis Motor Speedway",
  "Kansas Speedway",
  "Nashville Superspeedway",
  "Phoenix Raceway",
  "World Wide Technology Raceway (Gateway)"
] as const

const NASCAR_SERIES: SeriesLike = {
  slug: "nascar",
  name: "NASCAR Cup Series",
  shortName: "NASCAR",
  eventNoun: "Race"
}

let cached: Nascar2027Calendar | null = null

export function loadNascar2027Calendar(): Nascar2027Calendar {
  if (cached) return cached
  const raw = readFileSync(NASCAR_2027_CALENDAR_FILE, "utf8")
  cached = JSON.parse(raw) as Nascar2027Calendar
  return cached
}

/** The public race slug, following the IndyCar convention: "-2027-nascar-2027". */
export function nascar2027RaceSlug(race: {
  name: string
  country: string
}): string {
  return buildRaceSlug(NASCAR_SERIES, {
    name: race.name,
    country: race.country,
    season: 2027
  })
}

function dayOfWeekOf(isoDate: string): string {
  const date = new Date(`${isoDate}T12:00:00Z`)
  return [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
  ][date.getUTCDay()]
}

/** True when coordinates fall inside the contiguous United States bounding box. */
export function isUsCoordinate(lat: number, lon: number): boolean {
  return lat >= 24 && lat <= 50 && lon >= -125 && lon <= -66
}

/**
 * Structural validation of the stored calendar. Returns a list of problems;
 * an empty list means the calendar is sound for seeding and diffing.
 */
export function validateNascar2027Calendar(
  calendar: Nascar2027Calendar = loadNascar2027Calendar()
): string[] {
  const problems: string[] = []
  const points = calendar.races.filter(race => race.kind === "points")
  const nonPoints = calendar.races.filter(race => race.kind === "non-points")

  if (points.length !== 36) {
    problems.push(`expected 36 points races, found ${points.length}`)
  }
  if (nonPoints.length !== 2) {
    problems.push(`expected 2 non-points events, found ${nonPoints.length}`)
  }

  points.forEach((race, index) => {
    const expectedRound = index + 1
    if (race.round !== expectedRound) {
      problems.push(
        `${race.name}: points race at position ${index + 1} has round ${race.round}`
      )
    }
  })

  const clash = calendar.races.find(race => race.round === 37)
  const allStar = calendar.races.find(race => race.round === 38)
  if (
    !clash ||
    clash.kind !== "non-points" ||
    clash.name !== "Wheatley Vodka Clash"
  ) {
    problems.push("the Clash must be a non-points event with round 37")
  }
  if (
    !allStar ||
    allStar.kind !== "non-points" ||
    allStar.name !== "NASCAR Cup Series All-Star Race"
  ) {
    problems.push("the All-Star Race must be a non-points event with round 38")
  }

  const venues = new Set(points.map(race => race.circuit))
  if (venues.size !== 26) {
    problems.push(
      `expected 26 venues in the points calendar, found ${venues.size}`
    )
  }

  const playoffRaces = points.filter(race => race.playoffRound === 1)
  if (playoffRaces.length !== 10) {
    problems.push(
      `expected 10 Chase playoff races, found ${playoffRaces.length}`
    )
  }

  const slugs = new Set<string>()
  for (const race of calendar.races) {
    const actualDow = dayOfWeekOf(race.date)
    if (actualDow !== race.dayOfWeek) {
      problems.push(
        `${race.name}: stored day ${race.dayOfWeek} but ${race.date} is a ${actualDow}`
      )
    }
    if (race.country !== "United States") {
      problems.push(`${race.name}: unexpected country ${race.country}`)
    }
    if (!race.startTime) {
      problems.push(`${race.name}: missing start time`)
    }
    if (race.sources.length === 0) {
      problems.push(`${race.name}: has no sources`)
    }
    for (const source of race.sources) {
      if (!source.url.startsWith("https://")) {
        problems.push(`${race.name}: source is not https (${source.url})`)
      }
      if (!source.checkedOn) {
        problems.push(
          `${race.name}: source without a check date (${source.url})`
        )
      }
    }
    const slug = nascar2027RaceSlug(race)
    if (!slug.endsWith("-nascar-2027")) {
      problems.push(`${race.name}: slug ${slug} does not end with -nascar-2027`)
    }
    if (slugs.has(slug)) {
      problems.push(`${race.name}: duplicate slug ${slug}`)
    }
    slugs.add(slug)

    const isExisting = EXISTING_NASCAR_CIRCUITS.some(
      name => name === race.circuit
    )
    if (!isExisting) {
      const venue = calendar.venues[race.circuit]
      if (!venue) {
        problems.push(
          `${race.name}: new venue ${race.circuit} has no venue entry`
        )
        continue
      }
      if (venue.latitude == null || venue.longitude == null) {
        problems.push(
          `${race.name}: new venue ${race.circuit} has no coordinates`
        )
      } else if (!isUsCoordinate(venue.latitude, venue.longitude)) {
        problems.push(
          `${race.name}: coordinates for ${race.circuit} fall outside the United States`
        )
      }
      if (!venue.websiteUrl.startsWith("https://")) {
        problems.push(
          `${race.name}: venue ${race.circuit} has no https website`
        )
      }
    }
  }

  for (const [name, venue] of Object.entries(calendar.venues)) {
    if (venue.country !== "United States") {
      problems.push(
        `${name}: venue country ${venue.country} is not the United States`
      )
    }
  }

  for (const event of calendar.supportingEvents) {
    const parent = calendar.races.find(race => race.round === event.parentRound)
    if (
      parent &&
      parent.name !== event.parentName &&
      parent.name !== `${event.parentName} 2027`
    ) {
      problems.push(
        `${event.series}: parent round ${event.parentRound} is ${parent.name}, not ${event.parentName}`
      )
    }
    if (!parent) {
      problems.push(
        `${event.series}: parent race round ${event.parentRound} (${event.parentName}) not found`
      )
    }
    if (
      event.series !== "Duel 1 at Daytona" &&
      event.series !== "Duel 2 at Daytona"
    ) {
      problems.push(`${event.series}: unexpected supporting event name`)
    }
    const actualDow = dayOfWeekOf(event.date)
    if (actualDow !== event.dayOfWeek) {
      problems.push(
        `${event.series}: stored day ${event.dayOfWeek} but ${event.date} is a ${actualDow}`
      )
    }
  }

  return problems
}
