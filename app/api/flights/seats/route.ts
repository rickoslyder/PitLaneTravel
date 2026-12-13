import { NextRequest, NextResponse } from "next/server"
import { Duffel } from "@duffel/api"
import { getAuthedUserId } from "@/lib/auth"
import {
  allowSeatMapLookup,
  RATE_LIMITED_BODY,
  seatMapQuerySchema
} from "@/lib/flight-route-guards"

const duffel = new Duffel({
  token: process.env.DUFFEL_ACCESS_TOKEN!
})

export async function GET(request: NextRequest) {
  try {
    const userId = await getAuthedUserId()
    if (!userId) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      )
    }

    if (!(await allowSeatMapLookup(userId))) {
      return NextResponse.json(RATE_LIMITED_BODY, { status: 429 })
    }

    const { searchParams } = new URL(request.url)
    const parsed = seatMapQuerySchema.safeParse({
      offerId: searchParams.get("offerId"),
      sliceId: searchParams.get("sliceId")
    })
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Missing or invalid parameters" },
        { status: 400 }
      )
    }
    const { offerId, sliceId } = parsed.data

    const seatMaps = await duffel.seatMaps.get({
      offer_id: offerId
    })

    // Filter the seat maps to get the one for the requested slice
    const seatMap = seatMaps.data.find(map => map.slice_id === sliceId)

    if (!seatMap) {
      return NextResponse.json(
        { error: "Seat map not found for the specified slice" },
        { status: 404 }
      )
    }

    return NextResponse.json(seatMap)
  } catch (error) {
    console.error("Error fetching seat maps:", error)
    return NextResponse.json(
      { error: "Failed to fetch seat maps" },
      { status: 500 }
    )
  }
}
