import { z } from "zod"
import { API_BASE_PATH } from "@/lib/api/v1/constants"
import type { EndpointDef } from "@/lib/api/v1/endpoint"
import { exchangeRateDataSchema } from "@/lib/api/v1/schemas"
import { unavailableError } from "@/lib/api/v1/unavailable"
import { getCompanionFxCurrencyCodes } from "@/lib/companion/fx-currencies"
import {
  getCompanionExchangeRate,
  type FxStore
} from "@/lib/companion/weather-fx"

const currencySchema = z.enum(
  getCompanionFxCurrencyCodes() as [string, ...string[]]
)

const exchangeQuerySchema = z
  .object({
    base: currencySchema.describe("ISO 4217 code to convert from, upper case."),
    target: currencySchema.describe("ISO 4217 code to convert to, upper case.")
  })
  .strict()

export const getExchangeRate: EndpointDef<
  z.ZodObject<Record<string, never>, "strict">,
  typeof exchangeQuerySchema,
  typeof exchangeRateDataSchema
> = {
  operationId: "getExchangeRate",
  path: `${API_BASE_PATH}/exchange-rate`,
  summary: "Exchange rate between two currencies",
  description:
    "The latest stored rate, with provider, fetch time and a stale flag. Covers the currencies of race host countries plus GBP, USD and EUR. It is a reference rate; a bank or card rate will differ.",
  tags: ["Money"],
  pathParams: z.object({}).strict(),
  query: exchangeQuerySchema,
  data: exchangeRateDataSchema,
  example: { params: {}, query: { base: "GBP", target: "EUR" } },
  errors: ["feed_unavailable"],
  async run({ query, now, deps }) {
    // Deferred so that an identity pair never opens a database connection.
    const store: FxStore = {
      readRates: async ids => (await deps.getFxStore()).readRates(ids)
    }
    const rate = await getCompanionExchangeRate({
      baseCurrency: query.base,
      targetCurrency: query.target,
      now,
      store
    })
    if (rate.kind === "unavailable") throw unavailableError(rate.error)
    return {
      data: rate,
      provenance: {
        kind: "live_feed",
        provider: rate.provider,
        source_url: rate.source_url,
        fetched_at: rate.fetched_at,
        as_of: rate.as_of,
        age_hours: rate.age_hours,
        stale: rate.stale,
        stale_after_hours: rate.stale_after_hours
      }
    }
  }
}
