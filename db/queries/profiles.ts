/*
<ai_context>
Internal (non-Server-Action) data access for profiles.

Deliberately NOT under actions/ and deliberately without "use server": every export of a
"use server" module becomes a publicly callable endpoint, and these helpers read or write
arbitrary profile columns (including isAdmin and membership) for any user id. They are
only called from server code that has already established who the caller is.
</ai_context>
*/

import "server-only"

import { db } from "@/db/db"
import {
  InsertProfile,
  profilesTable,
  SelectProfile
} from "@/db/schema/profiles-schema"
import { ActionState } from "@/types"
import { eq } from "drizzle-orm"
import { clerkClient } from "@clerk/nextjs/server"
import { log } from "@/lib/log"

const ENSURED_PROFILE_USER_IDS_MAX = 2000
const ensuredProfileUserIds = new Set<string>()
const inFlightProfileEnsures = new Map<string, Promise<void>>()

export function resetEnsuredProfilesCacheForTesting(): void {
  ensuredProfileUserIds.clear()
  inFlightProfileEnsures.clear()
}

export async function ensureProfileForUser(userId: string): Promise<void> {
  if (!userId || ensuredProfileUserIds.has(userId)) return

  const pending = inFlightProfileEnsures.get(userId)
  if (pending) return pending

  const task = (async () => {
    try {
      await db
        .insert(profilesTable)
        .values({
          userId,
          isAdmin: false
        })
        .onConflictDoNothing({ target: profilesTable.userId })

      if (ensuredProfileUserIds.size >= ENSURED_PROFILE_USER_IDS_MAX) {
        const oldest = ensuredProfileUserIds.values().next().value
        if (oldest !== undefined) ensuredProfileUserIds.delete(oldest)
      }
      ensuredProfileUserIds.add(userId)
    } catch (error) {
      console.error("[Profiles] Failed to ensure profile for user:", error)
    } finally {
      inFlightProfileEnsures.delete(userId)
    }
  })()

  inFlightProfileEnsures.set(userId, task)
  return task
}

export async function createProfile(
  profile: InsertProfile
): Promise<ActionState<SelectProfile>> {
  try {
    log.debug("[Profiles] Creating profile for user:", profile.userId)
    log.debug("[Profiles] Profile data:", profile)

    // First check if profile already exists
    const existingProfile = await db
      .select()
      .from(profilesTable)
      .where(eq(profilesTable.userId, profile.userId))
      .limit(1)

    if (existingProfile.length > 0) {
      log.debug("[Profiles] Profile already exists for user:", profile.userId)
      return {
        isSuccess: false,
        message: "Profile already exists"
      }
    }

    log.debug("[Profiles] No existing profile found, proceeding with creation")

    const query = db.insert(profilesTable).values(profile).returning()
    log.debug("[Profiles] Insert query:", query.toSQL())

    const [newProfile] = await query

    log.debug("[Profiles] Profile created successfully:", newProfile)
    return {
      isSuccess: true,
      message: "Profile created successfully",
      data: newProfile
    }
  } catch (error) {
    console.error("[Profiles] Error creating profile:", error)
    console.error(
      "[Profiles] Error name:",
      error instanceof Error ? error.name : "Unknown"
    )
    console.error(
      "[Profiles] Error message:",
      error instanceof Error ? error.message : "Unknown"
    )
    console.error(
      "[Profiles] Error stack:",
      error instanceof Error ? error.stack : "Unknown"
    )

    // Check for specific error types
    if (error instanceof Error) {
      if (error.message.includes("duplicate key")) {
        return { isSuccess: false, message: "Profile already exists" }
      }
      if (
        error.message.includes("relation") ||
        error.message.includes("column")
      ) {
        console.error("[Profiles] Database schema error detected")
        return {
          isSuccess: false,
          message:
            "Database schema error. Please ensure the database is properly initialized."
        }
      }
    }

    return { isSuccess: false, message: "Failed to create profile" }
  }
}

export async function getProfileByUserId(
  userId: string
): Promise<ActionState<SelectProfile>> {
  try {
    log.debug("[Profiles] Getting profile for user:", userId)

    const query = db
      .select()
      .from(profilesTable)
      .where(eq(profilesTable.userId, userId))
    log.debug("[Profiles] Select query:", query.toSQL())

    const [profile] = await query

    if (!profile) {
      log.debug("[Profiles] No profile found for user:", userId)
      return { isSuccess: false, message: "Profile not found" }
    }

    log.debug("[Profiles] Profile found successfully:", profile)
    return {
      isSuccess: true,
      message: "Profile retrieved successfully",
      data: profile
    }
  } catch (error) {
    console.error("[Profiles] Error getting profile by user id:", error)
    console.error(
      "[Profiles] Error name:",
      error instanceof Error ? error.name : "Unknown"
    )
    console.error(
      "[Profiles] Error message:",
      error instanceof Error ? error.message : "Unknown"
    )
    console.error(
      "[Profiles] Error stack:",
      error instanceof Error ? error.stack : "Unknown"
    )

    // Check for specific error types
    if (error instanceof Error) {
      if (
        error.message.includes("relation") ||
        error.message.includes("column")
      ) {
        console.error("[Profiles] Database schema error detected")
        return {
          isSuccess: false,
          message:
            "Database schema error. Please ensure the database is properly initialized."
        }
      }
    }

    return { isSuccess: false, message: "Failed to get profile" }
  }
}

