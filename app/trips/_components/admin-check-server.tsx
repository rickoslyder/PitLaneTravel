"use server"

import { getAuthedUserId } from "@/lib/auth"
import { getProfileAction } from "@/actions/db/profiles-actions"

export async function getIsAdmin() {
  const userId = await getAuthedUserId()
  let isAdmin = false

  if (userId) {
    const result = await getProfileAction(userId)
    if (result.isSuccess) {
      isAdmin = result.data.isAdmin
    }
  }

  return isAdmin
}
