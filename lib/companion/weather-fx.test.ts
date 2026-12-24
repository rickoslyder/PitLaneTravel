import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { COMPANION_ERROR_TAGS } from "@/lib/companion/errors"
import {
  getCompanionCircuit,
  getCompanionDataset
} from "@/lib/companion/loader"
import {
  FORECAST_MAX_USABLE_AGE_HOURS,
  FORECAST_STALE_AFTER_HOURS,
  FORECAST_WINDOW_DAYS,
  FX_MAX_USABLE_AGE_HOURS,
  FX_SOURCE,
  FX_STALE_AFTER_HOURS,
  VISUAL_CROSSING_SOURCE,
  climatologyWeatherSchema,
  companionExchangeRateSchema,
  companionWeatherSchema,
  forecastFallbackReasonSchema,
  forecastWeatherSchema,
  fxRateSchema,
  getCompanionExchangeRate,
  getCompanionRaceWeather,
  unavailableFxSchema,
  unavailableWeatherSchema,
  type CompanionWeather,
  type ForecastRow,
  type FxRateRow,
  type FxStore,
  type WeatherStore
} from "@/lib/companion/weather-fx"

const RACE_ID = "550e8400-e29b-41d4-a716-446655440000"
const SPA = "circuit-de-spa-francorchamps"
const HOUR = 3_600_000
const DAY = 24 * HOUR

/** Noon UTC on December 24, 2026. */
const NOW = new Date("2026-12-24T12:00:00.000Z")

function dayOffset(days: number): string {
  return new Date(NOW.getTime() + days * DAY).toISOString().slice(0, 10)
}

function forecastRows(
  raceDay: string,
  updatedAt: Date,
  overrides: Partial<ForecastRow> = {}
): ForecastRow[] {
  const race = new Date(`${raceDay}T00:00:00.000Z`).getTime()
  return [-2, -1, 0].map((offset, index) => ({
    date: new Date(race + offset * DAY),
    tempMax: String(12 + index),
    tempMin: String(4 + index),
    precip: String(index === 2 ? 3.4 : 0),
    precipProb: index === 2 ? "70" : "10",
    conditions: index === 2 ? "Rain, Overcast" : "Partially cloudy",
    updatedAt,
    ...overrides
  }))
}

function weatherStore(rows: ForecastRow[] | Error): {
  store: WeatherStore
  read: ReturnType<typeof vi.fn>
} {
  const read = vi.fn(async () => {
    if (rows instanceof Error) throw rows
    return rows
  })
  return { store: { readForecastRows: read }, read }
}

function narrow<K extends CompanionWeather["kind"]>(
  weather: CompanionWeather,
  kind: K
): Extract<CompanionWeather, { kind: K }> {
  expect(weather.kind).toBe(kind)
  return weather as Extract<CompanionWeather, { kind: K }>
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => undefined)
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe("getCompanionRaceWeather: forecast", () => {
  it("returns a labelled Visual Crossing forecast inside the window", async () => {
    const raceDay = dayOffset(6)
    const updatedAt = new Date("2026-12-24T06:00:00.000Z")
    const { store } = weatherStore(forecastRows(raceDay, updatedAt))
    const result = narrow(
      await getCompanionRaceWeather({
        circuitSlug: SPA,
        raceDate: raceDay,
        raceId: RACE_ID,
        now: NOW,
        store
      }),
      "forecast"
    )

    expect(result.is_forecast).toBe(true)
    expect(result.source).toBe("Visual Crossing")
    expect(result.source_url).toBe(VISUAL_CROSSING_SOURCE.url)
    expect(result.fetched_at).toBe("2026-12-24T06:00:00.000Z")
    expect(result.as_of).toBe(result.fetched_at)
    expect(result.age_hours).toBe(6)
    expect(result.stale).toBe(false)
    expect(result.days_until_race).toBe(6)
    expect(result.days.map(d => d.date)).toEqual([
      dayOffset(4),
      dayOffset(5),
      dayOffset(6)
    ])
    expect(result.days[2]).toEqual({
      date: raceDay,
      temp_max_c: 14,
      temp_min_c: 6,
      precip_mm: 3.4,
      precip_probability_pct: 70,
      conditions: "Rain, Overcast"
    })
    expect(result.label).toBe(
      "Forecast from Visual Crossing, updated December 24, 2026 at 06:00 UTC."
    )
  })

  it("asks the store for the weekend around race day by race id", async () => {
    const raceDay = dayOffset(3)
    const { store, read } = weatherStore(forecastRows(raceDay, NOW))
    await getCompanionRaceWeather({
      circuitSlug: SPA,
      raceDate: new Date(`${raceDay}T14:00:00.000Z`),
      raceId: RACE_ID,
      now: NOW,
      store
    })
    expect(read).toHaveBeenCalledWith({
      raceId: RACE_ID,
      from: new Date(`${dayOffset(0)}T00:00:00.000Z`),
      to: new Date(`${dayOffset(4)}T00:00:00.000Z`)
    })
  })

  it("keeps only the newest row when a day is stored twice", async () => {
    const raceDay = dayOffset(2)
    const older = forecastRows(raceDay, new Date(NOW.getTime() - 20 * HOUR))
    const newer = forecastRows(raceDay, new Date(NOW.getTime() - 2 * HOUR), {
      tempMax: "21"
    })
    const { store } = weatherStore([...older, ...newer])
    const result = narrow(
      await getCompanionRaceWeather({
        circuitSlug: SPA,
        raceDate: raceDay,
        raceId: RACE_ID,
        now: NOW,
        store
      }),
      "forecast"
    )
    expect(result.days).toHaveLength(3)
    expect(result.days.every(d => d.temp_max_c === 21)).toBe(true)
    expect(result.fetched_at).toBe(
      new Date(NOW.getTime() - 2 * HOUR).toISOString()
    )
  })

  it("returns a null probability when the provider gave none", async () => {
    const raceDay = dayOffset(2)
    const { store } = weatherStore(
      forecastRows(raceDay, NOW, { precipProb: null })
    )
    const result = narrow(
      await getCompanionRaceWeather({
        circuitSlug: SPA,
        raceDate: raceDay,
        raceId: RACE_ID,
        now: NOW,
        store
      }),
      "forecast"
    )
    expect(result.days.every(d => d.precip_probability_pct === null)).toBe(true)
  })
})

