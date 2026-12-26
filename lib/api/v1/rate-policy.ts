import rateLimit, { type RateLimitResult } from "@/lib/rate-limit"
import type { ApiKeyTier } from "@/lib/api/v1/keys"

/**
 * Rate limits as data. Change a number here and nothing else.
 *
 * Every value below is a PLACEHOLDER chosen to be safe, not a measured or
 * agreed limit. Revisit them once real traffic exists.
 */
export type RatePolicy = {
  /** Calls allowed per window. */
  limit: number
  windowSeconds: number
  /** True while the numbers are a guess. */
  placeholder: boolean
}

export const KEY_RATE_POLICIES: Record<ApiKeyTier, RatePolicy> = {
  free: { limit: 60, windowSeconds: 60, placeholder: true }
}

/**
 * Applied per client address to requests that fail key checks, so a caller
 * cannot try keys without limit.
 */
export const FAILED_AUTH_POLICY: RatePolicy = {
  limit: 20,
  windowSeconds: 60,
  placeholder: true
}

/**
 * Most distinct keys or addresses one process tracks per policy. When more
 * arrive, the least recently used are forgotten and start a new window.
 */
const TRACKED_TOKENS = 10_000

/**
 * Counters live in this process's memory (`lib/rate-limit.ts`). Each server
 * instance counts on its own and a restart clears the counts, so across
 * several instances a key can use up to that many times its limit. That is
 * acceptable for a free tier and is the reason to move to a shared store
 * before any limit becomes a commercial promise.
 */
export type ApiRateLimiters = {
  consumeKey(tier: ApiKeyTier, keyId: string): RateLimitResult
  consumeFailedAuth(client: string): RateLimitResult
}

export function createApiRateLimiters(
  policies: Record<ApiKeyTier, RatePolicy> = KEY_RATE_POLICIES,
  failedAuth: RatePolicy = FAILED_AUTH_POLICY
): ApiRateLimiters {
  const perTier = new Map(
    (Object.keys(policies) as ApiKeyTier[]).map(tier => [
      tier,
      rateLimit({
        interval: policies[tier].windowSeconds * 1000,
        uniqueTokenPerInterval: TRACKED_TOKENS
      })
    ])
  )
  const failures = rateLimit({
    interval: failedAuth.windowSeconds * 1000,
    uniqueTokenPerInterval: TRACKED_TOKENS
  })
  return {
    consumeKey(tier, keyId) {
      const limiter = perTier.get(tier)
      if (!limiter) throw new Error(`No rate policy for tier ${tier}`)
      return limiter.consume(policies[tier].limit, keyId)
    },
    consumeFailedAuth(client) {
      return failures.consume(failedAuth.limit, client)
    }
  }
}

let shared: ApiRateLimiters | undefined

/** The process-wide limiters the routes use. */
export function getSharedRateLimiters(): ApiRateLimiters {
  shared ??= createApiRateLimiters()
  return shared
}

/** `RateLimit-*` headers (IETF draft). Reset is seconds until the window ends. */
export function rateLimitHeaders(
  result: RateLimitResult,
  policy: RatePolicy
): Record<string, string> {
  return {
    "RateLimit-Limit": String(result.limit),
    "RateLimit-Remaining": String(result.remaining),
    "RateLimit-Reset": String(result.retryAfterSeconds),
    "RateLimit-Policy": `${policy.limit};w=${policy.windowSeconds}`
  }
}
