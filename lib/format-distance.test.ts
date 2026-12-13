import { readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { formatDistanceKm, kmToMilesText, withMiles } from "./format-distance"

describe("formatDistanceKm", () => {
  it("puts miles in brackets after the kilometre figure", () => {
    expect(formatDistanceKm(29)).toBe("29 km (18 miles)")
    expect(formatDistanceKm(44, { approximate: true })).toBe(
      "about 44 km (27 miles)"
    )
    expect(formatDistanceKm(95)).toBe("95 km (59 miles)")
  })

  it("keeps the official kilometre figure and rounds only the miles", () => {
    expect(formatDistanceKm(81.8)).toBe("81.8 km (51 miles)")
    expect(formatDistanceKm(140)).toBe("140 km (87 miles)")
    expect(formatDistanceKm(5)).toBe("5 km (3.1 miles)")
    expect(formatDistanceKm(0.5)).toBe("0.5 km (0.3 miles)")
  })

  it("uses one-decimal miles under 5 miles, including the Japan track", () => {
    expect(formatDistanceKm(5.807)).toBe("5.807 km (3.6 miles)")
    expect(formatDistanceKm(6)).toBe("6 km (3.7 miles)")
  })

  it("matches the official airport figures", () => {
    const official: [number, string][] = [
      [29, "29 km (18 miles)"],
      [59, "59 km (37 miles)"],
      [50, "50 km (31 miles)"],
      [140, "140 km (87 miles)"],
      [68, "68 km (42 miles)"],
      [88, "88 km (55 miles)"],
      [5, "5 km (3.1 miles)"]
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
  })

  it("returns null for a missing or non-positive figure", () => {
    expect(formatDistanceKm(0)).toBeNull()
    expect(formatDistanceKm(-3)).toBeNull()
    expect(formatDistanceKm(Number.NaN)).toBeNull()
  })
})

describe("kmToMilesText", () => {
  it("uses whole miles from 5 miles and one decimal below", () => {
    expect(kmToMilesText(29)).toBe("18")
    expect(kmToMilesText(8.1)).toBe("5")
    expect(kmToMilesText(6)).toBe("3.7")
    expect(kmToMilesText(5.807)).toBe("3.6")
    expect(kmToMilesText(1)).toBe("0.6")
    expect(kmToMilesText(0.5)).toBe("0.3")
  })
})

describe("withMiles", () => {
  it("adds miles to worded figures and ranges", () => {
    expect(withMiles("about 15–20 km")).toBe("about 15–20 km (9–12 miles)")
    expect(withMiles("about 30 km from the centre", "long")).toBe(
      "about 30 km (19 miles) from the centre"
    )
    expect(withMiles("12-14 km")).toBe("12–14 km (7–9 miles)")
  })

  it("leaves speeds and figures that already carry miles alone", () => {
    expect(withMiles("top speed 340 km/h")).toBe("top speed 340 km/h")
    expect(withMiles("29 km (18 mi)")).toBe("29 km (18 miles)")
  })
})

describe("withMiles never double-converts", () => {
  it("leaves miles-first rows and bracketed conversions alone", () => {
    const miFirst = "about 14 miles (23 km)"
    expect(withMiles(miFirst)).toBe(miFirst)
    expect(withMiles(miFirst, "long")).toBe(miFirst)
    expect(withMiles("14 mi (about 23 km)")).toBe("14 miles (about 23 km)")
    expect(withMiles("about 23 km (14 miles)", "long")).toBe(
      "about 23 km (14 miles)"
    )
    expect(withMiles("29 km (18 mi)")).toBe("29 km (18 miles)")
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

function walkContentFiles(dir: string): string[] {
  const results: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry)
    if (statSync(full).isDirectory()) {
      results.push(...walkContentFiles(full))
    } else if (
      /\.(json|mdx|ts|tsx)$/.test(entry) &&
      !/\.(test|spec)\./.test(entry)
    ) {
      results.push(full)
    }
  }
  return results
}

describe("public distance units", () => {
  it("never abbreviates miles as mi in content or data files", () => {
    const hits: string[] = []
    for (const root of ["content", "data"]) {
      for (const file of walkContentFiles(path.join(process.cwd(), root))) {
        const text = readFileSync(file, "utf8")
        if (/\b\d+(?:\.\d+)?\s*mi\b/.test(text)) {
          hits.push(path.relative(process.cwd(), file))
        }
      }
    }
    expect(hits).toEqual([])
  })
})
