/**
 * Pure comparison between the stored 2027 NASCAR Cup Series calendar and the
 * official public schedule feed. Used by the report-only diff script
 * (scripts/diff-nascar-2027-calendar.ts) and its tests. No network, no
 * database and no schedule; a human runs the script when a change matters.
 */

import type {
  Nascar2027Calendar,
  Nascar2027Race,
  Nascar2027SupportingEvent
} from "@/lib/nascar-2027-calendar"

export interface NascarFeedEvent {
  raceId: number
  name: string
  trackName: string
  date: string
  laps: number
  distance: number
  tv: string
  playoffRound: number
  raceTypeId: number
}

/** Feed venue names that lag behind the official 2027 venue names. */
const FEED_VENUE_ALIASES: Record<string, string> = {
  "Atlanta Motor Speedway": "EchoPark Speedway",
  "World Wide Technology Raceway": "World Wide Technology Raceway (Gateway)"
}

export function parseNascarFeed(raw: unknown): NascarFeedEvent[] {
  if (
    !raw ||
    typeof raw !== "object" ||
    !Array.isArray((raw as { series_1?: unknown }).series_1)
  ) {
    throw new Error("feed payload has no series_1 array")
  }
  return (raw as { series_1: Record<string, unknown>[] }).series_1.map(
    entry => ({
      raceId: Number(entry.race_id),
      name: String(entry.race_name ?? "").trim(),
      trackName: String(entry.track_name ?? ""),
      date: String(entry.date_scheduled ?? "").slice(0, 10),
      laps: Number(entry.scheduled_laps ?? 0),
      distance: Number(entry.scheduled_distance ?? 0),
      tv: String(entry.television_broadcaster ?? "").trim(),
      playoffRound: Number(entry.playoff_round ?? 0),
      raceTypeId: Number(entry.race_type_id ?? 0)
    })
  )
}

export function feedVenueToStored(trackName: string): string {
  return FEED_VENUE_ALIASES[trackName] ?? trackName
}

interface StoredEvent {
  raceId: number
  /** Display name, used in the report. */
  name: string
  /** The name exactly as the feed published it when the data was stored. */
  feedName: string
  circuit: string
  date: string
  laps?: number
  distance?: number
  tv: string | null
  playoffRound: number
}

export interface NascarDiffField {
  field: string
  stored: string
  feed: string
}

export interface NascarDiffChange {
  raceId: number
  name: string
  fields: NascarDiffField[]
}

export interface NascarCalendarDiff {
  added: NascarFeedEvent[]
  removed: StoredEvent[]
  changed: NascarDiffChange[]
  unchanged: number
}

function storedEvent(
  race: Nascar2027Race | Nascar2027SupportingEvent
): StoredEvent {
  if ("kind" in race) {
    return {
      raceId: race.feedRaceId,
      name: race.name,
      feedName: race.feedName,
      circuit: race.circuit,
      date: race.date,
      laps: race.laps,
      distance: race.distanceMiles,
      tv: race.tvNetwork,
      playoffRound: race.playoffRound
    }
  }
  return {
    raceId: race.feedRaceId,
    name: race.series,
    feedName: race.series,
    circuit: race.circuit,
    date: race.date,
    laps: race.laps,
    distance: race.distanceMiles,
    tv: race.tvNetwork,
    playoffRound: 0
  }
}

const numberText = (value: number): string =>
  Number.isInteger(value)
    ? String(value)
    : String(Math.round(value * 100) / 100)

/**
 * Compare the stored calendar with the parsed feed. Laps and distance are
 * only compared when the stored event carries them: the feed publishes
 * placeholder figures for events whose real figures are not announced yet,
 * and the stored calendar deliberately leaves those fields out.
 */
export function diffNascarCalendar(
  stored: Nascar2027Calendar,
  feed: readonly NascarFeedEvent[]
): NascarCalendarDiff {
  const storedEvents: StoredEvent[] = [
    ...stored.races.map(storedEvent),
    ...stored.supportingEvents.map(storedEvent)
  ]
  const byId = new Map(storedEvents.map(event => [event.raceId, event]))
  const feedIds = new Set(feed.map(event => event.raceId))

  const added = feed.filter(event => !byId.has(event.raceId))
  const removed = storedEvents.filter(event => !feedIds.has(event.raceId))
  const changed: NascarDiffChange[] = []
  let unchanged = 0

  for (const event of feed) {
    const match = byId.get(event.raceId)
    if (!match) continue
    const fields: NascarDiffField[] = []

    if (event.name.toLowerCase() !== match.feedName.toLowerCase()) {
      fields.push({
        field: "name",
        stored: match.feedName,
        feed: event.name
      })
    }
    const venue = feedVenueToStored(event.trackName)
    if (venue !== match.circuit) {
      fields.push({
        field: "venue",
        stored: match.circuit,
        feed: event.trackName
      })
    }
    if (event.date && event.date !== match.date) {
      fields.push({ field: "date", stored: match.date, feed: event.date })
    }
    if (event.tv && event.tv !== (match.tv ?? "")) {
      fields.push({
        field: "tv",
        stored: match.tv ?? "(not in feed)",
        feed: event.tv
      })
    }
    if (event.playoffRound !== match.playoffRound) {
      fields.push({
        field: "playoff round",
        stored: String(match.playoffRound),
        feed: String(event.playoffRound)
      })
    }
    if (match.laps != null && event.laps !== match.laps) {
      fields.push({
        field: "laps",
        stored: String(match.laps),
        feed: numberText(event.laps)
      })
    }
    if (
      match.distance != null &&
      Math.abs(event.distance - match.distance) > 0.01
    ) {
      fields.push({
        field: "distance (miles)",
        stored: numberText(match.distance),
        feed: numberText(event.distance)
      })
    }

    if (fields.length > 0) {
      changed.push({ raceId: event.raceId, name: match.name, fields })
    } else {
      unchanged++
    }
  }

  return { added, removed, changed, unchanged }
}
