import type { SelectCircuitLocation } from "@/db/schema"
import { formatDistanceKm, withMiles } from "@/lib/format-distance"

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

/**
 * Airport rows whose distance is measured from the map rather than an official
 * figure. These render as "about N km (M miles)"; every other row keeps a bare
 * "N km (M miles)".
 */
const APPROXIMATE_DISTANCE_IDS = new Set<string>([
  "5a181421-d911-4ace-9d49-da3ad4b78bc6",
  "37ddfd6f-e29d-4d5a-b4f2-0edd2bfa823d",
  "efe8f770-2f40-44ae-9ee5-ea094ac2a9b2",
  "78b94a7d-6640-4964-8dfd-0d11a32f9919",
  "4d857039-f107-4570-af45-ff87f9f9ce7f",
  "ee0ad07a-6408-4159-be03-66b73572894b",
  "d7329de0-eea5-40af-99da-1da7ceeddcb0",
  "175750d2-8ff6-488f-b861-6649ad61ec00",
  "ef18489e-7936-4839-8011-af28973c7c9d",
  "589f5eec-44b8-49f7-a1aa-720f6ce8a816",
  "fe194c8b-ce4f-4a21-9608-05e97c566c6a"
])

const APPROXIMATE_DISTANCE_CODES = new Set<string>([
  "MEX",
  "GRU",
  "BAH",
  "YUL",
  "AMS",
  "BUD",
  "MIA",
  "NGO",
  "JED",
  "SIN",
  "BCN"
])

export interface DistanceIdentity {
  id?: string | null
  airportCode?: string | null
}

function isApproximateDistance(
  identity: DistanceIdentity | null | undefined
): boolean {
  if (!identity) return false
  if (identity.id != null) return APPROXIMATE_DISTANCE_IDS.has(identity.id)
  if (identity.airportCode != null) {
    return APPROXIMATE_DISTANCE_CODES.has(identity.airportCode)
  }
  return false
}

export function displayDistanceKm(
  value: string | number | null | undefined,
  identity?: DistanceIdentity | null
): string | null {
  if (value == null) return null
  if (typeof value === "string") {
    const trimmed = value.trim()
    if (!trimmed) return null
    // Official phrases such as "about 15–20 km" are worded already; route them
    // through the shared formatter so they still gain miles and follow the same
    // rounding and unit rules.
    if (/\bkm\b/i.test(trimmed) && !/^\d+(\.\d+)?$/.test(trimmed)) {
      return withMiles(trimmed)
    }
  }
  const numeric = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(numeric) || numeric <= 0) return null
  return formatDistanceKm(numeric, {
    approximate: isApproximateDistance(identity)
  })
}

export interface CuratedAirport {
  name: string
  airportCode: string
  latitude: number
  longitude: number
  distanceKm: number | null
  /** Official distance already worded for display, used when a single km figure would be misleading. */
  distanceLabel?: string
  transferTime: string | null
  transferMode: string | null
  sourceUrl: string
}

const MADRING_SOURCE = "https://www.madring.com/en/how-to-get-there"
const ALGARVE_SOURCE =
  "https://autodromodoalgarve.com/pt/calendario-corridas/formula-1-grande-premio-de-portugal-2027/"
const ISTANBUL_SOURCE = "https://ticketing.formula1.com/turkiye/"
const SEPANG_SOURCE = "https://www.sepangcircuit.com/our-story"
const ARAGON_SOURCE =
  "https://www.motogp.com/en/calendar/2026/event/spain/86abdbde-5e3d-45b1-a1f0-f74044a90eb3?tab=overview"
const ADELAIDE_SOURCE =
  "https://adelaidegrandfinal.com.au/latest-news/visiting-from-interstate-or-overseas-plan-the-ultimate-bp-adelaide-grand-final-weekend"
const SACHSENRING_SOURCE =
  "https://www.sachsenring.de/sachsenring-inside/service-fuer-sachsenring-kunden/anreise/"