describe("getCompanionRaceWeather: climatology to forecast transition", () => {
  it("uses a forecast on the last day of the window and climatology on the next", async () => {
    expect(FORECAST_WINDOW_DAYS).toBe(14)

    const inside = dayOffset(FORECAST_WINDOW_DAYS)
    const insideStore = weatherStore(forecastRows(inside, NOW))
    const forecast = await getCompanionRaceWeather({
      circuitSlug: SPA,
      raceDate: inside,
      raceId: RACE_ID,
      now: NOW,
      store: insideStore.store
    })
    expect(forecast.kind).toBe("forecast")

    const outside = dayOffset(FORECAST_WINDOW_DAYS + 1)
    const outsideStore = weatherStore(forecastRows(outside, NOW))
    const climatology = narrow(
      await getCompanionRaceWeather({
        circuitSlug: SPA,
        raceDate: outside,
        raceId: RACE_ID,
        now: NOW,
        store: outsideStore.store
      }),
      "climatology"
    )
    expect(climatology.forecast_fallback_reason).toBe("outside_forecast_window")
    // Outside the window the forecast table is not even read.
    expect(outsideStore.read).not.toHaveBeenCalled()
  })

  it("flips from climatology to forecast as the race comes into range", async () => {
    const raceDay = "2027-01-20"
    const kindAt = async (now: string) => {
      const at = new Date(now)
      const { store } = weatherStore(forecastRows(raceDay, at))
      return (
        await getCompanionRaceWeather({
          circuitSlug: SPA,
          raceDate: raceDay,
          raceId: RACE_ID,
          now: at,
          store
        })
      ).kind
    }
    expect(await kindAt("2026-12-01T06:00:00.000Z")).toBe("climatology")
    expect(await kindAt("2026-12-30T06:00:00.000Z")).toBe("climatology")
    expect(await kindAt("2027-01-05T23:59:00.000Z")).toBe("climatology")
    expect(await kindAt("2027-01-06T00:01:00.000Z")).toBe("forecast")
    expect(await kindAt("2027-01-19T06:00:00.000Z")).toBe("forecast")
    expect(await kindAt("2027-01-20T06:00:00.000Z")).toBe("forecast")
    // Once the race has been run there is nothing left to forecast.
    expect(await kindAt("2027-01-21T06:00:00.000Z")).toBe("climatology")
  })

  it("labels climatology as historical normals and never as a forecast", async () => {
    const result = narrow(
      await getCompanionRaceWeather({
        circuitSlug: SPA,
        raceDate: "2027-07-25",
        raceId: RACE_ID,
        now: NOW,
        store: weatherStore([]).store
      }),
      "climatology"
    )
    expect(result.is_forecast).toBe(false)
    expect(result.month).toBe(7)
    expect(result.reference_period).toBe("1991-2020")
    const climate = getCompanionCircuit(SPA).climate
    expect(result.station).toBe(climate.station)
    expect(result.station.length).toBeGreaterThan(0)
    expect(result.label).toContain("Typical July weather")
    expect(result.label).toContain("historical climate normals for 1991–2020")
    expect(result.label).toContain("This is not a forecast.")
    expect(result.label).not.toMatch(/Visual Crossing/)
    expect(result.sources.length).toBeGreaterThan(0)
    // Only the climate normals are cited, not the organiser's pages or the
    // time zone database the circuit record also lists.
    const hosts = result.sources.map(source => new URL(source.url).hostname)
    expect(hosts).not.toContain("www.spagrandprix.com")
    expect(hosts).not.toContain("data.iana.org")
    expect(result.sources).toEqual(
      getCompanionDataset().circuit_climates.find(c => c.circuit_slug === SPA)
        ?.sources
    )
    const normals = climate.months[6]
    expect(result.mean_max_c).toBe(normals.mean_max_c)
    expect(result.mean_min_c).toBe(normals.mean_min_c)
    expect(result.precipitation_mm).toBe(normals.precipitation_mm)
  })

  it("picks the normals for the month of race day", async () => {
    for (const [raceDate, month] of [
      ["2027-03-01", 3],
      ["2027-03-31", 3],
      ["2027-04-01", 4],
      ["2027-12-31", 12]
    ] as const) {
      const result = narrow(
        await getCompanionRaceWeather({
          circuitSlug: SPA,
          raceDate,
          raceId: RACE_ID,
          now: NOW,
          store: weatherStore([]).store
        }),
        "climatology"
      )
      expect(result.month).toBe(month)
    }
  })

  it("flags climatology that is past its review date", async () => {
    const result = narrow(
      await getCompanionRaceWeather({
        circuitSlug: SPA,
        raceDate: "2027-08-29",
        raceId: RACE_ID,
        now: new Date("2027-06-01T00:00:00.000Z"),
        store: weatherStore([]).store
      }),
      "climatology"
    )
    expect(result.stale).toBe(true)
    expect(result.label).toContain("overdue for a fresh check")
  })
})

