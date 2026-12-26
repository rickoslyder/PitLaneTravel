import { LRUCache } from "lru-cache"

type Options = {
  uniqueTokenPerInterval?: number
  interval?: number
}

type Usage = { count: number; windowStart: number }

export type RateLimitResult = {
  allowed: boolean
  limit: number
  /** Calls left in the current window after this one. */
  remaining: number
  /** When the current window ends, in milliseconds since the epoch. */
  resetAt: number
  /** Whole seconds until the window ends, at least 1. */
  retryAfterSeconds: number
}

export default function rateLimit(options?: Options) {
  const interval = options?.interval || 60000
  // The LRU only caps how many tokens are tracked. Window expiry is checked
  // against windowStart so that later calls cannot extend it.
  const tokenCache = new LRUCache<string, Usage>({
    max: options?.uniqueTokenPerInterval || 500
  })

  function consume(limit: number, token: string): RateLimitResult {
    const now = Date.now()
    let usage = tokenCache.get(token)
    if (!usage || now - usage.windowStart >= interval) {
      usage = { count: 0, windowStart: now }
    }
    const resetAt = usage.windowStart + interval
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000))

    if (usage.count >= limit) {
      return { allowed: false, limit, remaining: 0, resetAt, retryAfterSeconds }
    }

    usage.count += 1
    tokenCache.set(token, usage)
    return {
      allowed: true,
      limit,
      remaining: Math.max(0, limit - usage.count),
      resetAt,
      retryAfterSeconds
    }
  }

  return {
    /**
     * Counts one call and reports the window, for callers that send rate limit
     * headers. State lives in this process only: each server instance counts
     * on its own.
     */
    consume,
    check: (limit: number, token: string) =>
      new Promise<void>((resolve, reject) => {
        if (!consume(limit, token).allowed) {
          reject(new Error("Rate limit exceeded"))
          return
        }
        resolve()
      })
  }
}
