import type { z } from "zod"
import {
  API_BASE_PATH,
  API_DOCS_PATH,
  SCHEMA_VERSION
} from "@/lib/api/v1/constants"
import type { AnyEndpoint } from "@/lib/api/v1/endpoint"
import { API_ERROR_CODES, apiErrorBodySchema } from "@/lib/api/v1/errors"
import { KEY_RATE_POLICIES } from "@/lib/api/v1/rate-policy"
import { API_ENDPOINTS } from "@/lib/api/v1/registry"
import {
  provenanceSchema,
  raceSummarySchema,
  successEnvelope
} from "@/lib/api/v1/schemas"
import { zodToJsonSchema, type JsonSchema } from "@/lib/api/v1/zod-json-schema"
import {
  circuitNoteSchema,
  countrySchema,
  packingListSchema,
  practicalityNoteSchema
} from "@/lib/companion/schemas"
import { SITE_ORIGIN } from "@/lib/site-metadata"

const NAMED = new Map<z.ZodTypeAny, string>([
  [raceSummarySchema, "Race"],
  [provenanceSchema, "Provenance"],
  [countrySchema, "Country"],
  [practicalityNoteSchema, "PracticalityNote"],
  [circuitNoteSchema, "VenueNotes"],
  [packingListSchema, "PackingList"],
  [apiErrorBodySchema, "Error"]
])

const free = KEY_RATE_POLICIES.free

const DESCRIPTION = `Read-only access to the same sourced race weekend records that the Pit Lane Travel site shows.

**Keys.** Every endpoint except this document needs an API key, sent as \`Authorization: Bearer <key>\` or in the \`X-API-Key\` header. There is no self-serve signup: request a key through ${SITE_ORIGIN}/contact. The free tier covers everything in this version. Keep your key out of web pages and public code; the API is meant to be called from a server or a command line.

**Limits.** ${free.limit} requests per ${free.windowSeconds} seconds per key (provisional, and counted per server instance). Responses carry \`RateLimit-Limit\`, \`RateLimit-Remaining\`, \`RateLimit-Reset\` (seconds) and \`RateLimit-Policy\`; a 429 also carries \`Retry-After\`.

**Freshness.** Every success body has \`schema_version\`, \`generated_at\` and \`provenance\`, with sources, check dates or fetch times, and a \`stale\` flag. A fact we have not sourced is left out rather than estimated.

**Errors.** Failures use one envelope with a stable \`error.code\`, a \`message\` and a \`next_action\`.

**Versioning.** Fields may be added within \`schema_version\` ${SCHEMA_VERSION}. Removing, renaming or redefining a field means a new URL version.`

const SHARED_ERRORS = [
  "missing_api_key",
  "invalid_parameter",
  "method_not_allowed",
  "rate_limited",
  "internal_error",
  "api_keys_not_configured"
] as const

const ERROR_DESCRIPTIONS: Record<number, string> = {
  400: "A parameter is not valid.",
  401: "Missing, invalid or expired API key.",
  404: "No such record.",
  405: "Only GET is accepted.",
  429: "Rate limit reached.",
  500: "Unexpected failure.",
  503: "Data or key checking is temporarily unavailable."
}

const EXAMPLE_TIME = "2026-12-26T12:00:00.000Z"

function errorResponses(endpoint: AnyEndpoint) {
  const codes = [...SHARED_ERRORS, ...endpoint.errors]
  const statuses = [...new Set(codes.map(code => API_ERROR_CODES[code]))].sort()
  return Object.fromEntries(
    statuses.map(status => {
      const code = codes.find(c => API_ERROR_CODES[c] === status)!
      return [
        String(status),
        {
          description: ERROR_DESCRIPTIONS[status],
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Error" },
              example: {
                schema_version: SCHEMA_VERSION,
                generated_at: EXAMPLE_TIME,
                error: {
                  code,
                  status,
                  message: ERROR_DESCRIPTIONS[status],
                  next_action: `See ${API_DOCS_PATH}.`
                }
              }
            }
          }
        }
      ]
    })
  )
}

function parameters(schema: z.ZodTypeAny, location: "path" | "query") {
  const object = zodToJsonSchema(schema) as {
    properties?: Record<string, JsonSchema>
    required?: string[]
  }
  return Object.entries(object.properties ?? {}).map(([name, json]) => {
    const { description, ...rest } = json
    return {
      name,
      in: location,
      required: location === "path" || (object.required ?? []).includes(name),
      ...(description ? { description } : {}),
      schema: rest
    }
  })
}

/** A `curl` call for one endpoint's example request. */
export function curlExample(endpoint: AnyEndpoint): string {
  let path = endpoint.path
  for (const [name, value] of Object.entries(endpoint.example.params)) {
    path = path.replace(`{${name}}`, value)
  }
  const query = new URLSearchParams(endpoint.example.query).toString()
  const url = `${SITE_ORIGIN}${path}${query ? `?${query}` : ""}`
  return `curl -H "Authorization: Bearer $PITLANE_API_KEY" "${url}"`
}

/** The OpenAPI 3.1 document for every endpoint under `/api/v1`. */
export function buildOpenApiDocument() {
  const paths: Record<string, unknown> = {}
  for (const endpoint of API_ENDPOINTS) {
    paths[endpoint.path] = {
      get: {
        operationId: endpoint.operationId,
        summary: endpoint.summary,
        description: endpoint.description,
        tags: endpoint.tags,
        parameters: [
          ...parameters(endpoint.pathParams, "path"),
          ...parameters(endpoint.query, "query")
        ],
        "x-codeSamples": [{ lang: "Shell", source: curlExample(endpoint) }],
        responses: {
          "200": {
            description: "Success.",
            content: {
              "application/json": {
                schema: zodToJsonSchema(successEnvelope(endpoint.data), NAMED)
              }
            }
          },
          ...errorResponses(endpoint)
        }
      }
    }
  }
  paths[`${API_BASE_PATH}/openapi.json`] = {
    get: {
      operationId: "getOpenApiDocument",
      summary: "This document",
      description: "The OpenAPI description of the API. No key is needed.",
      tags: ["Documentation"],
      security: [],
      responses: {
        "200": {
          description: "Success.",
          content: { "application/json": { schema: { type: "object" } } }
        }
      }
    }
  }
  return {
    openapi: "3.1.0",
    info: {
      title: "Pit Lane Travel API",
      version: SCHEMA_VERSION,
      description: DESCRIPTION
    },
    servers: [{ url: SITE_ORIGIN }],
    security: [{ bearerKey: [] }, { headerKey: [] }],
    paths,
    components: {
      securitySchemes: {
        bearerKey: { type: "http", scheme: "bearer" },
        headerKey: { type: "apiKey", in: "header", name: "X-API-Key" }
      },
      schemas: Object.fromEntries(
        [...NAMED].map(([schema, name]) => [
          name,
          zodToJsonSchema(schema, NAMED, schema)
        ])
      )
    }
  }
}