describe("getCompanionRaceWeather: stale cache", () => {
  async function ageCase(ageHours: number) {
    const raceDay = dayOffset(3)
    const { store } = weatherStore(
      forecastRows(raceDay, new Date(NOW.getTime() - ageHours * HOUR))
    )
    return getCompanionRaceWeather({
      circuitSlug: SPA,
      raceDate: raceDay,
      raceId: RACE_ID,
      now: NOW,
      store
    })
  }

  it("is fresh up to and including the stale threshold", async () => {
    expect(FORECAST_STALE_AFTER_HOURS).toBe(36)
    const result = narrow(await ageCase(FORECAST_STALE_AFTER_HOURS), "forecast")
    expect(result.stale).toBe(false)
    expect(result.age_hours).toBe(36)
  })

  it("labels a forecast past the threshold as stale, with its age and timestamp", async () => {
    const result = narrow(await ageCase(49), "forecast")
    expect(result.stale).toBe(true)
    expect(result.age_hours).toBe(49)
    expect(result.fetched_at).toBe("2026-12-22T11:00:00.000Z")
    expect(result.label).toContain("last updated 2 days ago")
    expect(result.label).toContain("December 22, 2026 at 11:00 UTC")
    expect(result.label).toContain("may be out of date")
  })

  it("states the age in hours for a forecast under two days old", async () => {
    const result = narrow(await ageCase(40), "forecast")
    expect(result.stale).toBe(true)
    expect(result.label).toContain("last updated 40 hours ago")
  })

  it("still serves a stale forecast up to the usable limit", async () => {
    const result = narrow(
      await ageCase(FORECAST_MAX_USABLE_AGE_HOURS),
      "forecast"
    )
    expect(result.stale).toBe(true)
  })

  it("drops a forecast too old to matter and says why", async () => {
    const result = narrow(
      await ageCase(FORECAST_MAX_USABLE_AGE_HOURS + 1),
      "climatology"
    )
    expect(result.forecast_fallback_reason).toBe("forecast_too_old")
    expect(result.is_forecast).toBe(false)
  })

  it("works the age out at read time, not when the rows were cached", async () => {
    const raceDay = dayOffset(3)
    const rows = forecastRows(raceDay, NOW)
    const { store } = weatherStore(rows)
    const input = {
      circuitSlug: SPA,
      raceDate: raceDay,
      raceId: RACE_ID,
      store
    }
    const first = narrow(
      await getCompanionRaceWeather({ ...input, now: NOW }),
      "forecast"
    )
    expect(first.stale).toBe(false)
    const later = narrow(
      await getCompanionRaceWeather({
        ...input,
        now: new Date(NOW.getTime() + 2 * DAY)
      }),
      "forecast"
    )
    expect(later.stale).toBe(true)
    expect(later.fetched_at).toBe(first.fetched_at)
  })
})

