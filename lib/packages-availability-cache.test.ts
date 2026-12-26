import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

/** Stores resolved values like the data cache; a rejection is never stored. */
function fakeUnstableCache(fn: (...args: never[]) => Promise<unknown>) {
  const store = new Map<string, unknown>()
  return async (...args: never[]) => {
    const key = JSON.stringify(args)
    if (store.has(key)) return store.get(key)
    const value = await fn(...args)
    store.set(key, value)
    return value
  }
}

function query(rows: unknown[]): unknown {
  const q: unknown = new Proxy(function () {}, {
    get(_target, prop) {
      if (prop === "then") {
        return (
          resolve: (v: unknown) => unknown,
          reject: (e: unknown) => unknown
        ) => Promise.resolve(rows).then(resolve, reject)
      }
      return () => q
    },
    apply: () => q
  })
  return q
}

describe("packages availability and the data cache", () => {
  beforeEach(() => {
    vi.resetModules()
    vi.spyOn(console, "error").mockImplementation(() => {})
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it("does not keep the failed read: the next call reads again and gets the real answer", async () => {
    let failing = true
    vi.doMock("next/cache", () => ({ unstable_cache: fakeUnstableCache }))
    vi.doMock("@/db/db", () => ({
      db: {
        select: () => {
          if (failing) throw new Error("db down")
          return query([
            {
              raceId: "race-f1",
              seriesSlug: "f1",
              validFrom: new Date("2020-01-01T00:00:00Z"),
              validTo: null,
              raceStatus: "upcoming",
              raceDate: new Date("2099-06-01T00:00:00Z"),
              weekendStart: null,
              weekendEnd: null
            }
          ])
        }
      }
    }))
    const { getPackagesAvailability } = await import(
      "@/lib/packages-availability"
    )

    const closed = await getPackagesAvailability()
    expect(closed.siteWide).toBe(false)

    failing = false
    const open = await getPackagesAvailability({ excludeFlightPackages: false })
    expect(open.siteWide).toBe(true)
    expect(open.byRace("race-f1")).toBe(true)
  })
})
