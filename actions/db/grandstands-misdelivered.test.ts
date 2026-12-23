import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

/**
 * The guide index and the sitemap listed all 72 circuits, one empty "stand"
 * each, when the grandstand join was answered with the plain circuit list. The
 * driver maps columns by position, so those rows decode without an error. These
 * tests run the real Drizzle query and row mapping against a driver that
 * answers with the wrong rows.
 */

const CIRCUIT_ROW_TIME = "2026-01-01T00:00:00.000Z"

const circuitRow = (n: number) => [
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
  `Circuit ${n}`,
  "Somewhere",
  "Country",
  "1.0000000",
  "2.0000000",
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  CIRCUIT_ROW_TIME,
  CIRCUIT_ROW_TIME
]

/** circuit columns, then grandstand columns in the order the loader selects them. */
const joinedRow = (circuit: number, stand: number) => [
  ...circuitRow(circuit),
  `11111111-1111-4111-8111-${String(stand).padStart(12, "0")}`,
  `00000000-0000-4000-8000-${String(circuit).padStart(12, "0")}`,
  `Stand ${stand}`,
  `stand-${stand}`,
  null,
  4,
  false,
  false,
  null,
  null,
  "GBP",
  null,
  "{a,b}",
  null,
  "{Turn 1}",
  null,
  null,
  CIRCUIT_ROW_TIME,
  CIRCUIT_ROW_TIME
]

let answers: unknown[][][]
let queries: string[]

async function loadAction(options: { stored?: unknown } = {}) {
  vi.resetModules()
  const keys: string[][] = []
  vi.doMock("@/db/db", async () => {
    const { drizzle } = await import("drizzle-orm/pg-proxy")
    return {
      db: drizzle(async sql => {
        queries.push(sql)
        return { rows: answers.shift() ?? [] }
      })
    }
  })
  vi.doMock("@/lib/auth", () => ({
    AuthError: class AuthError extends Error {},
    requireAdmin: vi.fn()
  }))
  vi.doMock("next/cache", () => ({
    // A data cache that already holds `stored` under whatever key is asked for.
    unstable_cache: (
      fn: (...args: never[]) => Promise<unknown>,
      keyParts: string[]
    ) => {
      keys.push(keyParts)
      return async (...args: never[]) =>
        options.stored !== undefined ? options.stored : fn(...args)
    },
    revalidateTag: vi.fn(),
    revalidatePath: vi.fn()
  }))
  const mod = await import("./grandstands-actions")
  return { ...mod, keys }
}

beforeEach(() => {
  answers = []
  queries = []
  vi.spyOn(console, "error").mockImplementation(() => undefined)
  vi.spyOn(console, "warn").mockImplementation(() => undefined)
  vi.stubEnv("NEXT_PHASE", "phase-production-server")
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe("getCircuitsWithGrandstandsAction", () => {
  it("groups the join's rows by circuit", async () => {
    answers = [[joinedRow(1, 1), joinedRow(1, 2), joinedRow(2, 3)]]
    const { getCircuitsWithGrandstandsAction } = await loadAction()
    const result = await getCircuitsWithGrandstandsAction()
    expect(
      result.isSuccess && result.data.map(c => c.grandstands.length)
    ).toEqual([2, 1])
  })

  it("throws instead of listing 72 circuits with one empty stand each when the circuit list answers the join", async () => {
    // Both attempts are answered with the circuit list (72 rows of circuit columns).
    const circuits = Array.from({ length: 72 }, (_, i) => circuitRow(i + 1))
    answers = [circuits, circuits]
    const { getCircuitsWithGrandstandsAction } = await loadAction()

    await expect(getCircuitsWithGrandstandsAction()).rejects.toMatchObject({
      name: "MisdeliveredReadError",
      loader: "getCircuitsWithGrandstandsAction"
    })
    expect(queries).toHaveLength(2)
  })

  it("reads again after one wrong answer and returns the right rows", async () => {
    answers = [
      Array.from({ length: 3 }, (_, i) => circuitRow(i + 1)),
      [joinedRow(1, 1), joinedRow(2, 2)]
    ]
    const { getCircuitsWithGrandstandsAction } = await loadAction()
    const result = await getCircuitsWithGrandstandsAction()
    expect(result.isSuccess && result.data).toHaveLength(2)
    expect(queries).toHaveLength(2)
  })

  it("does not use a bad value already stored in the data cache", async () => {
    // What the production build of ca21108b kept: circuits with one empty stand.
    const stored = Array.from({ length: 72 }, (_, i) => ({
      ...Object.fromEntries(
        circuitRow(i + 1).map((value, index) => [`c${index}`, value])
      ),
      id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
      name: `Circuit ${i + 1}`,
      grandstands: [{ pros: null, cons: null, viewsOf: null }]
    }))
    answers = [[joinedRow(1, 1)]]
    const { getCircuitsWithGrandstandsAction } = await loadAction({ stored })
    const result = await getCircuitsWithGrandstandsAction()
    expect(result.isSuccess && result.data).toHaveLength(1)
    expect(queries).toHaveLength(1)
  })

  it("stores the read under a key the older build never wrote", async () => {
    const { keys } = await loadAction()
    expect(keys).toContainEqual(["public", "circuits-with-grandstands", "v2"])
    expect(keys).not.toContainEqual(["public", "circuits-with-grandstands"])
  })
})