describe("getCompanionRaceWeather: forecast missing or unreadable", () => {
  const raceDay = dayOffset(4)
  const run = (rows: ForecastRow[]) =>
    getCompanionRaceWeather({
      circuitSlug: SPA,
      raceDate: raceDay,
      raceId: RACE_ID,
      now: NOW,
      store: weatherStore(rows).store
    })

  it("falls back to climatology when no rows are stored yet", async () => {
    const result = narrow(await run([]), "climatology")
    expect(result.forecast_fallback_reason).toBe("no_forecast_rows")
  })

  it("does not call a forecast without race day a forecast for this race", async () => {
    const rows = forecastRows(raceDay, NOW).slice(0, 2)
    const result = narrow(await run(rows), "climatology")
    expect(result.forecast_fallback_reason).toBe("forecast_unreadable")
  })

  it("ignores rows whose numbers cannot be read", async () => {
    const result = narrow(
      await run(forecastRows(raceDay, NOW, { tempMax: "n/a" })),
      "climatology"
    )
    expect(result.forecast_fallback_reason).toBe("forecast_unreadable")
  })
})

describe("getCompanionRaceWeather: provider or database unavailable", () => {
  it("falls back to labelled climatology when the forecast store throws", async () => {
    const { store } = weatherStore(
      new Error(
        "connection to db.example.supabase.co refused (password=hunter2)"
      )
    )
    const result = narrow(
      await getCompanionRaceWeather({
        circuitSlug: SPA,
        raceDate: dayOffset(3),
        raceId: RACE_ID,
        now: NOW,
        store
      }),
      "climatology"
    )
    expect(result.forecast_fallback_reason).toBe("forecast_store_unavailable")
    expect(result.label).toContain("This is not a forecast.")
    expect(JSON.stringify(result)).not.toContain("hunter2")
    expect(console.error).toHaveBeenCalled()
  })

  it("returns unavailable, not a throw, when the store fails and there are no normals", async () => {
    const { store } = weatherStore(
      new Error(
        "connection to db.example.supabase.co refused (password=hunter2)"
      )
    )
    const result = narrow(
      await getCompanionRaceWeather({
        circuitSlug: "no-such-circuit",
        raceDate: dayOffset(3),
        raceId: RACE_ID,
        now: NOW,
        store
      }),
      "unavailable"
    )
    expect(result.error._tag).toBe("CompanionFeedUnavailableError")
    expect(Object.keys(result.error).sort()).toEqual([
      "_tag",
      "humanMessage",
      "nextAction"
    ])
    expect(JSON.stringify(result)).not.toMatch(
      /hunter2|supabase|no-such-circuit/
    )
  })

  it("returns a tagged not-found error for a circuit with no companion record", async () => {
    const result = narrow(
      await getCompanionRaceWeather({
        circuitSlug: "no-such-circuit",
        raceDate: "2027-09-01",
        raceId: RACE_ID,
        now: NOW,
        store: weatherStore([]).store
      }),
      "unavailable"
    )
    expect(result.error._tag).toBe("CompanionNotFoundError")
    expect(result.race_date).toBe("2027-09-01")
  })

  it("returns a validation error for a race date it cannot read", async () => {
    for (const raceDate of ["soon", "2027-02-30", "", new Date("nope")]) {
      const result = narrow(
        await getCompanionRaceWeather({
          circuitSlug: SPA,
          raceDate,
          raceId: RACE_ID,
          now: NOW,
          store: weatherStore([]).store
        }),
        "unavailable"
      )
      expect(result.error._tag).toBe("CompanionValidationError")
      expect(result.race_date).toBeNull()
    }
  })

  it("never rejects, whatever the store or circuit lookup does", async () => {
    const hostileCircuit = () => {
      throw new Error("circuit lookup exploded")
    }
    await expect(
      getCompanionRaceWeather({
        circuitSlug: SPA,
        raceDate: "2027-09-01",
        raceId: RACE_ID,
        now: NOW,
        store: weatherStore([]).store,
        getCircuit: hostileCircuit
      })
    ).resolves.toMatchObject({
      kind: "unavailable",
      error: { _tag: "CompanionFeedUnavailableError" }
    })
  })

  it("never shows an unlabelled value: every kind says what it is", async () => {
    const results = await Promise.all([
      getCompanionRaceWeather({
        circuitSlug: SPA,
        raceDate: dayOffset(2),
        raceId: RACE_ID,
        now: NOW,
        store: weatherStore(forecastRows(dayOffset(2), NOW)).store
      }),
      getCompanionRaceWeather({
        circuitSlug: SPA,
        raceDate: "2027-07-25",
        raceId: RACE_ID,
        now: NOW,
        store: weatherStore([]).store
      })
    ])
    for (const result of results) {
      if (result.kind === "forecast") {
        expect(result.source).toBeTruthy()
        expect(result.fetched_at).toBeTruthy()
        expect(typeof result.stale).toBe("boolean")
      } else if (result.kind === "climatology") {
        expect(result.reference_period).toBeTruthy()
        expect(result.label).toMatch(/not a forecast/)
      }
    }
  })
})

