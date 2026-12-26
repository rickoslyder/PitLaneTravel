import { beforeEach, describe, expect, it, vi } from "vitest"
import { createFakeDb, type FakeDb } from "@/tests/support/fake-db"

vi.mock("server-only", () => ({}))

const NOW = new Date("2026-12-24T12:00:00.000Z")
const RACE_ID = "550e8400-e29b-41d4-a716-446655440000"

let fake: FakeDb
let unstableCacheMock: ReturnType<typeof vi.fn>

async function load() {
  vi.resetModules()
  fake = createFakeDb()
  unstableCacheMock = vi.fn((fn: (...args: unknown[]) => unknown) => fn)
  vi.doMock("@/db/db", () => ({ db: fake.db }))
  vi.doMock("next/cache", () => ({
    revalidateTag: vi.fn(),
    revalidatePath: vi.fn(),
    unstable_cache: unstableCacheMock
  }))
  const feeds = await import("@/lib/companion/live-feeds")
  const reader = await import("@/lib/companion/weather-fx")
  return { feeds, reader }
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => undefined)
})

describe("cached companion live-feed stores", () => {
  it("caches forecast rows for 15 minutes and rates for an hour under their own tag", async () => {
    const { feeds } = await load()
    expect(feeds.FORECAST_CACHE_REVALIDATE_SECONDS).toBe(900)
    expect(feeds.FX_CACHE_REVALIDATE_SECONDS).toBe(3600)
    const options = unstableCacheMock.mock.calls.map(call => call[2])
    expect(options).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          revalidate: 900,
          tags: ["companion-live-feeds"]
        }),
        expect.objectContaining({
          revalidate: 3600,
          tags: ["companion-live-feeds"]
        })
      ])
    )
  })

  it("returns stored forecast rows with their own updated timestamps", async () => {
    const { feeds } = await load()
    const updatedAt = new Date("2026-12-24T06:00:00.000Z")
    fake.queue("select", [
      {
        date: new Date("2026-12-26T00:00:00.000Z"),
        tempMax: "11",
        tempMin: "3",
        precip: "0",
        precipProb: "5",
        conditions: "Clear",
        updatedAt
      }
    ])
    const rows = await feeds.cachedWeatherStore.readForecastRows({
      raceId: RACE_ID,
      from: new Date("2026-12-23T00:00:00.000Z"),
      to: new Date("2026-12-27T00:00:00.000Z")
    })
    expect(rows).toHaveLength(1)
    expect(rows[0].updatedAt).toEqual(updatedAt)
    expect(rows[0].date).toEqual(new Date("2026-12-26T00:00:00.000Z"))
    expect(fake.calls[0].op).toBe("select")
    expect(fake.writes()).toHaveLength(0)
  })

  it("reads a set of rate ids in one query, ignoring order and repeats", async () => {
    const { feeds } = await load()
    const fetchedAt = new Date("2026-12-24T03:00:00.000Z")
    fake.queue("select", [{ id: "GBP-JPY", rate: "190.5", fetchedAt }])
    const rows = await feeds.cachedFxStore.readRates([
      "USD-JPY",
      "GBP-JPY",
      "GBP-JPY"
    ])
    expect(rows).toEqual([{ id: "GBP-JPY", rate: "190.5", fetchedAt }])
    expect(fake.calls).toHaveLength(1)
    expect(fake.writes()).toHaveLength(0)
  })

  it("lets the readers turn a database failure into an unavailable result", async () => {
    const { feeds, reader } = await load()
    const boom = new Error("pool exhausted")
    vi.spyOn(fake.db, "select").mockImplementation(() => {
      throw boom
    })
    const rate = await reader.getCompanionExchangeRate({
      baseCurrency: "GBP",
      targetCurrency: "JPY",
      now: NOW,
      store: feeds.cachedFxStore
    })
    expect(rate).toMatchObject({
      kind: "unavailable",
      error: { _tag: "CompanionFeedUnavailableError" }
    })
    const weather = await reader.getCompanionRaceWeather({
      circuitSlug: "no-such-circuit",
      raceDate: "2026-12-27",
      raceId: RACE_ID,
      now: NOW,
      store: feeds.cachedWeatherStore
    })
    expect(weather).toMatchObject({
      kind: "unavailable",
      error: { _tag: "CompanionFeedUnavailableError" }
    })
  })
})
