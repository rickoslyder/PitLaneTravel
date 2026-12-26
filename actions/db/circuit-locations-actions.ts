"use server"

import { db } from "@/db/db"
import { circuitLocationsTable, InsertCircuitLocation, SelectCircuitLocation } from "@/db/schema"
import { ActionState } from "@/types"
import { eq, and } from "drizzle-orm"
import { requireAdmin, AuthError } from "@/lib/auth"
import { sanitizeCircuitLocations } from "@/lib/circuit-location-sanitize"
import { rowsForParent } from "@/lib/build-query-cache"
import {
  cachedPublicRead,
  PUBLIC_CACHE_TAGS,
  revalidatePublicPaths,
  revalidatePublicTags
} from "@/lib/public-cache"
import { loaderFailure, loaderFailureInBuild } from "@/lib/data-loader-error"

function revalidateCircuitLocationCaches() {
  revalidatePublicTags(
    PUBLIC_CACHE_TAGS.circuitTravel,
    PUBLIC_CACHE_TAGS.circuits,
    PUBLIC_CACHE_TAGS.races,
    PUBLIC_CACHE_TAGS.sitemap
  )
  revalidatePublicPaths("/sitemap.xml")
}

const loadCachedCircuitLocations = cachedPublicRead(
  async (circuitId: string) => {
    const select = () => db.select().from(circuitLocationsTable)
    const locations = await rowsForParent<SelectCircuitLocation>({
      key: "circuit-locations:all",
      parentId: circuitId,
      parentIdOf: row => row.circuitId,
      loadAll: () => select(),
      loadOne: () =>
        select().where(eq(circuitLocationsTable.circuitId, circuitId))
    })
    return sanitizeCircuitLocations(locations)
  },
  ["public", "circuit-locations"],
  { tags: [PUBLIC_CACHE_TAGS.circuitTravel] }
)

const loadCachedCityLocation = cachedPublicRead(
  async (circuitId: string) => {
    const [cityLocation] = await db
      .select()
      .from(circuitLocationsTable)
      .where(
        and(
          eq(circuitLocationsTable.circuitId, circuitId),
          eq(circuitLocationsTable.type, "city_center")
        )
      )
    return cityLocation ?? null
  },
  ["public", "city-location"],
  { tags: [PUBLIC_CACHE_TAGS.circuitTravel] }
)

export async function createCircuitLocationAction(
  location: InsertCircuitLocation
): Promise<ActionState<SelectCircuitLocation>> {
  try {
    await requireAdmin()
    const [newLocation] = await db
      .insert(circuitLocationsTable)
      .values(location)
      .returning()

    revalidateCircuitLocationCaches()
    return {
      isSuccess: true,
      message: "Circuit location created successfully",
      data: newLocation
    }
  } catch (error) {
    console.error("Error creating circuit location:", error)
    return { isSuccess: false, message: "Failed to create circuit location" }
  }
}

export async function getCircuitLocationsAction(
  circuitId: string
): Promise<ActionState<SelectCircuitLocation[]>> {
  try {
    const locations = await loadCachedCircuitLocations(circuitId)

    return {
      isSuccess: true,
      message: "Circuit locations retrieved successfully",
      data: locations
    }
  } catch (error) {
    console.error("Error getting circuit locations:", error)
    throw loaderFailure("getCircuitLocationsAction", error)
  }
}

export async function getCityLocationAction(
  circuitId: string
): Promise<ActionState<SelectCircuitLocation | undefined>> {
  try {
    const cityLocation = await loadCachedCityLocation(circuitId)

    return {
      isSuccess: true,
      message: "City location retrieved successfully",
      data: cityLocation ?? undefined
    }
  } catch (error) {
    console.error("Error getting city location:", error)
    return loaderFailureInBuild(
      "getCityLocationAction",
      error,
      "Failed to get city location"
    )
  }
}

export async function updateCircuitLocationAction(
  id: string,
  data: Partial<InsertCircuitLocation>
): Promise<ActionState<SelectCircuitLocation>> {
  try {
    await requireAdmin()
    const [updatedLocation] = await db
      .update(circuitLocationsTable)
      .set(data)
      .where(eq(circuitLocationsTable.id, id))
      .returning()

    revalidateCircuitLocationCaches()
    return {
      isSuccess: true,
      message: "Circuit location updated successfully",
      data: updatedLocation
    }
  } catch (error) {
    console.error("Error updating circuit location:", error)
    return { isSuccess: false, message: "Failed to update circuit location" }
  }
}

export async function deleteCircuitLocationAction(
  id: string
): Promise<ActionState<void>> {
  try {
    await requireAdmin()
    await db
      .delete(circuitLocationsTable)
      .where(eq(circuitLocationsTable.id, id))

    revalidateCircuitLocationCaches()
    return {
      isSuccess: true,
      message: "Circuit location deleted successfully",
      data: undefined
    }
  } catch (error) {
    console.error("Error deleting circuit location:", error)
    return { isSuccess: false, message: "Failed to delete circuit location" }
  }
} 