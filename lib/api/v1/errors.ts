import { z } from "zod"
import { SCHEMA_VERSION } from "@/lib/api/v1/constants"

/**
 * One JSON error envelope for every failure under `/api/v1`. `code` is stable
 * and safe to branch on; `message` says what went wrong in plain words;
 * `next_action` says what the caller can do about it. Nothing here carries a
 * stack trace, a provider error or a file path.
 */

export const API_ERROR_CODES = {
  missing_api_key: 401,
  invalid_api_key: 401,
  expired_api_key: 401,
  invalid_parameter: 400,
  race_not_found: 404,
  circuit_not_found: 404,
  not_found: 404,
  method_not_allowed: 405,
  rate_limited: 429,
  internal_error: 500,
  api_keys_not_configured: 503,
  rate_limiter_unavailable: 503,
  feed_unavailable: 503,
  upstream_unavailable: 503
} as const

export type ApiErrorCode = keyof typeof API_ERROR_CODES

export const apiErrorCodeSchema = z.enum(
  Object.keys(API_ERROR_CODES) as [ApiErrorCode, ...ApiErrorCode[]]
)

export const apiErrorBodySchema = z
  .object({
    schema_version: z.literal(SCHEMA_VERSION),
    generated_at: z.string().datetime(),
    error: z
      .object({
        code: apiErrorCodeSchema,
        status: z.number().int().min(400).max(599),
        message: z.string().min(1),
        next_action: z.string().min(1),
        /** Present for `invalid_parameter`: which inputs were wrong. */
        details: z
          .array(
            z
              .object({
                parameter: z.string(),
                message: z.string().min(1)
              })
              .strict()
          )
          .optional()
      })
      .strict()
  })
  .strict()

export type ApiErrorBody = z.infer<typeof apiErrorBodySchema>

export type ApiErrorInit = {
  code: ApiErrorCode
  message: string
  nextAction: string
  details?: Array<{ parameter: string; message: string }>
  headers?: Record<string, string>
}

export class ApiError extends Error {
  readonly code: ApiErrorCode
  readonly status: number
  readonly nextAction: string
  readonly details?: Array<{ parameter: string; message: string }>
  readonly headers: Record<string, string>

  constructor(init: ApiErrorInit) {
    super(init.message)
    this.name = "ApiError"
    this.code = init.code
    this.status = API_ERROR_CODES[init.code]
    this.nextAction = init.nextAction
    this.details = init.details
    this.headers = init.headers ?? {}
  }
}

export function errorBody(error: ApiError, now: Date): ApiErrorBody {
  return {
    schema_version: SCHEMA_VERSION,
    generated_at: now.toISOString(),
    error: {
      code: error.code,
      status: error.status,
      message: error.message,
      next_action: error.nextAction,
      ...(error.details ? { details: error.details } : {})
    }
  }
}

/** Headers every `/api/v1` response carries, success or failure. */
export function baseHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json; charset=utf-8",
    // Keyed, rate-limited answers are never stored by shared caches.
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "API-Version": "v1"
  }
}

export function errorResponse(error: ApiError, now: Date): Response {
  return new Response(JSON.stringify(errorBody(error, now)), {
    status: error.status,
    headers: { ...baseHeaders(), ...error.headers }
  })
}

export const errors = {
  missingKey: () =>
    new ApiError({
      code: "missing_api_key",
      message: "This request has no API key.",
      nextAction:
        "Send your key as `Authorization: Bearer <key>` or in the `X-API-Key` header. See /api/v1/openapi.json for how to request one.",
      headers: { "WWW-Authenticate": 'Bearer realm="pitlane-api-v1"' }
    }),
  invalidKey: () =>
    new ApiError({
      code: "invalid_api_key",
      message: "That API key is not valid.",
      nextAction:
        "Check that you copied the whole key. If it still fails, request a new one.",
      headers: {
        "WWW-Authenticate":
          'Bearer realm="pitlane-api-v1", error="invalid_token"'
      }
    }),
  expiredKey: () =>
    new ApiError({
      code: "expired_api_key",
      message: "That API key has expired.",
      nextAction: "Request a new key.",
      headers: {
        "WWW-Authenticate":
          'Bearer realm="pitlane-api-v1", error="invalid_token"'
      }
    }),
  keysNotConfigured: () =>
    new ApiError({
      code: "api_keys_not_configured",
      message: "API keys cannot be checked on this server right now.",
      nextAction: "Try again later. No request was counted.",
      headers: { "Retry-After": "300" }
    }),
  invalidParameters: (details: Array<{ parameter: string; message: string }>) =>
    new ApiError({
      code: "invalid_parameter",
      message: "One or more parameters are not valid.",
      nextAction:
        "Fix the parameters listed in `details` and send the request again.",
      details
    }),
  raceNotFound: (slug: string) =>
    new ApiError({
      code: "race_not_found",
      message: `No race has the slug "${slug.slice(0, 120)}".`,
      nextAction:
        "List races with GET /api/v1/races and use the `slug` from a result."
    }),
  circuitNotFound: (slug: string) =>
    new ApiError({
      code: "circuit_not_found",
      message: `No grandstand guide exists for the circuit "${slug.slice(0, 120)}".`,
      nextAction:
        "Use the `circuit_slug` from a race record. Not every circuit has a grandstand guide yet."
    }),
  notFound: () =>
    new ApiError({
      code: "not_found",
      message: "There is no such endpoint.",
      nextAction: "See /api/v1/openapi.json for the list of endpoints."
    }),
  methodNotAllowed: () =>
    new ApiError({
      code: "method_not_allowed",
      message: "This API is read-only. Only GET requests are accepted.",
      nextAction: "Send a GET request.",
      headers: { Allow: "GET, HEAD" }
    }),
  rateLimited: (retryAfterSeconds: number, headers: Record<string, string>) =>
    new ApiError({
      code: "rate_limited",
      message: "Too many requests.",
      nextAction: `Wait ${retryAfterSeconds} seconds, then try again.`,
      headers: { ...headers, "Retry-After": String(retryAfterSeconds) }
    }),
  rateLimiterUnavailable: () =>
    new ApiError({
      code: "rate_limiter_unavailable",
      message: "Requests cannot be counted right now, so none are served.",
      nextAction: "Try again in a minute.",
      headers: { "Retry-After": "60" }
    }),
  feedUnavailable: (message: string, nextAction: string) =>
    new ApiError({
      code: "feed_unavailable",
      message,
      nextAction,
      headers: { "Retry-After": "300" }
    }),
  upstreamUnavailable: () =>
    new ApiError({
      code: "upstream_unavailable",
      message: "We could not load this information right now.",
      nextAction: "Try again in a few minutes.",
      headers: { "Retry-After": "60" }
    }),
  internal: () =>
    new ApiError({
      code: "internal_error",
      message: "Something went wrong on our side.",
      nextAction: "Try again later."
    })
}
