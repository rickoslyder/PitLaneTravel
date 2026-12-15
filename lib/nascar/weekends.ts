/**
 * Builds the 2027 Cup weekends from the feed snapshot: one weekend per Cup
 * race, with the Truck and O'Reilly races of the same venue and the Duels
 * folded in. Round numbers and race page slugs follow one convention so the
 * race pages, the calendar rows and the hub agree.
 *
 * Round convention: the 36 points races take rounds 1 to 36 in date order, and
 * the non-points events (the Clash and the All-Star Race) take the next free
 * numbers, 37 and 38, in date order. The Duels are part of the Daytona 500
 * weekend and have no round or page of their own. Rounds are unique within a
 * season, so a calendar row for a non-points event never needs round 0.
 */

import {
  circuitTypeForFeedType,
  type NascarCircuitType
} from "@/lib/nascar/circuit-type"
import { slugify } from "@/lib/series"
import { NASCAR_FEED_EVENTS, NASCAR_FEED_TRACKS } from "@/data/nascar/feed-2027"
import {
  NASCAR_EXISTING_CIRCUIT_PAGES,
  NASCAR_VENUE_SEEDS
} from "@/data/nascar/venues"
import type {
  NascarFeedEvent,
  NascarVenue,
  NascarWeekend
} from "@/lib/nascar/types"

export const NASCAR_SERIES_SLUG = "nascar"
export const NASCAR_SEASON = 2027
/** Number of points races in the 2027 Cup season. */
export const NASCAR_POINTS_ROUNDS = 36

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

/** "Friday" for `yyyy-MM-dd`. The day is read as a calendar day, not an instant. */
export function weekdayOf(date: string): string {
  const [year, month, day] = date.split("-").map(Number)
  return WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()]
}

/** "February" for `yyyy-MM-dd`. */
export function monthNameOf(date: string): string {
  return MONTHS[Number(date.slice(5, 7)) - 1]
}

function addDays(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number)
  return new Date(Date.UTC(year, month - 1, day + days))
    .toISOString()
    .slice(0, 10)
}

/** Feed names written in capitals that the series itself writes in title case. */
const FEED_NAME_CASING: Readonly<Record<string, string>> = {
  "DAYTONA 500": "Daytona 500"
}

function titleCaseShouting(name: string): string {
  return FEED_NAME_CASING[name] ?? name
}

const GENERIC_CUP_NAME = /^NASCAR Cup Series Race at /i

const venueCache = new Map<number, NascarVenue>()

/** The venue behind a feed track id, or null for a track off the schedule. */
export function nascarVenue(trackId: number): NascarVenue | null {
  const cached = venueCache.get(trackId)
  if (cached) return cached
  const track = NASCAR_FEED_TRACKS.find(entry => entry.id === trackId)
  const seed = NASCAR_VENUE_SEEDS.find(entry => entry.trackId === trackId)
  if (!track || !seed) return null
  const circuitType: NascarCircuitType = circuitTypeForFeedType(track.feedType)
  const venue: NascarVenue = {
    trackId,
    slug: seed.circuitSlug,
    hasCircuitPage: NASCAR_EXISTING_CIRCUIT_PAGES.includes(seed.circuitSlug),
    shortName: seed.shortName,
    track,
    circuitType,
    location: { trackId, ...seed.location },
    timeZone: seed.timeZone
  }
  venueCache.set(trackId, venue)
  return venue
}

/** Every venue of the 2027 Cup schedule, in feed order. */
export function nascarVenues(): NascarVenue[] {
  return NASCAR_FEED_TRACKS.flatMap(track => nascarVenue(track.id) ?? [])
}

function displayNameOf(
  event: NascarFeedEvent,
  venue: NascarVenue,
  all: NascarFeedEvent[]
) {
  if (!GENERIC_CUP_NAME.test(event.name)) return titleCaseShouting(event.name)
  const base = `NASCAR Cup Series race at ${venue.shortName}`
  const sameVenue = all.filter(
    other =>
      other.series === "cup" &&
      other.trackId === event.trackId &&
      GENERIC_CUP_NAME.test(other.name)
  )
  return sameVenue.length > 1 ? `${base} (${monthNameOf(event.date)})` : base
}

