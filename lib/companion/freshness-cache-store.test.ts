import { beforeEach, describe, expect, it, vi } from "vitest"
import { createFakeDb, type FakeDb } from "@/tests/support/fake-db"

let fake: FakeDb

async function loadStore() {
  vi.resetModules()
  fake = createFakeDb()
  vi.doMock("@/db/db", () => ({ db: fake.db }))
  return import("@/lib/companion/freshness-cache-store")
}

beforeEach(() => {
  vi.restoreAllMocks()
})

describe("database freshness cache store", () => {
  it("reads both feed summaries and failed exchange-rate rows without writing", async () => {
    const store = await loadStore()
    const weatherAt = new Date("2026-12-26T06:00:00.000Z")
    const fxAt = new Date("2026-12-26T03:00:00.000Z")
    const failedAt = new Date("2026-12-24T03:00:00.000Z")
    fake.queue("select", [{ lastSuccessAt: weatherAt, rowCount: 12 }])
    fake.queue("select", [{ lastSuccessAt: fxAt.toISOString(), rowCount: "4" }])
    fake.queue("select", [
      {
        id: "USD-EUR",
        lastFetchError: "503 Service Unavailable",
        lastFetchSuccess: failedAt
      },
      { id: "GBP-EUR", lastFetchError: null, lastFetchSuccess: failedAt }
    ])

    const snapshot = await store.readFreshnessCacheHealth()
    expect(snapshot).toEqual({
      weather: { lastSuccessAt: weatherAt, rowCount: 12 },
      exchangeRates: {
        lastSuccessAt: fxAt,
        rowCount: 4,
        failedRows: [
          {
            id: "USD-EUR",
            lastFetchError: "503 Service Unavailable",
            lastSuccessAt: failedAt
          }
        ]
      }
    })
    expect(fake.calls.every(call => call.op === "select")).toBe(true)
    expect(fake.writes()).toHaveLength(0)
  })

  it("handles missing aggregate rows and lets database failures propagate", async () => {
    const store = await loadStore()
    const snapshot = await store.readFreshnessCacheHealth()
    expect(snapshot).toEqual({
      weather: { lastSuccessAt: null, rowCount: 0 },
      exchangeRates: { lastSuccessAt: null, rowCount: 0, failedRows: [] }
    })

    const storeWithFailure = await loadStore()
    vi.spyOn(fake.db, "select").mockImplementation(() => {
      throw new Error("connection refused")
    })
    await expect(storeWithFailure.readFreshnessCacheHealth()).rejects.toThrow(
      "connection refused"
    )
  })
})
