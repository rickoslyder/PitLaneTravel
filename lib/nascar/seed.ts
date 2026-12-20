/**
 * The rows that put the 2027 NASCAR Cup Series in the database: the series,
 * one circuit per venue, one race per Cup weekend and the two Duels as
 * supporting events of the Daytona 500. `nascarSeedSql()` writes them as one
 * idempotent SQL file (`db/seeds/nascar-2027-cup.sql`), kept in step with this
 * module by `lib/nascar/seed.test.ts`.
 *
 * Sources, all read on December 15, 2026:
 * - Schedule, race names, race days, laps and miles: the official schedule
 *   feed, https://cf.nascar.com/cacher/2027/race_list_basic.json
 * - Venue names, towns and websites: the official track feed,
 *   https://cf.nascar.com/cacher/tracks.json
 * - Venue coordinates: the Wikipedia coordinates API, one page per venue
 *   (see `data/nascar/venue-coordinates.ts`)
 *
 * Round convention: the 36 points races are rounds 1 to 36 in schedule order.
 * The Wheatley Vodka Clash is round 37 and the All-Star Race is round 38, the
 * next free numbers after the points rounds, in date order. Both are
 * non-points events. The two Duels are not rounds: they are rows of
 * `supporting_series` on the Daytona 500, numbered 1 and 2.
 */

import { SERIES_BY_SLUG } from "@/config/series"
import { NASCAR_VENUE_COORDINATES } from "@/data/nascar/venue-coordinates"
import {
  NASCAR_SCHEDULE_CHECKED_ON,
  NASCAR_SCHEDULE_SOURCE_URL,
  NASCAR_TRACKS_SOURCE_URL
} from "@/lib/nascar/model"
import { nascarCircuitLocation, nascarCircuitName } from "@/lib/nascar/circuits"
import {
  NASCAR_POINTS_ROUNDS,
  NASCAR_SEASON,
  NASCAR_SERIES_SLUG,
  nascarVenues,
  nascarWeekends
} from "@/lib/nascar/weekends"
import { formatIsoCalendarDay } from "@/lib/race-datetime"

export const NASCAR_SEED_COUNTRY = "United States"

export interface NascarSeedCircuit {
  name: string
  location: string
  country: string
  latitude: number
  longitude: number
  websiteUrl: string | null
}

export interface NascarSeedRace {
  slug: string
  name: string
  circuitName: string
  /** Race day at 12:00 UTC, so the calendar day is the same in every US zone. */
  date: string
  season: number
  round: number
  country: string
  description: string
  points: boolean
}

export interface NascarSeedSupportingEvent {
  raceSlug: string
  series: string
  round: number
  /** Race day, `yyyy-MM-dd`. The feed gives no start time. */
  day: string
}

/** The series row, from the same definition the site's series list uses. */
export function nascarSeedSeries() {
  const definition = SERIES_BY_SLUG[NASCAR_SERIES_SLUG]
  return {
    name: definition.name,
    shortName: definition.shortName,
    slug: definition.slug,
    governingBody: definition.governingBody,
    eventNoun: definition.eventNoun,
    seasonLabel: definition.seasonLabel ?? null,
    accentColor: definition.accentColor,
    dataProvider: definition.dataProvider,
    sortOrder: definition.sortOrder,
    description: definition.description
  }
}

/** One circuit per venue of the 2027 Cup schedule, in feed order. */
export function nascarSeedCircuits(): NascarSeedCircuit[] {
  return nascarVenues().map(venue => {
    const coordinates = NASCAR_VENUE_COORDINATES[venue.trackId]
    if (!coordinates) {
      throw new Error(`No coordinates for ${venue.track.name}`)
    }
    return {
      name: nascarCircuitName(venue),
      location: nascarCircuitLocation(venue),
      country: NASCAR_SEED_COUNTRY,
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      websiteUrl: venue.track.siteUrl
    }
  })
}

function descriptionOf(
  weekend: ReturnType<typeof nascarWeekends>[number],
  circuitName: string
): string {
  const day = formatIsoCalendarDay(weekend.cup.date)
  if (weekend.cup.points) {
    return `${weekend.displayName} is round ${weekend.round} of the ${NASCAR_SEASON} NASCAR Cup Series, at ${circuitName} on ${day}.`
  }
  return `${weekend.displayName} is a non-points event of the ${NASCAR_SEASON} NASCAR Cup Series, at ${circuitName} on ${day}. It does not count towards the championship.`
}

/** The 36 points races, the Clash and the All-Star Race, in round order. */
export function nascarSeedRaces(): NascarSeedRace[] {
  return nascarWeekends()
    .map(weekend => {
      const circuitName = nascarCircuitName(weekend.venue)
      return {
        slug: weekend.slug,
        name: weekend.displayName,
        circuitName,
        date: `${weekend.cup.date}T12:00:00.000Z`,
        season: NASCAR_SEASON,
        round: weekend.round,
        country: NASCAR_SEED_COUNTRY,
        description: descriptionOf(weekend, circuitName),
        points: weekend.cup.points
      }
    })
    .sort((a, b) => a.round - b.round)
}

/** The Duels, as supporting events of the Daytona 500. */
export function nascarSeedSupportingEvents(): NascarSeedSupportingEvent[] {
  return nascarWeekends().flatMap(weekend =>
    weekend.duels.map((duel, index) => ({
      raceSlug: weekend.slug,
      series: duel.name.replace(/\bDAYTONA\b/, "Daytona"),
      round: index + 1,
      day: duel.date
    }))
  )
}

