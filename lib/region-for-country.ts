export const TRAVEL_HUB_REGIONS = [
  "Europe",
  "Americas",
  "Asia",
  "Middle East",
  "Oceania"
] as const

export type TravelHubRegion = (typeof TRAVEL_HUB_REGIONS)[number]

/**
 * Calendar regions used on the travel hubs, not strict continental
 * geography. Turkey and Azerbaijan sit with Europe, matching the approved
 * circuit atlas grouping.
 */
const COUNTRY_REGION: Record<string, TravelHubRegion> = {
  Argentina: "Americas",
  Australia: "Oceania",
  Austria: "Europe",
  Azerbaijan: "Europe",
  Bahrain: "Middle East",
  Belgium: "Europe",
  Brazil: "Americas",
  Canada: "Americas",
  China: "Asia",
  Czechia: "Europe",
  "Czech Republic": "Europe",
  France: "Europe",
  Germany: "Europe",
  Hungary: "Europe",
  Indonesia: "Asia",
  Italy: "Europe",
  Japan: "Asia",
  Malaysia: "Asia",
  Mexico: "Americas",
  Monaco: "Europe",
  Netherlands: "Europe",
  Portugal: "Europe",
  Qatar: "Middle East",
  "Saudi Arabia": "Middle East",
  Singapore: "Asia",
  Spain: "Europe",
  Thailand: "Asia",
  Turkey: "Europe",
  Türkiye: "Europe",
  "United Arab Emirates": "Middle East",
  UAE: "Middle East",
  "United Kingdom": "Europe",
  UK: "Europe",
  "Great Britain": "Europe",
  "United States": "Americas",
  USA: "Americas",
  "United States of America": "Americas"
}

const ALIASES: Record<string, string> = {
  "the netherlands": "Netherlands",
  holland: "Netherlands",
  "republic of turkey": "Turkey",
  england: "United Kingdom",
  scotland: "United Kingdom",
  wales: "United Kingdom",
  britain: "United Kingdom",
  "u.s.": "United States",
  "u.s.a.": "United States",
  america: "United States"
}

export function regionForCountry(
  country: string | null | undefined
): TravelHubRegion | null {
  if (!country) return null
  const trimmed = country.trim()
  if (!trimmed) return null
  const direct = COUNTRY_REGION[trimmed]
  if (direct) return direct
  const lower = trimmed.toLowerCase()
  for (const [name, region] of Object.entries(COUNTRY_REGION)) {
    if (name.toLowerCase() === lower) return region
  }
  const alias = ALIASES[lower]
  if (alias) return COUNTRY_REGION[alias] ?? null
  return null
}

export function countryFromLocation(location: string): string | null {
  const parts = location
    .split(",")
    .map(part => part.trim())
    .filter(Boolean)
  if (parts.length === 0) return null
  return parts[parts.length - 1] ?? null
}

export function regionFromLocation(
  location: string | null | undefined
): TravelHubRegion | null {
  if (!location) return null
  return regionForCountry(countryFromLocation(location))
}
