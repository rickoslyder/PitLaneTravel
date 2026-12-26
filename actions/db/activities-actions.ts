"use server"

import { db } from "@/db/db"
import {
  InsertActivity,
  SelectActivity,
  activitiesTable,
  savedItinerariesTable
} from "@/db/schema"
import { ActionState } from "@/types"
import { eq, inArray } from "drizzle-orm"
import { AuthError, assertOwnershipOrAdmin } from "@/lib/auth"
import { loaderFailureInBuild } from "@/lib/data-loader-error"

// Activities belong to a saved itinerary, and the itinerary belongs to a user.
// Every action below resolves that owner and requires the signed-in caller to be
// the owner (or an admin) before it reads or writes anything.

const DENIED = "You do not have access to this itinerary"

/** Requires the caller to own every itinerary in `itineraryIds`. */
async function assertItineraryAccess(itineraryIds: string[]): Promise<void> {
  const unique = [...new Set(itineraryIds)]
  if (unique.length === 0 || unique.some(id => !id)) {
    throw new AuthError(DENIED, 403)
  }
  const itineraries = await db
    .select({
      id: savedItinerariesTable.id,
      userId: savedItinerariesTable.userId
    })
    .from(savedItinerariesTable)
    .where(inArray(savedItinerariesTable.id, unique))

  if (itineraries.length !== unique.length) {
    throw new AuthError(DENIED, 403)
  }
  for (const itinerary of itineraries) {
    await assertOwnershipOrAdmin(itinerary.userId)
  }
}

/** Requires the caller to own the itinerary behind every activity in `ids`. */
async function assertActivityAccess(ids: string[]): Promise<void> {
  const unique = [...new Set(ids)]
  if (unique.length === 0 || unique.some(id => !id)) {
    throw new AuthError(DENIED, 403)
  }
  const activities = await db
    .select({
      id: activitiesTable.id,
      itineraryId: activitiesTable.itineraryId
    })
    .from(activitiesTable)
    .where(inArray(activitiesTable.id, unique))

  if (activities.length !== unique.length) {
    throw new AuthError(DENIED, 403)
  }
  await assertItineraryAccess(activities.map(activity => activity.itineraryId))
}

/** Fields a caller may change. The parent itinerary and ids stay fixed. */
function editableFields(data: Partial<InsertActivity>): Partial<InsertActivity> {
  const {
    id: _id,
    itineraryId: _itineraryId,
    createdAt: _createdAt,
    updatedAt: _updatedAt,
    ...rest
  } = data
  return rest
}

// Create a new activity
export async function createActivityAction(
  data: InsertActivity
): Promise<ActionState<SelectActivity>> {
  try {
    await assertItineraryAccess([data.itineraryId])
    const [newActivity] = await db
      .insert(activitiesTable)
      .values(data)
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

// Get a specific activity
export async function getActivityAction(
  id: string
): Promise<ActionState<SelectActivity>> {
  try {
    await assertActivityAccess([id])
    const [activity] = await db
      .select()
      .from(activitiesTable)
      .where(eq(activitiesTable.id, id))

    if (!activity) {
      return { isSuccess: false, message: "Activity not found" }
    }

    return {
      isSuccess: true,
      message: "Activity retrieved successfully",
      data: activity
    }
  } catch (error) {
    console.error("Error getting activity:", error)
    return loaderFailureInBuild(
      "getActivityAction",
      error,
      "Failed to get activity"
    )
  }
}

// Get all activities for an itinerary
export async function getItineraryActivitiesAction(
  itineraryId: string
): Promise<ActionState<SelectActivity[]>> {
  try {
    await assertItineraryAccess([itineraryId])
    const activities = await db
      .select()
      .from(activitiesTable)
      .where(eq(activitiesTable.itineraryId, itineraryId))
      .orderBy(activitiesTable.createdAt)

    return {
      isSuccess: true,
      message: "Activities retrieved successfully",
      data: activities
    }
  } catch (error) {
    console.error("Error getting activities:", error)
    return loaderFailureInBuild(
      "getItineraryActivitiesAction",
      error,
      "Failed to get activities"
    )
  }
}

// Update an activity
export async function updateActivityAction(
  id: string,
  data: Partial<InsertActivity>
): Promise<ActionState<SelectActivity>> {
  try {
    await assertActivityAccess([id])
    const [updatedActivity] = await db
      .update(activitiesTable)
      .set(editableFields(data))
      .where(eq(activitiesTable.id, id))
      .returning()

    if (!updatedActivity) {
      return { isSuccess: false, message: "Activity not found" }
    }

    return {
      isSuccess: true,
      message: "Activity updated successfully",
      data: updatedActivity
    }
  } catch (error) {
    console.error("Error updating activity:", error)
    return { isSuccess: false, message: "Failed to update activity" }
  }
}

// Delete an activity
export async function deleteActivityAction(
  id: string
): Promise<ActionState<void>> {
  try {
    await assertActivityAccess([id])
    await db.delete(activitiesTable).where(eq(activitiesTable.id, id))

    return {
      isSuccess: true,
      message: "Activity deleted successfully",
      data: undefined
    }
  } catch (error) {
    console.error("Error deleting activity:", error)
    return { isSuccess: false, message: "Failed to delete activity" }
  }
}

// Bulk create activities
export async function bulkCreateActivitiesAction(
  activities: InsertActivity[]
): Promise<ActionState<SelectActivity[]>> {
  try {
    await assertItineraryAccess(
      activities.map(activity => activity.itineraryId)
    )
    const newActivities = await db
      .insert(activitiesTable)
      .values(activities)
      .returning()

    return {
      isSuccess: true,
      message: "Activities created successfully",
      data: newActivities
    }
  } catch (error) {
    console.error("Error creating activities:", error)
    return { isSuccess: false, message: "Failed to create activities" }
  }
}

// Bulk update activities
export async function bulkUpdateActivitiesAction(
  activities: { id: string; data: Partial<InsertActivity> }[]
): Promise<ActionState<SelectActivity[]>> {
  try {
    await assertActivityAccess(activities.map(activity => activity.id))
    const updatedActivities = []

    for (const { id, data } of activities) {
      const [updatedActivity] = await db
        .update(activitiesTable)
        .set(editableFields(data))
        .where(eq(activitiesTable.id, id))
        .returning()

      if (updatedActivity) {
        updatedActivities.push(updatedActivity)
      }
    }

    return {
      isSuccess: true,
      message: "Activities updated successfully",
      data: updatedActivities
    }
  } catch (error) {
    console.error("Error updating activities:", error)
    return { isSuccess: false, message: "Failed to update activities" }
  }
}

// Bulk delete activities
export async function bulkDeleteActivitiesAction(
  ids: string[]
): Promise<ActionState<void>> {
  try {
    if (ids.length === 0) {
      return {
        isSuccess: true,
        message: "No activities to delete",
        data: undefined
      }
    }

    await assertActivityAccess(ids)
    await db.delete(activitiesTable).where(inArray(activitiesTable.id, ids))

    return {
      isSuccess: true,
      message: "Activities deleted successfully",
      data: undefined
    }
  } catch (error) {
    console.error("Error deleting activities:", error)
    return { isSuccess: false, message: "Failed to delete activities" }
  }
} 