describe("getCompanionRaceWeather: default store", () => {
  it("reads through the cached database store when none is given", async () => {
    vi.resetModules()
    const readForecastRows = vi.fn(async () =>
      forecastRows(dayOffset(2), new Date(NOW.getTime() - HOUR))
    )
    vi.doMock("@/lib/companion/live-feeds", () => ({
      cachedWeatherStore: { readForecastRows },
      cachedFxStore: { readRates: vi.fn() }
    }))
    const { getCompanionRaceWeather: read } = await import(
      "@/lib/companion/weather-fx"
    )
    const result = await read({
      circuitSlug: SPA,
      raceDate: dayOffset(2),
      raceId: RACE_ID,
      now: NOW
    })
    expect(result.kind).toBe("forecast")
    expect(readForecastRows).toHaveBeenCalledTimes(1)
    vi.doUnmock("@/lib/companion/live-feeds")
  })
})

// ---------------------------------------------------------------------------
// Exchange rates
// ---------------------------------------------------------------------------

function fxStore(rows: FxRateRow[] | Error): {
  store: FxStore
  read: ReturnType<typeof vi.fn>
} {
  const read = vi.fn(async (ids: string[]) => {
    if (rows instanceof Error) throw rows
    return rows.filter(row => ids.includes(row.id))
  })
  return { store: { readRates: read }, read }
}

function row(id: string, rate: string, ageHours = 9): FxRateRow {
  return { id, rate, fetchedAt: new Date(NOW.getTime() - ageHours * HOUR) }
}

