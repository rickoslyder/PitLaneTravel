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
    expect(displayTransferTime("  About 10 minutes  ")).toBe(
      "About 10 minutes"
    )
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
    expect(displayDistanceKm("81.8")).toBe("81.8 km")
    expect(displayDistanceKm(81.8)).toBe("81.8 km")
    expect(displayDistanceKm("81.80")).toBe("81.8 km")
    expect(displayDistanceKm(290)).toBe("290 km")
    expect(displayDistanceKm(14)).toBe("14 km")
  })

  it("returns null for missing or non-positive distances", () => {
    expect(displayDistanceKm(null)).toBeNull()
    expect(displayDistanceKm(undefined)).toBeNull()
    expect(displayDistanceKm("")).toBeNull()
    expect(displayDistanceKm("0")).toBeNull()
    expect(displayDistanceKm("-5")).toBeNull()
    expect(displayDistanceKm("not a number")).toBeNull()
  })
})

describe("OFFICIAL_CIRCUIT_AIRPORTS", () => {
  it("covers the four circuits that have no airport rows", () => {
    expect(Object.keys(OFFICIAL_CIRCUIT_AIRPORTS).sort()).toEqual(
      [
        "Autódromo Internacional do Algarve",
        "Istanbul Park",
        "Madring",
        "Petronas Sepang International Circuit"
      ].sort()
    )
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

    const sepang = airportsForCircuit({
      id: "c4",
      name: "Petronas Sepang International Circuit"
    })
    expect(sepang.map(a => a.airportCode)).toEqual(["KUL"])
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
    expect(airportsForCircuit({ id: "c9", name: "Unknown Circuit" })).toEqual([])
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
