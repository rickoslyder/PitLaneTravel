import { describe, expect, it } from "vitest"
import { handleMcpMessage } from "@/lib/mcp/protocol"
import { testContext } from "@/lib/mcp/testing"

async function send(message: unknown, headers: Record<string, string> = {}) {
  const response = await handleMcpMessage(
    typeof message === "string" ? message : JSON.stringify(message),
    new Headers(headers),
    testContext()
  )
  return { status: response.status, body: response.body as any }
}

const rpc = (method: string, params?: unknown, id: number | string = 1) => ({
  jsonrpc: "2.0",
  id,
  method,
  ...(params ? { params } : {})
})

const stateless = (method: string, params: Record<string, unknown> = {}) =>
  rpc(method, {
    ...params,
    _meta: { "io.modelcontextprotocol/protocolVersion": "2026-07-28" }
  })

describe("handshake clients", () => {
  it("negotiates a version on initialize", async () => {
    const { body } = await send(
      rpc("initialize", { protocolVersion: "2025-06-18" })
    )
    expect(body.result.protocolVersion).toBe("2025-06-18")
    expect(body.result.capabilities.tools).toBeDefined()
    expect(body.result.resultType).toBeUndefined()
    const unknown = await send(
      rpc("initialize", { protocolVersion: "1999-01-01" })
    )
    expect(unknown.body.result.protocolVersion).toBe("2025-11-25")
  })

  it("accepts notifications with no body", async () => {
    const result = await send({
      jsonrpc: "2.0",
      method: "notifications/initialized"
    })
    expect(result).toEqual({ status: 202, body: null })
  })

  it("answers ping, tools/list and tools/call", async () => {
    expect((await send(rpc("ping"))).body.result).toEqual({})
    expect((await send(rpc("tools/list"))).body.result.tools).toHaveLength(6)
    const call = await send(
      rpc("tools/call", {
        name: "find_races",
        arguments: { series: "f1", limit: 1 }
      })
    )
    expect(call.body.result.structuredContent.ok).toBe(true)
  })
})

describe("stateless clients", () => {
  it("serves server/discover and marks results complete", async () => {
    const discover = await send(stateless("server/discover"))
    expect(discover.body.result.supportedVersions).toContain("2026-07-28")
    expect(discover.body.result.resultType).toBe("complete")
    const list = await send(stateless("tools/list"))
    expect(list.body.result.resultType).toBe("complete")
  })

  it("rejects a header that disagrees with the body", async () => {
    const result = await send(stateless("tools/list"), {
      "mcp-method": "tools/call"
    })
    expect(result.status).toBe(400)
    expect(result.body.error.code).toBe(-32020)
  })

  it("answers an unknown method with 404", async () => {
    expect((await send(stateless("resources/list"))).status).toBe(404)
  })
})

describe("protocol errors", () => {
  it.each([
    ["not json", -32700],
    [[rpc("ping")], -32600],
    [{ id: 1, method: "ping" }, -32600]
  ])("rejects %j", async (message, code) => {
    const result = await send(message)
    expect(result.status).toBe(400)
    expect(result.body.error.code).toBe(code)
  })

  it("rejects an unsupported version header", async () => {
    const result = await send(rpc("tools/list"), {
      "mcp-protocol-version": "1999-01-01"
    })
    expect(result.body.error.code).toBe(-32022)
  })

  it("rejects an unknown tool and method", async () => {
    const tool = await send(rpc("tools/call", { name: "get_my_trips" }))
    expect(tool.body.error.code).toBe(-32602)
    expect((await send(rpc("prompts/list"))).body.error.code).toBe(-32601)
  })
})
