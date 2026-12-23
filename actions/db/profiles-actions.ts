/*
<ai_context>
Contains server actions related to profiles in the DB.

Every export here is a publicly callable endpoint, so each one checks the caller.
Unchecked profile reads and writes live in db/queries/profiles.ts.
</ai_context>
*/

"use server"

import { db } from "@/db/db"
import { profilesTable, SelectProfile } from "@/db/schema/profiles-schema"
import { ActionState } from "@/types"
import { eq } from "drizzle-orm"
import { clerkClient } from "@clerk/nextjs/server"
import { assertOwnershipOrAdmin, requireAdmin, AuthError } from "@/lib/auth"
import { log } from "@/lib/log"
import { loaderFailureInBuild } from "@/lib/data-loader-error"

export async function getProfileAction(
  userId: string
): Promise<ActionState<{ isAdmin: boolean }>> {
  try {
    // Only the profile's owner, or an admin, may read it. The id is checked
    // against the signed-in session, so a caller cannot probe other users.
    await assertOwnershipOrAdmin(userId)
    log.debug("[ProfilesAction] Getting profile for user:", userId)

    const query = db
      .select()
      .from(profilesTable)
      .where(eq(profilesTable.userId, userId))
    
    log.debug("[ProfilesAction] Query SQL:", query.toSQL())

    const [profile] = await query
    log.debug("[ProfilesAction] Query result:", profile)

    if (!profile) {
      log.debug("[ProfilesAction] No profile found for user:", userId)
      return {
        isSuccess: false,
        message: "Profile not found"
      }
    }

    log.debug("[ProfilesAction] Profile found with admin status:", profile.isAdmin)
    return {
      isSuccess: true,
      message: "Profile retrieved successfully",
      data: {
        isAdmin: profile.isAdmin
      }
    }
  } catch (error) {
    if (error instanceof AuthError) {
      return { isSuccess: false, message: error.message }
    }
    console.error("[ProfilesAction] Error getting profile:", error)
    console.error("[ProfilesAction] Error name:", error instanceof Error ? error.name : "Unknown")
    console.error("[ProfilesAction] Error message:", error instanceof Error ? error.message : "Unknown")
    console.error("[ProfilesAction] Error stack:", error instanceof Error ? error.stack : "Unknown")
    return loaderFailureInBuild(
      "getProfileAction",
      error,
      "Failed to get profile"
    )
  }
}

export async function toggleAdminAction(
  userId: string
): Promise<ActionState<SelectProfile>> {
  try {
    // Only an existing admin may change admin status (prevents privilege escalation).
    await requireAdmin()

    const [profile] = await db
      .select()
      .from(profilesTable)
      .where(eq(profilesTable.userId, userId))
      .limit(1)

    if (!profile) {
      return {
        isSuccess: false,
        message: "Profile not found"
      }
    }

    const [updatedProfile] = await db
      .update(profilesTable)
      .set({ isAdmin: !profile.isAdmin })
      .where(eq(profilesTable.userId, userId))
      .returning()

    return {
      isSuccess: true,
      message: `Admin status ${updatedProfile.isAdmin ? "enabled" : "disabled"}`,
      data: updatedProfile
    }
  } catch (error) {
    if (error instanceof AuthError) {
      return { isSuccess: false, message: error.message }
    }
    console.error("Error toggling admin status:", error)
    return { isSuccess: false, message: "Failed to toggle admin status" }
  }
}

export async function updateMembershipAction(
  userId: string,
  membership: "free" | "pro"
): Promise<ActionState<SelectProfile>> {
  try {
    // Admin-only: Stripe-driven membership changes go through
    // updateProfileByStripeCustomerIdAction, not this action.
    await requireAdmin()

    const [updatedProfile] = await db
      .update(profilesTable)
      .set({ membership })
      .where(eq(profilesTable.userId, userId))
      .returning()

    return {
      isSuccess: true,
      message: `Membership updated to ${membership}`,
      data: updatedProfile
    }
  } catch (error) {
    if (error instanceof AuthError) {
      return { isSuccess: false, message: error.message }
    }
    console.error("Error updating membership:", error)
    return { isSuccess: false, message: "Failed to update membership" }
  }
}