const MANDALIKA_SOURCE =
  "https://injourney.id/media-publication/article/bandara-lombok-lokasi-fasilitas-dan-akses-ke-mandalika"
const MUGELLO_SOURCE =
  "https://www.mugellocircuit.it/en/where-we-are/useful-numbers"
const MISANO_SOURCE =
  "https://www.motogp.com/en/news/2026/09/09/destination-misano-old-towns-motogp-fan-dreams-and-more/1089206"
const JEREZ_SOURCE = "https://secure.worldsbk.com/en/event/JER/2026"
const BURIRAM_SOURCE =
  "https://www.motogp.com/en/news/2026/02/10/destination-guide-for-thailand-grand-prix/873292"
const BRANDS_HATCH_SOURCE = "https://www.brandshatch.co.uk/about/how-to-find-us"
const RICARDO_TORMO_SOURCE = "https://www.circuitricardotormo.com/en/contact/"

export const OFFICIAL_CIRCUIT_AIRPORTS: Record<string, CuratedAirport[]> = {
  Madring: [
    {
      name: "Adolfo Suárez Madrid-Barajas Airport",
      airportCode: "MAD",
      latitude: 40.4936,
      longitude: -3.5668,
      distanceKm: 8,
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
      distanceLabel: "about 15–20 km",
      transferTime: null,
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
  ],
  "MotorLand Aragón": [
    {
      name: "Zaragoza Airport",
      airportCode: "ZAZ",
      latitude: 41.666111,
      longitude: -1.041667,
      distanceKm: 125,
      transferTime: null,
      transferMode: null,
      sourceUrl: ARAGON_SOURCE
    },
    {
      name: "Reus Airport",
      airportCode: "REU",
      latitude: 41.1475,
      longitude: 1.167222,
      distanceKm: null,
      transferTime: null,
      transferMode: null,
      sourceUrl: ARAGON_SOURCE
    }
  ],
  "Adelaide Street Circuit": [
    {
      name: "Adelaide Airport",
      airportCode: "ADL",
      latitude: -34.945,
      longitude: 138.530556,
      distanceKm: 11,
      transferTime: null,
      transferMode: null,
      sourceUrl: ADELAIDE_SOURCE
    }
  ],
  Sachsenring: [
    {
      name: "Dresden Airport",
      airportCode: "DRS",
      latitude: 51.134344,
      longitude: 13.768,
      distanceKm: 95,
      transferTime: null,
      transferMode: "Via the A4 towards Lichtenstein or Hohenstein-Ernstthal",
      sourceUrl: SACHSENRING_SOURCE
    },
    {
      name: "Leipzig/Halle Airport",
      airportCode: "LEJ",
      latitude: 51.424,
      longitude: 12.236389,
      distanceKm: 150,
      transferTime: null,
      transferMode: "Via the A14 and A4",
      sourceUrl: SACHSENRING_SOURCE
    },
    {
      name: "Prague Václav Havel Airport",
      airportCode: "PRG",
      latitude: 50.100833,
      longitude: 14.26,
      distanceKm: null,
      transferTime: null,
      transferMode: "By hire car",
      sourceUrl: SACHSENRING_SOURCE
    }
  ],
  "Pertamina Mandalika International Circuit": [
    {
      name: "Lombok International Airport (Zainuddin Abdul Madjid)",
      airportCode: "LOP",
      latitude: -8.757222,
      longitude: 116.276667,
      distanceKm: null,
      distanceLabel: "about 17–20 km",
      transferTime: "About 25–30 minutes",
      transferMode: "By road via the BIL–Mandalika bypass",
      sourceUrl: MANDALIKA_SOURCE
    }
  ],
  "Autodromo Internazionale del Mugello": [
    {
      name: "Florence Amerigo Vespucci Airport",
      airportCode: "FLR",
      latitude: 43.808611,
      longitude: 11.202778,
      distanceKm: 35,
      transferTime: null,
      transferMode: null,
      sourceUrl: MUGELLO_SOURCE
    },
    {
      name: "Bologna Guglielmo Marconi Airport",
      airportCode: "BLQ",
      latitude: 44.530833,
      longitude: 11.296944,
      distanceKm: 80,
      transferTime: null,
      transferMode: null,
      sourceUrl: MUGELLO_SOURCE
    },
    {
      name: "Pisa Galileo Galilei Airport",
      airportCode: "PSA",
      latitude: 43.682778,
      longitude: 10.395556,
      distanceKm: 130,
      transferTime: null,
      transferMode: null,
      sourceUrl: MUGELLO_SOURCE
    }
  ],
  "Misano World Circuit Marco Simoncelli": [
    {
      name: "Federico Fellini Airport (Rimini)",
      airportCode: "RMI",
      latitude: 44.019444,
      longitude: 12.609444,
      distanceKm: 17,
      transferTime: null,
      transferMode: null,
      sourceUrl: MISANO_SOURCE
    },
    {
      name: "Bologna Guglielmo Marconi Airport",
      airportCode: "BLQ",
      latitude: 44.530833,
      longitude: 11.296944,
      distanceKm: 145,
      transferTime: null,
      transferMode: null,
      sourceUrl: MISANO_SOURCE
    }
  ],
  "Circuito de Jerez - Ángel Nieto": [
    {
      name: "Jerez Airport",
      airportCode: "XRY",
      latitude: 36.7503641,
      longitude: -6.0662865,
      distanceKm: 18,
      transferTime: null,
      transferMode: "By taxi or car",
      sourceUrl: JEREZ_SOURCE
    },
    {
      name: "Seville Airport",
      airportCode: "SVQ",
      latitude: 37.42383,
      longitude: -5.90022,
      distanceKm: 95,
      transferTime: null,
      transferMode: "Hire a car and take the AP-4",
      sourceUrl: JEREZ_SOURCE
    }
  ],
  "Chang International Circuit": [
    {
      name: "Buriram Airport",
      airportCode: "BFV",
      latitude: 15.226758,
      longitude: 103.251239,
      distanceKm: 42,
      transferTime: null,
      transferMode: null,
      sourceUrl: BURIRAM_SOURCE
    }
  ],
  "Brands Hatch": [
    {
      name: "London Gatwick Airport",
      airportCode: "LGW",
      latitude: 51.148056,
      longitude: -0.190278,
      distanceKm: 60,
      transferTime: "30-45 minute drive",
      transferMode: "By road",
      sourceUrl: BRANDS_HATCH_SOURCE
    }
  ],
  "Circuit Ricardo Tormo": [
    {
      name: "Valencia Manises Airport",
      airportCode: "VLC",
      latitude: 39.4892327,
      longitude: -0.4780256,
      distanceKm: 15,
      transferTime: null,
      transferMode: "By road via the A-3, exit 334",
      sourceUrl: RICARDO_TORMO_SOURCE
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

/**
 * Re-measured road distances that replace a stored airport figure, so every
 * block of a page quotes the same number. The stored row is not changed.
 */
const CHECKED_AIRPORT_DISTANCE_KM: Record<string, Record<string, number>> = {
  "Circuit de Barcelona-Catalunya": { BCN: 44.9 }
}

export function withCheckedAirportDistance<
  T extends {
    airportCode?: string | null
    distanceFromCircuit?: string | null
  }
>(circuitName: string | null | undefined, airport: T): T {
  const checked = circuitName
    ? CHECKED_AIRPORT_DISTANCE_KM[circuitName]?.[airport.airportCode ?? ""]
    : undefined
  return checked === undefined
    ? airport
    : { ...airport, distanceFromCircuit: String(checked) }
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
  if (dbAirports.length > 0) {
    return dbAirports.map(airport =>
      withCheckedAirportDistance(circuit.name, airport)
    )
  }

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
      airport.distanceLabel ??
      (airport.distanceKm === null ? null : String(airport.distanceKm)),
    transferTime: airport.transferTime,
    airportCode: airport.airportCode,
    timezone: null,
    createdAt: new Date(0),
    updatedAt: new Date(0)
  }))
}
