/**
 * The 2027 NASCAR Cup Series calendar, served from the single source of truth:
 * the schedule and track snapshot in data/nascar/feed-2027.ts through
 * lib/nascar/weekends.ts. This module is a thin adapter that presents the
 * season in the shape the calendar tests, the circuit-hub coverage test and
 * the report-only diff script consume, and validates it.
 *
 * Round convention (see lib/nascar/seed.ts): the 36 points races are rounds
 * 1-36 in schedule order, the Wheatley Vodka Clash is round 37 and the
 * All-Star Race is round 38 (both non-points events), and the two Duels are
 * supporting events of the Daytona 500 rather than rounds.
 */

import {
  NASCAR_2027_ANNOUNCEMENT,
  NASCAR_2027_PLAYOFF_ROUNDS
} from "@/data/nascar/calendar-extras"
import { NASCAR_EXISTING_CIRCUIT_PAGES } from "@/data/nascar/venues"
import { NASCAR_VENUE_COORDINATES } from "@/data/nascar/venue-coordinates"
import { nascarCircuitLocation, nascarCircuitName } from "@/lib/nascar/circuits"
import {
  NASCAR_SCHEDULE_CHECKED_ON,
  NASCAR_SCHEDULE_SOURCE_URL
} from "@/lib/nascar/model"
import {
  NASCAR_SEASON,
  NASCAR_SERIES_SLUG,
  nascarVenues,
  nascarWeekends
} from "@/lib/nascar/weekends"
import type { NascarVenue, NascarWeekend } from "@/lib/nascar/types"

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
  /** The display name, as the template writes it (also the slug's base). */
  name: string
  /** The page slug, "{name-slug}-nascar-2027". */
  slug: string
  /** The name exactly as the snapshot carries it. */
  feedName: string
  /** Circuit page slug, which is the slug of the circuit name. */
  venueSlug: string
  /** Name of the venue's row in the circuits table. */
  circuitName: string
  location: string
  country: string
  date: string
  dayOfWeek: string
  tvNetwork: string | null
  playoffRound: 0 | 1
  startTime: string
  laps: number | null
  distanceMiles: number | null
  sources: Nascar2027Source[]
}

export interface Nascar2027SupportingEvent {
  parentRound: number
  parentName: string
  feedRaceId: number
  series: string
  round: number
  venueSlug: string
  date: string
  dayOfWeek: string
  tvNetwork: string | null
  laps: number | null
  distanceMiles: number | null
  startTime: string
  sources: Nascar2027Source[]
}

export interface Nascar2027Venue {
  slug: string
  name: string
  location: string
  country: string
  latitude: number
  longitude: number
  websiteUrl: string | null
  coordinatesSourceUrl: string
}

export interface Nascar2027Calendar {
  checkedOn: string
  season: number
  series: { slug: string; name: string }
  sources: Record<string, Nascar2027Source>
  races: Nascar2027Race[]
  supportingEvents: Nascar2027SupportingEvent[]
  venues: Record<string, Nascar2027Venue>
}

/** Circuit pages that already exist on the site, by page slug. */
export const EXISTING_NASCAR_CIRCUITS: readonly string[] =
  NASCAR_EXISTING_CIRCUIT_PAGES

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
]

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday"
]

export function dayOfWeekOf(isoDate: string): string {
  return WEEKDAYS[new Date(`${isoDate}T12:00:00Z`).getUTCDay()]
}

function checkedDay(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number)
  return `${MONTHS[month - 1]} ${day}, ${year}`
}

export function notAnnouncedStart(checkedOn: string): string {
  return `Not announced yet (checked ${checkedDay(checkedOn)})`
}

const scheduleSource = (): Nascar2027Source => ({
  url: NASCAR_SCHEDULE_SOURCE_URL,
  checkedOn: NASCAR_SCHEDULE_CHECKED_ON,
  role: "official schedule feed"
})

const announcementSource = (): Nascar2027Source => ({
  url: NASCAR_2027_ANNOUNCEMENT.url,
  checkedOn: NASCAR_2027_ANNOUNCEMENT.checkedOn,
  role: "official schedule announcement"
})

function venueOf(venue: NascarVenue): Nascar2027Venue {
  const coordinates = NASCAR_VENUE_COORDINATES[venue.trackId]
  if (!coordinates) {
    throw new Error(`No coordinates for ${venue.track.name}`)
  }
  return {
    slug: venue.slug,
    name: nascarCircuitName(venue),
    location: nascarCircuitLocation(venue),
    country: "United States",
    latitude: coordinates.latitude,
    longitude: coordinates.longitude,
    websiteUrl: venue.track.siteUrl,
    coordinatesSourceUrl: coordinates.sourceUrl
  }
}

