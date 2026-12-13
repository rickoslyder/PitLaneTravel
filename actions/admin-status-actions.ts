"use server"

import { isCurrentUserAdmin } from "@/lib/auth"

/**
 * Whether the signed-in caller is an administrator. Takes no arguments: the
 * answer comes from the session on the server, so a client cannot ask about
 * anyone else. Signed-out callers and failures get `false`.
 *
 * Use it to decide which admin controls to show. It is not a guard: every
 * admin action still checks the caller itself.
 */
export async function getIsCurrentUserAdminAction(): Promise<boolean> {
  return isCurrentUserAdmin()
}
