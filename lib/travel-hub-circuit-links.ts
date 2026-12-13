import type { CircuitHubTravelSectionId } from "@/lib/circuit-hub-data"

const HASH_TO_SECTION: Record<string, CircuitHubTravelSectionId> = {
  "getting-there": "getting-there",
  "getting-around": "getting-around",
  "getting-around-on-race-weekend": "getting-around",
  "where-to-stay": "where-to-stay"
}

const CIRCUIT_SECTION_HREF =
  /^\/circuits\/([a-z0-9]+(?:-[a-z0-9]+)*)#([A-Za-z0-9-]+)$/

export type TravelHubCircuitLinkContext = {
  hasSection: (slug: string, section: CircuitHubTravelSectionId) => boolean
  fallbackHref: (slug: string) => string
}

export function travelHubSectionFromHash(
  hash: string
): CircuitHubTravelSectionId | null {
  return HASH_TO_SECTION[hash] ?? null
}

/**
 * Keep a link to a circuit travel section only when that section exists
 * on the hub. Otherwise use the race or series page, never a missing hash.
 */
export function resolveTravelHubCircuitHref(
  href: string,
  context: TravelHubCircuitLinkContext
): string {
  const match = CIRCUIT_SECTION_HREF.exec(href)
  if (!match) return href
  const [, slug, hash] = match
  const section = travelHubSectionFromHash(hash)
  if (!section) return href
  if (context.hasSection(slug, section)) return href
  return context.fallbackHref(slug)
}
