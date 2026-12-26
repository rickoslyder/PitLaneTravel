import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { createFakeDb } from "@/tests/support/fake-db"

const SECRET = "test-cron-secret"

async function loadRoute() {
  vi.resetModules()
  vi.doMock("@/db/db", () => ({ db: createFakeDb().db }))
  return import("./route")
}

function request(auth?: string) {
  const headers = new Headers()
  if (auth !== undefined) headers.set("authorization", auth)
  return new Request("https://example.test/api/cron/companion-freshness", {
    headers
  })
}

beforeEach(() => {
  vi.stubEnv("CRON_SECRET", SECRET)
  vi.spyOn(console, "error").mockImplementation(() => undefined)
  vi.spyOn(console, "info").mockImplementation(() => undefined)
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(null, { status: 200 }))
  )
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("GET /api/cron/companion-freshness", () => {
  it("returns 401 without the cron secret", async () => {
    const { GET } = await loadRoute()
    const response = await GET(request())
    expect(response.status).toBe(401)
    expect(fetch).not.toHaveBeenCalled()
  })

  it("returns 503 when CRON_SECRET is not configured", async () => {
    vi.stubEnv("CRON_SECRET", "")
    const { GET } = await loadRoute()
    const response = await GET(request(`Bearer ${SECRET}`))
    expect(response.status).toBe(503)
    expect(fetch).not.toHaveBeenCalled()
  })

  it("returns the report and logs one structured line when authorized", async () => {
    const { GET } = await loadRoute()
    const response = await GET(request(`Bearer ${SECRET}`))
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.schema_version).toBe(1)
    expect(body.sections.companion_records.report).toBeDefined()
    expect(body.sections.ticket_status).toBeDefined()
    expect(body.sections.official_links).toBeDefined()
    expect(body.sections.feed_cache).toBeDefined()
    expect(console.info).toHaveBeenCalled()
    const logged = JSON.parse(
      (console.info as unknown as { mock: { calls: unknown[][] } }).mock
        .calls[0][0] as string
    )
    expect(logged.event).toBe("companion_freshness")
    expect(typeof logged.needs_human).toBe("number")
  })
})
