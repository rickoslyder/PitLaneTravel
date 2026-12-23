import { NextResponse } from "next/server"
import { getRaceTicketsAction } from "@/actions/db/tickets-actions"
import { getRacePackagesAction } from "@/actions/db/ticket-packages-actions"
import { requireLoaded } from "@/lib/data-loader-error"
import { resolveRaceIdParam } from "@/lib/resolve-race-param"

/**
 * Tickets and packages for one race. `[id]` is the race uuid or its slug (race
 * pages are addressed by slug). The slug is resolved to the uuid before any
 * ticket query, because the ticket tables compare against uuid columns.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const resolvedParams = await params
  try {
    const raceId = await resolveRaceIdParam(resolvedParams.id)
    if (!raceId) {
      // An unknown race has no tickets. The empty lists keep clients that read
      // the body without checking the status working.
      return NextResponse.json(
        { error: "Race not found", tickets: [], packages: [] },
        { status: 404 }
      )
    }

    const [ticketsResult, packagesResult] = await Promise.all([
      getRaceTicketsAction(raceId),
      getRacePackagesAction(raceId)
    ])

    if (!ticketsResult.isSuccess) {
      return NextResponse.json(
        { error: "Failed to fetch tickets or packages" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      tickets: ticketsResult.data,
      packages: requireLoaded("getRacePackagesAction", packagesResult)
    })
  } catch (error) {
    console.error("Error fetching tickets and packages:", error)
    return NextResponse.json(
      { error: "Failed to fetch tickets and packages" },
      { status: 500 }
    )
  }
}
