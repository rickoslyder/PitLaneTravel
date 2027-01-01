import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const createClient = vi.hoisted(() => vi.fn(() => ({ mocked: true })))

vi.mock("@supabase/supabase-js", () => ({
  createClient
}))

import {
  StorageNotConfiguredError,
  getStorageAdminClient
} from "./supabase-storage-admin"

const URL = "https://example.supabase.co"
const SECRET = "sb_secret_test"
const LEGACY = "sb_service_role_test"

function restore(name: string, value: string | undefined) {
  if (value === undefined) delete process.env[name]
  else process.env[name] = value
}

describe("getStorageAdminClient key selection", () => {
  const originalUrl = process.env.SUPABASE_URL
  const originalPublicUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const originalSecret = process.env.SUPABASE_SECRET_KEY
  const originalService = process.env.SUPABASE_SERVICE_ROLE_KEY

  beforeEach(() => {
    createClient.mockClear()
    process.env.SUPABASE_URL = URL
    delete process.env.NEXT_PUBLIC_SUPABASE_URL
    delete process.env.SUPABASE_SECRET_KEY
    delete process.env.SUPABASE_SERVICE_ROLE_KEY
  })

  afterEach(() => {
    restore("SUPABASE_URL", originalUrl)
    restore("NEXT_PUBLIC_SUPABASE_URL", originalPublicUrl)
    restore("SUPABASE_SECRET_KEY", originalSecret)
    restore("SUPABASE_SERVICE_ROLE_KEY", originalService)
  })

  it("uses SUPABASE_SECRET_KEY", () => {
    process.env.SUPABASE_SECRET_KEY = SECRET

    const client = getStorageAdminClient()

    expect(client).toEqual({ mocked: true })
    expect(createClient).toHaveBeenCalledWith(URL, SECRET, {
      auth: { persistSession: false, autoRefreshToken: false }
    })
  })

  it("prefers SUPABASE_SECRET_KEY over SUPABASE_SERVICE_ROLE_KEY", () => {
    process.env.SUPABASE_SECRET_KEY = SECRET
    process.env.SUPABASE_SERVICE_ROLE_KEY = LEGACY

    getStorageAdminClient()

    expect(createClient).toHaveBeenCalledWith(
      URL,
      SECRET,
      expect.objectContaining({
        auth: { persistSession: false, autoRefreshToken: false }
      })
    )
  })

  it("falls back to SUPABASE_SERVICE_ROLE_KEY", () => {
    process.env.SUPABASE_SERVICE_ROLE_KEY = LEGACY

    getStorageAdminClient()

    expect(createClient).toHaveBeenCalledWith(URL, LEGACY, expect.any(Object))
  })

  it("throws StorageNotConfiguredError when both keys are missing", () => {
    expect(() => getStorageAdminClient()).toThrow(StorageNotConfiguredError)
    expect(createClient).not.toHaveBeenCalled()
  })
})
