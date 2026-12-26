"use server"

import { db } from "@/db/db"
import { adminActivitiesTable, InsertAdminActivity, SelectAdminActivity } from "@/db/schema/admin-activity-schema"
import { ActionState } from "@/types"
import { desc } from "drizzle-orm"
import { requireAdmin, AuthError } from "@/lib/auth"
import { loaderFailureInBuild } from "@/lib/data-loader-error"

export async function createAdminActivityAction(
    activity: InsertAdminActivity
): Promise<ActionState<SelectAdminActivity>> {
    try {
    await requireAdmin()
        const [newActivity] = await db
            .insert(adminActivitiesTable)
            .values(activity)
            .returning()

        return {
            isSuccess: true,
            message: "Activity created successfully",
            data: newActivity
        }
    } catch (error) {
        console.error("Error creating activity:", error)
        return { isSuccess: false, message: "Failed to create activity" }
    }
}

export async function getRecentAdminActivityAction(): Promise<ActionState<SelectAdminActivity[]>> {
    try {
        await requireAdmin()
        const activities = await db
            .select()
            .from(adminActivitiesTable)
            .orderBy(desc(adminActivitiesTable.createdAt))
            .limit(10)

        return {
            isSuccess: true,
            message: "Activities retrieved successfully",
            data: activities
        }
    } catch (error) {
        console.error("Error getting activities:", error)
        return loaderFailureInBuild(
      "getRecentAdminActivityAction",
      error,
      "Failed to get activities"
    )
    }
} 