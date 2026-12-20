/*
 * Regions for browsing the circuits index. Plain data with no server
 * imports, so the browser bundle can use it.
 */

/** The regions the circuits index can be browsed by, in display order. */
export const CIRCUIT_REGIONS = [
  { slug: "europe", name: "Europe" },
  { slug: "americas", name: "Americas" },
  { slug: "asia-pacific", name: "Asia-Pacific" },
  { slug: "middle-east", name: "Middle East" }
] as const

export type CircuitRegionSlug = (typeof CIRCUIT_REGIONS)[number]["slug"]

const REGION_BY_COUNTRY: Record<string, CircuitRegionSlug> = {
  argentina: "americas",
  australia: "asia-pacific",
  austria: "europe",
  azerbaijan: "europe",
  bahrain: "middle-east",
  belgium: "europe",
  brazil: "americas",
  canada: "americas",
  china: "asia-pacific",
  czechia: "europe",
  "czech republic": "europe",
  france: "europe",
  germany: "europe",
  hungary: "europe",
  india: "asia-pacific",
  indonesia: "asia-pacific",
  italy: "europe",
  japan: "asia-pacific",
  malaysia: "asia-pacific",
  mexico: "americas",
  monaco: "europe",
  netherlands: "europe",
  portugal: "europe",
  qatar: "middle-east",
  "saudi arabia": "middle-east",
  singapore: "asia-pacific",
  spain: "europe",
  thailand: "asia-pacific",
  turkey: "europe",
  "united arab emirates": "middle-east",
  "united kingdom": "europe",
  "united states": "americas"
}

/** Null for a country not on the list, so the card is never misfiled. */
export function circuitRegionForCountry(
  country: string | null | undefined
): CircuitRegionSlug | null {
  if (!country) return null
  return REGION_BY_COUNTRY[country.trim().toLowerCase()] ?? null
}
