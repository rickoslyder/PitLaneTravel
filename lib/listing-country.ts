/**
 * One label per country for the calendar filters. Stored race rows use both
 * short and long forms ("UK" and "United Kingdom"); the data is not changed.
 */

import {
  canonicalCountryName,
  normalizeCountryCode
} from "@/lib/companion/country-normaliser"

/** Where the calendar's wording differs from the reference list. */
const LABEL_OVERRIDES: Record<string, string> = { TR: "Turkey" }

/** Other spellings a visitor may type, so search still finds them. */
const SEARCH_SPELLINGS: Record<string, readonly string[]> = {
  AE: ["UAE"],
  GB: ["UK"],
  TR: ["Türkiye"],
  US: ["USA"]
}

/** The stored value is kept when the country is not recognised. */
export function listingCountry(country: string | null | undefined): {
  label: string
  searchTerms: string[]
} {
  const raw = country?.trim() ?? ""
  const code = normalizeCountryCode(raw)
  if (!code) return { label: raw, searchTerms: [] }
  const label = LABEL_OVERRIDES[code] ?? canonicalCountryName(code) ?? raw
  const searchTerms = [raw, ...(SEARCH_SPELLINGS[code] ?? [])].filter(
    term => term !== label
  )
  return { label, searchTerms: [...new Set(searchTerms)] }
}
