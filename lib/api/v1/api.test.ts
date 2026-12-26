import { readFileSync } from "node:fs"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { ApiDeps, AnyEndpoint } from "@/lib/api/v1/endpoint"
import { apiErrorBodySchema } from "@/lib/api/v1/errors"
import {
  createGetHandler,
  methodNotAllowed,
  unknownEndpoint
} from "@/lib/api/v1/handler"
import { mintApiKey } from "@/lib/api/v1/keys"
import { buildOpenApiDocument } from "@/lib/api/v1/openapi"
import { createApiRateLimiters } from "@/lib/api/v1/rate-policy"
import { API_ENDPOINTS } from "@/lib/api/v1/registry"
import { checkJsonSchema } from "@/lib/api/v1/test-support/check-json-schema"
import {
  NOW,
  RACE,
  TEST_SECRET,
  testDeps
} from "@/lib/api/v1/test-support/fixtures"
import type { JsonSchema } from "@/lib/api/v1/zod-json-schema"
import { getCompanionDataset } from "@/lib/companion/loader"

const document = buildOpenApiDocument()
const components = document.components.schemas as Record<string, JsonSchema>
const { key } = mintApiKey({ secret: TEST_SECRET, now: NOW })

beforeEach(() => {
  vi.stubEnv("API_KEY_SIGNING_SECRET", TEST_SECRET)
  vi.stubEnv("API_KEY_REVOKED_IDS", "")
})
afterEach(() => vi.unstubAllEnvs())

type CallOptions = {
  params?: Record<string, string>
  query?: string
  headers?: Record<string, string>
  deps?: Partial<ApiDeps>
  limiters?: ReturnType<typeof createApiRateLimiters>
  now?: Date
}

function endpoint(operationId: string): AnyEndpoint {
  return API_ENDPOINTS.find(e => e.operationId === operationId)!
}

async function call(operationId: string, options: CallOptions = {}) {
  const handler = createGetHandler(endpoint(operationId), {
    deps: testDeps(options.deps),
    limiters: options.limiters ?? createApiRateLimiters(),
    now: () => options.now ?? NOW
  })
  const response = await handler(
    new Request(`https://example.test/api?${options.query ?? ""}`, {
      headers: options.headers ?? { authorization: `Bearer ${key}` }
    }),
    { params: Promise.resolve(options.params ?? {}) }
  )
  return { response, body: await response.json() }
}

/** A success that also matches the published document for that endpoint. */
async function ok(operationId: string, options: CallOptions = {}) {
  const { response, body } = await call(operationId, options)
  expect(body.error).toBeUndefined()
  expect(response.status).toBe(200)
  expect(body.schema_version).toBe("1.0")
  expect(body.generated_at).toBe((options.now ?? NOW).toISOString())
  expect(body.provenance.stale).toEqual(expect.any(Boolean))
  const path = (document.paths as any)[endpoint(operationId).path]
  const schema = path.get.responses["200"].content["application/json"]
    .schema as JsonSchema
  expect(checkJsonSchema(body, schema, components)).toEqual([])
  return { response, body }
}

async function fails(
  operationId: string,
  status: number,
  code: string,
  options: CallOptions = {}
) {
  const { response, body } = await call(operationId, options)
  expect(response.status).toBe(status)
  expect(apiErrorBodySchema.parse(body).error.code).toBe(code)
  expect(checkJsonSchema(body, components.Error, components)).toEqual([])
  return { response, body }
}

describe("authentication", () => {
  it("answers 401 without a key", async () => {
    const { response } = await fails("listRaces", 401, "missing_api_key", {
      headers: {}
    })
    expect(response.headers.get("www-authenticate")).toContain("Bearer")
  })

  it("answers 401 for a malformed key or another scheme", async () => {
    for (const authorization of ["Bearer nonsense", "Basic abc"]) {
      await fails("listRaces", 401, "invalid_api_key", {
        headers: { authorization }
      })
    }
  })

  it("answers 401 for an expired key", async () => {
    const old = mintApiKey({
      secret: TEST_SECRET,
      now: new Date("2026-01-01"),
      expiresInDays: 1
    })
    await fails("listRaces", 401, "expired_api_key", {
      headers: { "x-api-key": old.key }
    })
  })

  it("accepts the key in either header", async () => {
    await ok("listRaces", { headers: { "x-api-key": key } })
    await ok("listRaces")
  })

  it("fails closed when no secret is configured", async () => {
    vi.stubEnv("API_KEY_SIGNING_SECRET", "")
    await fails("listRaces", 503, "api_keys_not_configured")
  })
})

