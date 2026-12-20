import type { CircuitType } from "@/data/indycar-circuit-types"

export type NascarCircuitType = CircuitType

/**
 * Oval, road or street, from the track class in the series' own track feed:
 * "Road Course" is a road course, "Street Course" a street circuit, and every
 * other class (Superspeedway, Intermediate, Short Track) is an oval.
 */
export function circuitTypeForFeedType(feedType: string): NascarCircuitType {
  const value = feedType.trim().toLowerCase()
  if (value.startsWith("road")) return "road"
  if (value.startsWith("street")) return "street"
  return "oval"
}
