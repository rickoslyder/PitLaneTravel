import { describe, expect, it } from "vitest"
import { DELETE, GET, OPTIONS, POST } from "@/app/api/mcp/route"

const post = (body: string, ip = "198.51.100.1") =>
  POST(
    new Request("https://example.test/api/mcp", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
      body
    })
  )

const PING = JSON.stringify({ jsonrpc: "2.0", id: 1, method: "ping" })

describe("POST /api/mcp", () => {
  it("answers JSON-RPC with no account", async () => {
    const response = await post(PING)
    expect(response.status).toBe(200)
    expect(response.headers.get("access-control-allow-origin")).toBe("*")
    expect(await response.json()).toMatchObject({ id: 1, result: {} })
  })

  it("caps the body size", async () => {
    expect((await post("x".repeat(40_000))).status).toBe(413)
  })

  it("returns 429 with a retry time when an address floods it", async () => {
    let last = await post(PING, "198.51.100.9")
    for (let i = 0; i < 60; i++) last = await post(PING, "198.51.100.9")
    expect(last.status).toBe(429)
    expect(last.headers.get("retry-after")).toBe("60")
  })

  it("refuses GET and DELETE and answers preflight", () => {
    expect(GET().status).toBe(405)
    expect(DELETE().status).toBe(405)
    expect(OPTIONS().status).toBe(204)
  })
})
