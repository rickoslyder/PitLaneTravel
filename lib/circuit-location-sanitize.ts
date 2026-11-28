import { displayTransferTime } from "@/lib/airport-transfer"

const PLACEHOLDER_DESCRIPTION = /^\s*airport code\s*:/i

interface LocationText {
  description?: string | null
  transferTime?: string | null
}

/**
 * Drops placeholder text stored on circuit locations ("Airport code: BAH" in
 * the description, "1 hour" style transfer times) so it never reaches a
 * component, the serialized page data or structured data.
 */
export function sanitizeCircuitLocation<T extends LocationText>(
  location: T
): T {
  const description =
    typeof location.description === "string" &&
    PLACEHOLDER_DESCRIPTION.test(location.description)
      ? null
      : location.description
  const transferTime =
    typeof location.transferTime === "string"
      ? displayTransferTime(location.transferTime)
      : location.transferTime
  if (
    description === location.description &&
    transferTime === location.transferTime
  ) {
    return location
  }
  return { ...location, description, transferTime }
}

export function sanitizeCircuitLocations<T extends LocationText>(
  locations: readonly T[]
): T[] {
  return locations.map(sanitizeCircuitLocation)
}
