import type { McpToolContext } from "@/lib/mcp/context"
import { callTool, findTool, listTools } from "@/lib/mcp/registry"

/**
 * A minimal, stateless MCP server over Streamable HTTP, tools only. Each POST
 * carries one JSON-RPC message and is answered with JSON: there are no
 * sessions and no server-sent streams. It serves clients that use the
 * `initialize` handshake and clients of the 2026-07-28 revision, which send
 * the protocol version with every request.
 */

export const STATELESS_PROTOCOL_VERSION = "2026-07-28"
export const HANDSHAKE_PROTOCOL_VERSIONS = [
  "2025-11-25",
  "2025-06-18",
  "2025-03-26",
  "2024-11-05"
]
export const SUPPORTED_PROTOCOL_VERSIONS = [
  STATELESS_PROTOCOL_VERSION,
  ...HANDSHAKE_PROTOCOL_VERSIONS
]

export const SERVER_INFO = {
  name: "pit-lane-travel",
  title: "Pit Lane Travel",
  version: "1.0.0"
}

export const SERVER_INSTRUCTIONS =
  "Race-weekend travel facts for Formula 1, MotoGP, WEC, IndyCar, NASCAR Cup Series and Formula E. Start with find_races for slugs. Every answer lists its sources and check dates; say so when an answer is marked stale or not a forecast."

export const ERROR_PARSE = -32700
export const ERROR_INVALID_REQUEST = -32600
export const ERROR_METHOD_NOT_FOUND = -32601
export const ERROR_INVALID_PARAMS = -32602
export const ERROR_HEADER_MISMATCH = -32020
export const ERROR_UNSUPPORTED_VERSION = -32022

const VERSION_META = "io.modelcontextprotocol/protocolVersion"
const SERVER_INFO_META = "io.modelcontextprotocol/serverInfo"

export type McpHttpResponse = {
  status: number
  /** Null for an accepted notification. */
  body: Record<string, unknown> | null
}

type Id = string | number | null

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

export function rpcError(
  id: Id,
  code: number,
  message: string,
  status = 200,
  data?: unknown
): McpHttpResponse {
  return {
    status,
    body: {
      jsonrpc: "2.0",
      id,
      error: { code, message, ...(data === undefined ? {} : { data }) }
    }
  }
}

export async function handleMcpMessage(
  raw: string,
  headers: { get(name: string): string | null },
  context: McpToolContext
): Promise<McpHttpResponse> {
  let message: unknown
  try {
    message = JSON.parse(raw)
  } catch {
    return rpcError(null, ERROR_PARSE, "Parse error: body is not JSON", 400)
  }
  if (Array.isArray(message)) {
    return rpcError(
      null,
      ERROR_INVALID_REQUEST,
      "Batch requests are not supported. Send one message per POST.",
      400
    )
  }
  if (
    !isObject(message) ||
    message.jsonrpc !== "2.0" ||
    typeof message.method !== "string"
  ) {
    return rpcError(
      null,
      ERROR_INVALID_REQUEST,
      "Invalid JSON-RPC request",
      400
    )
  }
  const { method } = message
  if (message.id === undefined) return { status: 202, body: null }
  if (typeof message.id !== "string" && typeof message.id !== "number") {
    return rpcError(null, ERROR_INVALID_REQUEST, "Invalid request id", 400)
  }
  const id = message.id
  const params = isObject(message.params) ? message.params : {}
  const meta = isObject(params._meta) ? params._meta : {}
  const metaVersion =
    typeof meta[VERSION_META] === "string"
      ? (meta[VERSION_META] as string)
      : null
  const stateless = metaVersion !== null || method === "server/discover"

  const headerVersion = headers.get("mcp-protocol-version")
  const requested = metaVersion ?? headerVersion
  if (
    method !== "initialize" &&
    requested &&
    !SUPPORTED_PROTOCOL_VERSIONS.includes(requested)
  ) {
    return rpcError(
      id,
      ERROR_UNSUPPORTED_VERSION,
      "Unsupported protocol version",
      400,
      { supported: SUPPORTED_PROTOCOL_VERSIONS, requested }
    )
  }
  if (metaVersion !== null) {
    const mismatch =
      (headerVersion &&
        headerVersion !== metaVersion &&
        "MCP-Protocol-Version") ||
      (headers.get("mcp-method") &&
        headers.get("mcp-method") !== method &&
        "Mcp-Method") ||
      (method === "tools/call" &&
        headers.get("mcp-name") &&
        headers.get("mcp-name") !== params.name &&
        "Mcp-Name")
    if (mismatch) {
      return rpcError(
        id,
        ERROR_HEADER_MISMATCH,
        `Header mismatch: ${mismatch} does not match the request body`,
        400
      )
    }
  }

  const reply = (result: Record<string, unknown>): McpHttpResponse => ({
    status: 200,
    body: {
      jsonrpc: "2.0",
      id,
      result: stateless
        ? {
            resultType: "complete",
            ...result,
            _meta: { [SERVER_INFO_META]: SERVER_INFO }
          }
        : result
    }
  })

  switch (method) {
    case "initialize": {
      const wanted = params.protocolVersion
      return reply({
        protocolVersion:
          typeof wanted === "string" &&
          HANDSHAKE_PROTOCOL_VERSIONS.includes(wanted)
            ? wanted
            : HANDSHAKE_PROTOCOL_VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: SERVER_INSTRUCTIONS
      })
    }
    case "server/discover":
      return reply({
        supportedVersions: SUPPORTED_PROTOCOL_VERSIONS,
        capabilities: { tools: {} },
        instructions: SERVER_INSTRUCTIONS,
        ttlMs: 3_600_000,
        cacheScope: "public"
      })
    case "ping":
      return reply({})
    case "tools/list":
      return reply({
        tools: listTools(),
        ...(stateless ? { ttlMs: 3_600_000, cacheScope: "public" } : {})
      })
    case "tools/call": {
      const tool =
        typeof params.name === "string" ? findTool(params.name) : null
      if (!tool) {
        return rpcError(
          id,
          ERROR_INVALID_PARAMS,
          `Unknown tool: ${String(params.name)}`
        )
      }
      return reply({ ...(await callTool(tool, params.arguments, context)) })
    }
    default:
      return rpcError(
        id,
        ERROR_METHOD_NOT_FOUND,
        `Method not found: ${method}`,
        stateless ? 404 : 200
      )
  }
}
