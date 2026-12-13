import { describe, expect, it } from "vitest"
import {
  LOCATOR_MAX_VIEW_KM,
  LOCATOR_VARIANTS,
  cropLocatorView,
  layoutLocator,
  locatorVariantFor,
  projectLocatorKm,
  targetLocatorViewKm
} from "./locator-crop"

const SUZUKA = { latitude: 34.8431, longitude: 136.5407 }

describe("cropLocatorView", () => {
  it("keeps a cluster of airports within 100 km under a 500 km-wide crop", () => {
    // Suzuka and the two Nagoya airports, all well under 100 km apart.
    const points = [
      projectLocatorKm(SUZUKA, SUZUKA.longitude, SUZUKA.latitude),
      projectLocatorKm(SUZUKA, 136.8054, 34.8583),
      projectLocatorKm(SUZUKA, 136.9225, 35.2553)
    ]
    const view = cropLocatorView(points, {
      width: 600,
      aspect: 0.625,
      farthestAirportKm: 58
    })
    expect(view.w).toBeLessThanOrEqual(LOCATOR_MAX_VIEW_KM)
    expect(view.w).toBeGreaterThanOrEqual(300)
    expect(view.h).toBeCloseTo(view.w * 0.625)
  })

  it("grows past 500 km only to hold pins that are further apart", () => {
    const view = cropLocatorView(
      [
        { x: 0, y: 0 },
        { x: 700, y: 0 }
      ],
      { width: 600, aspect: 0.625, farthestAirportKm: 700 }
    )
    expect(view.x).toBeLessThan(0)
    expect(view.x + view.w).toBeGreaterThan(700)
  })

  it("widens on request", () => {
    const options = { width: 600, aspect: 0.625, farthestAirportKm: 80 }
    const points = [{ x: 0, y: 0 }]
    expect(cropLocatorView(points, { ...options, widen: 1.5 }).w).toBeCloseTo(
      cropLocatorView(points, options).w * 1.5
    )
  })

  it("targets 300–500 km when every airport is within 100 km", () => {
    expect(targetLocatorViewKm(40)).toBe(300)
    expect(targetLocatorViewKm(99)).toBe(300)
    expect(targetLocatorViewKm(160)).toBe(400)
    expect(targetLocatorViewKm(300)).toBe(500)
  })
})

describe("projectLocatorKm", () => {
  it("keeps kilometres true in both directions", () => {
    const origin = { latitude: 60, longitude: 10 }
    expect(projectLocatorKm(origin, 11, 60).x).toBeCloseTo(55.66, 1)
    expect(projectLocatorKm(origin, 10, 61).y).toBeCloseTo(-111.32, 1)
  })
})

describe("locator variants", () => {
  it("covers every width without a gap", () => {
    LOCATOR_VARIANTS.slice(1).forEach((variant, index) => {
      expect(variant.minWidth).toBe(LOCATOR_VARIANTS[index]!.maxWidth)
      expect(variant.designWidth).toBe(variant.minWidth)
    })
  })

  it("uses 11 px up to a 375 px phone and 12 px above it", () => {
    expect(locatorVariantFor(288).fontSize).toBe(11)
    expect(locatorVariantFor(343).fontSize).toBe(11)
    expect(locatorVariantFor(358).fontSize).toBe(12)
    expect(locatorVariantFor(633).fontSize).toBe(12)
  })

  it("widens the crop or frame when labels run out of room", () => {
    const crowded = {
      circuitName: "A circuit with a very long official name indeed",
      latitude: 0,
      longitude: 0,
      airports: Array.from({ length: 12 }, (_, index) => ({
        name: `Airport ${index}`,
        code: `A${String.fromCharCode(65 + index)}A`,
        distance: "about 100 km",
        latitude: (index % 4) * 0.08,
        longitude: Math.floor(index / 4) * 0.08
      }))
    }
    const layout = layoutLocator(crowded, LOCATOR_VARIANTS[0]!, { cities: [] })
    expect(layout.pins.every(pin => pin.label?.fits)).toBe(true)
  })
})
