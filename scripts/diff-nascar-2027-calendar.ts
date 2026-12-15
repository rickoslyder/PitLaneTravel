/*
Report-only diff between the stored 2027 NASCAR Cup Series calendar and the
official public schedule feed. Prints what changed and exits 1 when the feed
differs from the stored data, 2 when the feed cannot be read. It never writes
any data and is not scheduled anywhere: run it by hand when a change matters.

Run: npx tsx scripts/diff-nascar-2027-calendar.ts
     npx tsx scripts/diff-nascar-2027-calendar.ts /path/to/race_list_basic.json
*/

import { readFileSync } from "node:fs"
import { loadNascar2027Calendar } from "@/lib/nascar-2027-calendar"
import {
  diffNascarCalendar,
  parseNascarFeed,
  type NascarFeedEvent
} from "@/lib/nascar-2027-diff"

const FEED_URL = "https://cf.nascar.com/cacher/2027/race_list_basic.json"

async function readFeed(fileArg?: string): Promise<NascarFeedEvent[]> {
  const raw = fileArg
    ? readFileSync(fileArg, "utf8")
    : await (await fetch(FEED_URL)).text()
  return parseNascarFeed(JSON.parse(raw))
}

async function main() {
  const fileArg = process.argv[2]
  let feed: NascarFeedEvent[]
  try {
    feed = await readFeed(fileArg)
  } catch (error) {
    console.error(`Could not read the official schedule feed: ${error}`)
    console.error(fileArg ? undefined : `Feed URL: ${FEED_URL}`)
    process.exit(2)
  }

  const stored = loadNascar2027Calendar()
  const diff = diffNascarCalendar(stored, feed)

  console.log(
    `NASCAR Cup Series 2027: stored calendar vs official feed (${fileArg ?? FEED_URL})`
  )
  console.log(
    `${stored.races.length} races and ${stored.supportingEvents.length} supporting events stored; ${diff.unchanged} events unchanged.`
  )

  for (const event of diff.added) {
    console.log(`  + new in feed:  #${event.raceId} ${event.name} (${event.trackName}, ${event.date})`)
  }
  for (const event of diff.removed) {
    console.log(`  - missing from feed: #${event.raceId} ${event.name} (${event.circuit}, ${event.date})`)
  }
  for (const change of diff.changed) {
    console.log(`  ~ changed: #${change.raceId} ${change.name}`)
    for (const field of change.fields) {
      console.log(`      ${field.field}: stored "${field.stored}" -> feed "${field.feed}"`)
    }
  }

  const hasChanges =
    diff.added.length > 0 || diff.removed.length > 0 || diff.changed.length > 0
  console.log(
    hasChanges
      ? "The feed differs from the stored calendar. Refresh the snapshot (data/nascar/feed-2027.ts) and re-check."
      : "No changes: the stored calendar matches the feed."
  )
  process.exit(hasChanges ? 1 : 0)
}

main().catch(error => {
  console.error(error)
  process.exit(2)
})
