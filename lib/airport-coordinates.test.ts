import { readFileSync, readdirSync, statSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { airportCoordinates } from "./airport-coordinates"
import { OFFICIAL_CIRCUIT_AIRPORTS } from "./airport-transfer"

const root = process.cwd()

function walk(dir: string): string[] {
  return readdirSync(path.join(root, dir)).flatMap(name => {
    const rel = path.posix.join(dir, name)
    return statSync(path.join(root, rel)).isDirectory() ? walk(rel) : [rel]
  })
}

describe("airportCoordinates", () => {
  it("keeps curated circuit airport coordinates ahead of the generated list", () => {
    const curated = OFFICIAL_CIRCUIT_AIRPORTS.Madring.find(
      airport => airport.airportCode === "MAD"
    )!
    expect(airportCoordinates("MAD")).toEqual({
      latitude: curated.latitude,
      longitude: curated.longitude
    })
  })

  it("resolves a listed airport with no IATA code by its ICAO ident", () => {
    expect(airportCoordinates(null, "Le Mans-Arnage aerodrome")).toEqual({
      latitude: 47.9486,
      longitude: 0.2017
    })
  })
})

describe("airport coordinate data stays off the client", () => {
  it("keeps the generated JSON out of lib/airport-transfer.ts", () => {
    const source = readFileSync(
      path.join(root, "lib/airport-transfer.ts"),
      "utf8"
    )
    expect(source).not.toMatch(/data\/airport-coordinates\.json/)
  })

  it("is never imported by a use client module", () => {
    const files = [...walk("app"), ...walk("components")].filter(
      file => file.endsWith(".ts") || file.endsWith(".tsx")
    )
    const offenders: string[] = []
    for (const file of files) {
      const source = readFileSync(path.join(root, file), "utf8")
      if (!/^\s*["']use client["']/.test(source)) continue
      if (/["'][^"']*lib\/airport-coordinates["']/.test(source)) {
        offenders.push(file)
      }
    }
    expect(offenders).toEqual([])
  })
})
