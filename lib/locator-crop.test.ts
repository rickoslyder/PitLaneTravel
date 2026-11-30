import { describe, expect, it } from "vitest"
import {
  LOCATOR_MAX_VIEW_KM,
  cropLocatorView,
  locatorViewWidthKm,
  targetLocatorViewKm
} from "./locator-crop"
import { WORLD_MAP, projectOnMap } from "./travel-hub-maps"

function point(longitude: number, latitude: number) {
  const projected = projectOnMap(WORLD_MAP, longitude, latitude)
  if (!projected) throw new Error(`off map: ${longitude}, ${latitude}`)
  return { ...projected, latitude, longitude }
}

describe("cropLocatorView", () => {
  it("keeps a cluster of airports within 100 km under a 500 km-wide crop", () => {
    // Suzuka and the two Nagoya airports, all well under 100 km apart.
    const circuit = point(136.5407, 34.8431)
    const ngo = point(136.8054, 35.255)
    const nkm = point(136.9196, 35.255)
    const farthestKm = 80
    const view = cropLocatorView(WORLD_MAP, [circuit, ngo, nkm], {
      farthestAirportKm: farthestKm
    })
    const widthKm = locatorViewWidthKm(WORLD_MAP, view, 35.1)
    expect(targetLocatorViewKm(farthestKm)).toBeLessThanOrEqual(
      LOCATOR_MAX_VIEW_KM
    )
    expect(widthKm).toBeLessThanOrEqual(LOCATOR_MAX_VIEW_KM + 25)
    expect(widthKm).toBeGreaterThanOrEqual(280)
    // Must stay local: a 100-map-unit pad is about 72 degrees / thousands of km.
    expect(widthKm).toBeLessThan(800)
  })

  it("targets 300–500 km when every airport is within 100 km", () => {
    expect(targetLocatorViewKm(40)).toBe(300)
    expect(targetLocatorViewKm(99)).toBe(300)
    expect(targetLocatorViewKm(160)).toBe(400)
    expect(targetLocatorViewKm(300)).toBe(500)
  })
})
