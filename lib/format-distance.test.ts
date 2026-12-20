import { readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { formatDistanceKm, kmToMilesText, withMiles } from "./format-distance"

describe("formatDistanceKm", () => {
  it("puts miles first and the kilometre figure in brackets", () => {
    expect(formatDistanceKm(29)).toBe("18 miles (29 km)")
    expect(formatDistanceKm(44, { approximate: true })).toBe(
      "about 27 miles (44 km)"
    )
    expect(formatDistanceKm(95)).toBe("59 miles (95 km)")
  })

  it("keeps the official kilometre figure and rounds only the miles", () => {
    expect(formatDistanceKm(81.8)).toBe("51 miles (81.8 km)")
    expect(formatDistanceKm(140)).toBe("87 miles (140 km)")
    expect(formatDistanceKm(5)).toBe("3.1 miles (5 km)")
    expect(formatDistanceKm(0.5)).toBe("0.3 miles (0.5 km)")
  })

  it("uses one-decimal miles under 5 miles, including the Japan track", () => {
    expect(formatDistanceKm(5.807)).toBe("3.6 miles (5.807 km)")
    expect(formatDistanceKm(6)).toBe("3.7 miles (6 km)")
  })

  it("matches the official airport figures", () => {
    const official: [number, string][] = [
      [29, "18 miles (29 km)"],
      [59, "37 miles (59 km)"],
      [50, "31 miles (50 km)"],
      [140, "87 miles (140 km)"],
      [68, "42 miles (68 km)"],
      [88, "55 miles (88 km)"],
      [5, "3.1 miles (5 km)"]
    ]
    for (const [km, label] of official) {
      expect(formatDistanceKm(km)).toBe(label)
    }
  })

  it("spells out miles in sentences", () => {
    expect(formatDistanceKm(29, { approximate: true, style: "long" })).toBe(
      "about 18 miles (29 km)"
    )
    expect(formatDistanceKm(15, { approximate: true, style: "long" })).toBe(
      "about 9 miles (15 km)"
    )
    expect(formatDistanceKm(0.5, { style: "long" })).toBe(
      "about 0.3 miles (0.5 km)"
    )
    expect(formatDistanceKm(1.6, { style: "long" })).toBe(
      "about 1 mile (1.6 km)"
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
    expect(withMiles("about 15–20 km")).toBe("about 9–12 miles (15–20 km)")
    expect(withMiles("about 30 km from the centre", "long")).toBe(
      "about 19 miles (30 km) from the centre"
    )
    expect(withMiles("12-14 km")).toBe("7–9 miles (12–14 km)")
  })

  it("leaves speeds and figures that already carry miles alone", () => {
    expect(withMiles("top speed 340 km/h")).toBe("top speed 340 km/h")
    expect(withMiles("29 km (18 mi)")).toBe("18 miles (29 km)")
  })
})

describe("withMiles never double-converts", () => {
  it("leaves miles-first rows and bracketed conversions alone", () => {
    const miFirst = "about 14 miles (23 km)"
    expect(withMiles(miFirst)).toBe(miFirst)
    expect(withMiles(miFirst, "long")).toBe(miFirst)
    expect(withMiles("14 mi (about 23 km)")).toBe("14 miles (about 23 km)")
    expect(withMiles("about 14 miles (23 km)", "long")).toBe(
      "about 14 miles (23 km)"
    )
    expect(withMiles("29 km (18 mi)")).toBe("18 miles (29 km)")
  })

  it("turns km-first copy round and keeps hyphenated miles", () => {
    expect(withMiles("about 21.6 km (13 miles)", "long")).toBe(
      "about 13 miles (21.6 km)"
    )
    expect(withMiles("4 km (2.5-mile) oval")).toBe("2.5-mile (4 km) oval")
    expect(withMiles("2.5-mile (4 km) oval")).toBe("2.5-mile (4 km) oval")
    expect(withMiles("200 laps, 500 miles (805 km)")).toBe(
      "200 laps, 500 miles (805 km)"
    )
  })

  it("is idempotent", () => {
    for (const text of [
      "about 15–20 km from the city",
      "the 1.1km back straight",
      "Barber is about 14 miles (23 km) from the airport",
      "about 21.6 km (13 miles)"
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
