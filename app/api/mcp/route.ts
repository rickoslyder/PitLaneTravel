import { handleMcpMessage, rpcError } from "@/lib/mcp/protocol"
import { createMcpRateLimit } from "@/lib/mcp/rate-limit"
import type { McpToolContext } from "@/lib/mcp/context"

/**
 * Public MCP endpoint (Streamable HTTP, stateless). No account, no cookies,
 * read only. See `docs/mcp-server.md`.
 */
export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MAX_BODY_BYTES = 32 * 1024
const RATE_LIMITED_CODE = -32000

const checkRateLimit = createMcpRateLimit()

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, MCP-Protocol-Version, Mcp-Method, Mcp-Name, Mcp-Session-Id"
}

function json(
  status: number,
  body: unknown,
  headers: Record<string, string> = {}
): Response {
  return new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      "Cache-Control": "no-store",
      ...(body === null ? {} : { "Content-Type": "application/json" }),
      ...headers
    }
  })
}

async function resolveRaceId(raceSlug: string): Promise<string | null> {
  // Loaded on demand: only a race inside the forecast window needs the database.
  const { getRaceBySlugAction } = await import("@/actions/db/races-actions")
  const result = await getRaceBySlugAction(raceSlug)
  return result.isSuccess && result.data ? result.data.id : null
}

/** Reads the body, or null once it passes the size cap. */
async function readCapped(request: Request): Promise<string | null> {
  const reader = request.body?.getReader()
  if (!reader) return ""
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > MAX_BODY_BYTES) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  return Buffer.concat(chunks).toString("utf8")
}

export async function POST(request: Request): Promise<Response> {
  const verdict = await checkRateLimit(request)
  if (verdict !== "allowed") {
    const limited = verdict === "limited"
    const { body } = rpcError(
      null,
      RATE_LIMITED_CODE,
      limited
        ? "Too many requests. Wait a minute and try again."
        : "The service cannot take requests right now. Try again shortly."
    )
    return json(limited ? 429 : 503, body, { "Retry-After": "60" })
  }
  const raw = await readCapped(request)
  if (raw === null) {
    return json(413, rpcError(null, -32600, "Request body is too large").body)
  }
  const context: McpToolContext = { now: new Date(), resolveRaceId }
  const response = await handleMcpMessage(raw, request.headers, context)
  return json(response.status, response.body)
}

export function OPTIONS(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS })
}

function methodNotAllowed(): Response {
  return json(
    405,
    rpcError(null, -32600, "Send JSON-RPC messages with POST.").body,
    { Allow: "POST, OPTIONS" }
  )
}

export const GET = methodNotAllowed
export const DELETE = methodNotAllowed
