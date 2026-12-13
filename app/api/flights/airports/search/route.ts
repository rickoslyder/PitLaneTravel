import { NextResponse } from "next/server"
import { Duffel } from "@duffel/api"
import type { Places } from "@duffel/api/types"
import {
  allowAirportSearch,
  normaliseAirportQuery,
  RATE_LIMITED_BODY
} from "@/lib/flight-route-guards"

interface AirportResult {
  code: string
  name: string
  city?: string | null
  timeZone: string | null
}

interface ValidAirport {
  iata_code: string
  name: string
  city_name?: string | null
  time_zone: string | null
}

const duffel = new Duffel({
  token: process.env.DUFFEL_ACCESS_TOKEN || ""
})

// Popular airports to show when there is no search term. Served from this
// list, so an empty search never calls the supplier.
const POPULAR_AIRPORTS: AirportResult[] = [
  { code: "LHR", name: "London Heathrow", city: "London", timeZone: null },
  { code: "JFK", name: "New York JFK", city: "New York", timeZone: null },
  { code: "DXB", name: "Dubai International", city: "Dubai", timeZone: null },
  {
    code: "CDG",
    name: "Paris Charles de Gaulle",
    city: "Paris",
    timeZone: null
  },
  { code: "AMS", name: "Amsterdam Schiphol", city: "Amsterdam", timeZone: null },
  { code: "SIN", name: "Singapore Changi", city: "Singapore", timeZone: null },
  {
    code: "HKG",
    name: "Hong Kong International",
    city: "Hong Kong",
    timeZone: null
  },
  { code: "DFW", name: "Dallas/Fort Worth", city: "Dallas", timeZone: null },
  { code: "FRA", name: "Frankfurt", city: "Frankfurt", timeZone: null },
  { code: "IST", name: "Istanbul", city: "Istanbul", timeZone: null }
]

function isValidAirport(airport: any): airport is ValidAirport {
  return (
    airport &&
    typeof airport.iata_code === "string" &&
    airport.iata_code.length > 0 &&
    typeof airport.name === "string" &&
    (airport.city_name === undefined ||
      airport.city_name === null ||
      typeof airport.city_name === "string")
  )
}

export const maxDuration = 60

export async function GET(request: Request) {
  if (!(await allowAirportSearch(request))) {
    return NextResponse.json(RATE_LIMITED_BODY, { status: 429 })
  }

  try {
    const { searchParams } = new URL(request.url)
    const rawQuery = searchParams.get("query")

    // No search term: the fixed list, with no supplier call.
    if (!rawQuery || !rawQuery.trim()) {
      return NextResponse.json({
        success: true,
        airports: POPULAR_AIRPORTS
      })
    }

    // Too short or too long to be a useful search term.
    const query = normaliseAirportQuery(rawQuery)
    if (!query) {
      return NextResponse.json({
        success: true,
        airports: []
      })
    }

    console.log("Fetching airports from Duffel...")
    const response = await duffel.suggestions.list({ query })
    console.log("Raw response:", response)

    // Process both direct airport matches and city matches
    const airports = response.data.flatMap((place: Places): AirportResult[] => {
      // For direct airport matches
      if (place.type === "airport" && isValidAirport(place)) {
        return [
          {
            code: place.iata_code,
            name: place.name,
            city: place.city_name,
            timeZone: place.time_zone
          }
        ]
      }

      // For city matches, include all their airports
      if (place.type === "city" && place.airports?.length) {
        return place.airports
          .filter(isValidAirport)
          .filter(airport => airport.iata_code !== null)
          .map(
            airport =>
              ({
                code: airport.iata_code,
                name: airport.name,
                city: place.name,
                timeZone: airport.time_zone
              }) as AirportResult
          )
      }

      return []
    })

    console.log("Transformed airports:", airports)

    return NextResponse.json({
      success: true,
      airports: airports.filter(airport => airport.code)
    })
  } catch (error) {
    console.error("Error searching airports:", error)
    if (error instanceof Error) {
      console.error("Error details:", {
        message: error.message,
        stack: error.stack
      })
    }
    return NextResponse.json(
      { success: false, message: "Failed to search airports" },
      { status: 500 }
    )
  }
}
