import "server-only"
import { and, asc, eq, gte, inArray, lte } from "drizzle-orm"
import { db } from "@/db/db"
import { raceWeatherTable } from "@/db/schema"
import { currencyRatesTable } from "@/db/schema/currency-rates-schema"
import type {
  ForecastRow,
  FxRateRow,
  FxStore,
  WeatherStore
} from "@/lib/companion/weather-fx"
import { cachedPublicRead, PUBLIC_CACHE_TAGS } from "@/lib/public-cache"

/**
 * Database-backed, cached stores for the companion weather and exchange-rate
 * readers. Read only: the crons own every write, and nothing here touches a
 * migration.
 *
 * The cache holds **rows with their own timestamps**. Age and the `stale` flag
 * are worked out by the readers at request time, so a row that went stale after
 * it was cached is labelled stale and never served as fresh. A failed read
 * throws inside the cached function, so it is never stored; the reader turns
 * the throw into a labelled `unavailable` result.
 */

export const FORECAST_CACHE_REVALIDATE_SECONDS = 900
export const FX_CACHE_REVALIDATE_SECONDS = 3600

const readForecastRows = cachedPublicRead(
  async (
    raceId: string,
    fromIso: string,
    toIso: string
  ): Promise<ForecastRow[]> => {
    const rows = await db
      .select({
        date: raceWeatherTable.date,
        tempMax: raceWeatherTable.tempMax,
        tempMin: raceWeatherTable.tempMin,
        precip: raceWeatherTable.precip,
        precipProb: raceWeatherTable.precipProb,
        conditions: raceWeatherTable.conditions,
        updatedAt: raceWeatherTable.updatedAt
      })
      .from(raceWeatherTable)
      .where(
        and(
          eq(raceWeatherTable.raceId, raceId),
          eq(raceWeatherTable.unitGroup, "metric"),
          gte(raceWeatherTable.date, new Date(fromIso)),
          lte(raceWeatherTable.date, new Date(toIso))
        )
      )
      .orderBy(asc(raceWeatherTable.date))
    return rows
  },
  ["companion-live-feeds", "forecast-rows"],
  {
    tags: [PUBLIC_CACHE_TAGS.companionLiveFeeds],
    revalidate: FORECAST_CACHE_REVALIDATE_SECONDS
  }
)

const readFxRates = cachedPublicRead(
  async (idsKey: string): Promise<FxRateRow[]> => {
    const rows = await db
      .select({
        id: currencyRatesTable.id,
        rate: currencyRatesTable.rate,
        fetchedAt: currencyRatesTable.lastFetchSuccess
      })
      .from(currencyRatesTable)
      .where(
        and(
          inArray(currencyRatesTable.id, idsKey.split(",")),
          eq(currencyRatesTable.isActive, true)
        )
      )
    return rows
  },
  ["companion-live-feeds", "fx-rates"],
  {
    tags: [PUBLIC_CACHE_TAGS.companionLiveFeeds],
    revalidate: FX_CACHE_REVALIDATE_SECONDS
  }
)

export const cachedWeatherStore: WeatherStore = {
  readForecastRows: ({ raceId, from, to }) =>
    readForecastRows(raceId, from.toISOString(), to.toISOString())
}

export const cachedFxStore: FxStore = {
  // Sorted so the same question always hits the same cache entry.
  readRates: ids => readFxRates([...new Set(ids)].sort().join(","))
}
