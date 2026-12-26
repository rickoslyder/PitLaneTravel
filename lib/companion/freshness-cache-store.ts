import { and, count, eq, isNotNull, max } from "drizzle-orm"
import { db } from "@/db/db"
import { raceWeatherTable } from "@/db/schema"
import { currencyRatesTable } from "@/db/schema/currency-rates-schema"
import type {
  FreshnessCacheSnapshot,
  FreshnessCacheStore
} from "@/lib/companion/freshness-checks"

function toDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null
  const parsed = value instanceof Date ? value : new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function toCount(value: number | string | null | undefined): number {
  const parsed = Number(value ?? 0)
  return Number.isFinite(parsed) ? parsed : 0
}

/**
 * Read-only cache health for the two machine-written feeds. Never writes,
 * never caches, and lets errors propagate so the report can degrade to
 * "unknown".
 */
export async function readFreshnessCacheHealth(): Promise<FreshnessCacheSnapshot> {
  const [weatherSummary] = await db
    .select({
      lastSuccessAt: max(raceWeatherTable.updatedAt),
      rowCount: count()
    })
    .from(raceWeatherTable)

  const [fxSummary] = await db
    .select({
      lastSuccessAt: max(currencyRatesTable.lastFetchSuccess),
      rowCount: count()
    })
    .from(currencyRatesTable)
    .where(eq(currencyRatesTable.isActive, true))

  const failedRows = await db
    .select({
      id: currencyRatesTable.id,
      lastFetchError: currencyRatesTable.lastFetchError,
      lastFetchSuccess: currencyRatesTable.lastFetchSuccess
    })
    .from(currencyRatesTable)
    .where(
      and(
        eq(currencyRatesTable.isActive, true),
        isNotNull(currencyRatesTable.lastFetchError)
      )
    )

  return {
    weather: {
      lastSuccessAt: toDate(weatherSummary?.lastSuccessAt),
      rowCount: toCount(weatherSummary?.rowCount)
    },
    exchangeRates: {
      lastSuccessAt: toDate(fxSummary?.lastSuccessAt),
      rowCount: toCount(fxSummary?.rowCount),
      failedRows: failedRows
        .filter(row => row.lastFetchError)
        .map(row => ({
          id: row.id,
          lastFetchError: row.lastFetchError ?? "",
          lastSuccessAt: toDate(row.lastFetchSuccess)
        }))
    }
  }
}

export const databaseFreshnessCacheStore: FreshnessCacheStore = {
  readCacheHealth: readFreshnessCacheHealth
}
