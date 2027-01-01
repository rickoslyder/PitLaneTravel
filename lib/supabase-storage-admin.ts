/*
<ai_context>
Service-role Supabase client for admin storage writes. Server only: the key
must never reach the browser. Callers must check `requireAdmin()` first.
</ai_context>
*/

import "server-only"

import { createClient, type SupabaseClient } from "@supabase/supabase-js"

export class StorageNotConfiguredError extends Error {
  constructor() {
    super("Image uploads aren't set up on this deployment.")
    this.name = "StorageNotConfiguredError"
  }
}

export function getStorageAdminClient(): SupabaseClient {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const secretKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !secretKey) {
    throw new StorageNotConfiguredError()
  }
  return createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  })
}
