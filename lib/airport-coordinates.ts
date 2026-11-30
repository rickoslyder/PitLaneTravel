import airportCoordinateData from "@/data/airport-coordinates.json"
import { OFFICIAL_CIRCUIT_AIRPORTS } from "@/lib/airport-transfer"

/**
 * Generated from the OurAirports public-domain CSV by
 * scripts/generate-airport-coordinates.ts. Kept out of lib/airport-transfer.ts
 * so the JSON is not pulled into client bundles.
 */
const GENERATED_AIRPORT_COORDINATES = airportCoordinateData as Record<
  string,
  number[]
>

export function airportCoordinates(
  code: string | null | undefined
): { latitude: number; longitude: number } | null {
  if (!code) return null
  const needle = code.trim().toUpperCase()
  // Curated rows in OFFICIAL_CIRCUIT_AIRPORTS win over the generated list.
  for (const list of Object.values(OFFICIAL_CIRCUIT_AIRPORTS)) {
    const row = list.find(airport => airport.airportCode === needle)
    if (row) return { latitude: row.latitude, longitude: row.longitude }
  }
  const generated = GENERATED_AIRPORT_COORDINATES[needle]
  if (generated) {
    return { latitude: generated[0], longitude: generated[1] }
  }
  return null
}
