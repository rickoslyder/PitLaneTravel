/** Public name of this API version, as it appears in URLs. */
export const API_VERSION = "v1"

/**
 * Version of the response schema. It is in every success and error body.
 * Adding a field keeps the major number; removing or renaming a field, or
 * changing what one means, needs a new API version (`/api/v2`).
 */
export const SCHEMA_VERSION = "1.0"

export const API_BASE_PATH = "/api/v1"

export const API_DOCS_PATH = `${API_BASE_PATH}/openapi.json`

/** Name of the request header that carries a key without `Authorization`. */
export const API_KEY_HEADER = "x-api-key"