export async function updateProfile(
  userId: string,
  data: Partial<InsertProfile>
): Promise<ActionState<SelectProfile>> {
  try {
    log.debug("[Profiles] Updating profile for user:", userId)
    log.debug("[Profiles] Update data:", data)

    const query = db
      .update(profilesTable)
      .set(data)
      .where(eq(profilesTable.userId, userId))
      .returning()
    log.debug("[Profiles] Update query:", query.toSQL())

    const [updatedProfile] = await query

    if (!updatedProfile) {
      log.debug("[Profiles] No profile found to update for user:", userId)
      return { isSuccess: false, message: "Profile not found" }
    }

    log.debug("[Profiles] Profile updated successfully:", updatedProfile)
    return {
      isSuccess: true,
      message: "Profile updated successfully",
      data: updatedProfile
    }
  } catch (error) {
    console.error("[Profiles] Error updating profile:", error)
    console.error(
      "[Profiles] Error name:",
      error instanceof Error ? error.name : "Unknown"
    )
    console.error(
      "[Profiles] Error message:",
      error instanceof Error ? error.message : "Unknown"
    )
    console.error(
      "[Profiles] Error stack:",
      error instanceof Error ? error.stack : "Unknown"
    )
    return { isSuccess: false, message: "Failed to update profile" }
  }
}

export async function updateProfileByStripeCustomerId(
  stripeCustomerId: string,
  data: Partial<InsertProfile>
): Promise<ActionState<SelectProfile>> {
  try {
    log.debug(
      "[Profiles] Updating profile by Stripe customer ID:",
      stripeCustomerId
    )
    log.debug("[Profiles] Update data:", data)

    const query = db
      .update(profilesTable)
      .set(data)
      .where(eq(profilesTable.stripeCustomerId, stripeCustomerId))
      .returning()
    log.debug("[Profiles] Update query:", query.toSQL())

    const [updatedProfile] = await query

    if (!updatedProfile) {
      log.debug(
        "[Profiles] No profile found with Stripe customer ID:",
        stripeCustomerId
      )
      return {
        isSuccess: false,
        message: "Profile not found by Stripe customer ID"
      }
    }

    log.debug("[Profiles] Profile updated successfully:", updatedProfile)
    return {
      isSuccess: true,
      message: "Profile updated by Stripe customer ID successfully",
      data: updatedProfile
    }
  } catch (error) {
    console.error(
      "[Profiles] Error updating profile by stripe customer ID:",
      error
    )
    console.error(
      "[Profiles] Error name:",
      error instanceof Error ? error.name : "Unknown"
    )
    console.error(
      "[Profiles] Error message:",
      error instanceof Error ? error.message : "Unknown"
    )
    console.error(
      "[Profiles] Error stack:",
      error instanceof Error ? error.stack : "Unknown"
    )
    return {
      isSuccess: false,
      message: "Failed to update profile by Stripe customer ID"
    }
  }
}

export async function deleteProfile(
  userId: string
): Promise<ActionState<void>> {
  try {
    log.debug("[Profiles] Deleting profile for user:", userId)

    const query = db
      .delete(profilesTable)
      .where(eq(profilesTable.userId, userId))
    log.debug("[Profiles] Delete query:", query.toSQL())

    await query

    log.debug("[Profiles] Profile deleted successfully")
    return {
      isSuccess: true,
      message: "Profile deleted successfully",
      data: undefined
    }
  } catch (error) {
    console.error("[Profiles] Error deleting profile:", error)
    console.error(
      "[Profiles] Error name:",
      error instanceof Error ? error.name : "Unknown"
    )
    console.error(
      "[Profiles] Error message:",
      error instanceof Error ? error.message : "Unknown"
    )
    console.error(
      "[Profiles] Error stack:",
      error instanceof Error ? error.stack : "Unknown"
    )
    return { isSuccess: false, message: "Failed to delete profile" }
  }
}

export async function syncAdminStatus(
  userId: string
): Promise<ActionState<void>> {
  try {
    // Get profile from database
    const [profile] = await db
      .select()
      .from(profilesTable)
      .where(eq(profilesTable.userId, userId))

    if (!profile) {
      return {
        isSuccess: false,
        message: "Profile not found"
      }
    }

    // Update Clerk metadata to match database
    const clerk = await clerkClient()
    await clerk.users.updateUser(userId, {
      publicMetadata: {
        isAdmin: profile.isAdmin
      }
    })

    return {
      isSuccess: true,
      message: "Admin status synced successfully",
      data: undefined
    }
  } catch (error) {
    console.error("Error syncing admin status:", error)
    return {
      isSuccess: false,
      message: "Failed to sync admin status"
    }
  }
}
