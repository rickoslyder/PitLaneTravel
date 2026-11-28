import type { SelectCircuitLocation } from "@/db/schema"

const PLACEHOLDER_TRANSFER_TIME = /^\s*\d+\s*hour(\(s\))?s?\s*$/i

export function displayTransferTime(
  value: string | null | undefined
): string | null {
  if (value == null) return null
  const trimmed = value.trim()
  if (!trimmed) return null
  if (PLACEHOLDER_TRANSFER_TIME.test(trimmed)) return null
  if (/^airport code/i.test(trimmed)) return null
  return trimmed
}

export function displayDistanceKm(
  value: string | number | null | undefined
): string | null {
  if (value == null) return null
  const numeric = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(numeric) || numeric <= 0) return null
  const rounded = Math.round(numeric * 100) / 100
  return `${rounded} km`
}

export interface CuratedAirport {
  name: string
  airportCode: string
  latitude: number
  longitude: number
  distanceKm: number | null
  transferTime: string | null
  transferMode: string | null
  sourceUrl: string
}

const MADRING_SOURCE = "https://www.madring.com/en/how-to-get-there"
const ALGARVE_SOURCE =
  "https://autodromodoalgarve.com/pt/calendario-corridas/formula-1-grande-premio-de-portugal-2027/"
const ISTANBUL_SOURCE = "https://ticketing.formula1.com/turkiye/"
const SEPANG_SOURCE = "https://www.sepangcircuit.com/our-story"

export const OFFICIAL_CIRCUIT_AIRPORTS: Record<string, CuratedAirport[]> = {
  Madring: [
    {
      name: "Adolfo Suárez Madrid-Barajas Airport",
      airportCode: "MAD",
      latitude: 40.4936,
      longitude: -3.5668,
      distanceKm: null,
      transferTime: "About 10 minutes",
      transferMode:
        "Metro Line 8 from the airport to Feria de Madrid (MADRING South), or Cercanías C-1 from T4 to Valdebebas (MADRING North)",
      sourceUrl: MADRING_SOURCE
    }
  ],
  "Autódromo Internacional do Algarve": [
    {
      name: "Faro Airport",
      airportCode: "FAO",
      latitude: 37.0144,
      longitude: -7.9659,
      distanceKm: 81.8,
      transferTime: "About 53 minutes",
      transferMode: "By road via the A22",
      sourceUrl: ALGARVE_SOURCE
    },
    {
      name: "Lisbon Humberto Delgado Airport",
      airportCode: "LIS",
      latitude: 38.7742,
      longitude: -9.1358,
      distanceKm: 290,
      transferTime: "About 2 h 30 min",
      transferMode: "By road via the A2",
      sourceUrl: ALGARVE_SOURCE
    }
  ],
  "Istanbul Park": [
    {
      name: "Istanbul Sabiha Gökçen International Airport",
      airportCode: "SAW",
      latitude: 40.8986,
      longitude: 29.3092,
      distanceKm: null,
      transferTime: "About 20 minutes",
      transferMode: "By road",
      sourceUrl: ISTANBUL_SOURCE
    },
    {
      name: "Istanbul Airport",
      airportCode: "IST",
      latitude: 41.2753,
      longitude: 28.7519,
      distanceKm: 80,
      transferTime: null,
      transferMode: "Taxi or private transfer",
      sourceUrl: ISTANBUL_SOURCE
    }
  ],
  "Petronas Sepang International Circuit": [
    {
      name: "Kuala Lumpur International Airport",
      airportCode: "KUL",
      latitude: 2.7456,
      longitude: 101.7099,
      distanceKm: 14,
      transferTime: null,
      transferMode: "By road",
      sourceUrl: SEPANG_SOURCE
    }
  ]
}

export function curatedAirportMeta(
  circuitName: string | null | undefined,
  code: string | null | undefined
): CuratedAirport | null {
  if (!circuitName || !code) return null
  const airports = OFFICIAL_CIRCUIT_AIRPORTS[circuitName]
  if (!airports) return null
  return airports.find(airport => airport.airportCode === code) ?? null
}

export function displayAirportTransferTime(
  circuitName: string | null | undefined,
  airport: {
    transferTime?: string | null
    airportCode?: string | null
  }
): string | null {
  const direct = displayTransferTime(airport.transferTime)
  if (direct) return direct
  const meta = curatedAirportMeta(circuitName, airport.airportCode)
  return displayTransferTime(meta?.transferTime ?? null)
}

interface CircuitLike {
  id: string
  name: string
  locations?: SelectCircuitLocation[] | null
}

export function airportsForCircuit(
  circuit: CircuitLike | null | undefined
): SelectCircuitLocation[] {
  if (!circuit) return []

  const dbAirports = (circuit.locations ?? []).filter(
    location => location.type === "airport"
  )
  if (dbAirports.length > 0) return dbAirports

  const curated = OFFICIAL_CIRCUIT_AIRPORTS[circuit.name]
  if (!curated) return []

  return curated.map(airport => ({
    id: `curated-${airport.airportCode}`,
    circuitId: circuit.id,
    type: "airport",
    name: airport.name,
    description: null,
    address: null,
    placeId: null,
    latitude: String(airport.latitude),
    longitude: String(airport.longitude),
    distanceFromCircuit:
      airport.distanceKm === null ? null : String(airport.distanceKm),
    transferTime: airport.transferTime,
    airportCode: airport.airportCode,
    timezone: null,
    createdAt: new Date(0),
    updatedAt: new Date(0)
  }))
}
