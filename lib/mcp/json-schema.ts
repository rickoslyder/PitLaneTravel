import { z } from "zod"

/**
 * Turns the small subset of Zod used by the MCP tool inputs into a JSON Schema
 * for `tools/list`, so each tool has one definition and the advertised schema
 * cannot drift from the validator. Anything outside the subset throws, which
 * fails the schema test instead of advertising a wrong shape.
 */

export type JsonSchema = {
  type?: "object" | "string" | "number" | "integer" | "boolean" | "array"
  description?: string
  properties?: Record<string, JsonSchema>
  required?: string[]
  additionalProperties?: boolean
  enum?: string[]
  items?: JsonSchema
  minimum?: number
  maximum?: number
  minLength?: number
  maxLength?: number
  minItems?: number
  maxItems?: number
  default?: string | number | boolean
  pattern?: string
}

function unwrap(schema: z.ZodTypeAny): {
  inner: z.ZodTypeAny
  optional: boolean
  fallback?: unknown
} {
  let current = schema
  let optional = false
  let fallback: unknown
  for (;;) {
    if (current instanceof z.ZodOptional) {
      optional = true
      current = current.unwrap()
    } else if (current instanceof z.ZodDefault) {
      optional = true
      fallback = current._def.defaultValue()
      current = current._def.innerType
    } else {
      return { inner: current, optional, fallback }
    }
  }
}

function convert(schema: z.ZodTypeAny): JsonSchema {
  const { inner, fallback } = unwrap(schema)
  const description = schema.description ?? inner.description
  const base: JsonSchema = description ? { description } : {}
  const withDefault = (value: JsonSchema): JsonSchema =>
    fallback === undefined
      ? value
      : { ...value, default: fallback as string | number | boolean }

  if (inner instanceof z.ZodString) {
    const out: JsonSchema = { ...base, type: "string" }
    for (const check of inner._def.checks) {
      if (check.kind === "min") out.minLength = check.value
      else if (check.kind === "max") out.maxLength = check.value
      else if (check.kind === "regex") out.pattern = check.regex.source
      else if (check.kind !== "trim") {
        throw new Error(`unsupported string check: ${check.kind}`)
      }
    }
    return withDefault(out)
  }
  if (inner instanceof z.ZodNumber) {
    const out: JsonSchema = { ...base, type: "number" }
    for (const check of inner._def.checks) {
      if (check.kind === "int") out.type = "integer"
      else if (check.kind === "min") out.minimum = check.value
      else if (check.kind === "max") out.maximum = check.value
      else throw new Error(`unsupported number check: ${check.kind}`)
    }
    return withDefault(out)
  }
  if (inner instanceof z.ZodBoolean) {
    return withDefault({ ...base, type: "boolean" })
  }
  if (inner instanceof z.ZodEnum) {
    return withDefault({
      ...base,
      type: "string",
      enum: [...(inner.options as string[])]
    })
  }
  if (inner instanceof z.ZodArray) {
    const out: JsonSchema = {
      ...base,
      type: "array",
      items: convert(inner.element)
    }
    if (inner._def.minLength) out.minItems = inner._def.minLength.value
    if (inner._def.maxLength) out.maxItems = inner._def.maxLength.value
    return out
  }
  if (inner instanceof z.ZodObject) {
    const properties: Record<string, JsonSchema> = {}
    const required: string[] = []
    for (const [key, value] of Object.entries(
      inner.shape as Record<string, z.ZodTypeAny>
    )) {
      properties[key] = convert(value)
      if (!unwrap(value).optional) required.push(key)
    }
    const out: JsonSchema = {
      ...base,
      type: "object",
      properties,
      additionalProperties: false
    }
    if (required.length > 0) out.required = required
    return out
  }
  throw new Error(`unsupported zod type: ${inner.constructor.name}`)
}

/** JSON Schema for a tool's `.strict()` input object. */
export function toJsonSchema(schema: z.ZodObject<z.ZodRawShape>): JsonSchema {
  return convert(schema)
}
