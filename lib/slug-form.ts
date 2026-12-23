const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value)
}

/** A slug is a non-empty string that is not an id. `/races/<uuid>/history` 404s. */
export function isSlugForm(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && !isUuid(value)
}
