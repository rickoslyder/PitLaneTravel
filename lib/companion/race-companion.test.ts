import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  COMPANION_RATE_BASES,
  loadRaceCompanion,
  raceCompanionHasContent,
  type RaceCompanionData
} from "@/lib/companion/race-companion"
import type {
  ForecastRow,
  FxRateRow,
  FxStore,
  WeatherStore
} from "@/lib/companion/weather-fx"

const HOUR = 3_600_000
const DAY = 24 * HOUR
const NOW = new Date("2026-12-24T12:00:00.000Z")

const BELGIAN_GP = "belgian-grand-prix-2027-f1-2027"
const BRITISH_GP = "british-grand-prix-2027-f1-2027"

const noForecast: WeatherStore = { readForecastRows: async () => [] }

function fxStore(rows: FxRateRow[] | Error): FxStore {
  return {
    readRates: async () => {
      if (rows instanceof Error) throw rows
      return rows
    }
  }
}

function rate(id: string, value: string, ageHours = 6): FxRateRow {
  return {
    id,
    rate: value,
    fetchedAt: new Date(NOW.getTime() - ageHours * HOUR)
  }
}

function forecastRows(raceDay: string, updatedAt: Date): ForecastRow[] {
  const race = new Date(`${raceDay}T00:00:00.000Z`).getTime()
  return [-1, 0].map(offset => ({
    date: new Date(race + offset * DAY),
    tempMax: "21",
    tempMin: "11",
    precip: "0",
    precipProb: "20",
    conditions: "Partially cloudy",
    updatedAt
  }))
}