describe("getCompanionExchangeRate", () => {
  it("returns a stored rate with provider, timestamps, stale flag and source link", async () => {
    const { store } = fxStore([row("GBP-JPY", "190.5")])
    const result = await getCompanionExchangeRate({
      baseCurrency: "GBP",
      targetCurrency: "JPY",
      now: NOW,
      store
    })
    expect(result.kind).toBe("rate")
    if (result.kind !== "rate") return
    expect(result).toMatchObject({
      base_currency: "GBP",
      target_currency: "JPY",
      rate: 190.5,
      derivation: "direct",
      via_currency: null,
      provider: FX_SOURCE.name,
      source_url: FX_SOURCE.url,
      fetched_at: "2026-12-24T03:00:00.000Z",
      as_of: "2026-12-24T03:00:00.000Z",
      age_hours: 9,
      stale: false
    })
    expect(result.label).toContain("1 GBP is about 190.50 JPY")
    expect(result.label).toContain("December 24, 2026 at 03:00 UTC")
    expect(result.label).toContain("Your bank or card rate will differ")
  })

  it("accepts lower-case codes and surrounding spaces", async () => {
    const { store } = fxStore([row("USD-EUR", "0.92")])
    const result = await getCompanionExchangeRate({
      baseCurrency: " usd ",
      targetCurrency: "eur",
      now: NOW,
      store
    })
    expect(result.kind).toBe("rate")
  })

  it("inverts the stored pair when asked the other way round", async () => {
    const { store } = fxStore([row("GBP-MXN", "25")])
    const result = await getCompanionExchangeRate({
      baseCurrency: "MXN",
      targetCurrency: "GBP",
      now: NOW,
      store
    })
    expect(result.kind).toBe("rate")
    if (result.kind !== "rate") return
    expect(result.derivation).toBe("inverse")
    expect(result.rate).toBeCloseTo(0.04, 10)
  })

  it("crosses two stored rates and is only as fresh as the older one", async () => {
    const { store } = fxStore([
      row("USD-JPY", "150", 2),
      row("USD-MXN", "20", 30)
    ])
    const result = await getCompanionExchangeRate({
      baseCurrency: "JPY",
      targetCurrency: "MXN",
      now: NOW,
      store
    })
    expect(result.kind).toBe("rate")
    if (result.kind !== "rate") return
    expect(result.derivation).toBe("triangulated")
    expect(result.via_currency).toBe("USD")
    expect(result.rate).toBeCloseTo(20 / 150, 10)
    expect(result.age_hours).toBe(30)
    expect(result.fetched_at).toBe("2026-12-23T06:00:00.000Z")
  })

  it("answers a currency against itself without reading the store", async () => {
    const { store, read } = fxStore([])
    const result = await getCompanionExchangeRate({
      baseCurrency: "EUR",
      targetCurrency: "EUR",
      now: NOW,
      store
    })
    expect(result.kind).toBe("rate")
    if (result.kind === "rate") {
      expect(result.rate).toBe(1)
      expect(result.derivation).toBe("identity")
      expect(result.stale).toBe(false)
    }
    expect(read).not.toHaveBeenCalled()
  })

  it("reads the store once per question, not once per candidate pair", async () => {
    const { store, read } = fxStore([
      row("USD-JPY", "150"),
      row("USD-MXN", "20")
    ])
    await getCompanionExchangeRate({
      baseCurrency: "JPY",
      targetCurrency: "MXN",
      now: NOW,
      store
    })
    expect(read).toHaveBeenCalledTimes(1)
  })

  describe("stale thresholds", () => {
    const at = async (ageHours: number) =>
      getCompanionExchangeRate({
        baseCurrency: "GBP",
        targetCurrency: "EUR",
        now: NOW,
        store: fxStore([row("GBP-EUR", "1.15", ageHours)]).store
      })

    it("is fresh up to and including the threshold", async () => {
      expect(FX_STALE_AFTER_HOURS).toBe(36)
      const result = await at(FX_STALE_AFTER_HOURS)
      expect(result).toMatchObject({ kind: "rate", stale: false })
    })

    it("labels a rate past the threshold as stale with its age", async () => {
      const result = await at(60)
      expect(result.kind).toBe("rate")
      if (result.kind !== "rate") return
      expect(result.stale).toBe(true)
      expect(result.age_hours).toBe(60)
      expect(result.label).toContain("last updated 2 days ago")
      expect(result.label).toContain("may be out of date")
    })

    it("hides a rate older than the usable limit", async () => {
      const result = await at(FX_MAX_USABLE_AGE_HOURS + 1)
      expect(result.kind).toBe("unavailable")
      if (result.kind !== "unavailable") return
      expect(result.error._tag).toBe("CompanionStaleRecordError")
      expect(JSON.stringify(result)).not.toContain("2026-12")
    })

    it("still serves a rate right at the usable limit, flagged stale", async () => {
      const result = await at(FX_MAX_USABLE_AGE_HOURS)
      expect(result).toMatchObject({ kind: "rate", stale: true })
    })
  })

  describe("degradation", () => {
    it("returns unavailable, not a throw, when the database fails", async () => {
      const { store } = fxStore(
        new Error("password authentication failed for user postgres")
      )
      const result = await getCompanionExchangeRate({
        baseCurrency: "GBP",
        targetCurrency: "EUR",
        now: NOW,
        store
      })
      expect(result.kind).toBe("unavailable")
      if (result.kind !== "unavailable") return
      expect(result.error._tag).toBe("CompanionFeedUnavailableError")
      expect(JSON.stringify(result)).not.toContain("password")
      expect(console.error).toHaveBeenCalled()
    })

    it("returns unavailable when no pair connects the two currencies", async () => {
      const result = await getCompanionExchangeRate({
        baseCurrency: "GBP",
        targetCurrency: "EUR",
        now: NOW,
        store: fxStore([]).store
      })
      expect(result).toMatchObject({
        kind: "unavailable",
        error: { _tag: "CompanionFeedUnavailableError" }
      })
    })

    it("ignores stored rows that are not positive numbers", async () => {
      const { store } = fxStore([
        row("GBP-EUR", "0"),
        row("EUR-GBP", "not-a-number")
      ])
      const result = await getCompanionExchangeRate({
        baseCurrency: "GBP",
        targetCurrency: "EUR",
        now: NOW,
        store
      })
      expect(result.kind).toBe("unavailable")
    })

    it("reports an unsupported currency without touching the store", async () => {
      const { store, read } = fxStore([])
      for (const [baseCurrency, targetCurrency] of [
        ["GBP", "XYZ"],
        ["BTC", "EUR"],
        ["", "EUR"]
      ]) {
        const result = await getCompanionExchangeRate({
          baseCurrency,
          targetCurrency,
          now: NOW,
          store
        })
        expect(result.kind).toBe("unavailable")
        if (result.kind === "unavailable") {
          expect(result.error._tag).toBe("CompanionNotFoundError")
          expect(result.error.humanMessage).toContain("currency")
        }
      }
      expect(read).not.toHaveBeenCalled()
    })

    it("keeps hostile input out of the payload", async () => {
      const result = await getCompanionExchangeRate({
        baseCurrency: "<script>alert(1)</script>".repeat(10),
        targetCurrency: "EUR",
        now: NOW,
        store: fxStore([]).store
      })
      expect(result.kind).toBe("unavailable")
      expect(JSON.stringify(result).length).toBeLessThan(600)
    })
  })

  describe("default store", () => {
    it("reads through the cached database store when none is given", async () => {
      vi.resetModules()
      const readRates = vi.fn(async () => [row("GBP-EUR", "1.15")])
      vi.doMock("@/lib/companion/live-feeds", () => ({
        cachedWeatherStore: { readForecastRows: vi.fn() },
        cachedFxStore: { readRates }
      }))
      const { getCompanionExchangeRate: read } = await import(
        "@/lib/companion/weather-fx"
      )
      const result = await read({
        baseCurrency: "GBP",
        targetCurrency: "EUR",
        now: NOW
      })
      expect(result.kind).toBe("rate")
      expect(readRates).toHaveBeenCalledTimes(1)
      vi.doUnmock("@/lib/companion/live-feeds")
    })
  })
})

