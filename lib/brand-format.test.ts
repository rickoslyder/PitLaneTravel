import { describe, expect, it } from "vitest"
import {
  formatTravelDateRange,
  formatUkDatesInText,
  sentenceCaseTravelNote,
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

describe("formatUkDatesInText", () => {
  it("rewrites UK short and long dates as US display dates", () => {
    expect(
      formatUkDatesInText(
        "Dates are from the provisional 2027 MotoGP calendar published on 25 Sep 2026"
      )
    ).toBe(
      "Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026"
    )
    expect(
      formatUkDatesInText(
        "On Friday 9 April 2027 only, a reserved-seat chartered bus runs."
      )
    ).toBe("On Friday, April 9, 2027 only, a reserved-seat chartered bus runs.")
    expect(formatUkDatesInText("16 Sep 2026")).toBe("September 16, 2026")
  })

  it("rewrites day-first long months and leaves already-US dates alone", () => {
    expect(formatUkDatesInText("Checked 29 November 2026")).toBe(
      "Checked November 29, 2026"
    )
    expect(formatUkDatesInText("September 25, 2026")).toBe("September 25, 2026")
  })
})

describe("sentenceCaseTravelNote", () => {
  it("capitalises fragments and drops a leading away.", () => {
    expect(sentenceCaseTravelNote("by hire car.")).toBe("By hire car.")
    expect(sentenceCaseTravelNote("by the recommended route: the A14.")).toBe(
      "By the recommended route: the A14."
    )
    expect(
      sentenceCaseTravelNote("away. On race weekend, an express bus runs.")
    ).toBe("On race weekend, an express bus runs.")
  })
})
