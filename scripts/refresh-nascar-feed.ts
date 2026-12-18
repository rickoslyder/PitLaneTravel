/**
 * Rewrites data/nascar/feed-2027.ts from the series' public schedule and track
 * feeds. Run by hand, never from the build:
 *
 *   npx tsx scripts/refresh-nascar-feed.ts [yyyy-MM-dd]
 *
 * The optional argument is the day the feeds were read. It defaults to today.
 * Only races at venues that host a Cup race are kept. A feed name with an
 * obvious typo ("NSCAR") is corrected; nothing else in a name is changed.
 */
import { writeFileSync } from "node:fs"
import path from "node:path"

const SCHEDULE_URL = "https://cf.nascar.com/cacher/2027/race_list_basic.json"
const TRACKS_URL = "https://cf.nascar.com/cacher/tracks.json"
const OUTPUT = path.resolve(
  import.meta.dirname ?? __dirname,
  "../data/nascar/feed-2027.ts"
)

type FeedRace = {
  race_id: number
  race_name: string
  race_date: string
  track_id: number
  scheduled_laps: number
  scheduled_distance: number
  race_type_id: number
  television_broadcaster: string
}

type FeedTrack = {
  track_id: number
  track_name: string
  track_type: string
  track_surface: string | null
  length: number | null
  track_banking: string | null
  track_num_turns: string | null
  city: string
  state: string
  year_built: number | null
  tickets_url: string | null
  track_url: string | null
}

const SERIES = [
  { key: "cup", feed: "series_1" },
  { key: "truck", feed: "series_3" },
  { key: "oreilly", feed: "series_2" }
] as const

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { "user-agent": "Mozilla/5.0" }
  })
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  return (await response.json()) as T
}

const clean = (value: string | null | undefined): string | null => {
  const text = (value ?? "").replace(/\s+/g, " ").trim()
  return text.length > 0 ? text : null
}

const url = (value: string | null | undefined): string | null => {
  const text = clean(value)
  return text && /^https?:\/\//.test(text) ? text : null
}

async function main() {
  const checkedOn = process.argv[2] ?? new Date().toISOString().slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkedOn)) {
    throw new Error("The checked day must be yyyy-MM-dd")
  }
  const [schedule, tracks] = await Promise.all([
    getJson<Record<string, FeedRace[]>>(SCHEDULE_URL),
    getJson<{ items: FeedTrack[] }>(TRACKS_URL)
  ])
  const cupTracks = new Set(schedule.series_1.map(race => race.track_id))

  const events = SERIES.flatMap(({ key, feed }) =>
    (schedule[feed] ?? [])
      .filter(race => cupTracks.has(race.track_id))
      .map(race => ({
        feedId: race.race_id,
        series: key,
        date: race.race_date.slice(0, 10),
        name: (clean(race.race_name) ?? "").replace(/\bNSCAR\b/, "NASCAR"),
        trackId: race.track_id,
        laps: race.scheduled_laps > 0 ? race.scheduled_laps : null,
        miles: race.scheduled_distance > 0 ? race.scheduled_distance : null,
        broadcaster: clean(race.television_broadcaster),
        points: key === "cup" ? race.race_type_id === 1 : true
      }))
  )
  events.sort((a, b) => a.date.localeCompare(b.date) || a.feedId - b.feedId)

  const venues = tracks.items
    .filter(track => cupTracks.has(track.track_id))
    .map(track => {
      const turns = Number.parseInt(track.track_num_turns ?? "", 10)
      return {
        id: track.track_id,
        name: clean(track.track_name) ?? "",
        feedType: clean(track.track_type) ?? "",
        surface: clean(track.track_surface),
        lengthMiles: track.length && track.length > 0 ? track.length : null,
        banking: clean(track.track_banking),
        turns: Number.isFinite(turns) && turns > 0 ? turns : null,
        city: clean(track.city) ?? "",
        state: clean(track.state) ?? "",
        yearBuilt:
          track.year_built && track.year_built > 0 ? track.year_built : null,
        ticketsUrl: url(track.tickets_url),
        siteUrl: url(track.track_url)
      }
    })
    .sort((a, b) => a.id - b.id)

  const body = `/**
 * Snapshot of the NASCAR 2027 schedule and track feeds, read on ${checkedOn}.
 * Written by scripts/refresh-nascar-feed.ts; edit that script, not this file.
 * The schedule feed gives race days, names, laps, miles and broadcasters. It
 * gives no start times, so a start time comes only from a venue's own page.
 */
import type { NascarFeedEvent, NascarFeedTrack } from "@/lib/nascar/types"

export const NASCAR_FEED_SOURCES = {
  schedule: { url: "${SCHEDULE_URL}", checkedOn: "${checkedOn}" },
  tracks: { url: "${TRACKS_URL}", checkedOn: "${checkedOn}" }
} as const

export const NASCAR_FEED_TRACKS: readonly NascarFeedTrack[] = ${JSON.stringify(venues, null, 2)}

export const NASCAR_FEED_EVENTS: readonly NascarFeedEvent[] = ${JSON.stringify(events, null, 2)}
`
  writeFileSync(OUTPUT, body)
  console.log(
    `Wrote ${events.length} races and ${venues.length} venues to ${OUTPUT}`
  )
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
