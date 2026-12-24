import { describe, expect, it } from "vitest"
import {
  canonicalCountryName,
  normalizeCountryCode,
  resolveCountryAliases
} from "@/lib/companion/country-normaliser"

describe("normalizeCountryCode", () => {
  it.each([
    ["USA", "US"],
    ["United States", "US"],
    ["United States of America", "US"],
    ["U.S.A.", "US"],
    ["UAE", "AE"],
    ["United Arab Emirates", "AE"],
    ["UK", "GB"],
    ["United Kingdom", "GB"],
    ["Great Britain", "GB"],
    ["England", "GB"],
    ["Czechia", "CZ"],
    ["Czech Republic", "CZ"],
    ["The Netherlands", "NL"],
    ["Türkiye", "TR"],
    ["Turkey", "TR"],
    ["Korea, Republic of", "KR"],
    ["Cote d'Ivoire", "CI"],
    ["Côte d’Ivoire", "CI"],
    ["  belgium ", "BE"],
    ["BE", "BE"],
    ["be", "BE"],
    ["gb", "GB"]
  ])("%s -> %s", (input, expected) => {
    expect(normalizeCountryCode(input)).toBe(expected)
  })

  it("returns null instead of guessing", () => {
    expect(normalizeCountryCode("")).toBeNull()
    expect(normalizeCountryCode(null)).toBeNull()
    expect(normalizeCountryCode(undefined)).toBeNull()
    expect(normalizeCountryCode("Narnia")).toBeNull()
    expect(normalizeCountryCode("ZZ")).toBeNull()
  })

  it("uses extra names but never lets them override built-ins", () => {
    const extra = new Map([
      ["freedonia", "FD"],
      ["usa", "XX"]
    ])
    expect(normalizeCountryCode("Freedonia", extra)).toBe("FD")
    expect(normalizeCountryCode("USA", extra)).toBe("US")
  })
})

describe("resolveCountryAliases", () => {
  it("lists the canonical name first, then aliases", () => {
    expect(resolveCountryAliases("GB")[0]).toBe("United Kingdom")
    expect(resolveCountryAliases("gb")).toContain("UK")
    expect(resolveCountryAliases("US")).toEqual(
      expect.arrayContaining(["United States", "USA"])
    )
    expect(resolveCountryAliases("CZ")).toEqual(
      expect.arrayContaining(["Czechia", "Czech Republic"])
    )
  })

  it("returns nothing for an unknown code", () => {
    expect(resolveCountryAliases("ZZ")).toEqual([])
    expect(canonicalCountryName("ZZ")).toBeNull()
  })

  it("round-trips: every alias resolves back to its own code", () => {
    for (const code of ["US", "GB", "AE", "CZ", "NL", "KR", "CD", "CG", "BE"]) {
      for (const label of resolveCountryAliases(code)) {
        expect(normalizeCountryCode(label)).toBe(code)
      }
    }
  })
})
