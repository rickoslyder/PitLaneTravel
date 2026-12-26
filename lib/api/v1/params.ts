import type { z } from "zod"
import { errors } from "@/lib/api/v1/errors"

/** Validates request inputs and throws one `invalid_parameter` error for all problems. */
export function parseInput<S extends z.ZodTypeAny>(
  schema: S,
  input: unknown,
  where: "query" | "path"
): z.output<S> {
  const result = schema.safeParse(input)
  if (result.success) return result.data
  throw errors.invalidParameters(
    result.error.issues.map(issue => ({
      parameter: issue.path.join(".") || where,
      message:
        issue.code === "unrecognized_keys"
          ? `Unknown parameter${issue.keys.length > 1 ? "s" : ""}: ${issue.keys.join(", ")}.`
          : issue.message
    }))
  )
}

/** Query string to a plain object. A parameter sent twice is rejected, not guessed at. */
export function queryToObject(
  searchParams: URLSearchParams
): Record<string, string> {
  const result: Record<string, string> = {}
  const duplicates: string[] = []
  for (const [key, value] of searchParams) {
    if (key in result) duplicates.push(key)
    result[key] = value
  }
  if (duplicates.length > 0) {
    throw errors.invalidParameters(
      [...new Set(duplicates)].map(parameter => ({
        parameter,
        message: "Send this parameter once."
      }))
    )
  }
  return result
}
