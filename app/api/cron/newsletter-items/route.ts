import { NextResponse } from "next/server"
import { db } from "@/db/db"
import {
  circuitsTable,
  grandstandsTable,
  nlItemsTable,
  racesTable,
  seriesTable
} from "@/db/schema"
import { asc, eq, sql } from "drizzle-orm"
import { verifyCronRequest } from "@/lib/cron"
import {
  baselineChangeType,
  buildObservedFacts,
  diffFacts,
  type ObservedFact,
  type PriorFact,
  type RaceSnapshot
} from "@/lib/newsletter/collect-items"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

// A fixed advisory-lock key so overlapping runs of this collector serialize.
const NEWSLETTER_ITEMS_LOCK_KEY = 727001

// Vercel Cron invokes routes with GET; keep POST for manual/authenticated triggers.
export async function GET(req: Request) {
  return handleNewsletterItems(req)
}

export async function POST(req: Request) {
  return handleNewsletterItems(req)
}

async function handleNewsletterItems(req: Request) {
  const denied = verifyCronRequest(req)
  if (denied) return denied

  try {
    // The read/diff/write is one transaction guarded by an advisory lock so two
    // overlapping invocations cannot both diff against the same snapshot and
    // insert duplicate candidates or baselines.
    const result = await db.transaction(async tx => {
      await tx.execute(
        sql`SELECT pg_advisory_xact_lock(${NEWSLETTER_ITEMS_LOCK_KEY})`
      )

      // Current races with their circuit and series, for race-level facts.
      const raceRows = await tx
        .select({
          slug: racesTable.slug,
          name: racesTable.name,
          status: racesTable.status,
          date: racesTable.date,
          weekendStart: racesTable.weekendStart,
          weekendEnd: racesTable.weekendEnd,
          cancellationReason: racesTable.cancellationReason,
          seriesSlug: seriesTable.slug,
          circuitName: circuitsTable.name,
          timezoneId: circuitsTable.timezoneId
        })
        .from(racesTable)
        .leftJoin(circuitsTable, eq(racesTable.circuitId, circuitsTable.id))
        .leftJoin(seriesTable, eq(racesTable.seriesId, seriesTable.id))

      const races: RaceSnapshot[] = raceRows.map(race => ({
        slug: race.slug,
        name: race.name,
        status: race.status,
        date: race.date ? race.date.toISOString() : null,
        weekendStart: race.weekendStart
          ? race.weekendStart.toISOString()
          : null,
        weekendEnd: race.weekendEnd ? race.weekendEnd.toISOString() : null,
        cancellationReason: race.cancellationReason,
        seriesSlug: race.seriesSlug ?? null,
        circuitName: race.circuitName ?? null,
        timezoneId: race.timezoneId ?? null
      }))

      // Every circuit with its grandstands (empty circuits included, so a new
      // grandstand added to a circuit with none is still detected).
      const grandstandRows = await tx
        .select({
          circuitName: circuitsTable.name,
          name: grandstandsTable.name,
          slug: grandstandsTable.slug
        })
        .from(circuitsTable)
        .leftJoin(
          grandstandsTable,
          eq(grandstandsTable.circuitId, circuitsTable.id)
        )

      const byCircuit = new Map<string, { name: string; slug: string }[]>()
      for (const row of grandstandRows) {
        if (!byCircuit.has(row.circuitName)) byCircuit.set(row.circuitName, [])
        if (row.name && row.slug) {
          byCircuit
            .get(row.circuitName)!
            .push({ name: row.name, slug: row.slug })
        }
      }
      const circuits = [...byCircuit.entries()].map(
        ([circuitName, grandstands]) => ({ circuitName, grandstands })
      )

      // The stored last-seen facts, which double as the diff snapshot. Ordered
      // chronologically so the diff keeps the most recent observation per fact.
      const priorRows = await tx
        .select({
          factKey: nlItemsTable.factKey,
          raceKey: nlItemsTable.raceKey,
          circuitKey: nlItemsTable.circuitKey,
          factValue: nlItemsTable.factValue
        })
        .from(nlItemsTable)
        .orderBy(asc(nlItemsTable.createdAt), asc(nlItemsTable.id))

      const prior: PriorFact[] = priorRows.map(row => ({
        factKey: row.factKey ?? null,
        raceKey: row.raceKey ?? null,
        circuitKey: row.circuitKey ?? null,
        factValue: row.factValue ?? null
      }))

      const observed = buildObservedFacts(races, circuits)
      const { candidates, baselines } = diffFacts(observed, prior)

      const rowsToInsert: (typeof nlItemsTable.$inferInsert)[] = []

      for (const baseline of baselines) {
        rowsToInsert.push(insertRowForBaseline(baseline))
      }
      for (const candidate of candidates) {
        rowsToInsert.push({
          changeType: candidate.changeType,
          seriesKey: candidate.seriesKey,
          circuitKey: candidate.circuitKey,
          raceKey: candidate.raceKey,
          headline: candidate.headline,
          body: candidate.body,
          factKey: candidate.factKey,
          factValue: candidate.factValue,
          pagePath: candidate.pagePath,
          officialSourceUrl: candidate.officialSourceUrl,
          secondarySourceUrl: candidate.secondarySourceUrl,
          confidence: candidate.confidence
        })
      }

      if (rowsToInsert.length > 0) {
        await tx.insert(nlItemsTable).values(rowsToInsert)
      }

      return {
        candidates: candidates.length,
        baselines: baselines.length,
        inserted: rowsToInsert.length
      }
    })

    return NextResponse.json({ success: true, ...result })
  } catch (error) {
    console.error("Failed to collect newsletter items:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}

function insertRowForBaseline(
  baseline: ObservedFact
): typeof nlItemsTable.$inferInsert {
  return {
    changeType: baselineChangeType(baseline),
    seriesKey: baseline.seriesKey,
    circuitKey: baseline.circuitKey,
    raceKey: baseline.raceKey,
    headline: null,
    body: null,
    factKey: baseline.factKey,
    factValue: baseline.factValue,
    pagePath: baseline.pagePath,
    officialSourceUrl: baseline.officialSourceUrl,
    secondarySourceUrl: baseline.secondarySourceUrl,
    confidence: "low"
  }
}
