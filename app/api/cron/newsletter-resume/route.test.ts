import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"

vi.mock("server-only", () => ({}))
vi.mock("@/lib/newsletter/run-weekly-issue-db", () => ({
  resumeDueCanaryIssuesJob: resumeDueCanaryIssuesJobMock
}))

const resumeDueCanaryIssuesJobMock = vi.hoisted(() => vi.fn())

import { GET, POST } from "./route"

function buildRequest(auth?: string) {
  const headers = new Headers()
  if (auth !== undefined) headers.set("authorization", auth)
  return new NextRequest(
    "https://www.pitlanetravel.com/api/cron/newsletter-resume",
    { method: "GET", headers }
  )
}

const ORIGINAL_CRON_SECRET = process.env.CRON_SECRET

beforeEach(() => {
  process.env.CRON_SECRET = "s3cret"
  resumeDueCanaryIssuesJobMock.mockReset()
})

afterEach(() => {
  if (ORIGINAL_CRON_SECRET === undefined) {
    delete process.env.CRON_SECRET
  } else {
    process.env.CRON_SECRET = ORIGINAL_CRON_SECRET
  }
})

describe("GET /api/cron/newsletter-resume", () => {
  it("returns 401 without the cron secret and does not run resume", async () => {
    const response = await GET(buildRequest())

    expect(response.status).toBe(401)
    expect(resumeDueCanaryIssuesJobMock).not.toHaveBeenCalled()
  })

  it("resumes due canary_wait issues when authorized", async () => {
    resumeDueCanaryIssuesJobMock.mockResolvedValue({
      resumed: [{ issueId: "issue-1", status: "sent", mainRecipients: 80 }]
    })

    const response = await GET(buildRequest("Bearer s3cret"))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      success: true,
      resumed: [{ issueId: "issue-1", status: "sent", mainRecipients: 80 }]
    })
    expect(resumeDueCanaryIssuesJobMock).toHaveBeenCalledTimes(1)
  })

  it("exposes a POST handler with the same authorization", async () => {
    const response = await POST(buildRequest())

    expect(response.status).toBe(401)
  })
})
