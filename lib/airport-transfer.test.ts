import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import type { SelectCircuitLocation } from "@/db/schema"
import {
  airportsForCircuit,
  curatedAirportMeta,
  displayAirportTransferTime,
  displayDistanceKm,
  displayTransferTime,
  OFFICIAL_CIRCUIT_AIRPORTS
} from "./airport-transfer"
import { airportCoordinates } from "./airport-coordinates"
import { officialAirportUrl } from "./official-airport-urls"

describe("displayTransferTime", () => {
  it("treats generic hour placeholders as unknown", () => {
    expect(displayTransferTime("1 hour")).toBeNull()
    expect(displayTransferTime("0 hour(s)")).toBeNull()
    expect(displayTransferTime("2 hour(s)")).toBeNull()
    expect(displayTransferTime("1 hour(s)")).toBeNull()
    expect(displayTransferTime(" 2 hours ")).toBeNull()
  })

  it("keeps real transfer times", () => {
    expect(displayTransferTime("About 53 minutes")).toBe("About 53 minutes")
    expect(displayTransferTime("  About 10 minutes  ")).toBe("About 10 minutes")
  })

  it("never returns junk or empty values", () => {
    expect(displayTransferTime("Airport code: BAH")).toBeNull()
    expect(displayTransferTime("")).toBeNull()
    expect(displayTransferTime(null)).toBeNull()
    expect(displayTransferTime(undefined)).toBeNull()
  })
})

describe("displayDistanceKm", () => {
  it("formats positive distances without trailing zeros", () => {
    expect(displayDistanceKm("81.8")).toBe("81.8 km (51 miles)")
    expect(displayDistanceKm(81.8)).toBe("81.8 km (51 miles)")
    expect(displayDistanceKm("81.80")).toBe("81.8 km (51 miles)")
    expect(displayDistanceKm(290)).toBe("290 km (180 miles)")
    expect(displayDistanceKm(14)).toBe("14 km (9 miles)")
  })

  it("returns null for missing or non-positive distances", () => {
    expect(displayDistanceKm(null)).toBeNull()
    expect(displayDistanceKm(undefined)).toBeNull()
    expect(displayDistanceKm("")).toBeNull()
    expect(displayDistanceKm("0")).toBeNull()
    expect(displayDistanceKm("-5")).toBeNull()
    expect(displayDistanceKm("not a number")).toBeNull()
  })

  it("routes official distance phrases through the shared formatter", () => {
    expect(displayDistanceKm("about 15–20 km")).toBe(
      "about 15–20 km (9–12 miles)"
    )
  })

  it("prefixes map-measured rows with about at their current and later values", () => {
    const mex = {
      id: "5a181421-d911-4ace-9d49-da3ad4b78bc6",
      airportCode: "MEX"
    }
    expect(displayDistanceKm("10", mex)).toBe("about 10 km (6 miles)")
    expect(displayDistanceKm("10.00", mex)).toBe("about 10 km (6 miles)")
    expect(displayDistanceKm(12, mex)).toBe("about 12 km (7 miles)")
    expect(displayDistanceKm("10", { id: mex.id })).toBe(
      "about 10 km (6 miles)"
    )
  })

  it("falls back to the airport code when no row id is available", () => {
    expect(displayDistanceKm("10", { airportCode: "MEX" })).toBe(
      "about 10 km (6 miles)"
    )
    expect(displayDistanceKm("5", { airportCode: "LAS" })).toBe(
      "5 km (3.1 miles)"
    )
  })

  it("leaves LAS and official distances without a listed id bare", () => {
    expect(
      displayDistanceKm("5", {
        id: "94e49294-45be-44b5-b31b-d27026c8a628",
        airportCode: "LAS"
      })
    ).toBe("5 km (3.1 miles)")
    expect(displayDistanceKm(29, { id: "not-a-listed-row" })).toBe(
      "29 km (18 miles)"
    )
    expect(displayDistanceKm(50, { id: "not-a-listed-row" })).toBe(
      "50 km (31 miles)"
    )
    expect(displayDistanceKm(29)).toBe("29 km (18 miles)")
    expect(displayDistanceKm(50)).toBe("50 km (31 miles)")
  })

  it("does not let the code override an unlisted row id", () => {
    expect(
      displayDistanceKm("10", { id: "some-other-row", airportCode: "MEX" })
    ).toBe("10 km (6 miles)")
  })
})

