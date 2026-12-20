import { FEATURED_CIRCUIT_PROFILES } from "@/lib/home-page-copy"
import { raceDescriptionForDisplay } from "@/lib/race-description"

/** Sourced intro copy for each featured-circuit profile. */
export const FEATURED_CIRCUIT_DESCRIPTIONS: Record<
  (typeof FEATURED_CIRCUIT_PROFILES)[number]["id"],
  string
> = {
  monaco:
    "The Circuit de Monaco runs through the streets of Monte-Carlo and La Condamine, around the harbour. It hosts the F1 Monaco Grand Prix and the Monaco E-Prix.",
  silverstone:
    "Silverstone is on the Northamptonshire–Buckinghamshire border, between Towcester and Brackley. It hosts the F1 British Grand Prix and MotoGP's British Grand Prix.",
  monza:
    "The Autodromo Nazionale Monza is inside Monza Park, north-east of Milan. It hosts the F1 Italian Grand Prix."
}

export function isProvisionalCalendarNote(
  text: string | null | undefined
): boolean {
  if (!text) return false
  return /provisional/i.test(text) && /dates are from|calendar/i.test(text)
}

export function featuredCircuitDescription(race: {
  slug?: string | null
  description?: string | null
  circuit?: { name?: string | null } | null
}): string {
  const name = race.circuit?.name ?? ""
  const profile = FEATURED_CIRCUIT_PROFILES.find(entry =>
    entry.match.test(name)
  )
  if (profile) return FEATURED_CIRCUIT_DESCRIPTIONS[profile.id]
  const description = raceDescriptionForDisplay(race.slug, race.description)
  return isProvisionalCalendarNote(description) ? "" : description
}
