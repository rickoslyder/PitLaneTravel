import { API_KEY_HEADER, SCHEMA_VERSION } from "@/lib/api/v1/constants"
import type { ApiDeps, EndpointDef } from "@/lib/api/v1/endpoint"
import {
  ApiError,
  baseHeaders,
  errorResponse,
  errors
} from "@/lib/api/v1/errors"
import {
  readRevokedKeyIds,
  readSigningSecret,
  verifyApiKey,
  type ApiKeyClaims
} from "@/lib/api/v1/keys"
import { parseInput, queryToObject } from "@/lib/api/v1/params"
import {
  FAILED_AUTH_POLICY,
  getSharedRateLimiters,
  KEY_RATE_POLICIES,
  rateLimitHeaders,
  type ApiRateLimiters
} from "@/lib/api/v1/rate-policy"
import { successEnvelope } from "@/lib/api/v1/schemas"
import type { z } from "zod"

export type HandlerOptions = {
  deps: ApiDeps
  /** For tests. Defaults to the process-wide limiters. */
  limiters?: ApiRateLimiters
  now?: () => Date
}

/**
 * Next.js checks each route's second argument against that route's own params,
 * so it cannot be narrowed here. The values are validated by `pathParams`.
 */
export type RouteContext = {
  params: Promise<any>
}

/** The presented key, from `Authorization: Bearer` or `X-API-Key`. */
function presentedKey(headers: Headers): string | null {
  const authorization = headers.get("authorization")?.trim()
  if (authorization) {
    const match = /^Bearer\s+(\S+)$/i.exec(authorization)
    // Any other scheme is a key we cannot read, not a missing one.
    return match ? match[1] : authorization
  }
  return headers.get(API_KEY_HEADER)?.trim() || null
}

function clientAddress(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip")?.trim() ||
    // All callers without an address share one bucket.
    "unknown"
  )
}

/** Counts a call; a limiter that fails refuses the request. */
function count<T>(consume: () => T): T {
  try {
    return consume()
  } catch (error) {
    console.error("[api/v1] rate limiter failed", error)
    throw errors.rateLimiterUnavailable()
  }
}

/**
 * Checks the key and counts the call. Returns the rate limit headers to send
 * with the answer. Fails closed: no secret, no valid key or no counter means
 * no data.
 */
function authorize(
  request: Request,
  limiters: ApiRateLimiters,
  now: Date
): { claims: ApiKeyClaims; headers: Record<string, string> } {
  const secret = readSigningSecret()
  if (!secret) throw errors.keysNotConfigured()

  const key = presentedKey(request.headers)
  const check = key
    ? verifyApiKey(key, { secret, now, revokedIds: readRevokedKeyIds() })
    : null

  if (!check || !check.ok) {
    const attempt = count(() =>
      limiters.consumeFailedAuth(clientAddress(request.headers))
    )
    if (!attempt.allowed) {
      throw errors.rateLimited(
        attempt.retryAfterSeconds,
        rateLimitHeaders(attempt, FAILED_AUTH_POLICY)
      )
    }
    if (!check) throw errors.missingKey()
    throw check.reason === "expired" ? errors.expiredKey() : errors.invalidKey()
  }

  const { claims } = check
  const result = count(() => limiters.consumeKey(claims.tier, claims.kid))
  const headers = rateLimitHeaders(result, KEY_RATE_POLICIES[claims.tier])
  if (!result.allowed) {
    throw errors.rateLimited(result.retryAfterSeconds, headers)
  }
  return { claims, headers }
}

/** The GET handler for one endpoint. */
export function createGetHandler<
  P extends z.ZodTypeAny,
  Q extends z.ZodTypeAny,
  D extends z.ZodTypeAny
>(endpoint: EndpointDef<P, Q, D>, options: HandlerOptions) {
  const envelope = successEnvelope(endpoint.data)

  return async function GET(
    request: Request,
    context: RouteContext
  ): Promise<Response> {
    const now = options.now?.() ?? new Date()
    let limitHeaders: Record<string, string> = {}
    try {
      limitHeaders = authorize(
        request,
        options.limiters ?? getSharedRateLimiters(),
        now
      ).headers

      const params = parseInput(
        endpoint.pathParams,
        (await context.params) ?? {},
        "path"
      )
      const query = parseInput(
        endpoint.query,
        queryToObject(new URL(request.url).searchParams),
        "query"
      )
      const output = await endpoint.run({
        params,
        query,
        now,
        deps: options.deps
      })
      const body = envelope.parse({
        schema_version: SCHEMA_VERSION,
        generated_at: now.toISOString(),
        data: output.data,
        provenance: output.provenance,
        ...(output.pagination ? { pagination: output.pagination } : {})
      })
      return new Response(JSON.stringify(body), {
        status: 200,
        headers: { ...baseHeaders(), ...limitHeaders }
      })
    } catch (error) {
      if (error instanceof ApiError) {
        const response = errorResponse(error, now)
        for (const [name, value] of Object.entries(limitHeaders)) {
          if (!response.headers.has(name)) response.headers.set(name, value)
        }
        return response
      }
      console.error(`[api/v1] ${endpoint.operationId} failed`, error)
      return errorResponse(errors.internal(), now)
    }
  }
}

/** Answer for every method other than GET and HEAD. */
export async function methodNotAllowed(): Promise<Response> {
  return errorResponse(errors.methodNotAllowed(), new Date())
}

/** Answer for paths under `/api/v1` that are not endpoints. */
export async function unknownEndpoint(): Promise<Response> {
  return errorResponse(errors.notFound(), new Date())
}
