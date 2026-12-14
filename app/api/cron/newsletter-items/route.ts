import { NextResponse } from "next/server"
import { db } from "@/db/db"
import {
  circuitsTable,
  grandstandsTable,
  nlItemsTable,
  racesTable,
  seriesTable
} from "@/db/schema"
import { eq } from "drizzle-orm"
import { verifyCronRequest } from "@/lib/cron"
import {
  baselineChangeType,
  buildObservedFacts,
  diffFacts,
  stableStringify,
  type ObservedFact,
  type PriorFact,
  type RaceSnapshot
} from "@/lib/newsletter/collect-items"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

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
    // Current races with their circuit and series, for race-level facts.
    const raceRows = await db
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
      weekendStart: race.weekendStart ? race.weekendStart.toISOString() : null,
      weekendEnd: race.weekendEnd ? race.weekendEnd.toISOString() : null,
      cancellationReason: race.cancellationReason,
      seriesSlug: race.seriesSlug ?? null,
      circuitName: race.circuitName ?? null,
      timezoneId: race.timezoneId ?? null
    }))

    // Every circuit with its grandstands (empty circuits included, so a new
    // grandstand added to a circuit with none is still detected).
    const grandstandRows = await db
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
        byCircuit.get(row.circuitName)!.push({ name: row.name, slug: row.slug })
      }
    }
    const circuits = [...byCircuit.entries()].map(
      ([circuitName, grandstands]) => ({ circuitName, grandstands })
    )

    // The stored last-seen facts, which double as the diff snapshot.
    const priorRows = await db
      .select({
        factKey: nlItemsTable.factKey,
        raceKey: nlItemsTable.raceKey,
        circuitKey: nlItemsTable.circuitKey,
        changeType: nlItemsTable.changeType,
        factValue: nlItemsTable.factValue
      })
      .from(nlItemsTable)

    const prior: PriorFact[] = priorRows.map(row => ({
      factKey: row.factKey ?? null,
      raceKey: row.raceKey ?? null,
      circuitKey: row.circuitKey ?? null,
      factValue: row.factValue ?? null
    }))

    const observed = buildObservedFacts(races, circuits)
    const { candidates, baselines } = diffFacts(observed, prior)

    // Idempotency guard: never insert a row whose (race/circuit, change type,
    // fact value) is already stored, even if two runs overlap.
    const seen = new Set(
      priorRows.map(
        row =>
          `${row.raceKey ?? row.circuitKey ?? ""}|${row.changeType}|${stableStringify(row.factValue)}`
      )
    )

    const rowsToInsert: (typeof nlItemsTable.$inferInsert)[] = []

    for (const baseline of baselines) {
      const key = `${baseline.raceKey ?? baseline.circuitKey ?? ""}|${baselineChangeType(baseline)}|${stableStringify(baseline.factValue)}`
      if (seen.has(key)) continue
      seen.add(key)
      rowsToInsert.push(insertRowForBaseline(baseline))
    }

    for (const candidate of candidates) {
      const key = `${candidate.raceKey ?? candidate.circuitKey ?? ""}|${candidate.changeType}|${stableStringify(candidate.factValue)}`
      if (seen.has(key)) continue
      seen.add(key)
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
      await db.insert(nlItemsTable).values(rowsToInsert)
    }

    return NextResponse.json({
      success: true,
      candidates: candidates.length,
      baselines: baselines.length,
      inserted: rowsToInsert.length
    })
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
