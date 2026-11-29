import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { raceInfoTabHasData } from "./RaceInfoTab"
import type { RaceWithDetails } from "@/types/race"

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

describe("raceInfoTabHasData", () => {
  it("is false when the information tab has no description, track data, map, or history", () => {
    expect(raceInfoTabHasData(emptyRace)).toBe(false)
    expect(raceInfoTabHasData(emptyRace, undefined)).toBe(false)
  })

  it("is true when any of those sections has real content", () => {
    expect(
      raceInfoTabHasData({
        ...emptyRace,
        description: "A weekend at the circuit."
      })
    ).toBe(true)
    expect(
      raceInfoTabHasData({
        ...emptyRace,
        circuit: {
          ...emptyRace.circuit!,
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
    expect(
      raceInfoTabHasData({
        ...emptyRace,
        circuit: {
          ...emptyRace.circuit!,
          track_map_url: "/maps/example.svg"
        }
      })
    ).toBe(true)
    expect(raceInfoTabHasData(emptyRace, { id: "h" } as never)).toBe(true)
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