function quote(value: string | null): string {
  return value === null ? "NULL" : `'${value.replace(/'/g, "''")}'`
}

function number(value: number): string {
  return String(value)
}

/** The whole seed file. Running it twice leaves the same rows. */
export function nascarSeedSql(): string {
  const series = nascarSeedSeries()
  const circuits = nascarSeedCircuits()
  const races = nascarSeedRaces()
  const supporting = nascarSeedSupportingEvents()

  const circuitRows = circuits
    .map(
      circuit =>
        `  (${quote(circuit.name)}, ${quote(circuit.location)}, ${quote(circuit.country)}, ${number(circuit.latitude)}, ${number(circuit.longitude)}, ${quote(circuit.websiteUrl)})`
    )
    .join(",\n")
  const raceRows = races
    .map(
      race =>
        `  (${quote(race.slug)}, ${quote(race.name)}, ${quote(race.circuitName)}, ${quote(race.date)}, ${race.season}, ${race.round}, ${quote(race.country)}, ${quote(race.description)})`
    )
    .join(",\n")
  const supportingRows = supporting
    .map(
      event =>
        `  (${quote(event.raceSlug)}, ${quote(event.series)}, ${event.round})`
    )
    .join(",\n")

  return `-- NASCAR Cup Series 2027: the series, its venues, its races and the Duels.
--
-- NOT a migration. It lives in db/seeds so the migration runner never applies
-- it. Applying it to a shared or production database needs the owner's yes:
--   psql "$DATABASE_URL" -f db/seeds/nascar-2027-cup.sql
--
-- Generated by scripts/generate-nascar-seed.ts from lib/nascar/seed.ts. Edit
-- those, not this file; lib/nascar/seed.test.ts fails when they differ.
--
-- Safe to run twice. Every INSERT is guarded: the series by ON CONFLICT on its
-- slug, circuits by a case-insensitive name match, races by ON CONFLICT (their
-- slug is unique, and so is the round of a series and season), and the Duels
-- by a match on race, name and number. Rows that already exist are left as
-- they are, never updated.
--
-- Sources, all read on ${formatIsoCalendarDay(NASCAR_SCHEDULE_CHECKED_ON)} (${NASCAR_SCHEDULE_CHECKED_ON}):
--   Schedule and race names: ${NASCAR_SCHEDULE_SOURCE_URL}
--   Venue names, towns and websites: ${NASCAR_TRACKS_SOURCE_URL}
--   Venue coordinates: the Wikipedia coordinates API, one page per venue
--     (page and address for each venue: data/nascar/venue-coordinates.ts)
-- Dates were also compared race by race with the calendar data on the
-- feat/nascar-2027-calendar-data branch on the same day: the same ${races.length} events,
-- days, rounds and names, except the circuit names of the San Diego Street
-- Course and World Wide Technology Raceway (Gateway), which here match the
-- site's circuit page addresses.
--
-- Round convention: points races are rounds 1 to ${NASCAR_POINTS_ROUNDS} in schedule order. The
-- Wheatley Vodka Clash is round ${NASCAR_POINTS_ROUNDS + 1} and the All-Star Race is round
-- ${NASCAR_POINTS_ROUNDS + 2}: non-points events, numbered after the points races in date
-- order. The Duels are supporting events of the Daytona 500 (supporting_series), not rounds. The feed gives race days but no start
-- times, so no start time is stored.

BEGIN;

INSERT INTO series (name, short_name, slug, governing_body, event_noun, season_label, accent_color, data_provider, sort_order, description)
VALUES (${quote(series.name)}, ${quote(series.shortName)}, ${quote(series.slug)}, ${quote(series.governingBody)}, ${quote(series.eventNoun)}, ${quote(series.seasonLabel)}, ${quote(series.accentColor)}, ${quote(series.dataProvider)}, ${series.sortOrder}, ${quote(series.description)})
ON CONFLICT (slug) DO NOTHING;

INSERT INTO circuits (name, location, country, latitude, longitude, website_url)
SELECT v.name, v.location, v.country, v.latitude, v.longitude, v.website_url
FROM (VALUES
${circuitRows}
) AS v (name, location, country, latitude, longitude, website_url)
WHERE NOT EXISTS (
  SELECT 1 FROM circuits c WHERE lower(btrim(c.name)) = lower(btrim(v.name))
);

INSERT INTO races (circuit_id, series_id, name, date, season, round, country, description, status, slug)
SELECT c.id, s.id, v.name, v.date::timestamptz, v.season, v.round, v.country, v.description, 'upcoming', v.slug
FROM (VALUES
${raceRows}
) AS v (slug, name, circuit_name, date, season, round, country, description)
JOIN series s ON s.slug = ${quote(series.slug)}
JOIN circuits c ON lower(btrim(c.name)) = lower(btrim(v.circuit_name))
ON CONFLICT DO NOTHING;

INSERT INTO supporting_series (race_id, series, round, status)
SELECT r.id, v.series, v.round, 'scheduled'
FROM (VALUES
${supportingRows}
) AS v (race_slug, series, round)
JOIN races r ON r.slug = v.race_slug
WHERE NOT EXISTS (
  SELECT 1 FROM supporting_series ss
  WHERE ss.race_id = r.id AND ss.series = v.series AND ss.round = v.round
);

COMMIT;
`
}
