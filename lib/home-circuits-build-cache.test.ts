import { mkdtempSync, readdirSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

// Next's data cache keeps what a function returns as JSON. The same is done
// here, so the path matches `next build`: build sharing inside, JSON outside.
vi.mock("next/cache", () => ({
  unstable_cache:
    (fn: (...args: unknown[]) => Promise<unknown>) =>
    async (...args: unknown[]) => {
      const result = await fn(...args)
      return result === undefined
        ? undefined
        : JSON.parse(JSON.stringify(result))
    },
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn()
}))

type CircuitRow = {
  id: string
  name: string
  createdAt: Date
  updatedAt: Date
}

const row = (name: string, index: number): CircuitRow => ({
  id: `circuit-${index}`,
  name,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-03-01T00:00:00.000Z")
})

const STORED = [
  "Circuit de Monaco",
  "Silverstone Circuit",
  "Autodromo Nazionale Monza",
  "Suzuka International Racing Course"
].map(row)

const now = new Date("2026-12-20T12:00:00Z")
const HOME_SLUGS = [
  "circuit-de-monaco",
  "silverstone-circuit",
  "autodromo-nazionale-monza"
]

let dir: string

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "plt-home-circuits-"))
  vi.stubEnv("NEXT_PHASE", "phase-production-build")
  vi.stubEnv("PLT_BUILD_DB_CACHE_DIR", dir)
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.doUnmock("@/db/db")
  rmSync(dir, { recursive: true, force: true })
})

/** One build worker: its own module instances, so its own memory. */
async function worker(
  load: () => Promise<CircuitRow[]>,
  { allowEmptyStore = false }: { allowEmptyStore?: boolean } = {}
) {
  vi.resetModules()
  vi.doMock("@/db/db", () => ({ resetBuildConnection: async () => {} }))
  const { cachedPublicRead } = await import("@/lib/public-cache")
  const { getHomeCircuits } = await import("@/lib/home-circuits")
  const { allowsEmptyCircuitStore } = await import(
    "@/lib/disposable-ci-database"
  )
  // Same key parts and options as loadCachedCircuits in circuits-actions.ts.
  const read = cachedPublicRead(load, ["public", "circuits"], {
    tags: ["circuits"],
    rejectEmpty: !allowsEmptyCircuitStore()
  })
  return {
    read,
    home: async () => {
      try {
        return getHomeCircuits(
          [],
          now,
          { isSuccess: true, data: await read() },
          { allowEmptyStore }
        )
      } catch {
        return null
      }
    }
  }
}

describe("home circuits through the build read cache", () => {
  it("serves Monaco, Silverstone and Monza to a worker that reads the other worker's disk entry", async () => {
    const first = await worker(async () => STORED)
    const query = vi.fn(async () => {
      throw new Error("the second worker must not query")
    })
    const second = await worker(query)

    const firstEntries = await first.home()
    const secondEntries = await second.home()

    expect(query).not.toHaveBeenCalled()
    expect(firstEntries?.map(entry => entry.slug)).toEqual(HOME_SLUGS)
    expect(secondEntries?.map(entry => entry.slug)).toEqual(HOME_SLUGS)

    const shared = await second.read()
    expect(shared.map(circuit => circuit.name)).toEqual(
      STORED.map(circuit => circuit.name)
    )
    expect(shared[0]!.createdAt).toBeInstanceOf(Date)
  })

  it("never stores or shares an empty circuit list, and a later read still works", async () => {
    const empty = await worker(async () => [])
    await expect(empty.read()).rejects.toThrow(/returned no rows/)
    expect(await empty.home()).toBeNull()
    expect(readdirSync(dir).filter(name => name.endsWith(".json"))).toEqual([])

    // The same worker and another one both query again rather than reusing it.
    const query = vi.fn(async () => STORED)
    const same = await worker(query)
    const other = await worker(query)
    expect((await same.home())?.map(entry => entry.slug)).toEqual(HOME_SLUGS)
    expect((await other.home())?.map(entry => entry.slug)).toEqual(HOME_SLUGS)
    expect(query).toHaveBeenCalledTimes(1)
  })

  it("does not keep a failed read either", async () => {
    const failing = await worker(async () => {
      throw new Error("connection reset")
    })
    await expect(failing.read()).rejects.toThrow("connection reset")
    expect(readdirSync(dir).filter(name => name.endsWith(".json"))).toEqual([])
    const healthy = await worker(async () => STORED)
    expect((await healthy.home())?.length).toBe(3)
  })

  describe("on the unseeded CI database", () => {
    beforeEach(() => {
      vi.stubEnv("CI", "true")
      vi.stubEnv(
        "DATABASE_URL",
        "postgresql://postgres@127.0.0.1:5432/pitlane_ci"
      )
      vi.stubEnv("VERCEL", "")
      vi.spyOn(console, "warn").mockImplementation(() => {})
    })

    it("treats a successful empty read as an answer and builds without the section", async () => {
      const ci = await worker(async () => [], { allowEmptyStore: true })
      await expect(ci.read()).resolves.toEqual([])
      expect(await ci.home()).toEqual([])
    })

    it("still throws when the query itself fails", async () => {
      const ci = await worker(
        async () => {
          throw new Error("connection refused")
        },
        { allowEmptyStore: true }
      )
      await expect(ci.read()).rejects.toThrow("connection refused")
      expect(await ci.home()).toBeNull()
    })

    it("does not apply on Vercel: an empty read is rejected and fails the home page", async () => {
      vi.stubEnv("VERCEL", "1")
      const vercel = await worker(async () => [], { allowEmptyStore: false })
      await expect(vercel.read()).rejects.toThrow(/returned no rows/)
      expect(await vercel.home()).toBeNull()
    })
  })
})
