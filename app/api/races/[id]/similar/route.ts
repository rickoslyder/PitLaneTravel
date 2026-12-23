import { NextRequest, NextResponse } from "next/server"
import { db } from "@/db/db"
import { racesTable } from "@/db/schema"
import { eq, ne, and } from "drizzle-orm"
import { resolveRaceIdParam } from "@/lib/resolve-race-param"

/**
 * Up to three other stored races in the same country. `[id]` is the race uuid
 * or its slug; the slug is resolved to the uuid first, because both queries
 * compare against the uuid column.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const resolvedParams = await params
    const raceId = await resolveRaceIdParam(resolvedParams.id)
    if (!raceId) {
      return NextResponse.json({ error: "Race not found" }, { status: 404 })
    }

    // First get the current race
    const [currentRace] = await db
      .select()
      .from(racesTable)
      .where(eq(racesTable.id, raceId))

    if (!currentRace) {
      return NextResponse.json({ error: "Race not found" }, { status: 404 })
    }

    // Then find similar races based on country and season
    const similarRaces = await db
      .select()
      .from(racesTable)
      .where(
        and(
          ne(racesTable.id, raceId),
          eq(racesTable.country, currentRace.country)
        )
      )
      .limit(3)

    return NextResponse.json({ data: similarRaces })
  } catch (error) {
    console.error("Error fetching similar races:", error)
    return NextResponse.json(
      { error: "Failed to fetch similar races" },
      { status: 500 }
    )
  }
}
