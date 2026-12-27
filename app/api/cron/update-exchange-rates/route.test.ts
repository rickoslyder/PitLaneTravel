import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { getCompanionFxCurrencyCodes } from "@/lib/companion/fx-currencies"
import { buildFxRefreshPlan } from "@/lib/cron/fx-refresh"
import { createFakeDb } from "@/tests/support/fake-db"

const SECRET = "test-cron-secret"

type RateInput = { fromCurrency: string; toCurrency: string }

const upsertCurrencyRate = vi.fn(
  async (_database: unknown, _input: RateInput): Promise<void> => undefined
)
const markCurrencyFetchFailure = vi.fn(
  async (_database: unknown, _base: string, _message: string): Promise<void> =>
    undefined
)
const fetchCurrencyDocument = vi.fn()

async function callRoute() {
  vi.resetModules()
  const fake = createFakeDb()
  vi.doMock("@/db/db", () => ({ db: fake.db }))
  vi.doMock("@/lib/cron/currency-rates", () => ({
    fetchCurrencyDocument,
    upsertCurrencyRate,
    markCurrencyFetchFailure
  }))
  const { GET } = await import("./route")
  const response = await GET(
    new Request("https://example.test/api/cron/update-exchange-rates", {
      headers: { authorization: `Bearer ${SECRET}` }
    })
  )
  return { response, body: await response.json() }
}

function fullDocument(base: string) {
  return {
    date: "2026-12-24",
    [base.toLowerCase()]: Object.fromEntries(
      getCompanionFxCurrencyCodes().map(code => [code.toLowerCase(), 1.5])
    )
  }
}

beforeEach(() => {
  vi.stubEnv("CRON_SECRET", SECRET)
  vi.spyOn(console, "error").mockImplementation(() => undefined)
  upsertCurrencyRate.mockClear()
  markCurrencyFetchFailure.mockClear()
  fetchCurrencyDocument.mockReset()
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe("GET /api/cron/update-exchange-rates", () => {
  it("rejects a request without the cron secret", async () => {
    vi.resetModules()
    vi.doMock("@/db/db", () => ({ db: createFakeDb().db }))
    const { GET } = await import("./route")
    const response = await GET(new Request("https://example.test/x"))
    expect(response.status).toBe(401)
  })

  it("stores every planned pair, including every race-hosting currency", async () => {
    fetchCurrencyDocument.mockImplementation(async (base: string) =>
      fullDocument(base)
    )
    const plan = buildFxRefreshPlan()
    const { response, body } = await callRoute()

    expect(response.status).toBe(200)
    expect(body.updated).toBe(plan.pairs.length)
    expect(body.failedBases).toEqual([])
    expect(fetchCurrencyDocument).toHaveBeenCalledTimes(plan.bases.length)
    const stored = new Set(
      upsertCurrencyRate.mock.calls.map(
        ([, input]) => `${input.fromCurrency}-${input.toCurrency}`
      )
    )
    for (const code of getCompanionFxCurrencyCodes()) {
      if (code !== "GBP") expect(stored.has(`GBP-${code}`)).toBe(true)
    }
    expect(markCurrencyFetchFailure).not.toHaveBeenCalled()
  })

  it("keeps the other bases and the old rates when one base fails, and says so", async () => {
    fetchCurrencyDocument.mockImplementation(async (base: string) => {
      if (base === "EUR") throw new Error("Failed to fetch rates for EUR: 503")
      return fullDocument(base)
    })
    const plan = buildFxRefreshPlan()
    const { response, body } = await callRoute()

    // A non-2xx status makes the partial failure visible to cron monitoring.
    expect(response.status).toBe(500)
    expect(body.failedBases).toEqual(["EUR"])
    expect(body.updated).toBe(
      plan.pairs.filter(p => p.fromCurrency !== "EUR").length
    )
    const writtenBases = new Set(
      upsertCurrencyRate.mock.calls.map(([, input]) => input.fromCurrency)
    )
    expect(writtenBases.has("EUR")).toBe(false)
    expect(writtenBases.has("GBP")).toBe(true)
    expect(markCurrencyFetchFailure).toHaveBeenCalledTimes(1)
    expect(markCurrencyFetchFailure).toHaveBeenCalledWith(
      expect.anything(),
      "EUR",
      "Failed to fetch rates for EUR: 503"
    )
  })
})
