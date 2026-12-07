import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { raceInfoTabHasData, RaceInfoTab } from "./RaceInfoTab"
import type { RaceWithDetails } from "@/types/race"

const noCircuitRace = {
  name: "Empty Race",
  slug: "empty-race",
  description: "   ",
  circuit: null
} as unknown as RaceWithDetails

const emptyRace = {
  name: "Empty Race",
  slug: "empty-race",
  description: "   ",
  circuit: {
    name: "Empty Circuit",
    details: null,
    track_map_url: null
  }
} as unknown as RaceWithDetails

const mapOnlyRace = {
  name: "Sanya E-Prix 2026",
  slug: "sanya-e-prix-2026",
  description: "   ",
  circuit: {
    name: "Sanya Street Circuit (Haitang Bay Circuit)",
    details: null,
    track_map_url: null
  }
} as unknown as RaceWithDetails

describe("raceInfoTabHasData", () => {
  it("is false when the information tab has no description, circuit, or history", () => {
    expect(raceInfoTabHasData(noCircuitRace)).toBe(false)
    expect(raceInfoTabHasData(noCircuitRace, undefined)).toBe(false)
  })

  it("is true when the only Information content is the track map slot", () => {
    expect(raceInfoTabHasData(mapOnlyRace)).toBe(true)
  })

  it("renders the Track Map heading and a placeholder for a circuit with no drawing", () => {
    const html = renderToStaticMarkup(
      createElement(RaceInfoTab, { race: mapOnlyRace })
    )
    expect(html).toContain("Track Map")
    expect(html).toContain("data-track-map-placeholder")
    expect(html).toContain("Track map coming soon")
    expect(html).not.toContain("data-track-map-credit")
  })

  it("is true when the circuit location or race dates can fill the tab", () => {
    const filled = {
      ...emptyRace,
      date: "2026-07-11T12:00:00.000Z",
      weekend_start: "2026-07-11T00:00:00.000Z",
      weekend_end: "2026-07-12T00:00:00.000Z",
      circuit_hub_path: "/circuits/tempelhof-airport-street-circuit",
      series: { slug: "formula-e", name: "Formula E" },
      circuit: {
        ...emptyRace.circuit!,
        name: "Tempelhof Airport Street Circuit",
        location: "Berlin",
        country: "Germany"
      }
    } as typeof emptyRace
    expect(raceInfoTabHasData(filled)).toBe(true)
  })

  it("is true when any of those sections has real content", () => {
    expect(
      raceInfoTabHasData({
        ...mapOnlyRace,
        description: "A weekend at the circuit."
      })
    ).toBe(true)
    expect(
      raceInfoTabHasData({
        ...mapOnlyRace,
        circuit: {
          ...mapOnlyRace.circuit!,
          details: {
            id: "1",
            circuit_id: "c",
            length: 5.281,
            corners: 16,
            drs_zones: 2,
            lap_record_time: null,
            lap_record_year: null,
            lap_record_driver: null,
            created_at: "",
            updated_at: ""
          }
        }
      })
    ).toBe(true)
    expect(raceInfoTabHasData(mapOnlyRace, { id: "h" } as never)).toBe(true)
  })
})

describe("race tab layout wiring", () => {
  const root = process.cwd()

  it("drops the 500px information panel when that tab has no content, and keeps itinerary chrome below the tab bar", () => {
    const details = readFileSync(
      path.join(root, "components/races/RaceDetailsPage.tsx"),
      "utf8"
    )
    const itinerary = readFileSync(
      path.join(root, "components/races/RaceItinerary.tsx"),
      "utf8"
    )

    expect(details).toMatch(/raceInfoTabHasData/)
    expect(details).toMatch(/infoHasData/)
    expect(details).toMatch(/ResizeObserver/)
    expect(details).toMatch(/100dvh/)
    expect(details).toMatch(/--race-tab-bar-height/)
    expect(details).not.toMatch(/className="relative min-h-\[500px\] min-w-0/)

    expect(itinerary).toMatch(/data-itinerary-sticky-chrome/)
    expect(itinerary).toMatch(/--race-tab-bar-height/)
    expect(itinerary).toMatch(/sticky z-30/)
    expect(itinerary).toMatch(/group-data-\[stuck=false\]\/tabs:invisible/)
    expect(details).toMatch(/dataset\.stuck/)
    expect(itinerary).toMatch(/100dvh/)
    expect(itinerary).toMatch(/500px/)
  })
})
