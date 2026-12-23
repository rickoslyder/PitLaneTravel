import { beforeEach, describe, expect, it, vi } from "vitest"

const RACE_ID = "550e8400-e29b-41d4-a716-446655440000"
const SLUG = "grand-prix-of-qatar-2027-motogp-2027"

const getRaceByIdAction = vi.fn()
const getRaceBySlugAction = vi.fn()
const getSessionSchedulesAction = vi.fn()

vi.mock("@/actions/db/races-actions", () => ({
  getRaceByIdAction: (...args: unknown[]) => getRaceByIdAction(...args),
  getRaceBySlugAction: (...args: unknown[]) => getRaceBySlugAction(...args)
}))
vi.mock("@/actions/db/session-schedules-actions", () => ({
  getSessionSchedulesAction: (...args: unknown[]) =>
    getSessionSchedulesAction(...args)
}))

const sessionRows = [{ id: 3, raceId: RACE_ID, name: "Race" }]

function ok<T>(data: T) {
  return { isSuccess: true as const, message: "ok", data }
}
const notFound = { isSuccess: false as const, message: "Race not found" }

async function get(id: string) {
  const { GET } = await import("./route")
  const response = await GET(
    new Request(`http://localhost/api/races/${id}/sessions`),
    { params: Promise.resolve({ id }) }
  )
  return { status: response.status, body: await response.json() }
}

describe("GET /api/races/[id]/sessions", () => {
  beforeEach(() => {
    vi.resetModules()
    getRaceByIdAction.mockReset()
    getRaceBySlugAction.mockReset()
    getSessionSchedulesAction.mockReset()
    vi.spyOn(console, "error").mockImplementation(() => undefined)
    getSessionSchedulesAction.mockResolvedValue(ok(sessionRows))
  })

  it("resolves a race slug to the race uuid before reading the schedule", async () => {
    getRaceBySlugAction.mockResolvedValue(ok({ id: RACE_ID, slug: SLUG }))

    const { status, body } = await get(SLUG)

    expect(status).toBe(200)
    expect(body).toEqual(sessionRows)
    expect(getRaceBySlugAction).toHaveBeenCalledWith(SLUG)
    // The schedule read compares against a uuid column.
    expect(getSessionSchedulesAction).toHaveBeenCalledWith(RACE_ID)
  })

  it("accepts a race uuid", async () => {
    getRaceByIdAction.mockResolvedValue(ok({ id: RACE_ID }))

    const { status, body } = await get(RACE_ID)

    expect(status).toBe(200)
    expect(body).toEqual(sessionRows)
    expect(getRaceBySlugAction).not.toHaveBeenCalled()
  })

  it("answers 404 for a slug that names no race, without reading the schedule", async () => {
    getRaceBySlugAction.mockResolvedValue(notFound)

    const { status, body } = await get("no-such-race-2099-f1-2099")

    expect(status).toBe(404)
    expect(body).toEqual({ error: "Race not found" })
    expect(getSessionSchedulesAction).not.toHaveBeenCalled()
  })

  it.each([
    ["a string that is neither a uuid nor a slug", "not a race!"],
    ["a sql-looking value", "x'; drop table races;--"],
    ["an upper-case slug", "British-Grand-Prix"]
  ])("answers 404 for %s without any database read", async (_name, id) => {
    const { status, body } = await get(id)

    expect(status).toBe(404)
    expect(body).toEqual({ error: "Race not found" })
    expect(getRaceByIdAction).not.toHaveBeenCalled()
    expect(getRaceBySlugAction).not.toHaveBeenCalled()
    expect(getSessionSchedulesAction).not.toHaveBeenCalled()
  })

  it("keeps the schedule read's own not-found answer for a race it does not cover", async () => {
    getRaceBySlugAction.mockResolvedValue(ok({ id: RACE_ID, slug: SLUG }))
    getSessionSchedulesAction.mockResolvedValue({
      isSuccess: false,
      message: "Race not mapped to OpenF1"
    })

    const { status, body } = await get(SLUG)

    expect(status).toBe(404)
    expect(body).toEqual({ error: "Race not mapped to OpenF1" })
  })

  it("still returns an error when the schedule read fails", async () => {
    getRaceBySlugAction.mockResolvedValue(ok({ id: RACE_ID, slug: SLUG }))
    getSessionSchedulesAction.mockRejectedValue(new Error("sessions failed"))

    const { status, body } = await get(SLUG)

    expect(status).toBe(500)
    expect(body).toEqual({ error: "Failed to fetch session schedules" })
  })
})
