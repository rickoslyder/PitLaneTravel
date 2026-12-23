import { NextRequest, NextResponse } from "next/server"
import { db } from "@/db/db"
import { racesTable } from "@/db/schema"
import { eq } from "drizzle-orm"
import { resolveRaceIdParam } from "@/lib/resolve-race-param"

/**
 * One stored race. `[id]` is the race uuid or its slug (race pages are
 * addressed by slug). The slug is resolved to the uuid before the query,
 * because the id column is a uuid and comparing it with a slug makes Postgres
 * raise 22P02.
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

    const [race] = await db
      .select()
      .from(racesTable)
      .where(eq(racesTable.id, raceId))

    if (!race) {
      return NextResponse.json({ error: "Race not found" }, { status: 404 })
    }

    return NextResponse.json(race)
  } catch (error) {
    console.error("Error fetching race:", error)
    return NextResponse.json({ error: "Failed to fetch race" }, { status: 500 })
  }
}
