import { describe, expect, it } from "vitest"
import { RACE_HOSTING_COUNTRY_CODES } from "@/data/companion/circuit-countries"
import { SUPPORTED_CURRENCIES } from "@/config/currencies"
import {
  COMPANION_TRAVELLER_BASE_CURRENCIES,
  getCompanionFxCurrencyCodes,
  getRaceHostingCurrencies,
  isCompanionFxCurrency
} from "@/lib/companion/fx-currencies"
import { getCompanionDataset } from "@/lib/companion/loader"
import {
  getCompanionExchangeRate,
  type FxRateRow,
  type FxStore
} from "@/lib/companion/weather-fx"
import { buildFxRefreshPlan, collectFxRates } from "@/lib/cron/fx-refresh"

/**
 * The 22 currencies behind the 30 race-hosting countries. Written out so that a
 * new host country, or a changed currency, fails here and gets a deliberate
 * decision rather than a silent change to what the cron fetches.
 */
const EXPECTED_RACE_HOSTING_CURRENCIES = [
  "AED",
  "ARS",
  "AUD",
  "AZN",
  "BHD",
  "BRL",
  "CAD",
  "CNY",
  "CZK",
  "EUR",
  "GBP",
  "HUF",
  "IDR",
  "JPY",
  "MXN",
  "MYR",
  "QAR",
  "SAR",
  "SGD",
  "THB",
  "TRY",
  "USD"
]

const NOW = new Date("2026-12-24T12:00:00.000Z")

describe("race-hosting currencies", () => {
  it("maps every one of the 30 race-hosting countries to a supported ISO 4217 currency", () => {
    expect(RACE_HOSTING_COUNTRY_CODES).toHaveLength(30)
    const { countries } = getCompanionDataset()
    for (const code of RACE_HOSTING_COUNTRY_CODES) {
      const country = countries.find(c => c.code === code)
      expect(country, `country ${code} has no record`).toBeDefined()
      expect(country?.currency.code).toMatch(/^[A-Z]{3}$/)
      expect(
        isCompanionFxCurrency(country!.currency.code),
        `${code} uses ${country?.currency.code}, which the exchange-rate feed does not cover`
      ).toBe(true)
    }
  })

  it("derives exactly the expected currency set, sorted and without duplicates", () => {
    const derived = getRaceHostingCurrencies().map(c => c.code)
    expect(derived).toEqual(EXPECTED_RACE_HOSTING_CURRENCIES)
    expect(new Set(derived).size).toBe(derived.length)
  })

  it("carries a name and symbol for every currency", () => {
    for (const currency of getRaceHostingCurrencies()) {
      expect(currency.name.length).toBeGreaterThan(0)
      expect(currency.symbol.length).toBeGreaterThan(0)
    }
  })

  it("always includes the traveller base currencies GBP, USD and EUR", () => {
    expect([...COMPANION_TRAVELLER_BASE_CURRENCIES].sort()).toEqual([
      "EUR",
      "GBP",
      "USD"
    ])
    for (const code of COMPANION_TRAVELLER_BASE_CURRENCIES) {
      expect(getCompanionFxCurrencyCodes()).toContain(code)
    }
  })

  it("rejects codes the feed does not cover", () => {
    for (const code of ["XYZ", "gbp", "", "POUND", "BTC"]) {
      expect(isCompanionFxCurrency(code)).toBe(false)
    }
  })
})

