import { describe, expect, it } from "vitest"
import {
  formatTravelDateRange,
  formatTravelDistance,
  formatTravelMapDistance
} from "@/lib/brand-format"

describe("formatTravelDistance", () => {
  it("adds miles after a kilometre figure", () => {
    expect(formatTravelDistance("29 km")).toBe("29 km (18 mi)")
    expect(formatTravelDistance("about 29 km", "long")).toBe(
      "about 29 km (18 miles)"
    )
  })

  it("formats map tags with a middle dot instead of brackets", () => {
    expect(formatTravelMapDistance("29 km")).toBe("29 km · 18 mi")
    expect(formatTravelMapDistance("about 15–20 km")).toBe(
      "about 15–20 km · 9–12 mi"
    )
  })
})

describe("formatTravelDateRange", () => {
  it("turns ISO dates into the month-first weekend label", () => {
    expect(formatTravelDateRange("2027-03-19/2027-03-21")).toBe(
      "March 19\u201321, 2027"
    )
    expect(formatTravelDateRange("2027-05-08")).toBe("May 8, 2027")
  })
})
