import { SUPPORTED_CURRENCIES } from "@/config/currencies"
import {
  COMPANION_TRAVELLER_BASE_CURRENCIES,
  getCompanionFxCurrencyCodes
} from "@/lib/companion/fx-currencies"

/**
 * Which currency pairs the daily exchange-rate cron stores, and how it turns
 * the provider's per-base documents into rows.
 *
 * One document per base currency lists that base against every other
 * currency, so the cost of the refresh is the number of bases, not pairs.
 *
 * - Bases: the currencies the ticket pages already offer (USD, EUR, GBP, AUD,
 *   CAD). These include the three traveller base currencies.
 * - Targets: every base, plus every race-hosting currency.
 *
 * A race-hosting currency is therefore stored as a target against every base.
 * The reader inverts a stored pair when a visitor asks the other way round, and
 * crosses two stored pairs for race-hosting to race-hosting questions.
 */

export type FxPair = { fromCurrency: string; toCurrency: string }

export type FxRefreshPlan = {
  bases: string[]
  targets: string[]
  pairs: FxPair[]
}

export function buildFxRefreshPlan(): FxRefreshPlan {
  const bases = [
    ...new Set([
      ...SUPPORTED_CURRENCIES.map(currency => currency.code),
      ...COMPANION_TRAVELLER_BASE_CURRENCIES
    ])
  ].sort()
  const targets = [
    ...new Set([...bases, ...getCompanionFxCurrencyCodes()])
  ].sort()
  const pairs = bases.flatMap(fromCurrency =>
    targets
      .filter(toCurrency => toCurrency !== fromCurrency)
      .map(toCurrency => ({ fromCurrency, toCurrency }))
  )
  return { bases, targets, pairs }
}

export type FxRate = FxPair & { rate: string }

export type FxCollectResult = {
  rates: FxRate[]
  /** Bases whose document could not be fetched or read. */
  failedBases: Array<{ base: string; reason: string }>
  /** Pairs the provider's document did not carry a usable rate for. */
  missingPairs: FxPair[]
}

function usableRate(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : null
}

/**
 * Fetch one document per base and keep every usable rate. A base that fails
 * does not stop the others: its pairs keep their last good rate and are
 * reported in `failedBases`, so one flaky document never blanks the table or
 * makes a fresh rate look old.
 */
export async function collectFxRates(
  plan: FxRefreshPlan,
  fetchDocument: (currency: string) => Promise<Record<string, unknown>>
): Promise<FxCollectResult> {
  const result: FxCollectResult = {
    rates: [],
    failedBases: [],
    missingPairs: []
  }

  for (const base of plan.bases) {
    let table: Record<string, unknown>
    try {
      const document = await fetchDocument(base)
      const candidate = document[base.toLowerCase()]
      if (!candidate || typeof candidate !== "object") {
        throw new Error(`Invalid response format for ${base}`)
      }
      table = candidate as Record<string, unknown>
    } catch (error) {
      result.failedBases.push({
        base,
        reason: error instanceof Error ? error.message : "Unknown error"
      })
      continue
    }

    for (const pair of plan.pairs.filter(p => p.fromCurrency === base)) {
      const rate = usableRate(table[pair.toCurrency.toLowerCase()])
      if (rate === null) {
        result.missingPairs.push(pair)
        continue
      }
      result.rates.push({ ...pair, rate: rate.toString() })
    }
  }

  return result
}
