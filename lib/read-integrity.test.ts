import { afterEach, describe, expect, it, vi } from "vitest"
import {
  circuitsWithGrandstandsProblem,
  MisdeliveredReadError,
  readConsistent,
  sitemapEntriesProblem
} from "@/lib/read-integrity"
import { isSlugForm, isUuid } from "@/lib/slug-form"

const CIRCUIT_ID = "550e8400-e29b-41d4-a716-446655440000"
const STAND_ID = "6ba7b810-9dad-11d1-80b4-00c04fd430c8"

const stand = (over: Record<string, unknown> = {}) => ({
  id: STAND_ID,
  circuitId: CIRCUIT_ID,
  name: "Copse",
  ...over
})
const circuit = (over: Record<string, unknown> = {}) => ({
  id: CIRCUIT_ID,
  name: "Silverstone Circuit",
  grandstands: [stand()],
  ...over
})
const historyRow = (over: Record<string, unknown> = {}) => ({
  slug: "monaco-grand-prix-2025-f1-2025",
  status: "completed",
  updatedAt: new Date("2026-01-01T00:00:00Z"),
  ...over
})
const entries = (over: Record<string, unknown> = {}) => ({
  series: [{ slug: "f1", isActive: true }],
  races: [{ slug: "monaco-2025", status: "completed", updatedAt: new Date(0) }],
  racesWithHistory: [historyRow()],
  ...over
})

afterEach(() => vi.restoreAllMocks())

describe("slug form", () => {
  it("tells a uuid from a slug", () => {
    expect(isUuid(CIRCUIT_ID)).toBe(true)
    expect(isSlugForm(CIRCUIT_ID)).toBe(false)
    expect(isSlugForm("monaco-grand-prix-2025-f1-2025")).toBe(true)
    expect(isSlugForm("")).toBe(false)
    expect(isSlugForm(null)).toBe(false)
  })
})

describe("circuitsWithGrandstandsProblem", () => {
  it("accepts circuits grouped with their own stands", () => {
    expect(circuitsWithGrandstandsProblem([circuit()])).toBeNull()
    expect(circuitsWithGrandstandsProblem([])).toBeNull()
  })

  it("rejects the circuit list that came back in place of the join (72 circuits, one empty stand each)", () => {
    const flat = Array.from({ length: 72 }, (_, i) =>
      circuit({
        id: `550e8400-e29b-41d4-a716-4466554400${String(i).padStart(2, "0")}`,
        grandstands: [{ pros: null, cons: null, viewsOf: null }]
      })
    )
    expect(circuitsWithGrandstandsProblem(flat)).toMatch(/without an id/)
  })

  it("rejects a bare circuit list, a stand of another circuit and a circuit with no stands", () => {
    expect(
      circuitsWithGrandstandsProblem([{ id: CIRCUIT_ID, name: "X" }])
    ).toMatch(/no grandstands/)
    expect(
      circuitsWithGrandstandsProblem([
        circuit({ grandstands: [stand({ circuitId: STAND_ID })] })
      ])
    ).toMatch(/does not belong/)
    expect(
      circuitsWithGrandstandsProblem([circuit({ grandstands: [] })])
    ).toMatch(/no grandstands/)
    expect(circuitsWithGrandstandsProblem({ isSuccess: true })).toBe(
      "not a list"
    )
  })
})

describe("sitemapEntriesProblem", () => {
  it("accepts rows of the right kind", () => {
    expect(sitemapEntriesProblem(entries())).toBeNull()
    expect(sitemapEntriesProblem(entries({ racesWithHistory: [] }))).toBeNull()
  })

  it("rejects a history row whose slug is a circuit id", () => {
    expect(
      sitemapEntriesProblem(
        entries({ racesWithHistory: [historyRow({ slug: CIRCUIT_ID })] })
      )
    ).toMatch(/an id as its slug/)
  })

  it("rejects history rows that are circuit rows (no status, no timestamp)", () => {
    const circuitRow = {
      slug: CIRCUIT_ID,
      status: "Silverstone Circuit",
      updatedAt: "Silverstone"
    }
    expect(
      sitemapEntriesProblem(entries({ racesWithHistory: [circuitRow] }))
    ).not.toBeNull()
    expect(
      sitemapEntriesProblem(
        entries({ racesWithHistory: [historyRow({ slug: null })] })
      )
    ).toMatch(/no slug/)
    expect(
      sitemapEntriesProblem(
        entries({ racesWithHistory: [historyRow({ updatedAt: undefined })] })
      )
    ).toMatch(/update time/)
  })

  it("rejects a series or race list that holds other rows", () => {
    expect(
      sitemapEntriesProblem(
        entries({ series: [{ slug: CIRCUIT_ID, name: "x" }] })
      )
    ).toMatch(/series row/)
    expect(
      sitemapEntriesProblem(
        entries({ races: [{ slug: "a", status: "Monaco" }] })
      )
    ).toMatch(/race row/)
  })
})

describe("readConsistent", () => {
  const problem = (value: string) => (value === "good" ? null : "bad value")

  it("returns a value that passes without a second read", async () => {
    const run = vi.fn(async () => "good")
    await expect(readConsistent("x", run, problem)).resolves.toBe("good")
    expect(run).toHaveBeenCalledTimes(1)
  })

  it("reads again after a misdelivered answer and returns the good one", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined)
    const run = vi
      .fn<() => Promise<string>>()
      .mockResolvedValueOnce("bad")
      .mockResolvedValueOnce("good")
    await expect(readConsistent("x", run, problem)).resolves.toBe("good")
    expect(run).toHaveBeenCalledTimes(2)
  })

  it("throws, naming the loader, when the second answer is wrong too", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined)
    const run = vi.fn(async () => "bad")
    const error = await readConsistent("x", run, problem).catch(e => e)
    expect(error).toBeInstanceOf(MisdeliveredReadError)
    expect(error).toMatchObject({ loader: "x", name: "MisdeliveredReadError" })
    expect(run).toHaveBeenCalledTimes(2)
  })

  it("does not swallow a database error", async () => {
    const run = vi.fn(async () => {
      throw new Error("connect ECONNREFUSED")
    })
    await expect(readConsistent("x", run, problem)).rejects.toThrow(
      "ECONNREFUSED"
    )
    expect(run).toHaveBeenCalledTimes(1)
  })
})
