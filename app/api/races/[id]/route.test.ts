import { beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"

const RACE_ID = "550e8400-e29b-41d4-a716-446655440000"
const OTHER_UUID = "123e4567-e89b-42d3-a456-426614174000"
const SLUG = "chinese-grand-prix-2027-f1-2027"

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
// The comparison's value is what matters here, so `eq` hands it back.
vi.mock("drizzle-orm", async importOriginal => ({
  ...(await importOriginal<typeof import("drizzle-orm")>()),
  eq: (column: unknown, value: unknown) => ({ column, value })
}))

const raceRow = { id: RACE_ID, slug: SLUG, name: "Chinese Grand Prix 2027" }

function ok<T>(data: T) {
  return { isSuccess: true as const, message: "ok", data }
}
const notFound = { isSuccess: false as const, message: "Race not found" }

/** `db.select().from().where()` answering with `rows`; returns `where`. */
function answerSelect(rows: unknown[]) {
  const where = vi.fn((_condition: unknown) => Promise.resolve(rows))
  select.mockReturnValue({ from: () => ({ where }) })
  return where
}

async function get(id: string) {
  const { GET } = await import("./route")
  const response = await GET(
    new NextRequest(`http://localhost/api/races/${id}`),
    {
      params: Promise.resolve({ id })
    }
  )
  return { status: response.status, body: await response.json() }
}

describe("GET /api/races/[id]", () => {
  beforeEach(() => {
    vi.resetModules()
    getRaceByIdAction.mockReset()
    getRaceBySlugAction.mockReset()
    select.mockReset()
    vi.spyOn(console, "error").mockImplementation(() => undefined)
  })

  it("resolves a race slug to the race uuid before the query", async () => {
    getRaceBySlugAction.mockResolvedValue(ok(raceRow))
    const where = answerSelect([raceRow])

    const { status, body } = await get(SLUG)

    expect(status).toBe(200)
    expect(body).toEqual(raceRow)
    expect(getRaceBySlugAction).toHaveBeenCalledWith(SLUG)
    // The id column is a uuid, so a slug must never reach the query.
    expect(where).toHaveBeenCalledTimes(1)
    expect(where.mock.calls[0][0]).toMatchObject({ value: RACE_ID })
  })

  it("accepts a race uuid", async () => {
    getRaceByIdAction.mockResolvedValue(ok(raceRow))
    const where = answerSelect([raceRow])

    const { status, body } = await get(RACE_ID)

    expect(status).toBe(200)
    expect(body).toEqual(raceRow)
    expect(getRaceBySlugAction).not.toHaveBeenCalled()
    expect(where.mock.calls[0][0]).toMatchObject({ value: RACE_ID })
  })

  it("answers 404 for a slug that names no race, without a query", async () => {
    getRaceBySlugAction.mockResolvedValue(notFound)

    const { status, body } = await get("no-such-race-2099-f1-2099")

    expect(status).toBe(404)
    expect(body).toEqual({ error: "Race not found" })
    expect(select).not.toHaveBeenCalled()
  })

  it("answers 404 for a well-formed uuid that is not a stored race", async () => {
    getRaceByIdAction.mockResolvedValue(notFound)

    const { status, body } = await get(OTHER_UUID)

    expect(status).toBe(404)
    expect(body).toEqual({ error: "Race not found" })
    expect(select).not.toHaveBeenCalled()
  })

  it.each([
    ["a string that is neither a uuid nor a slug", "not a race!"],
    ["a sql-looking value", "x'; drop table races;--"],
    ["an upper-case slug", "British-Grand-Prix"],
    ["an over-long slug", `${"a".repeat(201)}`]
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
    expect(body).toEqual({ error: "Failed to fetch race" })
    expect(select).not.toHaveBeenCalled()
  })

  it("still returns an error when the query fails", async () => {
    getRaceByIdAction.mockResolvedValue(ok(raceRow))
    select.mockReturnValue({
      from: () => ({ where: () => Promise.reject(new Error("query failed")) })
    })

    const { status, body } = await get(RACE_ID)

    expect(status).toBe(500)
    expect(body).toEqual({ error: "Failed to fetch race" })
  })
})
