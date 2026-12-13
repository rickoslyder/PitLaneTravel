"use server"

import { db } from "@/db/db"
import {
  circuitLocationsTable,
  transportInfoTable,
  type SelectCircuitLocation,
  type SelectTransportInfo
} from "@/db/schema"
import { sanitizeCircuitLocations } from "@/lib/circuit-location-sanitize"
import { ActionState } from "@/types"

/** Stored airports and transport notes for every circuit. Public read. */
export async function getCircuitTravelAction(): Promise<
  ActionState<{
    locations: SelectCircuitLocation[]
    transport: SelectTransportInfo[]
  }>
> {
  try {
    const [locations, transport] = await Promise.all([
      db.select().from(circuitLocationsTable),
      db.select().from(transportInfoTable)
    ])
    return {
      isSuccess: true,
      message: "Circuit travel data retrieved successfully",
      data: {
        locations: sanitizeCircuitLocations(locations),
        transport
      }
    }
  } catch (error) {
    console.error("Error getting circuit travel data:", error)
    return {
      isSuccess: false,
      message: "Failed to get circuit travel data"
    }
  }
}
