import airportCoordinateData from "@/data/airport-coordinates.json"
import { AIRPORT_IDENT_BY_NAME } from "@/lib/airport-idents"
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

function generatedCoordinates(
  key: string | null | undefined
): { latitude: number; longitude: number } | null {
  if (!key) return null
  const generated = GENERATED_AIRPORT_COORDINATES[key.trim().toUpperCase()]
  if (generated) {
    return { latitude: generated[0], longitude: generated[1] }
  }
  return null
}

export function airportCoordinates(
  code: string | null | undefined,
  name?: string | null
): { latitude: number; longitude: number } | null {
  if (code) {
    const needle = code.trim().toUpperCase()
    // Curated rows in OFFICIAL_CIRCUIT_AIRPORTS win over the generated list.
    for (const list of Object.values(OFFICIAL_CIRCUIT_AIRPORTS)) {
      const row = list.find(airport => airport.airportCode === needle)
      if (row) return { latitude: row.latitude, longitude: row.longitude }
    }
    const generated = generatedCoordinates(needle)
    if (generated) return generated
  }
  // Some listed airports have no IATA code; resolve them by name to their
  // OurAirports ICAO ident instead.
  if (!name) return null
  const ident = AIRPORT_IDENT_BY_NAME[name.trim()]
  return generatedCoordinates(ident)
}
