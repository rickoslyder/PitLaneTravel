import { describe, expect, it } from "vitest"
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import {
  regionForCountry,
  regionFromLocation,
  TRAVEL_HUB_REGIONS
} from "./region-for-country"

const TABLE_COUNTRIES = [
  "Argentina",
  "Australia",
  "Austria",
  "Azerbaijan",
  "Bahrain",
  "Belgium",
  "Brazil",
  "Canada",
  "China",
  "Czechia",
  "France",
  "Germany",
  "Hungary",
  "Indonesia",
  "Italy",
  "Japan",
  "Malaysia",
  "Mexico",
  "Monaco",
  "Netherlands",
  "Portugal",
  "Qatar",
  "Saudi Arabia",
  "Singapore",
  "Spain",
  "Thailand",
  "Turkey",
  "United Arab Emirates",
  "United Kingdom",
  "United States"
] as const

describe("regionForCountry", () => {
  it("assigns a known region to every country on the travel hub tables", () => {
    const missing: string[] = []
    for (const country of TABLE_COUNTRIES) {
      const region = regionForCountry(country)
      if (!region || !TRAVEL_HUB_REGIONS.includes(region)) {
        missing.push(country)
      }
    }
    expect(missing).toEqual([])
  })

  it("follows the approved atlas grouping for edge cases", () => {
    expect(regionForCountry("Turkey")).toBe("Europe")
    expect(regionForCountry("Türkiye")).toBe("Europe")
    expect(regionForCountry("Azerbaijan")).toBe("Europe")
    expect(regionForCountry("Singapore")).toBe("Asia")
    expect(regionForCountry("United Arab Emirates")).toBe("Middle East")
    expect(regionForCountry("Australia")).toBe("Oceania")
    expect(regionForCountry("United States")).toBe("Americas")
    expect(regionForCountry("Czech Republic")).toBe("Europe")
  })

  it("returns null for an unknown country rather than guessing", () => {
    expect(regionForCountry("Atlantis")).toBeNull()
    expect(regionForCountry("")).toBeNull()
    expect(regionForCountry(null)).toBeNull()
  })

  it("reads the country from a city, country location string", () => {
    expect(regionFromLocation("Tuzla, Istanbul, Turkey")).toBe("Europe")
    expect(regionFromLocation("United Kingdom")).toBe("Europe")
  })

  it("covers every country named in the published A–Z tables", () => {
    const dir = path.join(process.cwd(), "content", "travel-hubs")
    const countries = new Set<string>()
    for (const file of readdirSync(dir).filter(name => name.endsWith(".md"))) {
      const source = readFileSync(path.join(dir, file), "utf8")
      for (const match of source.matchAll(
        /<tr id="[^"]+"><td><a[^>]+>[^<]+<\/a><\/td><td>([^<]+)<\/td>/g
      )) {
        const location = match[1]
        const country = location.split(",").at(-1)?.trim()
        if (country) countries.add(country)
      }
    }
    expect(countries.size).toBeGreaterThanOrEqual(30)
    const missing = [...countries].filter(country => !regionForCountry(country))
    expect(missing).toEqual([])
  })
})