async function load(
  overrides: Partial<Parameters<typeof loadRaceCompanion>[0]> = {}
): Promise<RaceCompanionData> {
  const data = await loadRaceCompanion({
    raceId: "race-id",
    raceSlug: BELGIAN_GP,
    raceDate: "2027-07-25",
    country: "Belgium",
    circuitName: "Circuit de Spa-Francorchamps",
    now: NOW,
    weatherStore: noForecast,
    fxStore: fxStore([]),
    ...overrides
  })
  if (!data) throw new Error("expected companion data")
  return data
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => undefined)
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe("loadRaceCompanion", () => {
  it("gathers every part for a race on the calendar", async () => {
    const data = await load({
      fxStore: fxStore([rate("GBP-EUR", "1.17"), rate("USD-EUR", "0.92", 30)])
    })
    expect(data.country?.code).toBe("BE")
    expect(data.plugs?.plug_types.map(t => t.letter)).toEqual(["C", "E"])
    expect(data.packing?.list.items.length).toBeGreaterThan(5)
    expect(data.circuitNotes?.bag_policy).toBeTruthy()
    expect(data.raceDay).toBe("2027-07-25")
    expect(data.rates.map(r => r.base_currency)).toEqual(["GBP", "USD"])
    expect(data.notes.connectivity.length).toBeGreaterThan(0)
    expect(data.notes.apps.length).toBeGreaterThan(0)
    expect(data.notes.money.length).toBeGreaterThan(0)
  })

  it("shows climate normals, never a forecast, for a race more than 14 days out", async () => {
    const data = await load()
    expect(data.weather.kind).toBe("climatology")
    if (data.weather.kind !== "climatology") return
    expect(data.weather.is_forecast).toBe(false)
    expect(data.weather.forecast_fallback_reason).toBe(
      "outside_forecast_window"
    )
    expect(data.weather.label).toContain("not a forecast")
  })

  it("reads normals for a circuit that has a climate profile but no full circuit record", async () => {
    const data = await load({
      raceSlug: "bahrain-grand-prix-2027-f1-2027",
      raceDate: "2027-03-14",
      country: "Bahrain",
      circuitName: "Bahrain International Circuit"
    })
    expect(data.weather.kind).toBe("climatology")
    if (data.weather.kind === "climatology") {
      expect(data.weather.circuit_slug).toBe("bahrain-international-circuit")
      expect(data.weather.month).toBe(3)
    }
  })

  it("switches to the forecast inside 14 days, with when it was fetched", async () => {
    const updated = new Date(NOW.getTime() - 3 * HOUR)
    const data = await load({
      raceDate: "2026-12-30",
      weatherStore: {
        readForecastRows: async () => forecastRows("2026-12-30", updated)
      }
    })
    expect(data.weather.kind).toBe("forecast")
    if (data.weather.kind !== "forecast") return
    expect(data.weather.fetched_at).toBe(updated.toISOString())
    expect(data.weather.stale).toBe(false)
  })

  it("marks an old forecast stale instead of passing it off as fresh", async () => {
    const data = await load({
      raceDate: "2026-12-30",
      weatherStore: {
        readForecastRows: async () =>
          forecastRows("2026-12-30", new Date(NOW.getTime() - 50 * HOUR))
      }
    })
    expect(data.weather.kind).toBe("forecast")
    if (data.weather.kind === "forecast") expect(data.weather.stale).toBe(true)
  })

  it("falls back to normals when the forecast store is down", async () => {
    const data = await load({
      raceDate: "2026-12-30",
      weatherStore: {
        readForecastRows: async () => {
          throw new Error("connection refused")
        }
      }
    })
    expect(data.weather.kind).toBe("climatology")
    if (data.weather.kind === "climatology") {
      expect(data.weather.forecast_fallback_reason).toBe(
        "forecast_store_unavailable"
      )
    }
  })

  it("leaves rates out when the rate store is down and still returns the rest", async () => {
    const data = await load({ fxStore: fxStore(new Error("down")) })
    expect(data.rates).toEqual([])
    expect(data.country?.code).toBe("BE")
  })

  it("does not quote a rate from a currency into itself", async () => {
    const data = await load({
      raceSlug: BRITISH_GP,
      raceDate: "2027-07-04",
      country: "UK",
      circuitName: "Silverstone Circuit",
      fxStore: fxStore([
        rate("USD-GBP", "0.79"),
        rate("EUR-GBP", "0.86"),
        rate("GBP-GBP", "1")
      ])
    })
    expect(data.country?.currency.code).toBe("GBP")
    expect(data.rates.map(r => r.base_currency).sort()).toEqual(["EUR", "USD"])
    expect(COMPANION_RATE_BASES).toContain("GBP")
  })

  it("reads every rate it needs with one query per page", async () => {
    const asked: string[][] = []
    const rows = [rate("GBP-HUF", "480"), rate("USD-HUF", "360")]
    const data = await load({
      raceSlug: "hungarian-grand-prix-2027-f1-2027",
      raceDate: "2027-08-01",
      country: "Hungary",
      circuitName: "Hungaroring",
      fxStore: {
        readRates: async ids => {
          asked.push(ids)
          return rows.filter(row => ids.includes(row.id))
        }
      }
    })
    expect(asked).toHaveLength(1)
    expect(new Set(asked[0]).size).toBe(asked[0]!.length)
    for (const base of COMPANION_RATE_BASES) {
      expect(asked[0]).toContain(`${base}-HUF`)
    }
    expect(data.rates.map(r => r.base_currency).sort()).toEqual(["GBP", "USD"])
  })

  it("reads the rates again for the next page", async () => {
    let reads = 0
    const store: FxStore = {
      readRates: async () => {
        reads += 1
        return []
      }
    }
    await load({ fxStore: store })
    await load({ fxStore: store })
    expect(reads).toBe(2)
  })

  it("serves a race that is not on the calendar with the country facts only", async () => {
    const data = await load({
      raceSlug: "some-2026-race",
      raceDate: "2026-12-30",
      country: "Belgium"
    })
    expect(data.packing).toBeNull()
    expect(data.plugs?.code).toBe("BE")
    expect(data.country?.code).toBe("BE")
    expect(data.circuitNotes?.bag_policy).toBeTruthy()
  })

  it("returns null when nothing can be said, so the page leaves the section out", async () => {
    const data = await loadRaceCompanion({
      raceId: "race-id",
      raceSlug: "unknown-race",
      raceDate: "2027-07-25",
      country: "Narnia",
      circuitName: "Cair Paravel",
      now: NOW,
      weatherStore: noForecast,
      fxStore: fxStore([])
    })
    expect(data).toBeNull()
  })

  it("does not invent a bag policy for a circuit without one", async () => {
    const data = await load({
      raceSlug: "saudi-arabian-grand-prix-2027-f1-2027",
      raceDate: "2027-03-21",
      country: "Saudi Arabia",
      circuitName: "Jeddah Corniche Circuit"
    })
    expect(data.circuitNotes?.bag_policy).toBeUndefined()
  })

  it("never throws when the dataset read fails unexpectedly", async () => {
    const loader = await import("@/lib/companion/loader")
    const spy = vi
      .spyOn(loader, "getCompanionDataset")
      .mockImplementation(() => {
        throw new Error("dataset exploded")
      })
    const data = await loadRaceCompanion({
      raceId: "race-id",
      raceSlug: BELGIAN_GP,
      raceDate: "2027-07-25",
      country: "Belgium",
      circuitName: "Circuit de Spa-Francorchamps",
      now: NOW,
      weatherStore: noForecast,
      fxStore: fxStore([])
    })
    expect(data).toBeNull()
    spy.mockRestore()
  })

  it("reports content only when some part has something to show", async () => {
    const data = await load()
    expect(raceCompanionHasContent(data)).toBe(true)
    expect(
      raceCompanionHasContent({
        raceSlug: null,
        raceDay: "2027-07-25",
        country: null,
        plugs: null,
        packing: null,
        circuitNotes: null,
        weather: {
          kind: "unavailable",
          race_date: "2027-07-25",
          error: {
            _tag: "CompanionNotFoundError",
            humanMessage: "x",
            nextAction: "y"
          }
        },
        rates: [],
        notes: { money: [], connectivity: [], apps: [] }
      })
    ).toBe(false)
  })
})
