"use server"

import { AuthError, requireAdmin } from "@/lib/auth"
import { loadAdminNewsletterOverview } from "@/lib/newsletter/admin-overview"
import type { AdminNewsletterOverview } from "@/lib/newsletter/admin-overview-model"
import type { ActionState } from "@/types"

export async function getAdminNewsletterOverviewAction(): Promise<
  ActionState<AdminNewsletterOverview>
> {
  try {
    await requireAdmin()
  } catch (error) {
    if (error instanceof AuthError) {
      return { isSuccess: false, message: error.message }
    }
    throw error
  }

  try {
    const overview = await loadAdminNewsletterOverview()
    return {
      isSuccess: true,
      message: "Newsletter overview loaded",
      data: overview
    }
  } catch (error) {
    console.error("[newsletter/admin] Overview action failed:", error)
    return {
      isSuccess: false,
      message: "Failed to load newsletter overview"
    }
  }
}
