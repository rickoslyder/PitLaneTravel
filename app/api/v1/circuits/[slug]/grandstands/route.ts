import { apiDeps } from "@/lib/api/v1/deps"
import { createGetHandler, methodNotAllowed } from "@/lib/api/v1/handler"
import { getCircuitGrandstands } from "@/lib/api/v1/grandstands"

export const dynamic = "force-dynamic"

export const GET = createGetHandler(getCircuitGrandstands, { deps: apiDeps })
export const POST = methodNotAllowed
export const PUT = methodNotAllowed
export const PATCH = methodNotAllowed
export const DELETE = methodNotAllowed
