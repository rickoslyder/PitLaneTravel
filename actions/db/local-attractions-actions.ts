"use server"

import { db } from "@/db/db"
import { circuitsTable, localAttractionsTable } from "@/db/schema"
import {
  withAttractionDetails,
  type AttractionDetails
} from "@/lib/attraction-details"
import { ActionState } from "@/types"
import { eq } from "drizzle-orm"
import { searchNearbyPlaces, getPlaceDetails } from "@/lib/google-places"
import { AuthError, requireAdmin, requireAuth } from "@/lib/auth"
import {
  cachedPublicRead,
  PUBLIC_CACHE_TAGS,
  revalidatePublicTags
} from "@/lib/public-cache"
import { loaderFailureInBuild } from "@/lib/data-loader-error"

function revalidateAttractionCaches() {
  revalidatePublicTags(
    PUBLIC_CACHE_TAGS.attractions,
    PUBLIC_CACHE_TAGS.circuits
  )
}

const loadCachedLocalAttractions = cachedPublicRead(
  async (circuitId: string) => {
    const attractions = await db
      .select()
      .from(localAttractionsTable)
      .where(eq(localAttractionsTable.circuitId, circuitId))
    const [circuit] = await db
      .select({ name: circuitsTable.name })
      .from(circuitsTable)
      .where(eq(circuitsTable.id, circuitId))

    return withAttractionDetails(circuit?.name, attractions)
  },
  ["public", "local-attractions"],
  { tags: [PUBLIC_CACHE_TAGS.attractions, PUBLIC_CACHE_TAGS.circuits] }
)

export async function getLocalAttractionsAction(circuitId: string): Promise<
  ActionState<
    Array<
      typeof localAttractionsTable.$inferSelect & {
        details?: AttractionDetails
      }
    >
  >
> {
  try {
    const data = await loadCachedLocalAttractions(circuitId)

    return {
      isSuccess: true,
      message: "Local attractions retrieved successfully",
      data
    }
  } catch (error) {
    console.error("Error getting local attractions:", error)
    return loaderFailureInBuild(
      "getLocalAttractionsAction",
      error,
      "Failed to get local attractions"
    )
  }
}

export async function searchNearbyPlacesAction(
  latitude: number,
  longitude: number,
  radius: number,
  type?: string
) {
  try {
    await requireAuth()
    const places = await searchNearbyPlaces(latitude, longitude, radius, type)
    return {
      isSuccess: true,
      message: "Places retrieved successfully",
      data: places
    }
  } catch (error) {
    console.error("Error searching nearby places:", error)
    return loaderFailureInBuild(
      "searchNearbyPlacesAction",
      error,
      "Failed to search nearby places"
    )
  }
}

export async function getPlaceDetailsAction(placeId: string) {
  try {
    await requireAuth()
    const place = await getPlaceDetails(placeId)
    return {
      isSuccess: true,
      message: "Place details retrieved successfully",
      data: place
    }
  } catch (error) {
    console.error("Error getting place details:", error)
    return loaderFailureInBuild(
      "getPlaceDetailsAction",
      error,
      "Failed to get place details"
    )
  }
}

export async function createLocalAttractionAction(
  attraction: typeof localAttractionsTable.$inferInsert
): Promise<ActionState<typeof localAttractionsTable.$inferSelect>> {
  try {
    await requireAdmin()
    const [newAttraction] = await db
      .insert(localAttractionsTable)
      .values(attraction)
      .returning()

    revalidateAttractionCaches()
    return {
      isSuccess: true,
      message: "Local attraction created successfully",
      data: newAttraction
    }
  } catch (error) {
    console.error("Error creating local attraction:", error)
    return { isSuccess: false, message: "Failed to create local attraction" }
  }
}

export async function updateLocalAttractionAction(
  id: string,
  data: Partial<typeof localAttractionsTable.$inferInsert>
): Promise<ActionState<typeof localAttractionsTable.$inferSelect>> {
  try {
    await requireAdmin()
    const [updatedAttraction] = await db
      .update(localAttractionsTable)
      .set(data)
      .where(eq(localAttractionsTable.id, id))
      .returning()

    revalidateAttractionCaches()
    return {
      isSuccess: true,
      message: "Local attraction updated successfully",
      data: updatedAttraction
    }
  } catch (error) {
    console.error("Error updating local attraction:", error)
    return { isSuccess: false, message: "Failed to update local attraction" }
  }
}

export async function deleteLocalAttractionAction(
  id: string
): Promise<ActionState<void>> {
  try {
    await requireAdmin()
    await db
      .delete(localAttractionsTable)
      .where(eq(localAttractionsTable.id, id))
    revalidateAttractionCaches()
    return {
      isSuccess: true,
      message: "Local attraction deleted successfully",
      data: undefined
    }
  } catch (error) {
    console.error("Error deleting local attraction:", error)
    return { isSuccess: false, message: "Failed to delete local attraction" }
  }
}
