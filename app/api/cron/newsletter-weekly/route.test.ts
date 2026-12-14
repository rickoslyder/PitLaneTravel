import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"

vi.mock("server-only", () => ({}))

const resendEmailsSend = vi.hoisted(() => vi.fn())
const resendBatchSend = vi.hoisted(() => vi.fn())

vi.mock("@/lib/resend", () => ({
  resend: {
    emails: { send: resendEmailsSend },
    batch: { send: resendBatchSend }
  }
}))

const dbMocks = vi.hoisted(() => {
  const limit = vi.fn(async () => [])
  const where = vi.fn(() => ({ limit }))
  const from = vi.fn(() => ({ where }))
  const select = vi.fn(() => ({ from }))
  return { limit, where, from, select }
})

vi.mock("@/db/db", () => ({
  db: {
    select: dbMocks.select,
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    execute: vi.fn(),
    transaction: vi.fn()
  }
}))

import { GET, POST } from "./route"

function buildRequest(auth?: string) {
  const headers = new Headers()
  if (auth !== undefined) headers.set("authorization", auth)
  return new NextRequest(
    "https://www.pitlanetravel.com/api/cron/newsletter-weekly",
    { method: "GET", headers }
  )
}

const ORIGINAL_CRON_SECRET = process.env.CRON_SECRET

beforeEach(() => {
  process.env.CRON_SECRET = "s3cret"
  resendEmailsSend.mockClear()
  resendBatchSend.mockClear()
  dbMocks.select.mockClear()
  dbMocks.from.mockClear()
  dbMocks.where.mockClear()
  dbMocks.limit.mockClear()
})

afterEach(() => {
  if (ORIGINAL_CRON_SECRET === undefined) {
    delete process.env.CRON_SECRET
  } else {
    process.env.CRON_SECRET = ORIGINAL_CRON_SECRET
  }
})

describe("GET /api/cron/newsletter-weekly", () => {
  it("returns 401 without the cron secret and does not touch the database", async () => {
    const response = await GET(buildRequest())

    expect(response.status).toBe(401)
    expect(dbMocks.select).not.toHaveBeenCalled()
    expect(resendEmailsSend).not.toHaveBeenCalled()
    expect(resendBatchSend).not.toHaveBeenCalled()
  })

  it("runs with a valid cron secret and makes no Resend call while sending is disabled", async () => {
    const response = await GET(buildRequest("Bearer s3cret"))

    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.success).toBe(true)
    // With no settings row the orchestrator fails closed before any send.
    expect(body.status).toBe("settings_missing")
    expect(dbMocks.select).toHaveBeenCalled()
    expect(resendEmailsSend).not.toHaveBeenCalled()
    expect(resendBatchSend).not.toHaveBeenCalled()
  })

  it("exposes a POST handler with the same authorization", async () => {
    const response = await POST(buildRequest())

    expect(response.status).toBe(401)
  })
})
