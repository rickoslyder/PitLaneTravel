import { describe, expect, it } from "vitest"
import { TRACK_MAP_FACTS, trackMapFactForSlug } from "@/data/track-map-facts"

describe("track map facts", () => {
  it("lists each fact once with an https source and positive figures", () => {
    const slugs = TRACK_MAP_FACTS.map(entry => entry.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const entry of TRACK_MAP_FACTS) {
      expect(entry.sourceUrl, entry.slug).toMatch(/^https:\/\//)
      if (entry.lengthKm != null) {
        expect(entry.lengthKm).toBeGreaterThan(0)
      }
      if (entry.turns != null) {
        expect(entry.turns).toBeGreaterThan(0)
      }
      if (entry.turnsSourceUrl) {
        expect(entry.turnsSourceUrl).toMatch(/^https:\/\//)
      }
    }
  })

  it("resolves the published figures and omits unsourced circuits", () => {
    expect(
      trackMapFactForSlug("tempelhof-airport-street-circuit")
    ).toMatchObject({ lengthKm: 2.374, turns: 15 })
    expect(trackMapFactForSlug("tokyo-street-circuit")).toMatchObject({
      lengthKm: 2.575,
      turns: 18
    })
    expect(trackMapFactForSlug("streets-of-arlington")).toMatchObject({
      lengthKm: 4.4,
      turns: 14,
      turnsSourceUrl: "https://www.arlington.org/gparlington/"
    })
    expect(
      trackMapFactForSlug(
        "streets-of-washington-temporary-circuit-around-the-national-mall"
      )
    ).toMatchObject({ lengthKm: 2.736 })
    expect(
      trackMapFactForSlug("sanya-street-circuit-haitang-bay-circuit")
    ).toMatchObject({ lengthKm: 2.52, turns: 12 })
    expect(trackMapFactForSlug("excel-london-circuit")).toBeNull()
    expect(trackMapFactForSlug("autodromo-oscar-y-juan-galvez")).toBeNull()
  })
})
