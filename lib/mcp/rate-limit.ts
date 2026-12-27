import { clientIpFromRequest } from "@/lib/flight-route-guards"
import rateLimit from "@/lib/rate-limit"

/**
 * In-memory limits for the public endpoint. Each server instance counts on its
 * own and counts reset on a cold start, so this caps casual abuse rather than
 * enforcing a global quota. It fails closed: if the limiter cannot answer, the
 * request is refused.
 */

export const MCP_LIMIT_PER_MINUTE = 60
export const MCP_GLOBAL_LIMIT_PER_MINUTE = 1200

const WINDOW_MS = 60_000

type Limiter = ReturnType<typeof rateLimit>

export function createMcpRateLimit(
  perAddress: Limiter = rateLimit({
    interval: WINDOW_MS,
    uniqueTokenPerInterval: 5000
  }),
  overall: Limiter = rateLimit({
    interval: WINDOW_MS,
    uniqueTokenPerInterval: 1
  })
) {
  return async function check(
    request: Request
  ): Promise<"allowed" | "limited" | "unavailable"> {
    try {
      // The per-address check runs first, so a refused caller does not use up
      // the shared budget.
      await perAddress.check(MCP_LIMIT_PER_MINUTE, clientIpFromRequest(request))
      await overall.check(MCP_GLOBAL_LIMIT_PER_MINUTE, "all")
      return "allowed"
    } catch (error) {
      return error instanceof Error && error.message === "Rate limit exceeded"
        ? "limited"
        : "unavailable"
    }
  }
}
