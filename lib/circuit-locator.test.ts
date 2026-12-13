import { describe, expect, it } from "vitest"
import {
  LOCATOR_VIEW_WIDTH,
  countryFromPlace,
  locatorGeometry
} from "@/lib/circuit-locator"
import { WORLD_MAP, projectOnMap } from "@/lib/travel-hub-maps"

describe("locator geometry", () => {
  it("keeps the pin and a 16:9 window inside the outline for every corner", () => {
    const places = [
      [-118.19, 33.77],
      [-130, 66],
      [160, -48],
      [-130, -48],
      [160, 66],
      [2.26, 41.57],
      [0, 0]
    ]
    for (const [lon, lat] of places) {
      const pin = projectOnMap(WORLD_MAP, lon, lat)!
      const g = locatorGeometry(WORLD_MAP, pin)
      expect(g.view.w).toBe(LOCATOR_VIEW_WIDTH)
      expect(g.view.w / g.view.h).toBeCloseTo(16 / 9, 5)
      expect(g.view.x).toBeGreaterThanOrEqual(0)
      expect(g.view.y).toBeGreaterThanOrEqual(0)
      expect(g.view.x + g.view.w).toBeLessThanOrEqual(WORLD_MAP.w + 1e-9)
      expect(g.view.y + g.view.h).toBeLessThanOrEqual(WORLD_MAP.h + 1e-9)
      expect(g.pin!.left).toBeGreaterThanOrEqual(0)
      expect(g.pin!.left).toBeLessThanOrEqual(100)
      expect(g.pin!.top).toBeGreaterThanOrEqual(0)
      expect(g.pin!.top).toBeLessThanOrEqual(100)
    }
  })

  it("puts the label on the side with room", () => {
    const west = locatorGeometry(WORLD_MAP, projectOnMap(WORLD_MAP, -130, 40))
    expect(west.labelSide).toBe("right")
    const east = locatorGeometry(WORLD_MAP, projectOnMap(WORLD_MAP, 160, 40))
    expect(east.labelSide).toBe("left")
    const mid = locatorGeometry(WORLD_MAP, projectOnMap(WORLD_MAP, 10, 45))
    expect(mid.pin!.left).toBeCloseTo(50, 5)
  })

  it("falls back to the whole map when the pin is off the outline", () => {
    const g = locatorGeometry(WORLD_MAP, null)
    expect(g.pin).toBeNull()
    expect(g.view).toEqual({ x: 0, y: 0, w: WORLD_MAP.w, h: WORLD_MAP.h })
  })
})

describe("country from place", () => {
  it("reads the last part of a place line", () => {
    expect(countryFromPlace("Long Beach, California, United States")).toBe(
      "United States"
    )
    expect(countryFromPlace("Barcelona, Spain")).toBe("Spain")
    expect(countryFromPlace("Monaco")).toBeNull()
    expect(countryFromPlace(null)).toBeNull()
  })
})