function raceOf(weekend: NascarWeekend): Nascar2027Race {
  const venue = venueOf(weekend.venue)
  return {
    round: weekend.round,
    feedRaceId: weekend.cup.feedId,
    kind: weekend.cup.points ? "points" : "non-points",
    name: weekend.displayName,
    slug: weekend.slug,
    feedName: weekend.cup.name,
    venueSlug: venue.slug,
    circuitName: venue.name,
    location: venue.location,
    country: venue.country,
    date: weekend.cup.date,
    dayOfWeek: dayOfWeekOf(weekend.cup.date),
    tvNetwork: weekend.cup.broadcaster,
    playoffRound: NASCAR_2027_PLAYOFF_ROUNDS.includes(weekend.round) ? 1 : 0,
    startTime: notAnnouncedStart(NASCAR_SCHEDULE_CHECKED_ON),
    laps: weekend.cup.laps,
    distanceMiles: weekend.cup.miles,
    sources: [scheduleSource(), announcementSource()]
  }
}

let cached: Nascar2027Calendar | null = null

export function loadNascar2027Calendar(): Nascar2027Calendar {
  if (cached) return cached

  const weekends = nascarWeekends()
  const venues: Record<string, Nascar2027Venue> = {}
  for (const venue of nascarVenues()) {
    venues[venue.slug] = venueOf(venue)
  }

  const daytona = weekends.find(weekend => weekend.round === 1)
  const supportingEvents: Nascar2027SupportingEvent[] = (
    daytona?.duels ?? []
  ).map((duel, index) => ({
    parentRound: 1,
    parentName: daytona!.displayName,
    feedRaceId: duel.feedId,
    series: duel.name,
    round: index + 1,
    venueSlug: daytona!.venue.slug,
    date: duel.date,
    dayOfWeek: dayOfWeekOf(duel.date),
    tvNetwork: duel.broadcaster,
    laps: duel.laps,
    distanceMiles: duel.miles,
    startTime: notAnnouncedStart(NASCAR_SCHEDULE_CHECKED_ON),
    sources: [scheduleSource(), announcementSource()]
  }))

  cached = {
    checkedOn: NASCAR_SCHEDULE_CHECKED_ON,
    season: NASCAR_SEASON,
    series: { slug: NASCAR_SERIES_SLUG, name: "NASCAR Cup Series" },
    sources: {
      schedule: scheduleSource(),
      announcement: announcementSource()
    },
    races: weekends.map(raceOf),
    supportingEvents,
    venues
  }
  return cached
}

/** True when coordinates fall inside the contiguous United States bounding box. */
export function isUsCoordinate(lat: number, lon: number): boolean {
  return lat >= 24 && lat <= 50 && lon >= -125 && lon <= -66
}

/**
 * Structural validation of the calendar served from the snapshot. Returns a
 * list of problems; an empty list means the season is sound to publish.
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
    if (race.round !== index + 1) {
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

  const venueSlugs = new Set(points.map(race => race.venueSlug))
  if (venueSlugs.size !== 26) {
    problems.push(
      `expected 26 venues in the points calendar, found ${venueSlugs.size}`
    )
  }

  const playoffRaces = points.filter(race => race.playoffRound === 1)
  if (playoffRaces.length !== 10) {
    problems.push(
      `expected 10 Chase playoff races, found ${playoffRaces.length}`
    )
  }
  if (
    playoffRaces.some(race => !NASCAR_2027_PLAYOFF_ROUNDS.includes(race.round))
  ) {
    problems.push("a non-playoff round carries the playoff tag")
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
    if (!race.startTime.includes("Not announced yet (checked ")) {
      problems.push(
        `${race.name}: start time is not the dated not-announced wording`
      )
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
    if (!race.slug.endsWith("-nascar-2027")) {
      problems.push(
        `${race.name}: slug ${race.slug} does not end with -nascar-2027`
      )
    }
    if (slugs.has(race.slug)) {
      problems.push(`${race.name}: duplicate slug ${race.slug}`)
    }
    slugs.add(race.slug)

    if (!EXISTING_NASCAR_CIRCUITS.includes(race.venueSlug)) {
      const venue = calendar.venues[race.venueSlug]
      if (!venue) {
        problems.push(
          `${race.name}: venue ${race.venueSlug} has no venue entry`
        )
        continue
      }
      if (!isUsCoordinate(venue.latitude, venue.longitude)) {
        problems.push(
          `${race.name}: coordinates for ${race.venueSlug} fall outside the United States`
        )
      }
      if (!venue.websiteUrl?.startsWith("https://")) {
        problems.push(
          `${race.name}: venue ${race.venueSlug} has no https website`
        )
      }
    }
  }

  for (const [slug, venue] of Object.entries(calendar.venues)) {
    if (venue.country !== "United States") {
      problems.push(
        `${slug}: venue country ${venue.country} is not the United States`
      )
    }
    if (venue.slug !== slug) {
      problems.push(`${slug}: venue slug key mismatch (${venue.slug})`)
    }
  }

  for (const event of calendar.supportingEvents) {
    const parent = calendar.races.find(race => race.round === event.parentRound)
    if (!parent) {
      problems.push(
        `${event.series}: parent race round ${event.parentRound} (${event.parentName}) not found`
      )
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
