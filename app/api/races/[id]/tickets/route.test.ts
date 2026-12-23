import { beforeEach, describe, expect, it, vi } from "vitest"

const RACE_ID = "550e8400-e29b-41d4-a716-446655440000"
const OTHER_UUID = "123e4567-e89b-42d3-a456-426614174000"
const SLUG = "grand-prix-of-australia-2027-motogp-2027"

const getRaceByIdAction = vi.fn()
const getRaceBySlugAction = vi.fn()
const getRaceTicketsAction = vi.fn()
const getRacePackagesAction = vi.fn()

vi.mock("@/actions/db/races-actions", () => ({
  getRaceByIdAction: (...args: unknown[]) => getRaceByIdAction(...args),
  getRaceBySlugAction: (...args: unknown[]) => getRaceBySlugAction(...args)
}))
vi.mock("@/actions/db/tickets-actions", () => ({
  getRaceTicketsAction: (...args: unknown[]) => getRaceTicketsAction(...args)
}))
vi.mock("@/actions/db/ticket-packages-actions", () => ({
  getRacePackagesAction: (...args: unknown[]) => getRacePackagesAction(...args)
}))

const ticketRows = [{ id: 1, raceId: RACE_ID, name: "Sunday" }]
const packageRows = [{ id: 7, raceId: RACE_ID, tickets: [] }]

function ok<T>(data: T) {
  return { isSuccess: true as const, message: "ok", data }
}
const notFound = { isSuccess: false as const, message: "Race not found" }

async function get(id: string) {
  const { GET } = await import("./route")
  const response = await GET(
    new Request(`http://localhost/api/races/${id}/tickets`),
    {
      params: Promise.resolve({ id })
    }
  )
  return { status: response.status, body: await response.json() }
}

describe("GET /api/races/[id]/tickets", () => {
  beforeEach(() => {
    vi.resetModules()
    getRaceByIdAction.mockReset()
    getRaceBySlugAction.mockReset()
    getRaceTicketsAction.mockReset()
    getRacePackagesAction.mockReset()
    vi.spyOn(console, "error").mockImplementation(() => undefined)
    getRaceTicketsAction.mockResolvedValue(ok(ticketRows))
    getRacePackagesAction.mockResolvedValue(ok(packageRows))
  })

  it("resolves a race slug to the race uuid before reading tickets and packages", async () => {
    getRaceBySlugAction.mockResolvedValue(ok({ id: RACE_ID, slug: SLUG }))

    const { status, body } = await get(SLUG)

    expect(status).toBe(200)
    expect(body).toEqual({ tickets: ticketRows, packages: packageRows })
    expect(getRaceBySlugAction).toHaveBeenCalledWith(SLUG)
    // The ticket tables compare a uuid column, so a slug must never reach them.
    expect(getRaceTicketsAction).toHaveBeenCalledWith(RACE_ID)
    expect(getRacePackagesAction).toHaveBeenCalledWith(RACE_ID)
  })

  it("accepts a race uuid", async () => {
    getRaceByIdAction.mockResolvedValue(ok({ id: RACE_ID }))

    const { status, body } = await get(RACE_ID)

    expect(status).toBe(200)
    expect(body).toEqual({ tickets: ticketRows, packages: packageRows })
    expect(getRaceBySlugAction).not.toHaveBeenCalled()
    expect(getRaceTicketsAction).toHaveBeenCalledWith(RACE_ID)
    expect(getRacePackagesAction).toHaveBeenCalledWith(RACE_ID)
  })

  it("answers 404 with empty lists for a slug that names no race", async () => {
    getRaceBySlugAction.mockResolvedValue(notFound)

    const { status, body } = await get("no-such-race-2099-f1-2099")

    expect(status).toBe(404)
    expect(body).toEqual({ error: "Race not found", tickets: [], packages: [] })
    expect(getRaceTicketsAction).not.toHaveBeenCalled()
    expect(getRacePackagesAction).not.toHaveBeenCalled()
  })

  it("answers 404 for a well-formed uuid that is not a stored race", async () => {
    getRaceByIdAction.mockResolvedValue(notFound)

    const { status, body } = await get(OTHER_UUID)

    expect(status).toBe(404)
    expect(body.tickets).toEqual([])
    expect(getRaceTicketsAction).not.toHaveBeenCalled()
  })

  it.each([
    ["a string that is neither a uuid nor a slug", "not a race!"],
    ["a sql-looking value", "x'; drop table tickets;--"],
    ["an upper-case slug", "British-Grand-Prix"],
    ["an over-long slug", `${"a".repeat(201)}`]
  ])("answers 404 for %s without any database read", async (_name, id) => {
    const { status, body } = await get(id)

    expect(status).toBe(404)
    expect(body).toEqual({ error: "Race not found", tickets: [], packages: [] })
    expect(getRaceByIdAction).not.toHaveBeenCalled()
    expect(getRaceBySlugAction).not.toHaveBeenCalled()
    expect(getRaceTicketsAction).not.toHaveBeenCalled()
    expect(getRacePackagesAction).not.toHaveBeenCalled()
  })

  it("looks a truncated uuid up as a slug, which only compares against a text column", async () => {
    getRaceBySlugAction.mockResolvedValue(notFound)

    const { status } = await get("550e8400-e29b-41d4-a716")

    expect(status).toBe(404)
    expect(getRaceBySlugAction).toHaveBeenCalledWith("550e8400-e29b-41d4-a716")
    expect(getRaceByIdAction).not.toHaveBeenCalled()
    expect(getRaceTicketsAction).not.toHaveBeenCalled()
  })

  it("still returns an error, not an empty answer, when the race lookup fails", async () => {
    getRaceBySlugAction.mockRejectedValue(new Error("EMAXCONN"))

    const { status, body } = await get(SLUG)

    expect(status).toBe(500)
    expect(body.tickets).toBeUndefined()
    expect(getRaceTicketsAction).not.toHaveBeenCalled()
  })

  it("still returns an error when the ticket read fails", async () => {
    getRaceBySlugAction.mockResolvedValue(ok({ id: RACE_ID }))
    getRaceTicketsAction.mockResolvedValue({
      isSuccess: false,
      message: "Failed to get race tickets"
    })

    const { status, body } = await get(SLUG)

    expect(status).toBe(500)
    expect(body.tickets).toBeUndefined()
  })

  it("still returns an error when the package read throws", async () => {
    getRaceBySlugAction.mockResolvedValue(ok({ id: RACE_ID }))
    getRacePackagesAction.mockRejectedValue(new Error("packages failed"))

    const { status, body } = await get(SLUG)

    expect(status).toBe(500)
    expect(body.packages).toBeUndefined()
  })
})
