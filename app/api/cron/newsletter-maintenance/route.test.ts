import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"

vi.mock("server-only", () => ({}))
vi.mock("@/lib/newsletter/maintenance", () => ({
  runNewsletterMaintenance: runNewsletterMaintenanceMock
}))
vi.mock("@/lib/newsletter/run-weekly-issue-db", () => ({
  resumeDueCanaryIssuesJob: resumeDueCanaryIssuesJobMock
}))

const runNewsletterMaintenanceMock = vi.hoisted(() => vi.fn())
const resumeDueCanaryIssuesJobMock = vi.hoisted(() => vi.fn())

import { GET, POST } from "./route"

function buildRequest(auth?: string) {
  const headers = new Headers()
  if (auth !== undefined) headers.set("authorization", auth)
  return new NextRequest(
    "https://www.pitlanetravel.com/api/cron/newsletter-maintenance",
    { method: "GET", headers }
  )
}

const ORIGINAL_CRON_SECRET = process.env.CRON_SECRET

beforeEach(() => {
  process.env.CRON_SECRET = "s3cret"
  runNewsletterMaintenanceMock.mockReset()
  resumeDueCanaryIssuesJobMock.mockReset()
  resumeDueCanaryIssuesJobMock.mockResolvedValue({
    resumed: [],
    skippedReason: "sending_disabled"
  })
})

afterEach(() => {
  if (ORIGINAL_CRON_SECRET === undefined) {
    delete process.env.CRON_SECRET
  } else {
    process.env.CRON_SECRET = ORIGINAL_CRON_SECRET
  }
})

describe("GET /api/cron/newsletter-maintenance", () => {
  it("returns 401 without the cron secret and does not run maintenance", async () => {
    const response = await GET(buildRequest())

    expect(response.status).toBe(401)
    expect(runNewsletterMaintenanceMock).not.toHaveBeenCalled()
  })

  it("runs maintenance with a valid cron secret and returns the result", async () => {
    runNewsletterMaintenanceMock.mockResolvedValue({
      expired: 1,
      remindersSent: 0,
      remindersEligible: 0,
      suppressionsSynced: 0
    })

    const response = await GET(buildRequest("Bearer s3cret"))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      success: true,
      expired: 1,
      remindersSent: 0,
      remindersEligible: 0,
      suppressionsSynced: 0,
      canaryResume: {
        resumed: [],
        skippedReason: "sending_disabled"
      }
    })
    expect(resumeDueCanaryIssuesJobMock).toHaveBeenCalledTimes(1)
    expect(runNewsletterMaintenanceMock).toHaveBeenCalledTimes(1)
  })

  it("exposes a POST handler with the same authorization", async () => {
    const response = await POST(buildRequest())

    expect(response.status).toBe(401)
  })
})
