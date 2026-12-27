import type { McpToolContext } from "@/lib/mcp/context"

/** A fixed day and empty feeds, so tool tests never reach a database. */
export const TEST_NOW = new Date("2026-12-26T12:00:00.000Z")

export function testContext(
  overrides: Partial<McpToolContext> = {}
): McpToolContext {
  return {
    now: TEST_NOW,
    weatherStore: { readForecastRows: async () => [] },
    fxStore: { readRates: async () => [] },
    ...overrides
  }
}
