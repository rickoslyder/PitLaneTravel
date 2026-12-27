import { describe, expect, it } from "vitest"
import { MCP_LIMIT_PER_MINUTE, createMcpRateLimit } from "@/lib/mcp/rate-limit"

const from = (ip: string) =>
  new Request("https://example.test/api/mcp", {
    headers: { "x-forwarded-for": ip }
  })

describe("MCP rate limit", () => {
  it("limits one address without touching another", async () => {
    const check = createMcpRateLimit()
    for (let i = 0; i < MCP_LIMIT_PER_MINUTE; i++) {
      expect(await check(from("192.0.2.1"))).toBe("allowed")
    }
    expect(await check(from("192.0.2.1"))).toBe("limited")
    expect(await check(from("192.0.2.2"))).toBe("allowed")
  })

  it("refuses the request when the limiter fails", async () => {
    const broken = {
      consume: () => {
        throw new Error("cache down")
      },
      check: async () => {
        throw new Error("cache down")
      }
    }
    expect(await createMcpRateLimit(broken)(from("192.0.2.1"))).toBe(
      "unavailable"
    )
  })
})