// ---------------------------------------------------------------------------
// Strict boundary validation
// ---------------------------------------------------------------------------

describe("strict payload schemas", () => {
  async function samples() {
    const raceDay = dayOffset(2)
    const forecast = await getCompanionRaceWeather({
      circuitSlug: SPA,
      raceDate: raceDay,
      raceId: RACE_ID,
      now: NOW,
      store: weatherStore(forecastRows(raceDay, NOW)).store
    })
    const climatology = await getCompanionRaceWeather({
      circuitSlug: SPA,
      raceDate: "2027-07-25",
      raceId: RACE_ID,
      now: NOW,
      store: weatherStore([]).store
    })
    const unavailable = await getCompanionRaceWeather({
      circuitSlug: "nowhere",
      raceDate: "2027-07-25",
      raceId: RACE_ID,
      now: NOW,
      store: weatherStore([]).store
    })
    const rate = await getCompanionExchangeRate({
      baseCurrency: "GBP",
      targetCurrency: "EUR",
      now: NOW,
      store: fxStore([row("GBP-EUR", "1.15")]).store
    })
    const fxUnavailable = await getCompanionExchangeRate({
      baseCurrency: "GBP",
      targetCurrency: "ZZZ",
      now: NOW,
      store: fxStore([]).store
    })
    return { forecast, climatology, unavailable, rate, fxUnavailable }
  }

  it("accepts what the readers return", async () => {
    const all = await samples()
    expect(companionWeatherSchema.safeParse(all.forecast).success).toBe(true)
    expect(companionWeatherSchema.safeParse(all.climatology).success).toBe(true)
    expect(companionWeatherSchema.safeParse(all.unavailable).success).toBe(true)
    expect(companionExchangeRateSchema.safeParse(all.rate).success).toBe(true)
    expect(
      companionExchangeRateSchema.safeParse(all.fxUnavailable).success
    ).toBe(true)
    // JSON-safe: nothing but plain data crosses to a page or a tool.
    for (const value of Object.values(all)) {
      expect(JSON.parse(JSON.stringify(value))).toEqual(value)
    }
  })

  it("rejects an unknown key on every variant and on nested records", async () => {
    const all = await samples()
    const cases: Array<
      [string, { safeParse: (v: unknown) => { success: boolean } }, unknown]
    > = [
      ["forecast", forecastWeatherSchema, all.forecast],
      ["climatology", climatologyWeatherSchema, all.climatology],
      ["unavailable weather", unavailableWeatherSchema, all.unavailable],
      ["rate", fxRateSchema, all.rate],
      ["unavailable fx", unavailableFxSchema, all.fxUnavailable]
    ]
    for (const [name, schema, sample] of cases) {
      expect(schema.safeParse(sample).success, name).toBe(true)
      expect(
        schema.safeParse({ ...(sample as object), extra: 1 }).success,
        `${name}: top-level extra key`
      ).toBe(false)
    }
    const forecast = all.forecast as Extract<
      CompanionWeather,
      { kind: "forecast" }
    >
    expect(
      forecastWeatherSchema.safeParse({
        ...forecast,
        days: [{ ...forecast.days[0], wind_kph: 20 }]
      }).success
    ).toBe(false)
    const unavailable = all.unavailable as Extract<
      CompanionWeather,
      { kind: "unavailable" }
    >
    // The internal `detail` string must never ride along on an error.
    expect(
      unavailableWeatherSchema.safeParse({
        ...unavailable,
        error: { ...unavailable.error, detail: "stack trace" }
      }).success
    ).toBe(false)
  })

  it("rejects values that would mislabel a payload", async () => {
    const all = await samples()
    const forecast = all.forecast as Extract<
      CompanionWeather,
      { kind: "forecast" }
    >
    const climatology = all.climatology as Extract<
      CompanionWeather,
      { kind: "climatology" }
    >
    const rate = all.rate as Extract<
      Awaited<ReturnType<typeof getCompanionExchangeRate>>,
      { kind: "rate" }
    >

    // Climatology can never claim to be a forecast.
    expect(
      climatologyWeatherSchema.safeParse({ ...climatology, is_forecast: true })
        .success
    ).toBe(false)
    expect(
      forecastWeatherSchema.safeParse({ ...forecast, is_forecast: false })
        .success
    ).toBe(false)
    // A forecast further out than the window is not allowed to exist.
    expect(
      forecastWeatherSchema.safeParse({
        ...forecast,
        days_until_race: FORECAST_WINDOW_DAYS + 1
      }).success
    ).toBe(false)
    // Timestamps must be real ISO instants.
    for (const bad of ["yesterday", "2026-12-24", "2026-13-40T00:00:00.000Z"]) {
      expect(
        forecastWeatherSchema.safeParse({ ...forecast, fetched_at: bad })
          .success
      ).toBe(false)
      expect(fxRateSchema.safeParse({ ...rate, fetched_at: bad }).success).toBe(
        false
      )
    }
    // Rates are finite and positive; currencies are ISO-shaped.
    for (const badRate of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(fxRateSchema.safeParse({ ...rate, rate: badRate }).success).toBe(
        false
      )
    }
    expect(
      fxRateSchema.safeParse({ ...rate, base_currency: "gbp" }).success
    ).toBe(false)
    // A provider and source link are required on every rate.
    const { provider: _provider, ...withoutProvider } = rate
    expect(fxRateSchema.safeParse(withoutProvider).success).toBe(false)
    // The error tag must be one of the tagged companion errors.
    expect(
      unavailableFxSchema.safeParse({
        kind: "unavailable",
        base_currency: "GBP",
        target_currency: "EUR",
        error: { _tag: "Error", humanMessage: "x", nextAction: "y" }
      }).success
    ).toBe(false)
    for (const tag of COMPANION_ERROR_TAGS) {
      expect(
        unavailableFxSchema.safeParse({
          kind: "unavailable",
          base_currency: "GBP",
          target_currency: "EUR",
          error: { _tag: tag, humanMessage: "x", nextAction: "y" }
        }).success
      ).toBe(true)
    }
    expect(forecastFallbackReasonSchema.options).toContain("forecast_too_old")
  })
})

