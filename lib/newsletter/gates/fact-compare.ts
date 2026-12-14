/*
<ai_context>
Deterministic comparison helpers for structured facts. Gates 2 (live page) and
5 (database match) compare an item's fact_key / fact_value against an extracted
or stored value. Dates are normalised to their YYYY-MM-DD calendar date before
comparison so a stored timestamptz can be compared to a "2027-12-09" claim.
</ai_context>
*/

const ISO_TIMESTAMP_RE =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/

/** Normalise a value for comparison: Date or ISO timestamp -> YYYY-MM-DD, strings trimmed. */
export function normalizeForCompare(value: unknown): unknown {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null
    return value.toISOString().slice(0, 10)
  }
  if (Array.isArray(value)) return value.map(normalizeForCompare)
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = normalizeForCompare(v)
    }
    return out
  }
  if (typeof value === "string") {
    const trimmed = value.trim()
    if (ISO_TIMESTAMP_RE.test(trimmed)) {
      const parsed = Date.parse(trimmed)
      if (!Number.isNaN(parsed)) {
        return new Date(parsed).toISOString().slice(0, 10)
      }
    }
    return trimmed
  }
  return value
}

/** Deep equality after normalisation (dates become calendar dates). */
export function factsEqual(a: unknown, b: unknown): boolean {
  const na = normalizeForCompare(a)
  const nb = normalizeForCompare(b)
  if (Object.is(na, nb)) return true
  if (na === null || nb === null || na === undefined || nb === undefined) {
    return na === nb
  }
  if (Array.isArray(na) || Array.isArray(nb)) {
    if (!Array.isArray(na) || !Array.isArray(nb) || na.length !== nb.length) {
      return false
    }
    return na.every((v, i) => factsEqual(v, nb[i]))
  }
  if (typeof na === "object" && typeof nb === "object") {
    const ka = Object.keys(na as Record<string, unknown>).sort()
    const kb = Object.keys(nb as Record<string, unknown>).sort()
    if (ka.length !== kb.length) return false
    if (ka.join("\u0000") !== kb.join("\u0000")) return false
    return ka.every(k =>
      factsEqual(
        (na as Record<string, unknown>)[k],
        (nb as Record<string, unknown>)[k]
      )
    )
  }
  return false
}

/**
 * True when every key/value of `expected` is present and equal in `actual`.
 * Used by the live-page gate, where the page's structured data may carry extra
 * fields beyond the fact being checked.
 */
export function factContainedIn(expected: unknown, actual: unknown): boolean {
  if (expected === null || expected === undefined) return true
  if (actual === null || actual === undefined) return false
  const ne = normalizeForCompare(expected)
  const na = normalizeForCompare(actual)
  if (
    ne &&
    na &&
    typeof ne === "object" &&
    !Array.isArray(ne) &&
    typeof na === "object" &&
    !Array.isArray(na)
  ) {
    return Object.entries(ne as Record<string, unknown>).every(([k, v]) =>
      factContainedIn(v, (na as Record<string, unknown>)[k])
    )
  }
  return factsEqual(ne, na)
}

/**
 * The expected value for a fact. When fact_value is an object keyed by
 * fact_key (for example {"status": "cancelled"}), returns that key's value;
 * otherwise returns fact_value whole.
 */
export function expectedFactValue(
  factKey: string | null | undefined,
  factValue: unknown
): unknown {
  if (
    factKey &&
    factValue &&
    typeof factValue === "object" &&
    !Array.isArray(factValue)
  ) {
    const obj = factValue as Record<string, unknown>
    if (Object.prototype.hasOwnProperty.call(obj, factKey)) return obj[factKey]
  }
  return factValue
}
