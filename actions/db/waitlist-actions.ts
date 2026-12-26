"use server"

import { db } from "@/db/db"
import { InsertWaitlist, SelectWaitlist, waitlistTable } from "@/db/schema"
import { ActionState } from "@/types"
import { and, eq } from "drizzle-orm"
import { AuthError, assertOwnershipOrAdmin, requireAuth } from "@/lib/auth"
import { z } from "zod"
import { loaderFailureInBuild } from "@/lib/data-loader-error"

const createWaitlistSchema = z.object({
  raceId: z.string().trim().min(1).max(100),
  ticketCategoryId: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(320),
  phone: z
    .string()
    .trim()
    .regex(/^[+0-9 ()-]{5,32}$/)
    .nullish(),
  notificationChannel: z.enum(["email", "sms", "both"]).default("email")
})

export async function createWaitlistEntryAction(
  waitlist: InsertWaitlist
): Promise<ActionState<SelectWaitlist>> {
  try {
    // The entry always belongs to the signed-in caller. Any userId, status or
    // counters in the payload are ignored.
    const userId = await requireAuth()
    const parsed = createWaitlistSchema.safeParse(waitlist)
    if (!parsed.success) {
      return { isSuccess: false, message: "Invalid waitlist details" }
    }
    const [newEntry] = await db
      .insert(waitlistTable)
      .values({ ...parsed.data, userId, status: "pending" })
      .returning()

    return {
      isSuccess: true,
      message: "Successfully joined waitlist",
      data: newEntry
    }
  } catch (error) {
    console.error("Error creating waitlist entry:", error)
    return { isSuccess: false, message: "Failed to join waitlist" }
  }
}

export async function getWaitlistEntriesAction(
    userId: string,
    raceId: string
): Promise<ActionState<SelectWaitlist[]>> {
    try {
    await assertOwnershipOrAdmin(userId)
        const entries = await db
            .select()
            .from(waitlistTable)
            .where(
                and(
                    eq(waitlistTable.userId, userId),
                    eq(waitlistTable.raceId, raceId)
                )
            )

        return {
            isSuccess: true,
            message: "Successfully retrieved waitlist entries",
            data: entries
        }
    } catch (error) {
        console.error("Error getting waitlist entries:", error)
        return loaderFailureInBuild(
      "getWaitlistEntriesAction",
      error,
      "Failed to get waitlist entries"
    )
    }
}

export async function updateWaitlistEntryAction(
    id: string,
    userId: string,
    data: Partial<InsertWaitlist>
): Promise<ActionState<SelectWaitlist>> {
    try {
    await assertOwnershipOrAdmin(userId)
        const [updatedEntry] = await db
            .update(waitlistTable)
            .set(data)
            .where(
                and(eq(waitlistTable.id, id), eq(waitlistTable.userId, userId))
            )
            .returning()

        if (!updatedEntry) {
            return {
                isSuccess: false,
                message: "Waitlist entry not found"
            }
        }

        return {
            isSuccess: true,
            message: "Successfully updated waitlist entry",
            data: updatedEntry
        }
    } catch (error) {
        console.error("Error updating waitlist entry:", error)
        return { isSuccess: false, message: "Failed to update waitlist entry" }
    }
}

export async function deleteWaitlistEntryAction(
    id: string,
    userId: string
): Promise<ActionState<void>> {
    try {
    await assertOwnershipOrAdmin(userId)
        await db
            .delete(waitlistTable)
            .where(
                and(eq(waitlistTable.id, id), eq(waitlistTable.userId, userId))
            )

        return {
            isSuccess: true,
            message: "Successfully removed from waitlist",
            data: undefined
        }
    } catch (error) {
        console.error("Error deleting waitlist entry:", error)
        return { isSuccess: false, message: "Failed to remove from waitlist" }
    }
} 