describe("rate limiting", () => {
  const policy = { limit: 2, windowSeconds: 60, placeholder: true }

  it("counts per key and answers 429 with retry headers", async () => {
    const limiters = createApiRateLimiters({ free: policy })
    const first = await ok("listRaces", { limiters })
    expect(first.response.headers.get("ratelimit-remaining")).toBe("1")
    await ok("listRaces", { limiters })
    const { response } = await fails("listRaces", 429, "rate_limited", {
      limiters
    })
    expect(Number(response.headers.get("retry-after"))).toBeGreaterThan(0)
    expect(response.headers.get("ratelimit-remaining")).toBe("0")

    const other = mintApiKey({ secret: TEST_SECRET, now: NOW })
    await ok("listRaces", { limiters, headers: { "x-api-key": other.key } })
  })

  it("limits repeated failed keys by address", async () => {
    const limiters = createApiRateLimiters({ free: policy }, policy)
    const headers = {
      "x-api-key": "wrong",
      "x-forwarded-for": "203.0.113.9"
    }
    await fails("listRaces", 401, "invalid_api_key", { limiters, headers })
    await fails("listRaces", 401, "invalid_api_key", { limiters, headers })
    await fails("listRaces", 429, "rate_limited", { limiters, headers })
  })

  it("refuses requests when the counter fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    await fails("listRaces", 503, "rate_limiter_unavailable", {
      limiters: {
        consumeKey: () => {
          throw new Error("boom")
        },
        consumeFailedAuth: () => {
          throw new Error("boom")
        }
      }
    })
    vi.restoreAllMocks()
  })
})

describe("races", () => {
  it("lists, filters and pages", async () => {
    const { body } = await ok("listRaces", {
      query: "series=f1&season=2027&limit=2"
    })
    expect(body.data.races).toHaveLength(2)
    expect(body.pagination).toMatchObject({ total: 24, next_offset: 2 })
    const byCountry = await ok("listRaces", {
      query: "country=United%20Kingdom&from=2027-07-01&to=2027-07-31"
    })
    expect(byCountry.body.data.filters.country).toBe("GB")
    for (const race of byCountry.body.data.races) {
      expect(race.country_code).toBe("GB")
    }
    const none = await ok("listRaces", { query: "season=2001" })
    expect(none.body.data.races).toEqual([])
  })

  it("rejects bad parameters", async () => {
    for (const query of [
      "series=f2",
      "season=next",
      "from=2027-02-30",
      "from=2027-03-02&to=2027-03-01",
      "country=Atlantis",
      "limit=500",
      "page=2",
      "series=f1&series=wec"
    ]) {
      await fails("listRaces", 400, "invalid_parameter", { query })
    }
  })

  it("answers 404 for an unknown race on every race endpoint", async () => {
    for (const operationId of [
      "getRace",
      "getRacePracticalities",
      "getRacePacking",
      "getRaceWeather"
    ]) {
      await fails(operationId, 404, "race_not_found", {
        params: { slug: "no-such-race" }
      })
    }
  })

  it("serves every calendar race through each race endpoint", async () => {
    const limiters = createApiRateLimiters({
      free: { limit: 10_000, windowSeconds: 60, placeholder: true }
    })
    for (const race of getCompanionDataset().race_calendar) {
      for (const operationId of [
        "getRace",
        "getRacePracticalities",
        "getRacePacking",
        "getRaceWeather"
      ]) {
        await ok(operationId, {
          params: { slug: race.race_slug },
          limiters
        })
      }
    }
  }, 60_000)

  it("flags records past review", async () => {
    const { body } = await ok("getRace", {
      params: { slug: RACE },
      now: new Date("2030-01-01T00:00:00Z")
    })
    expect(body.provenance.stale).toBe(true)
    expect(body.provenance.stale_records).toContain(`race ${RACE}`)
  })
})

describe("weather", () => {
  it("is labeled climatology far from the race, without a database read", async () => {
    const lookupRaceId = vi.fn(async () => "race-id")
    const { body } = await ok("getRaceWeather", {
      params: { slug: RACE },
      deps: { lookupRaceId }
    })
    expect(body.data.weather.kind).toBe("climatology")
    expect(body.data.date_basis).toBe("weekend_end")
    expect(lookupRaceId).not.toHaveBeenCalled()
  })

  it("is a timestamped forecast inside the window", async () => {
    const now = new Date("2027-03-10T12:00:00Z")
    const { body } = await ok("getRaceWeather", {
      params: { slug: RACE },
      now,
      deps: {
        getWeatherStore: async () => ({
          readForecastRows: async () => [
            {
              date: new Date("2027-03-14T00:00:00Z"),
              tempMax: "25",
              tempMin: "18",
              precip: "0",
              precipProb: "5",
              conditions: "Clear",
              updatedAt: new Date("2027-03-10T06:00:00Z")
            }
          ]
        })
      }
    })
    expect(body.data.weather.kind).toBe("forecast")
    expect(body.provenance).toMatchObject({ kind: "live_feed", stale: false })
  })

  it("only accepts days of the race weekend", async () => {
    await fails("getRaceWeather", 400, "invalid_parameter", {
      params: { slug: RACE },
      query: "date=2027-05-01"
    })
  })
})

