import type { JsonSchema } from "@/lib/api/v1/zod-json-schema"

/**
 * A checker for the JSON Schema keywords the OpenAPI document uses, so tests
 * can hold real responses against the published document. An unknown keyword
 * is reported rather than ignored.
 */

const ANNOTATIONS = new Set(["description", "default", "format"])
const STRING_KEYWORDS = new Set(["minLength", "maxLength", "pattern"])
const NUMBER_KEYWORDS = new Set(["minimum", "maximum", "exclusiveMinimum"])
const ARRAY_KEYWORDS = new Set(["items", "minItems", "maxItems"])
const OBJECT_KEYWORDS = new Set([
  "properties",
  "required",
  "additionalProperties"
])

function typeOf(value: unknown): string {
  if (value === null) return "null"
  if (Array.isArray(value)) return "array"
  return Number.isInteger(value) ? "integer" : typeof value
}

export function checkJsonSchema(
  value: unknown,
  schema: JsonSchema,
  components: Record<string, JsonSchema>,
  path = "$"
): string[] {
  if (typeof schema.$ref === "string") {
    const name = schema.$ref.replace("#/components/schemas/", "")
    const target = components[name]
    if (!target) return [`${path}: unresolved ${schema.$ref}`]
    return checkJsonSchema(value, target, components, path)
  }
  const recurse = (v: unknown, s: unknown, p: string) =>
    checkJsonSchema(v, s as JsonSchema, components, p)
  const problems: string[] = []
  const object = value as Record<string, unknown>
  for (const [keyword, rule] of Object.entries(schema)) {
    if (ANNOTATIONS.has(keyword)) continue
    // As in JSON Schema, a keyword for one type says nothing about another.
    if (STRING_KEYWORDS.has(keyword) && typeof value !== "string") continue
    if (NUMBER_KEYWORDS.has(keyword) && typeof value !== "number") continue
    if (ARRAY_KEYWORDS.has(keyword) && !Array.isArray(value)) continue
    if (OBJECT_KEYWORDS.has(keyword) && typeOf(value) !== "object") continue
    const fail = () => problems.push(`${path}: fails ${keyword}`)
    switch (keyword) {
      case "type": {
        const actual = typeOf(value)
        if (actual !== rule && !(rule === "number" && actual === "integer")) {
          fail()
        }
        break
      }
      case "const":
        if (value !== rule) fail()
        break
      case "enum":
        if (!(rule as unknown[]).includes(value)) fail()
        break
      case "properties":
        for (const [key, child] of Object.entries(rule as JsonSchema)) {
          if (object?.[key] !== undefined) {
            problems.push(...recurse(object[key], child, `${path}.${key}`))
          }
        }
        break
      case "required":
        for (const key of rule as string[]) {
          if (object?.[key] === undefined) {
            problems.push(`${path}.${key}: missing`)
          }
        }
        break
      case "additionalProperties": {
        const known = Object.keys((schema.properties ?? {}) as JsonSchema)
        for (const key of Object.keys(object ?? {})) {
          if (!known.includes(key)) problems.push(`${path}.${key}: unexpected`)
        }
        break
      }
      case "items":
        ;(value as unknown[]).forEach((item, i) =>
          problems.push(...recurse(item, rule, `${path}[${i}]`))
        )
        break
      case "anyOf":
      case "oneOf": {
        const matches = (rule as JsonSchema[]).filter(
          option => recurse(value, option, path).length === 0
        ).length
        if (matches === 0 || (keyword === "oneOf" && matches > 1)) fail()
        break
      }
      case "minLength":
        if ((value as string).length < (rule as number)) fail()
        break
      case "maxLength":
        if ((value as string).length > (rule as number)) fail()
        break
      case "pattern":
        if (!new RegExp(rule as string).test(value as string)) fail()
        break
      case "minimum":
        if ((value as number) < (rule as number)) fail()
        break
      case "maximum":
        if ((value as number) > (rule as number)) fail()
        break
      case "exclusiveMinimum":
        if ((value as number) <= (rule as number)) fail()
        break
      case "minItems":
        if ((value as unknown[]).length < (rule as number)) fail()
        break
      case "maxItems":
        if ((value as unknown[]).length > (rule as number)) fail()
        break
      default:
        problems.push(`${path}: checker does not know ${keyword}`)
    }
  }
  return problems
}