describe("public copy", () => {
  it("uses British English and month-first dates, with no internal names", async () => {
    const raceDay = dayOffset(2)
    const texts: string[] = []
    const weather = await Promise.all([
      getCompanionRaceWeather({
        circuitSlug: SPA,
        raceDate: raceDay,
        raceId: RACE_ID,
        now: NOW,
        store: weatherStore(
          forecastRows(raceDay, new Date(NOW.getTime() - 50 * HOUR))
        ).store
      }),
      getCompanionRaceWeather({
        circuitSlug: SPA,
        raceDate: "2027-07-25",
        raceId: RACE_ID,
        now: NOW,
        store: weatherStore([]).store
      }),
      getCompanionRaceWeather({
        circuitSlug: "nowhere",
        raceDate: "2027-07-25",
        raceId: RACE_ID,
        now: NOW,
        store: weatherStore([]).store
      })
    ])
    for (const result of weather) {
      if (result.kind === "unavailable") {
        texts.push(result.error.humanMessage, result.error.nextAction)
      } else texts.push(result.label)
    }
    const fx = await getCompanionExchangeRate({
      baseCurrency: "GBP",
      targetCurrency: "EUR",
      now: NOW,
      store: fxStore([row("GBP-EUR", "1.15", 80)]).store
    })
    if (fx.kind === "rate") texts.push(fx.label)

    for (const text of texts) {
      expect(text).not.toMatch(
        /\b(agent|bot|claude|gpt|openai|audit|workspace)\b/i
      )
      expect(text).not.toMatch(/\/workspace|\/home\//)
      expect(text).not.toMatch(/\b(color|center|favorite|meter)\b/i)
      // No day-first dates such as "24 December".
      expect(text).not.toMatch(
        /\b\d{1,2} (January|February|March|April|May|June|July|August|September|October|November|December)\b/
      )
    }
  })
})