describe("exchange rate", () => {
  it("returns a stored rate with its freshness", async () => {
    const { body } = await ok("getExchangeRate", {
      query: "base=GBP&target=EUR"
    })
    expect(body.data.rate).toBe(1.15)
    expect(body.provenance).toMatchObject({ age_hours: 1, stale: false })
  })

  it("rejects unsupported or missing currencies", async () => {
    for (const query of ["base=GBP", "base=GBP&target=XXX"]) {
      await fails("getExchangeRate", 400, "invalid_parameter", { query })
    }
  })

  it("answers 503 when the feed cannot be read", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    await fails("getExchangeRate", 503, "feed_unavailable", {
      query: "base=GBP&target=EUR",
      deps: {
        getFxStore: async () => {
          throw new Error("down")
        }
      }
    })
    vi.restoreAllMocks()
  })
})

describe("grandstands", () => {
  const params = { slug: "test-circuit" }

  it("compares stands best view first and filters them", async () => {
    const all = await ok("getCircuitGrandstands", { params })
    expect(all.body.data.stands.map((s: any) => s.slug)).toEqual([
      "best-stand",
      "cheap-stand"
    ])
    expect(all.body.provenance).toMatchObject({
      kind: "checked_pages",
      checked_on: null,
      stale: true
    })
    const cheap = await ok("getCircuitGrandstands", {
      params,
      query: "price=budget"
    })
    expect(cheap.body.data.count).toEqual({ shown: 1, total: 2 })
  })

  it("answers 404, 400 and 503", async () => {
    await fails("getCircuitGrandstands", 404, "circuit_not_found", {
      params: { slug: "nowhere" }
    })
    await fails("getCircuitGrandstands", 400, "invalid_parameter", {
      params,
      query: "price=free"
    })
    vi.spyOn(console, "error").mockImplementation(() => {})
    await fails("getCircuitGrandstands", 503, "upstream_unavailable", {
      params,
      deps: {
        findGrandstandCircuit: async () => {
          throw new Error("down")
        }
      }
    })
    vi.restoreAllMocks()
  })
})

describe("other methods and paths", () => {
  it("answers 405 and 404 in the same envelope", async () => {
    const post = await methodNotAllowed()
    expect(post.status).toBe(405)
    expect(apiErrorBodySchema.parse(await post.json()).error.code).toBe(
      "method_not_allowed"
    )
    const unknown = await unknownEndpoint()
    expect(unknown.status).toBe(404)
    apiErrorBodySchema.parse(await unknown.json())
  })
})

describe("OpenAPI document", () => {
  const operations = Object.entries(document.paths as Record<string, any>)

  it("matches the checked-in file (run `npm run api:openapi`)", () => {
    const stored = JSON.parse(readFileSync("docs/api/openapi-v1.json", "utf8"))
    expect(stored).toEqual(JSON.parse(JSON.stringify(document)))
  })

  it("has a route file, a unique id and a curl example per path", () => {
    expect(document.openapi).toBe("3.1.0")
    const ids = operations.map(([, item]) => item.get.operationId)
    expect(new Set(ids).size).toBe(ids.length)
    for (const [path, item] of operations) {
      const file = `app${path.replace(/\{(\w+)\}/g, "[$1]")}/route.ts`
      expect(readFileSync(file, "utf8")).toMatch(
        /export (const|async function) GET\b/
      )
      if (item.get.security) continue
      expect(item.get["x-codeSamples"][0].source).toContain("curl ")
      const declared = item.get.parameters
        .filter((p: any) => p.in === "path")
        .map((p: any) => p.name)
      expect(declared).toEqual(
        [...path.matchAll(/\{(\w+)\}/g)].map(match => match[1])
      )
    }
  })

  it("resolves every reference and carries valid error examples", () => {
    const refs = [
      ...JSON.stringify(document).matchAll(/"\$ref":"([^"]+)"/g)
    ].map(match => match[1].replace("#/components/schemas/", ""))
    for (const ref of refs) expect(components[ref]).toBeDefined()
    for (const [, item] of operations) {
      for (const [status, response] of Object.entries<any>(
        item.get.responses
      )) {
        const example = response.content["application/json"].example
        if (status === "200" || !example) continue
        expect(apiErrorBodySchema.parse(example).error.status).toBe(
          Number(status)
        )
      }
    }
  })
})
