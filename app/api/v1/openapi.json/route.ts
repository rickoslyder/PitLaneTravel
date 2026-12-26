import { methodNotAllowed } from "@/lib/api/v1/handler"
import { buildOpenApiDocument } from "@/lib/api/v1/openapi"

/** Public and key-free: it describes the API and holds no records. */
export async function GET(): Promise<Response> {
  return new Response(JSON.stringify(buildOpenApiDocument()), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff"
    }
  })
}

export const POST = methodNotAllowed
export const PUT = methodNotAllowed
export const PATCH = methodNotAllowed
export const DELETE = methodNotAllowed
