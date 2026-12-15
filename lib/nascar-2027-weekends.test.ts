import { describe, expect, it } from "vitest"
import {
  NASCAR_2027_WEEKENDS,
  applyNascar2027Overlay
} from "@/lib/nascar-2027-weekends"
import {
  nascar2027RaceSlug,
  loadNascar2027Calendar
} from "@/lib/nascar-2027-calendar"

const calendar = loadNascar2027Calendar()

describe("NASCAR 2027 weekend overlay", () => {
  it("maps every stored race slug to its clean official name", () => {
    expect(Object.keys(NASCAR_2027_WEEKENDS)).toHaveLength(
      calendar.races.length
    )
    for (const race of calendar.races) {
      const slug = nascar2027RaceSlug(race)
      expect(NASCAR_2027_WEEKENDS[slug], slug).toEqual({
        officialName: race.displayName
      })
    }
  })

  it("swaps the stored year-suffixed name for the display name", () => {
    const race = {
      slug: "daytona-500-2027-nascar-2027",
      name: "Daytona 500 2027"
    }
    expect(applyNascar2027Overlay(race).name).toBe("Daytona 500")
  })

  it("passes other series' races and unknown slugs through unchanged", () => {
    const indycar = {
      slug: "grand-prix-of-st-petersburg-2027-indycar-2027",
      name: "Grand Prix of St. Petersburg 2027"
    }
    expect(applyNascar2027Overlay(indycar)).toBe(indycar)
    const noSlug = { slug: null, name: "Daytona 500 2027" }
    expect(applyNascar2027Overlay(noSlug)).toBe(noSlug)
  })
})
