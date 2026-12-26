"use server"

import { db } from "@/db/db"
import { raceHistoryTable } from "@/db/schema/race-history-schema"
import { ActionState } from "@/types"
import { eq } from "drizzle-orm"
import { requireAdmin, AuthError } from "@/lib/auth"
import {
  cachedPublicRead,
  PUBLIC_CACHE_TAGS,
  revalidatePublicPaths,
  revalidatePublicTags
} from "@/lib/public-cache"
import { loaderFailure } from "@/lib/data-loader-error"

function revalidateRaceHistoryCaches(raceId: string) {
  revalidatePublicTags(
    PUBLIC_CACHE_TAGS.raceHistory,
    PUBLIC_CACHE_TAGS.sitemap
  )
  revalidatePublicPaths(
    `/races/${raceId}`,
    `/races/${raceId}/history`,
    "/sitemap.xml"
  )
}

const loadCachedRaceHistory = cachedPublicRead(
  async (raceId: string) => {
    const [history] = await db
      .select()
      .from(raceHistoryTable)
      .where(eq(raceHistoryTable.raceId, raceId))
      .limit(1)
    return history ?? null
  },
  ["public", "race-history"],
  { tags: [PUBLIC_CACHE_TAGS.raceHistory] }
)

const loadCachedRaceIdsWithHistory = cachedPublicRead(
  async () => {
    const rows = await db
      .selectDistinct({ raceId: raceHistoryTable.raceId })
      .from(raceHistoryTable)
    return rows.map(row => row.raceId)
  },
  ["public", "race-ids-with-history"],
  { tags: [PUBLIC_CACHE_TAGS.raceHistory] }
)

export async function getRaceHistoryAction(
  raceId: string
): Promise<ActionState<typeof raceHistoryTable.$inferSelect>> {
  try {
    const history = await loadCachedRaceHistory(raceId)

    if (!history) {
      return {
        isSuccess: false,
        message: "Race history not found"
      }
    }

    return {
      isSuccess: true,
      message: "Race history retrieved successfully",
      data: history
    }
  } catch (error) {
    console.error("Error getting race history:", error)
    throw loaderFailure("getRaceHistoryAction", error)
  }
}

export async function getRaceIdsWithHistoryAction(): Promise<
  ActionState<string[]>
> {
  try {
    const data = await loadCachedRaceIdsWithHistory()
    return {
      isSuccess: true,
      message: "Race history ids retrieved successfully",
      data
    }
  } catch (error) {
    console.error("Error getting race history ids:", error)
    throw loaderFailure("getRaceIdsWithHistoryAction", error)
  }
}

export async function createRaceHistoryAction(
  data: typeof raceHistoryTable.$inferInsert
): Promise<ActionState<typeof raceHistoryTable.$inferSelect>> {
  try {
    await requireAdmin()
    const [history] = await db.insert(raceHistoryTable).values(data).returning()

    revalidateRaceHistoryCaches(data.raceId)

    return {
      isSuccess: true,
      message: "Race history created successfully",
      data: history
    }
  } catch (error) {
    console.error("Error creating race history:", error)
    return { isSuccess: false, message: "Failed to create race history" }
  }
}

export async function updateRaceHistoryAction(
  raceId: string,
  data: Partial<typeof raceHistoryTable.$inferInsert>
): Promise<ActionState<typeof raceHistoryTable.$inferSelect>> {
  try {
    await requireAdmin()
    const [history] = await db
      .update(raceHistoryTable)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(raceHistoryTable.raceId, raceId))
      .returning()

    if (!history) {
      return {
        isSuccess: false,
        message: "Race history not found"
      }
    }

    revalidateRaceHistoryCaches(raceId)

    return {
      isSuccess: true,
      message: "Race history updated successfully",
      data: history
    }
  } catch (error) {
    console.error("Error updating race history:", error)
    return { isSuccess: false, message: "Failed to update race history" }
  }
}

export async function deleteRaceHistoryAction(
  raceId: string
): Promise<ActionState<void>> {
  try {
    await requireAdmin()
    await db.delete(raceHistoryTable).where(eq(raceHistoryTable.raceId, raceId))

    revalidateRaceHistoryCaches(raceId)

    return {
      isSuccess: true,
      message: "Race history deleted successfully",
      data: undefined
    }
  } catch (error) {
    console.error("Error deleting race history:", error)
    return { isSuccess: false, message: "Failed to delete race history" }
  }
}
