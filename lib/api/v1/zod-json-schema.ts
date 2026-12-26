import { z } from "zod"
import { isoDateSchema } from "@/lib/companion/dates"

/**
 * Turns the response and parameter schemas into JSON Schema (the dialect
 * OpenAPI 3.1 uses). Covers only the Zod features those schemas use and throws
 * on anything else, so a new feature fails a test instead of being documented
 * wrongly. Cross-field refinements have no JSON Schema form and are left out.
 */

export type JsonSchema = Record<string, unknown>

/** Schemas published once under `components.schemas` and referenced by name. */
export type NamedSchemas = ReadonlyMap<z.ZodTypeAny, string>

function withDescription(schema: z.ZodTypeAny, json: JsonSchema): JsonSchema {
  return schema.description
    ? { ...json, description: schema.description }
    : json
}

export function zodToJsonSchema(
  schema: z.ZodTypeAny,
  named: NamedSchemas = new Map(),
  /** The component being defined, so it is expanded rather than referenced. */
  expanding?: z.ZodTypeAny
): JsonSchema {
  if (schema === isoDateSchema) return { type: "string", format: "date" }
  const name = named.get(schema)
  if (name && schema !== expanding) {
    return { $ref: `#/components/schemas/${name}` }
  }
  const convert = (inner: z.ZodTypeAny) =>
    zodToJsonSchema(inner, named, expanding)
  return withDescription(schema, convertType(schema, convert, expanding, named))
}

function convertType(
  schema: z.ZodTypeAny,
  convert: (inner: z.ZodTypeAny) => JsonSchema,
  expanding: z.ZodTypeAny | undefined,
  named: NamedSchemas
): JsonSchema {
  if (schema instanceof z.ZodString) {
    const json: JsonSchema = { type: "string" }
    for (const check of schema._def.checks) {
      if (check.kind === "min") json.minLength = check.value
      else if (check.kind === "max") json.maxLength = check.value
      else if (check.kind === "regex") json.pattern = check.regex.source
      else if (check.kind === "url") json.format = "uri"
      else if (check.kind === "datetime") json.format = "date-time"
      else throw new Error(`Unsupported string check: ${check.kind}`)
    }
    return json
  }
  if (schema instanceof z.ZodNumber) {
    const json: JsonSchema = { type: "number" }
    for (const check of schema._def.checks) {
      if (check.kind === "int") json.type = "integer"
      else if (check.kind === "min") {
        json[check.inclusive ? "minimum" : "exclusiveMinimum"] = check.value
      } else if (check.kind === "max") {
        json[check.inclusive ? "maximum" : "exclusiveMaximum"] = check.value
      } else if (check.kind !== "finite") {
        throw new Error(`Unsupported number check: ${check.kind}`)
      }
    }
    return json
  }
  if (schema instanceof z.ZodBoolean) return { type: "boolean" }
  if (schema instanceof z.ZodLiteral) return { const: schema.value }
  if (schema instanceof z.ZodEnum) {
    return { type: "string", enum: [...schema.options] }
  }
  if (schema instanceof z.ZodArray) {
    const { minLength, maxLength, exactLength, type } = schema._def
    const min = exactLength?.value ?? minLength?.value
    const max = exactLength?.value ?? maxLength?.value
    return {
      type: "array",
      items: convert(type),
      ...(min !== undefined ? { minItems: min } : {}),
      ...(max !== undefined ? { maxItems: max } : {})
    }
  }
  if (schema instanceof z.ZodObject) {
    const shape = schema.shape as Record<string, z.ZodTypeAny>
    const required = Object.keys(shape).filter(key => !shape[key].isOptional())
    return {
      type: "object",
      properties: Object.fromEntries(
        Object.entries(shape).map(([key, value]) => [key, convert(value)])
      ),
      ...(required.length > 0 ? { required } : {}),
      ...(schema._def.unknownKeys === "strict"
        ? { additionalProperties: false }
        : {})
    }
  }
  if (schema instanceof z.ZodDiscriminatedUnion) {
    return { oneOf: (schema.options as z.ZodTypeAny[]).map(convert) }
  }
  if (schema instanceof z.ZodUnion) {
    return { anyOf: (schema.options as z.ZodTypeAny[]).map(convert) }
  }
  if (schema instanceof z.ZodNullable) {
    return { anyOf: [convert(schema.unwrap()), { type: "null" }] }
  }
  if (schema instanceof z.ZodOptional) return convert(schema.unwrap())
  if (schema instanceof z.ZodDefault) {
    return {
      ...convert(schema.removeDefault()),
      default: schema._def.defaultValue()
    }
  }
  // Refinements: document the underlying shape.
  if (schema instanceof z.ZodEffects) {
    const inner = schema.innerType() as z.ZodTypeAny
    return zodToJsonSchema(inner, named, expanding)
  }
  throw new Error(`Unsupported schema type: ${schema.constructor.name}`)
}
