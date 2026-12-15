/*
Seed the 2027 NASCAR Cup Series calendar from
data/seeds/nascar-2027-calendar.json.

Idempotent: races are upserted on (series, season, round) with cancelled rows
excluded, exactly like the other multi-series seeds. Circuits are resolved
against existing rows first and only created when genuinely new, using the
real coordinates carried in the seed file (never 0,0 placeholders). The two
Duels are seeded as supporting_series rows of the Daytona 500.

Round convention: points races are rounds 1-36 in official schedule feed
order, the Clash is round 37 and the All-Star Race is round 38 (non-points
events), and the Duels are not rounds at all.

Requires the `nascar` series row to exist (run scripts/seed-series.ts once the
series definition has landed) and DATABASE_URL in the environment (.env.local).
Run: npx tsx scripts/seed-nascar-2027-calendar.ts [--dry-run]
*/

import { config } from "dotenv"
config({ path: ".env.local" })

import { db } from "@/db/db"
import {
  circuitsTable,
  racesTable,
  seriesTable,
  supportingSeriesTable
} from "@/db/schema"
import { and, eq, ne } from "drizzle-orm"
import { deriveRaceStatus } from "@/lib/race-status"
import {
  loadNascar2027Calendar,
  validateNascar2027Calendar
} from "@/lib/nascar-2027-calendar"
import { buildRaceSlug, toSeriesLike } from "@/lib/series"
import { findExistingCircuitId, findOrCreateCircuit } from "./_circuits"

async function resolveCircuit(
  circuit: string,
  venue: { location: string; country: string; latitude: number | null; longitude: number | null; websiteUrl: string }
): Promise<string> {
  const existingId = await findExistingCircuitId(circuit)
  if (existingId) return existingId

  if (venue.latitude === null || venue.longitude === null) {
    throw new Error(
      `Circuit "${circuit}" is new but has no coordinates in the seed file; refusing to create a placeholder.`
    )
  }

  const { id, created } = await findOrCreateCircuit({
    circuit,
    location: venue.location,
    country: venue.country,
    latitude: venue.latitude,
    longitude: venue.longitude
  })
  if (created) {
    await db
      .update(circuitsTable)
      .set({ websiteUrl: venue.websiteUrl })
      .where(eq(circuitsTable.id, id))
    console.log(`    + circuit created: ${circuit}`)
  }
  return id
}

async function main() {
  const dryRun = process.argv.includes("--dry-run")
  const calendar = loadNascar2027Calendar()
  const problems = validateNascar2027Calendar(calendar)
  if (problems.length > 0) {
    console.error("Calendar failed validation:")
    for (const problem of problems) console.error(`  - ${problem}`)
    process.exit(1)
  }

  const [series] = await db
    .select()
    .from(seriesTable)
    .where(eq(seriesTable.slug, calendar.series.slug))
    .limit(1)
  if (!series) {
    console.error(
      `Series '${calendar.series.slug}' not found — run scripts/seed-series.ts once the series definition has landed, then re-run this seed.`
    )
    process.exit(1)
  }

  const now = new Date()
  let added = 0
  let updated = 0

  console.log(
    `${series.name} (${calendar.races.length} events, checked ${calendar.checkedOn})`
  )

  for (const r of calendar.races) {
    const date = new Date(`${r.date}T12:00:00.000Z`)
    const venue = calendar.venues[r.circuit] ?? {
      location: r.location,
      country: r.country,
      latitude: null,
      longitude: null,
      websiteUrl: ""
    }
    const circuitId = dryRun ? "dry-run" : await resolveCircuit(r.circuit, venue)
    const slugValue = buildRaceSlug(toSeriesLike(series), {
      name: r.name,
      country: r.country,
      season: calendar.season
    })

    if (dryRun) {
      const status = deriveRaceStatus({ date }, now)
      console.log(`    [dry] R${r.round} ${r.date} ${status.padEnd(9)} ${r.name}`)
      continue
    }

    const [existing] = await db
      .select({
        id: racesTable.id,
        status: racesTable.status,
        weekendStart: racesTable.weekendStart,
        weekendEnd: racesTable.weekendEnd
      })
      .from(racesTable)
      .where(
        and(
          eq(racesTable.seriesId, series.id),
          eq(racesTable.season, calendar.season),
          eq(racesTable.round, r.round),
          ne(racesTable.status, "cancelled")
        )
      )
      .limit(1)

    const status = deriveRaceStatus(
      existing
        ? {
            date,
            status: existing.status,
            weekendStart: existing.weekendStart,
            weekendEnd: existing.weekendEnd
          }
        : { date },
      now
    )

    const values = {
      circuitId,
      seriesId: series.id,
      name: r.name,
      date,
      season: calendar.season,
      round: r.round,
      country: r.country,
      slug: slugValue,
      status,
      description: r.description
    }

    if (existing) {
      await db
        .update(racesTable)
        .set(values)
        .where(eq(racesTable.id, existing.id))
      updated++
    } else {
      await db.insert(racesTable).values(values)
      added++
      console.log(`    + R${r.round} ${r.date} ${status.padEnd(9)} ${r.name}`)
    }
  }

  // The two Duels are supporting events of the Daytona 500, not rounds.
  const daytona500 = calendar.races.find(race => race.round === 1)
  if (!dryRun && daytona500) {
    const [parent] = await db
      .select({ id: racesTable.id })
      .from(racesTable)
      .where(
        and(
          eq(racesTable.seriesId, series.id),
          eq(racesTable.season, calendar.season),
          eq(racesTable.round, 1),
          ne(racesTable.status, "cancelled")
        )
      )
      .limit(1)
    if (!parent) {
      console.warn("  ! Daytona 500 row not found; skipping the Duels")
    } else {
      for (const event of calendar.supportingEvents) {
        const [existingEvent] = await db
          .select({ id: supportingSeriesTable.id })
          .from(supportingSeriesTable)
          .where(
            and(
              eq(supportingSeriesTable.raceId, parent.id),
              eq(supportingSeriesTable.series, event.series),
              eq(supportingSeriesTable.round, event.round)
            )
          )
          .limit(1)
        if (existingEvent) {
          await db
            .update(supportingSeriesTable)
            .set({ status: "scheduled" })
            .where(eq(supportingSeriesTable.id, existingEvent.id))
        } else {
          await db.insert(supportingSeriesTable).values({
            raceId: parent.id,
            series: event.series,
            round: event.round,
            startTime: null,
            status: "scheduled"
          })
          console.log(`    + supporting ${event.series} (round ${event.round})`)
        }
      }
    }
  }

  console.log(`\nDone: ${added} races added, ${updated} updated.`)
  process.exit(0)
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