describe("exchange-rate refresh plan", () => {
  const plan = buildFxRefreshPlan()

  it("fetches a document for the ticket-page currencies and the traveller bases", () => {
    for (const currency of SUPPORTED_CURRENCIES) {
      expect(plan.bases).toContain(currency.code)
    }
    for (const code of COMPANION_TRAVELLER_BASE_CURRENCIES) {
      expect(plan.bases).toContain(code)
    }
  })

  it("stores every race-hosting currency against every base", () => {
    const stored = new Set(
      plan.pairs.map(p => `${p.fromCurrency}-${p.toCurrency}`)
    )
    for (const base of plan.bases) {
      for (const currency of getRaceHostingCurrencies()) {
        if (currency.code === base) continue
        expect(stored.has(`${base}-${currency.code}`)).toBe(true)
      }
    }
  })

  it("keeps every pair the ticket pages already use", () => {
    const stored = new Set(
      plan.pairs.map(p => `${p.fromCurrency}-${p.toCurrency}`)
    )
    for (const from of SUPPORTED_CURRENCIES) {
      for (const to of SUPPORTED_CURRENCIES) {
        if (from.code === to.code) continue
        expect(stored.has(`${from.code}-${to.code}`)).toBe(true)
      }
    }
  })

  it("has no self pairs and no duplicates", () => {
    const ids = plan.pairs.map(p => `${p.fromCurrency}-${p.toCurrency}`)
    expect(new Set(ids).size).toBe(ids.length)
    for (const pair of plan.pairs) {
      expect(pair.fromCurrency).not.toBe(pair.toCurrency)
    }
  })
})

/** A store holding exactly what the cron would have written. */
async function storeFromCron(fetchedAt: Date): Promise<FxStore> {
  const plan = buildFxRefreshPlan()
  const allCodes = getCompanionFxCurrencyCodes()
  const { rates } = await collectFxRates(plan, async base => ({
    date: "2026-12-24",
    [base.toLowerCase()]: Object.fromEntries(
      allCodes.map((code, index) => [
        code.toLowerCase(),
        1 + index * 0.37 + base.length
      ])
    )
  }))
  const rows = new Map<string, FxRateRow>(
    rates.map(r => [
      `${r.fromCurrency}-${r.toCurrency}`,
      { id: `${r.fromCurrency}-${r.toCurrency}`, rate: r.rate, fetchedAt }
    ])
  )
  return {
    readRates: async ids =>
      ids.flatMap(id => (rows.has(id) ? [rows.get(id)!] : []))
  }
}

describe("exchange-rate reader over a freshly refreshed table", () => {
  it("answers every race-hosting currency from GBP, USD and EUR, both ways round", async () => {
    const store = await storeFromCron(new Date("2026-12-24T03:00:00.000Z"))
    const { countries } = getCompanionDataset()
    for (const code of RACE_HOSTING_COUNTRY_CODES) {
      const currency = countries.find(c => c.code === code)!.currency.code
      for (const traveller of COMPANION_TRAVELLER_BASE_CURRENCIES) {
        for (const [baseCurrency, targetCurrency] of [
          [traveller, currency],
          [currency, traveller]
        ]) {
          const result = await getCompanionExchangeRate({
            baseCurrency,
            targetCurrency,
            now: NOW,
            store
          })
          expect(
            result.kind,
            `${baseCurrency} to ${targetCurrency} (${code})`
          ).toBe("rate")
          if (result.kind === "rate") {
            expect(result.rate).toBeGreaterThan(0)
            expect(result.stale).toBe(false)
            expect(result.provider).toBeTruthy()
            expect(result.source_url).toMatch(/^https:\/\//)
            if (baseCurrency === targetCurrency) {
              // One unit of a currency is one unit of itself, exactly.
              expect(result.derivation).toBe("identity")
              expect(result.rate).toBe(1)
            } else {
              expect(result.fetched_at).toBe("2026-12-24T03:00:00.000Z")
            }
          }
        }
      }
    }
  })

  it("answers between two race-hosting currencies by crossing two stored rates", async () => {
    const store = await storeFromCron(new Date("2026-12-24T03:00:00.000Z"))
    const result = await getCompanionExchangeRate({
      baseCurrency: "JPY",
      targetCurrency: "MXN",
      now: NOW,
      store
    })
    expect(result.kind).toBe("rate")
    if (result.kind === "rate") {
      expect(result.derivation).toBe("triangulated")
      expect(result.via_currency).toBe("USD")
    }
  })
})