describe("OFFICIAL_CIRCUIT_AIRPORTS", () => {
  it("covers the circuits that have no airport rows", () => {
    expect(Object.keys(OFFICIAL_CIRCUIT_AIRPORTS).sort()).toEqual(
      [
        "Adelaide Street Circuit",
        "Autodromo Internazionale del Mugello",
        "Autódromo Internacional do Algarve",
        "Brands Hatch",
        "Chang International Circuit",
        "Circuito de Jerez - Ángel Nieto",
        "Circuit Ricardo Tormo",
        "Istanbul Park",
        "Madring",
        "Misano World Circuit Marco Simoncelli",
        "MotorLand Aragón",
        "Pertamina Mandalika International Circuit",
        "Petronas Sepang International Circuit",
        "Sachsenring"
      ].sort()
    )
  })

  it("only contains sourced airports with usable coordinates", () => {
    for (const airports of Object.values(OFFICIAL_CIRCUIT_AIRPORTS)) {
      expect(airports.length).toBeGreaterThan(0)
      for (const airport of airports) {
        expect(airport.sourceUrl).toMatch(/^https:\/\//)
        expect(airport.airportCode).toMatch(/^[A-Z]{3}$/)
        expect(Number.isFinite(airport.latitude)).toBe(true)
        expect(Number.isFinite(airport.longitude)).toBe(true)
        expect(Math.abs(airport.latitude)).toBeLessThanOrEqual(90)
        expect(Math.abs(airport.longitude)).toBeLessThanOrEqual(180)
        expect(airport.distanceKm === null || airport.distanceKm > 0).toBe(true)
      }
    }
  })
})

describe("airportsForCircuit", () => {
  it("falls back to curated airports for known circuits without DB rows", () => {
    const madring = airportsForCircuit({ id: "c1", name: "Madring" })
    expect(madring).toHaveLength(1)
    expect(madring[0]).toMatchObject({
      id: "curated-MAD",
      circuitId: "c1",
      type: "airport",
      name: "Adolfo Suárez Madrid-Barajas Airport",
      airportCode: "MAD",
      description: null,
      address: null,
      placeId: null,
      distanceFromCircuit: null,
      transferTime: "About 10 minutes",
      timezone: null
    })
    expect(madring[0].latitude).toBe("40.4936")
    expect(madring[0].longitude).toBe("-3.5668")

    const algarve = airportsForCircuit({
      id: "c2",
      name: "Autódromo Internacional do Algarve"
    })
    expect(algarve.map(a => a.airportCode)).toEqual(["FAO", "LIS"])
    expect(algarve[0].distanceFromCircuit).toBe("81.8")

    const istanbul = airportsForCircuit({ id: "c3", name: "Istanbul Park" })
    expect(istanbul.map(a => a.airportCode)).toEqual(["SAW", "IST"])
    expect(istanbul[0].distanceFromCircuit).toBe("about 15–20 km")
    expect(istanbul[0].transferTime).toBeNull()
    expect(displayDistanceKm(istanbul[0].distanceFromCircuit)).toBe(
      "about 15–20 km (9–12 miles)"
    )
    expect(curatedAirportMeta("Istanbul Park", "SAW")?.distanceLabel).toBe(
      "about 15–20 km"
    )

    const sepang = airportsForCircuit({
      id: "c4",
      name: "Petronas Sepang International Circuit"
    })
    expect(sepang.map(a => a.airportCode)).toEqual(["KUL"])
  })

  it("falls back to curated airports for newly covered circuits", () => {
    const jerez = airportsForCircuit({
      id: "c5",
      name: "Circuito de Jerez - Ángel Nieto"
    })
    expect(jerez.map(a => a.airportCode)).toEqual(["XRY", "SVQ"])
    expect(jerez[0].distanceFromCircuit).toBe("18")
    expect(jerez[0].transferTime).toBeNull()
    expect(jerez[1].distanceFromCircuit).toBe("95")
    expect(jerez[1].transferTime).toBeNull()
    expect(
      curatedAirportMeta("Circuito de Jerez - Ángel Nieto", "SVQ")?.transferMode
    ).toBe("Hire a car and take the AP-4")

    const brandsHatch = airportsForCircuit({
      id: "c6",
      name: "Brands Hatch"
    })
    expect(brandsHatch.map(a => a.airportCode)).toEqual(["LGW"])
    expect(brandsHatch[0].transferTime).toBe("30-45 minute drive")
  })

  it("prefers DB airport rows when present", () => {
    const dbAirport = {
      id: "db-1",
      circuitId: "c1",
      type: "airport",
      name: "Adolfo Suárez Madrid-Barajas Airport",
      description: "Airport code: MAD",
      address: null,
      placeId: "pid-1",
      latitude: "40.4936",
      longitude: "-3.5668",
      distanceFromCircuit: "12.00",
      transferTime: "1 hour",
      airportCode: "MAD",
      timezone: null,
      createdAt: new Date(0),
      updatedAt: new Date(0)
    } as SelectCircuitLocation

    const result = airportsForCircuit({
      id: "c1",
      name: "Madring",
      locations: [dbAirport]
    })

    expect(result).toEqual([dbAirport])
  })

  it("returns nothing for unknown circuits without rows", () => {
    expect(airportsForCircuit({ id: "c9", name: "Unknown Circuit" })).toEqual(
      []
    )
    expect(airportsForCircuit(null)).toEqual([])
  })
})

describe("curatedAirportMeta and displayAirportTransferTime", () => {
  it("exposes transfer mode and source for curated entries", () => {
    const meta = curatedAirportMeta("Istanbul Park", "SAW")
    expect(meta?.transferMode).toBe("By road")
    expect(meta?.sourceUrl).toBe("https://ticketing.formula1.com/turkiye/")
    expect(curatedAirportMeta("Madring", "XXX")).toBeNull()
  })

  it("replaces a placeholder DB transfer time with the curated one", () => {
    expect(
      displayAirportTransferTime("Petronas Sepang International Circuit", {
        airportCode: "KUL",
        transferTime: "2 hour(s)"
      })
    ).toBeNull()

    expect(
      displayAirportTransferTime("Madring", {
        airportCode: "MAD",
        transferTime: "1 hour"
      })
    ).toBe("About 10 minutes")

    expect(
      displayAirportTransferTime("Autódromo Internacional do Algarve", {
        airportCode: "FAO",
        transferTime: "About 53 minutes"
      })
    ).toBe("About 53 minutes")
  })
})

describe("Japan and Singapore locator coordinates", () => {
  it("plots NGO, NKM, SIN and XSP for the race locators", () => {
    expect(airportCoordinates("NGO")?.latitude).toBeCloseTo(34.858, 3)
    expect(airportCoordinates("NGO")?.longitude).toBeCloseTo(136.805, 3)
    expect(airportCoordinates("NKM")?.latitude).toBeCloseTo(35.256, 2)
    expect(airportCoordinates("SIN")?.latitude).toBeCloseTo(1.36, 1)
    expect(airportCoordinates("XSP")?.longitude).toBeCloseTo(103.868, 2)
  })
})

describe("official airport URLs for previously unlinked codes", () => {
  it("has a real official page for each listed code", () => {
    const expected: Record<string, string> = {
      BFV: "https://minisite.airports.go.th/buriram/home",
      FSZ: "https://www.mtfuji-shizuokaairport.jp/english/",
      GRB: "https://www.flygrb.com/",
      GRQ: "https://www.groningenairport.nl/en",
      GYN: "https://www4.infraero.gov.br/aeroportos/aeroporto-de-goiania-santa-genoveva/",
      KUL: "https://www.malaysiaairports.com.my/en/klia1",
      MFD: "https://mansfieldlahmairport.com/",
      SBM: "https://www.sheboygancounty.com/departments/departments-r-z/transportation/airport"
    }
    for (const [code, href] of Object.entries(expected)) {
      expect(officialAirportUrl(code)).toBe(href)
    }
  })
})

function repoAirportCodes(): string[] {
  const root = process.cwd()
  const codes = new Set<string>()

  const hubDir = path.join(root, "content/circuit-hubs")
  for (const file of readdirSync(hubDir)) {
    if (!file.endsWith(".json")) continue
    const text = readFileSync(path.join(hubDir, file), "utf8")
    for (const match of text.matchAll(/"code"\s*:\s*"([A-Z]{3})"/g)) {
      codes.add(match[1])
    }
  }

  for (const file of [
    "lib/travel-hub-circuits.ts",
    "lib/travel-hub-circuits.test.ts"
  ]) {
    const text = readFileSync(path.join(root, file), "utf8")
    for (const match of text.matchAll(/"([A-Z]{3})"/g)) codes.add(match[1])
  }

  for (const list of Object.values(OFFICIAL_CIRCUIT_AIRPORTS)) {
    for (const airport of list) codes.add(airport.airportCode)
  }

  const urls = readFileSync(
    path.join(root, "lib/official-airport-urls.ts"),
    "utf8"
  )
  for (const match of urls.matchAll(/^\s{2}([A-Z]{3}):/gm)) {
    codes.add(match[1])
  }

  return [...codes].sort()
}

describe("airportCoordinates covers every listed airport", () => {
  it("resolves every IATA code named in the travel content", () => {
    const codes = repoAirportCodes()
    expect(codes.length).toBeGreaterThan(50)
    const missing = codes.filter(code => airportCoordinates(code) == null)
    expect(missing).toEqual([])
  })

  it("resolves the airports used by race-page locator maps", () => {
    const codes = [
      "IND",
      "ORD",
      "CDG",
      "NTE",
      "FSZ",
      "HND",
      "NRT",
      "LAX",
      "LGB",
      "BER",
      "LEJ",
      "PRG",
      "KUL",
      "NGO",
      "NKM",
      "SIN",
      "XSP"
    ]
    for (const code of codes) {
      expect(airportCoordinates(code), code).not.toBeNull()
    }
  })

  it("matches known coordinates within a small tolerance", () => {
    const known: Record<string, [number, number]> = {
      IND: [39.7173, -86.2944],
      CDG: [49.009, 2.5541],
      LAX: [33.9425, -118.408],
      BER: [52.3617, 13.5023],
      HND: [35.5497, 139.787]
    }
    for (const [code, [latitude, longitude]] of Object.entries(known)) {
      const point = airportCoordinates(code)
      expect(point, code).not.toBeNull()
      expect(point!.latitude).toBeCloseTo(latitude, 2)
      expect(point!.longitude).toBeCloseTo(longitude, 2)
    }
  })
})
