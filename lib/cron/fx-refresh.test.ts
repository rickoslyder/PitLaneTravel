import { describe, expect, it, vi } from "vitest"
import { markCurrencyFetchFailure } from "@/lib/cron/currency-rates"
import { buildFxRefreshPlan, collectFxRates } from "@/lib/cron/fx-refresh"
import { createFakeDb } from "@/tests/support/fake-db"

const plan = {
  bases: ["GBP", "USD"],
  targets: ["EUR", "GBP", "JPY", "USD"],
  pairs: [
    { fromCurrency: "GBP", toCurrency: "EUR" },
    { fromCurrency: "GBP", toCurrency: "JPY" },
    { fromCurrency: "GBP", toCurrency: "USD" },
    { fromCurrency: "USD", toCurrency: "EUR" },
    { fromCurrency: "USD", toCurrency: "GBP" },
    { fromCurrency: "USD", toCurrency: "JPY" }
  ]
}

describe("collectFxRates", () => {
  it("keeps every usable rate for every base", async () => {
    const result = await collectFxRates(plan, async base => ({
      date: "2026-12-24",
      [base.toLowerCase()]: { eur: 1.2, gbp: 0.8, jpy: 190.5, usd: 1.27 }
    }))
    expect(result.failedBases).toEqual([])
    expect(result.missingPairs).toEqual([])
    expect(result.rates).toHaveLength(6)
    expect(result.rates).toContainEqual({
      fromCurrency: "GBP",
      toCurrency: "JPY",
      rate: "190.5"
    })
  })

  it("carries on when one base fails, and reports it", async () => {
    const result = await collectFxRates(plan, async base => {
      if (base === "GBP") throw new Error("Failed to fetch rates for GBP: 503")
      return { usd: { eur: 0.9, gbp: 0.8, jpy: 150 } }
    })
    expect(result.failedBases).toEqual([
      { base: "GBP", reason: "Failed to fetch rates for GBP: 503" }
    ])
    expect(result.rates.map(r => r.fromCurrency)).toEqual(["USD", "USD", "USD"])
  })

  it("treats a document without the base table as a failed base", async () => {
    const result = await collectFxRates(plan, async () => ({ date: "x" }))
    expect(result.rates).toEqual([])
    expect(result.failedBases.map(f => f.base)).toEqual(["GBP", "USD"])
    expect(result.failedBases[0].reason).toContain("Invalid response format")
  })

  it("skips zero, negative, non-numeric and missing rates and names them", async () => {
    const result = await collectFxRates(
      { ...plan, bases: ["GBP"], pairs: plan.pairs.slice(0, 3) },
      async () => ({
        gbp: { eur: 0, jpy: "abc", usd: Number.NaN }
      })
    )
    expect(result.rates).toEqual([])
    expect(result.missingPairs).toHaveLength(3)
  })

  it("runs against the real plan without touching the network", async () => {
    const real = buildFxRefreshPlan()
    const fetchDocument = vi.fn(async (base: string) => ({
      [base.toLowerCase()]: {}
    }))
    const result = await collectFxRates(real, fetchDocument)
    expect(fetchDocument).toHaveBeenCalledTimes(real.bases.length)
    expect(result.missingPairs).toHaveLength(real.pairs.length)
  })
})

describe("markCurrencyFetchFailure", () => {
  it("records only the error text, leaving the last good timestamps alone", async () => {
    const fake = createFakeDb()
    await markCurrencyFetchFailure(
      fake.db as never,
      "GBP",
      "Failed to fetch rates for GBP"
    )
    expect(fake.payload(0)).toEqual({
      lastFetchError: "Failed to fetch rates for GBP"
    })
    const written = JSON.stringify(fake.payload(0))
    expect(written).not.toContain("lastUpdated")
    expect(written).not.toContain("lastFetchSuccess")
  })
})
