import { describe, expect, it } from "vitest"
import { formatDistanceKm, kmToMilesText, withMiles } from "./format-distance"

describe("formatDistanceKm", () => {
  it("puts miles in brackets after the kilometre figure", () => {
    expect(formatDistanceKm(29)).toBe("29 km (18 mi)")
    expect(formatDistanceKm(44, { approximate: true })).toBe(
      "about 44 km (27 mi)"
    )
    expect(formatDistanceKm(95)).toBe("95 km (59 mi)")
  })

  it("keeps the official kilometre figure and rounds only the miles", () => {
    expect(formatDistanceKm(81.8)).toBe("81.8 km (51 mi)")
    expect(formatDistanceKm(140)).toBe("140 km (87 mi)")
    expect(formatDistanceKm(5)).toBe("5 km (3 mi)")
    expect(formatDistanceKm(0.5)).toBe("0.5 km (0.5 mi)")
  })

  it("matches the official airport figures", () => {
    const official: [number, string][] = [
      [29, "29 km (18 mi)"],
      [59, "59 km (37 mi)"],
      [50, "50 km (31 mi)"],
      [140, "140 km (87 mi)"],
      [68, "68 km (42 mi)"],
      [88, "88 km (55 mi)"],
      [5, "5 km (3 mi)"]
    ]
    for (const [km, label] of official) {
      expect(formatDistanceKm(km)).toBe(label)
    }
  })

  it("spells out miles in sentences", () => {
    expect(formatDistanceKm(29, { approximate: true, style: "long" })).toBe(
      "about 29 km (18 miles)"
    )
    expect(formatDistanceKm(15, { approximate: true, style: "long" })).toBe(
      "about 15 km (9 miles)"
    )
    expect(formatDistanceKm(0.5, { style: "long" })).toBe(
      "0.5 km (about 0.5 miles)"
    )
    expect(formatDistanceKm(1.6, { style: "long" })).toBe(
      "1.6 km (about 1 mile)"
    )
  })

  it("returns null for a missing or non-positive figure", () => {
    expect(formatDistanceKm(0)).toBeNull()
    expect(formatDistanceKm(-3)).toBeNull()
    expect(formatDistanceKm(Number.NaN)).toBeNull()
  })
})

describe("kmToMilesText", () => {
  it("uses whole miles from 5 miles and half miles below, never under 0.5", () => {
    expect(kmToMilesText(29)).toBe("18")
    expect(kmToMilesText(8.1)).toBe("5")
    expect(kmToMilesText(6)).toBe("3.5")
    expect(kmToMilesText(1)).toBe("0.5")
    expect(kmToMilesText(0.1)).toBe("0.5")
  })
})

describe("withMiles", () => {
  it("adds miles to worded figures and ranges", () => {
    expect(withMiles("about 15–20 km")).toBe("about 15–20 km (9–12 mi)")
    expect(withMiles("about 30 km from the centre", "long")).toBe(
      "about 30 km (19 miles) from the centre"
    )
    expect(withMiles("12-14 km")).toBe("12–14 km (7–9 mi)")
  })

  it("leaves speeds and figures that already carry miles alone", () => {
    expect(withMiles("top speed 340 km/h")).toBe("top speed 340 km/h")
    expect(withMiles("29 km (18 mi)")).toBe("29 km (18 mi)")
  })

  it("does not double-convert miles-first rows such as Barber and Laguna Seca", () => {
    expect(
      withMiles(
        "about 14 miles (23 km) from the circuit. Hire a car, or take a taxi or rideshare."
      )
    ).toBe(
      "about 14 miles (23 km) from the circuit. Hire a car, or take a taxi or rideshare."
    )
    expect(
      withMiles(
        "7 miles (11 km) from the track. Hire a car, or take a taxi or rideshare."
      )
    ).toBe(
      "7 miles (11 km) from the track. Hire a car, or take a taxi or rideshare."
    )
    expect(withMiles("75 miles (121 km) from the track, by hire car.")).toBe(
      "75 miles (121 km) from the track, by hire car."
    )
    expect(withMiles("106 miles (171 km) from the track, by hire car.")).toBe(
      "106 miles (171 km) from the track, by hire car."
    )
    expect(withMiles("107 miles (172 km) from the track, by hire car.")).toBe(
      "107 miles (172 km) from the track, by hire car."
    )
  })
})

describe("withMiles never double-converts", () => {
  it("leaves bracketed conversions of miles-first copy alone", () => {
    expect(withMiles("about 14 miles (23 km)")).toBe("about 14 miles (23 km)")
    expect(withMiles("about 14 miles (23 km)", "long")).toBe(
      "about 14 miles (23 km)"
    )
    expect(withMiles("14 mi (about 23 km)")).toBe("14 mi (about 23 km)")
    expect(withMiles("about 23 km (14 miles)", "long")).toBe(
      "about 23 km (14 miles)"
    )
    expect(withMiles("29 km (18 mi)")).toBe("29 km (18 mi)")
  })

  it("is idempotent", () => {
    for (const text of [
      "about 15–20 km from the city",
      "the 1.1km back straight",
      "Barber is about 14 miles (23 km) from the airport"
    ]) {
      const once = withMiles(text, "long")
      expect(withMiles(once, "long")).toBe(once)
    }
  })
})
