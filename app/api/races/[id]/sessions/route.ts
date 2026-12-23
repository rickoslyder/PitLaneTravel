"use server"

import { NextResponse } from "next/server"
import { getSessionSchedulesAction } from "@/actions/db/session-schedules-actions"
import { resolveRaceIdParam } from "@/lib/resolve-race-param"

/**
 * The stored session schedule of one race. `[id]` is the race uuid or its
 * slug; the slug is resolved to the uuid first, because the schedule read
 * compares against a uuid column.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params
    const raceId = await resolveRaceIdParam(resolvedParams.id)
    if (!raceId) {
      return NextResponse.json({ error: "Race not found" }, { status: 404 })
    }

    const result = await getSessionSchedulesAction(raceId)

    if (!result.isSuccess) {
      return NextResponse.json({ error: result.message }, { status: 404 })
    }

    return NextResponse.json(result.data)
  } catch (error) {
    console.error("Error fetching session schedules:", error)
    return NextResponse.json(
      { error: "Failed to fetch session schedules" },
      { status: 500 }
    )
  }
}
