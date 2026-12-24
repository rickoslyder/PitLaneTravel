import { COUNTRY_NAMES } from "@/lib/companion/country-names"

/** Lowercase, strip accents and punctuation, collapse whitespace. */
export function normaliseCountryKey(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u00a0\u2007\u202f]/g, " ")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[.'’`"(),]/g, " ")
    .replace(/[-–—/]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

const CODE_BY_KEY: ReadonlyMap<string, string> = (() => {
  const map = new Map<string, string>()
  for (const entry of COUNTRY_NAMES) {
    for (const label of [entry.name, ...entry.aliases]) {
      const key = normaliseCountryKey(label)
      const existing = map.get(key)
      if (existing !== undefined && existing !== entry.code) {
        throw new Error(
          `country alias "${label}" maps to both ${existing} and ${entry.code}`
        )
      }
      map.set(key, entry.code)
    }
  }
  return map
})()

const KNOWN_CODES: ReadonlySet<string> = new Set(
  COUNTRY_NAMES.map(entry => entry.code)
)

/**
 * Resolve a country name, alias or ISO-2 code to an uppercase ISO-2 code.
 * Returns null when it cannot be resolved; it never guesses.
 *
 * `extraNames` lets a caller add names seen in its own data (for example the
 * `name` column of `world_plugs`). Extra names never override built-in ones.
 */
export function normalizeCountryCode(
  input: string | null | undefined,
  extraNames?: ReadonlyMap<string, string>
): string | null {
  if (!input) return null
  const trimmed = input.trim()
  if (/^[A-Za-z]{2}$/.test(trimmed)) {
    const upper = trimmed.toUpperCase()
    if (KNOWN_CODES.has(upper)) return upper
    // "UK" is a common alias, not an ISO code. It is in the alias table.
  }
  const key = normaliseCountryKey(trimmed)
  if (!key) return null
  return CODE_BY_KEY.get(key) ?? extraNames?.get(key) ?? null
}

/** The canonical name and every alias for a code, or [] for an unknown code. */
export function resolveCountryAliases(code: string): string[] {
  const entry = COUNTRY_NAMES.find(item => item.code === code.toUpperCase())
  return entry ? [entry.name, ...entry.aliases] : []
}

export function canonicalCountryName(code: string): string | null {
  return (
    COUNTRY_NAMES.find(item => item.code === code.toUpperCase())?.name ?? null
  )
}
