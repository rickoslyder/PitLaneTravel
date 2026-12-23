"use server"

import { db } from "@/db/db"
import {
  circuitLocationsTable,
  transportInfoTable,
  type SelectCircuitLocation,
  type SelectTransportInfo
} from "@/db/schema"
import { sanitizeCircuitLocations } from "@/lib/circuit-location-sanitize"
import { cachedPublicRead, PUBLIC_CACHE_TAGS } from "@/lib/public-cache"
import { ActionState } from "@/types"
import { loaderFailureInBuild } from "@/lib/data-loader-error"

const loadCachedCircuitTravel = cachedPublicRead(
  async () => {
    const [locations, transport] = await Promise.all([
      db.select().from(circuitLocationsTable),
      db.select().from(transportInfoTable)
    ])
    return {
      locations: sanitizeCircuitLocations(locations),
      transport
    }
  },
  ["public", "circuit-travel"],
  { tags: [PUBLIC_CACHE_TAGS.circuitTravel, PUBLIC_CACHE_TAGS.transport] }
)

/** Stored airports and transport notes for every circuit. Public read. */
export async function getCircuitTravelAction(): Promise<
  ActionState<{
    locations: SelectCircuitLocation[]
    transport: SelectTransportInfo[]
  }>
> {
  try {
    const data = await loadCachedCircuitTravel()
    return {
      isSuccess: true,
      message: "Circuit travel data retrieved successfully",
      data
    }
  } catch (error) {
    console.error("Error getting circuit travel data:", error)
    return loaderFailureInBuild(
      "getCircuitTravelAction",
      error,
      "Failed to get circuit travel data"
    )
  }
}
