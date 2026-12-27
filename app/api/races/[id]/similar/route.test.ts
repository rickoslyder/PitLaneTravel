import { beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"

const RACE_ID = "550e8400-e29b-41d4-a716-446655440000"
const OTHER_ID = "123e4567-e89b-42d3-a456-426614174000"
const SLUG = "grand-prix-of-qatar-2027-motogp-2027"

const getRaceByIdAction = vi.fn()
const getRaceBySlugAction = vi.fn()
const select = vi.fn()

vi.mock("@/actions/db/races-actions", () => ({
  getRaceByIdAction: (...args: unknown[]) => getRaceByIdAction(...args),
  getRaceBySlugAction: (...args: unknown[]) => getRaceBySlugAction(...args)
}))
vi.mock("@/db/db", () => ({
  db: { select: (...args: unknown[]) => select(...args) }
}))
// The comparisons' values are what matter here, so the helpers hand them back.
vi.mock("drizzle-orm", async importOriginal => ({
  ...(await importOriginal<typeof import("drizzle-orm")>()),
  eq: (column: unknown, value: unknown) => ({ eq: value }),
  ne: (column: unknown, value: unknown) => ({ ne: value }),
  and: (...parts: unknown[]) => ({ and: parts })
}))

const currentRace = { id: RACE_ID, slug: SLUG, country: "Qatar" }
const similarRows = [{ id: OTHER_ID, country: "Qatar" }]

function ok<T>(data: T) {
  return { isSuccess: true as const, message: "ok", data }
}
const notFound = { isSuccess: false as const, message: "Race not found" }

/** Two `db.select().from().where()` calls: the race, then the similar rows. */
function answerSelect(race: unknown[], similar: unknown[]) {
  const where = vi
    .fn((_condition: unknown): unknown => Promise.resolve(race))
    .mockImplementationOnce(() => Promise.resolve(race))
    .mockImplementationOnce(() => ({ limit: () => Promise.resolve(similar) }))
  select.mockReturnValue({ from: () => ({ where }) })
  return where
}

async function get(id: string) {
  const { GET } = await import("./route")
  const response = await GET(
    new NextRequest(`http://localhost/api/races/${id}/similar`),
    { params: Promise.resolve({ id }) }
  )
  return { status: response.status, body: await response.json() }
}

describe("GET /api/races/[id]/similar", () => {
  beforeEach(() => {
    vi.resetModules()
    getRaceByIdAction.mockReset()
    getRaceBySlugAction.mockReset()
    select.mockReset()
    vi.spyOn(console, "error").mockImplementation(() => undefined)
  })

  it("resolves a race slug to the race uuid before both queries", async () => {
    getRaceBySlugAction.mockResolvedValue(ok(currentRace))
    const where = answerSelect([currentRace], similarRows)

    const { status, body } = await get(SLUG)

    expect(status).toBe(200)
    expect(body).toEqual({ data: similarRows })
    expect(getRaceBySlugAction).toHaveBeenCalledWith(SLUG)
    // Both queries compare against the uuid column.
    expect(where.mock.calls[0][0]).toEqual({ eq: RACE_ID })
    expect(where.mock.calls[1][0]).toEqual({
      and: [{ ne: RACE_ID }, { eq: "Qatar" }]
    })
  })

  it("accepts a race uuid", async () => {
    getRaceByIdAction.mockResolvedValue(ok(currentRace))
    const where = answerSelect([currentRace], similarRows)

    const { status, body } = await get(RACE_ID)

    expect(status).toBe(200)
    expect(body).toEqual({ data: similarRows })
    expect(getRaceBySlugAction).not.toHaveBeenCalled()
    expect(where.mock.calls[0][0]).toEqual({ eq: RACE_ID })
  })

  it("answers 404 for a slug that names no race, without a query", async () => {
    getRaceBySlugAction.mockResolvedValue(notFound)

    const { status, body } = await get("no-such-race-2099-f1-2099")

    expect(status).toBe(404)
    expect(body).toEqual({ error: "Race not found" })
    expect(select).not.toHaveBeenCalled()
  })

  it("answers 404 when the lookup names a race the query does not find", async () => {
    getRaceBySlugAction.mockResolvedValue(ok(currentRace))
    answerSelect([], [])

    const { status, body } = await get(SLUG)

    expect(status).toBe(404)
    expect(body).toEqual({ error: "Race not found" })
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
    expect(select).not.toHaveBeenCalled()
  })

  it("still returns an error, not an empty answer, when the race lookup fails", async () => {
    getRaceBySlugAction.mockRejectedValue(new Error("EMAXCONN"))

    const { status, body } = await get(SLUG)

    expect(status).toBe(500)
    expect(body).toEqual({ error: "Failed to fetch similar races" })
    expect(select).not.toHaveBeenCalled()
  })

  it("still returns an error when the similar-races query fails", async () => {
    getRaceBySlugAction.mockResolvedValue(ok(currentRace))
    const where = vi
      .fn()
      .mockImplementationOnce(() => Promise.resolve([currentRace]))
      .mockImplementationOnce(() => ({
        limit: () => Promise.reject(new Error("similar failed"))
      }))
    select.mockReturnValue({ from: () => ({ where }) })

    const { status, body } = await get(SLUG)

    expect(status).toBe(500)
    expect(body).toEqual({ error: "Failed to fetch similar races" })
  })
})
