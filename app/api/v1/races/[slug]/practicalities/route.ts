import { apiDeps } from "@/lib/api/v1/deps"
import { createGetHandler, methodNotAllowed } from "@/lib/api/v1/handler"
import { getRacePracticalities } from "@/lib/api/v1/races"

export const dynamic = "force-dynamic"

export const GET = createGetHandler(getRacePracticalities, { deps: apiDeps })
export const POST = methodNotAllowed
export const PUT = methodNotAllowed
export const PATCH = methodNotAllowed
export const DELETE = methodNotAllowed
