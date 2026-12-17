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
  it("is false when there is no description, track data, map, history, or fillable circuit and weekend data", () => {
    expect(raceInfoTabHasData(emptyRace)).toBe(false)
    expect(raceInfoTabHasData(emptyRace, undefined)).toBe(false)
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

describe("race page layout wiring", () => {
  const root = process.cwd()

  it("renders a section only when it has content, and keeps itinerary chrome below the jump nav", () => {
    const details = readFileSync(
      path.join(root, "components/races/RaceDetailsPage.tsx"),
      "utf8"
    )
    const itinerary = readFileSync(
      path.join(root, "components/races/RaceItinerary.tsx"),
      "utf8"
    )
    const sheet = readFileSync(path.join(root, "styles/race-guide.css"), "utf8")

    // A chip exists only for a section that renders.
    expect(details).toMatch(/guideNavItems\(rendered\)/)
    expect(details).toMatch(/seatsContent \? \(/)
    expect(details).toMatch(/tipsContent \? \(/)
    expect(details).toMatch(/itineraryTabHasData/)
    expect(details).toMatch(/data-stuck="true"/)
    expect(details).not.toMatch(/ResizeObserver/)

    // The itinerary's sticky chrome reads the nav height from one token.
    expect(sheet).toMatch(/--race-tab-bar-height:\s*var\(--race-nav-height\)/)
    expect(itinerary).toMatch(/data-itinerary-sticky-chrome/)
    expect(itinerary).toMatch(/--race-tab-bar-height/)
    expect(itinerary).toMatch(/sticky z-30/)
    expect(itinerary).toMatch(/group-data-\[stuck=false\]\/tabs:invisible/)
    expect(itinerary).toMatch(/100dvh/)
    expect(itinerary).toMatch(/500px/)
  })
})
