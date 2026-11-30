import { describe, expect, it } from "vitest"
import {
  formatDistanceKm,
  formatDistanceMetres,
  kmToMilesText,
  withMiles
} from "./format-distance"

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
    expect(formatDistanceKm(5)).toBe("5 km (3.1 mi)")
    expect(formatDistanceKm(0.5)).toBe("0.5 km (0.3 mi)")
  })

  it("matches the official airport figures", () => {
    const official: [number, string][] = [
      [29, "29 km (18 mi)"],
      [59, "59 km (37 mi)"],
      [50, "50 km (31 mi)"],
      [140, "140 km (87 mi)"],
      [68, "68 km (42 mi)"],
      [88, "88 km (55 mi)"],
      [5, "5 km (3.1 mi)"]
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
      "0.5 km (about 0.3 miles)"
    )
    expect(formatDistanceKm(1.6, { style: "long" })).toBe(
      "1.6 km (about 1 mile)"
    )
    expect(formatDistanceKm(2, { style: "long" })).toBe(
      "2 km (about 1.2 miles)"
    )
  })

  it("gives miles under 5 one decimal place, never a floor", () => {
    const cases: [number, string][] = [
      [0.1, "0.1 km (0.1 mi)"],
      [1, "1 km (0.6 mi)"],
      [1.2, "1.2 km (0.7 mi)"],
      [1.4, "1.4 km (0.9 mi)"],
      [2.1, "2.1 km (1.3 mi)"],
      [2.2, "2.2 km (1.4 mi)"],
      [2.4, "2.4 km (1.5 mi)"],
      [4.3, "4.3 km (2.7 mi)"],
      [5.414, "5.41 km (3.4 mi)"],
      [6, "6 km (3.7 mi)"],
      [6.7, "6.7 km (4.2 mi)"]
    ]
    for (const [km, label] of cases) {
      expect(formatDistanceKm(km)).toBe(label)
    }
  })

  it("returns null for a missing or non-positive figure", () => {
    expect(formatDistanceKm(0)).toBeNull()
    expect(formatDistanceKm(-3)).toBeNull()
    expect(formatDistanceKm(Number.NaN)).toBeNull()
  })
})

describe("formatDistanceMetres", () => {
  it("puts miles in brackets after the metre figure", () => {
    expect(formatDistanceMetres(200)).toBe("200 m (0.1 mi)")
    expect(formatDistanceMetres(547)).toBe("547 m (0.3 mi)")
    expect(formatDistanceMetres(800)).toBe("800 m (0.5 mi)")
  })

  it("spells out miles in sentences", () => {
    expect(formatDistanceMetres(200, { style: "long" })).toBe(
      "200 m (about 0.1 miles)"
    )
    expect(formatDistanceMetres(547, { style: "long" })).toBe(
      "547 m (about 0.3 miles)"
    )
    expect(formatDistanceMetres(800, { style: "long" })).toBe(
      "800 m (about 0.5 miles)"
    )
  })

  it("reads about for a map-measured figure", () => {
    expect(formatDistanceMetres(200, { approximate: true })).toBe(
      "about 200 m (0.1 mi)"
    )
    expect(
      formatDistanceMetres(200, { approximate: true, style: "long" })
    ).toBe("about 200 m (0.1 miles)")
    expect(formatDistanceMetres(20000, { style: "long" })).toBe(
      "20000 m (12 miles)"
    )
  })

  it("returns null for a missing or non-positive figure", () => {
    expect(formatDistanceMetres(0)).toBeNull()
    expect(formatDistanceMetres(-3)).toBeNull()
    expect(formatDistanceMetres(Number.NaN)).toBeNull()
  })
})

describe("kmToMilesText", () => {
  it("uses whole miles from 5 miles and one decimal place below", () => {
    expect(kmToMilesText(29)).toBe("18")
    expect(kmToMilesText(8.1)).toBe("5")
    expect(kmToMilesText(6)).toBe("3.7")
    expect(kmToMilesText(1)).toBe("0.6")
    expect(kmToMilesText(0.1)).toBe("0.1")
  })

  it("matches the agreed conversions", () => {
    const cases: [number, string][] = [
      [1.2, "0.7"],
      [1.4, "0.9"],
      [2, "1.2"],
      [2.1, "1.3"],
      [2.2, "1.4"],
      [2.4, "1.5"],
      [4.3, "2.7"],
      [5.414, "3.4"],
      [6.7, "4.2"]
    ]
    for (const [km, miles] of cases) {
      expect(kmToMilesText(km)).toBe(miles)
    }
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

  it("gives small figures one decimal place", () => {
    expect(withMiles("about 2 km to walk", "long")).toBe(
      "about 2 km (1.2 miles) to walk"
    )
    expect(withMiles("a 1 km walk")).toBe("a 1 km (0.6 mi) walk")
    expect(withMiles("6.7 km away")).toBe("6.7 km (4.2 mi) away")
  })

  it("leaves speeds and figures that already carry miles alone", () => {
    expect(withMiles("top speed 340 km/h")).toBe("top speed 340 km/h")
    expect(withMiles("29 km (18 mi)")).toBe("29 km (18 mi)")
  })
})

describe("withMiles never double-converts", () => {
  it("leaves miles-first rows and bracketed conversions alone", () => {
    const miFirst = "about 14 miles (23 km)"
    expect(withMiles(miFirst)).toBe(miFirst)
    expect(withMiles(miFirst, "long")).toBe(miFirst)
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
