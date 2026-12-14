import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const clerkAuthMock = vi.fn()
const onConflictDoNothingMock = vi.fn()
const valuesMock = vi.fn(() => ({
  onConflictDoNothing: onConflictDoNothingMock
}))
const insertMock = vi.fn(() => ({ values: valuesMock }))
const streamTextMock = vi.fn()
const openaiMock = vi.fn((model: string) => ({ model }))

describe("POST /api/ai-trip-planner", () => {
  beforeEach(() => {
    vi.resetModules()
    vi.restoreAllMocks()
    clerkAuthMock.mockReset()
    onConflictDoNothingMock.mockReset()
    valuesMock.mockClear()
    insertMock.mockClear()
    streamTextMock.mockReset()
    openaiMock.mockClear()

    vi.doMock("@clerk/nextjs/server", () => ({
      auth: () => clerkAuthMock(),
      clerkClient: vi.fn()
    }))
    vi.doMock("@/db/db", () => ({
      db: {
        insert: insertMock
      }
    }))
    vi.doMock("@ai-sdk/openai", () => ({
      openai: openaiMock
    }))
    vi.doMock("ai", () => ({
      streamText: streamTextMock
    }))
  })

  it("uses the nodejs runtime so DB-backed profile creation runs", async () => {
    const route = await import("./route")
    expect(route.runtime).toBe("nodejs")
  })

  it("rejects anonymous callers with 401 without inserting a profile or streaming", async () => {
    clerkAuthMock.mockResolvedValue({ userId: null })
    const { POST } = await import("./route")

    const response = await POST(
      new Request("https://example.com/api/ai-trip-planner", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", content: "Hi" }] })
      })
    )

    expect(response.status).toBe(401)
    expect(await response.text()).toBe("Authentication required")
    expect(insertMock).not.toHaveBeenCalled()
    expect(streamTextMock).not.toHaveBeenCalled()
  })

  it("ensures a non-admin profile for signed-in callers and streams the response", async () => {
    clerkAuthMock.mockResolvedValue({ userId: "user_planner_1" })
    onConflictDoNothingMock.mockResolvedValue(undefined)
    streamTextMock.mockReturnValue({
      toDataStreamResponse: () => new Response("streamed", { status: 200 })
    })

    const { profilesTable } = await import("@/db/schema/profiles-schema")
    const { POST } = await import("./route")

    const response = await POST(
      new Request("https://example.com/api/ai-trip-planner", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: "Plan Monza" }]
        })
      })
    )

    expect(response.status).toBe(200)
    expect(await response.text()).toBe("streamed")
    expect(insertMock).toHaveBeenCalledTimes(1)
    expect(insertMock).toHaveBeenCalledWith(profilesTable)
    expect(valuesMock).toHaveBeenCalledWith({
      userId: "user_planner_1",
      isAdmin: false
    })
    expect(onConflictDoNothingMock).toHaveBeenCalledWith({
      target: profilesTable.userId
    })
    expect(streamTextMock).toHaveBeenCalledTimes(1)
  })
})