let weekendCache: NascarWeekend[] | null = null

/** All 2027 Cup weekends in date order. */
export function nascarWeekends(): NascarWeekend[] {
  if (weekendCache) return weekendCache
  const events = [...NASCAR_FEED_EVENTS]
  const cup = events.filter(
    event => event.series === "cup" && !/^\s*Duel \d/i.test(event.name)
  )
  const duels = events.filter(
    event => event.series === "cup" && /^\s*Duel \d/i.test(event.name)
  )
  const points = cup.filter(event => event.points)
  const nonPoints = cup.filter(event => !event.points)

  const roundOf = new Map<number, number>()
  points.forEach((event, index) => roundOf.set(event.feedId, index + 1))
  nonPoints.forEach((event, index) =>
    roundOf.set(event.feedId, NASCAR_POINTS_ROUNDS + index + 1)
  )

  weekendCache = cup.flatMap(event => {
    const venue = nascarVenue(event.trackId)
    if (!venue) return []
    const earliest = addDays(event.date, -3)
    const support = events
      .filter(
        other =>
          (other.series === "truck" || other.series === "oreilly") &&
          other.trackId === event.trackId &&
          other.date >= earliest &&
          other.date < event.date
      )
      .sort(
        (a, b) =>
          a.date.localeCompare(b.date) ||
          (a.series === b.series ? 0 : a.series === "truck" ? -1 : 1)
      )
    const weekendDuels = duels
      .filter(
        duel =>
          duel.trackId === event.trackId &&
          duel.date < event.date &&
          duel.date >= addDays(event.date, -7)
      )
      .map(duel => ({
        ...duel,
        name: duel.name.replace(/\bDAYTONA\b/, "Daytona")
      }))
    const displayName = displayNameOf(event, venue, cup)
    const days = [
      event.date,
      ...support.map(s => s.date),
      ...weekendDuels.map(d => d.date)
    ].sort()
    return [
      {
        slug: `${slugify(displayName)}-nascar-${NASCAR_SEASON}`,
        cup: event,
        displayName,
        round: roundOf.get(event.feedId) ?? 0,
        venue,
        support,
        duels: weekendDuels,
        start: days[0],
        end: days[days.length - 1]
      } satisfies NascarWeekend
    ]
  })
  return weekendCache
}

/** The weekend of a race page slug, or null. */
export function nascarWeekendBySlug(slug: string | null | undefined) {
  if (!slug) return null
  return nascarWeekends().find(weekend => weekend.slug === slug) ?? null
}

/**
 * The weekend a stored race row belongs to. A matching slug wins. Otherwise
 * the race day and the circuit decide, so a row with another slug convention
 * still finds its weekend.
 */
export function nascarWeekendForRace(race: {
  slug?: string | null
  date?: string | Date | null
  season?: number | null
  round?: number | null
  circuit?: { name?: string | null } | null
}): NascarWeekend | null {
  const bySlug = nascarWeekendBySlug(race.slug)
  if (bySlug) return bySlug
  if (race.season && race.season !== NASCAR_SEASON) return null
  const day =
    race.date instanceof Date
      ? race.date.toISOString().slice(0, 10)
      : (race.date ?? "").slice(0, 10)
  if (!day) return null
  const sameDay = nascarWeekends().filter(weekend => weekend.cup.date === day)
  if (sameDay.length === 0) return null
  if (sameDay.length === 1) return sameDay[0]
  const circuitSlug = race.circuit?.name ? slugify(race.circuit.name) : null
  return sameDay.find(weekend => weekend.venue.slug === circuitSlug) ?? null
}

/** Weekends of the points races only. */
export function nascarPointsWeekends(): NascarWeekend[] {
  return nascarWeekends().filter(weekend => weekend.cup.points)
}

/** "Round 17 of 36", or "Non-points event" for the Clash and the All-Star Race. */
export function nascarRoundLabel(
  weekend: Pick<NascarWeekend, "round" | "cup">
) {
  return weekend.cup.points
    ? `Round ${weekend.round} of ${NASCAR_POINTS_ROUNDS}`
    : "Non-points event"
}
