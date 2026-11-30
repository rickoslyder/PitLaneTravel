import { describe, expect, it } from "vitest"
import {
  resolveTrackMapUrl,
  trackMapCatalogueFromSource
} from "./licensed-track-map"

const F1_GRAPHIC =
  "https://www.formula1.com/content/dam/fom-website/2018-redesign-assets/Circuit%20maps%2016x9/Bahrain_Circuit.png"
const LICENSED = "https://cdn.example.com/maps/le-mans.svg"

describe("licensed track map slot", () => {
  it("reads a track-maps module and ignores formula1.com graphics", () => {
    const catalogue = trackMapCatalogueFromSource(`
      export const trackMaps = {
        "Circuit de la Sarthe": "${LICENSED}",
        "Bahrain International Circuit": "${F1_GRAPHIC}"
      }
    `)
    expect(catalogue).toEqual({ "Circuit de la Sarthe": LICENSED })
    expect(
      resolveTrackMapUrl({
        circuitName: "Circuit de la Sarthe",
        storedUrl: F1_GRAPHIC,
        catalogue
      })
    ).toBe(LICENSED)
    expect(
      resolveTrackMapUrl({
        circuitName: "Bahrain International Circuit",
        storedUrl: F1_GRAPHIC,
        catalogue
      })
    ).toBeNull()
  })

  it("keeps a stored map that is not a formula1.com graphic when no catalogue exists", () => {
    expect(
      resolveTrackMapUrl({
        circuitName: "Yas Marina Circuit",
        storedUrl: "https://cdn.example.com/maps/yas.png",
        catalogue: {}
      })
    ).toBe("https://cdn.example.com/maps/yas.png")
    expect(
      resolveTrackMapUrl({
        circuitName: "Yas Marina Circuit",
        storedUrl: null
      })
    ).toBeNull()
  })
})
