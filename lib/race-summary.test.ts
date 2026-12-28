import { describe, expect, it } from "vitest"
import { buildRaceSummary } from "@/lib/race-summary"
import type { RaceWithCircuitAndSeries } from "@/types/database"

const NOW = new Date("2026-12-26T12:00:00.000Z")

const RACE: RaceWithCircuitAndSeries = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  circuit_id: "c1",
  series_id: "s1",
  series: {
    id: "s1",
    name: "Formula 1",
    short_name: "F1",
    slug: "f1",
    event_noun: "Grand Prix",
    accent_color: null
  },
  name: "Belgian Grand Prix 2027",
  date: "2027-07-25T13:00:00.000Z",
  season: 2027,
  round: 12,
  planned_round: null,
  country: "Belgium",
  description: null,
  cancellation_reason: null,
  weekend_start: "2027-07-23T12:00:00.000Z",
  weekend_end: "2027-07-25T13:00:00.000Z",
  status: "upcoming",
  slug: "belgian-grand-prix-2027-f1-2027",
  is_sprint_weekend: false,
  openf1_meeting_key: null,
  openf1_session_key: null,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-12-20T00:00:00.000Z",
  circuit: {
    id: "c1",
    name: "Circuit de Spa-Francorchamps",
    country: "Belgium",
    location: "Stavelot",
    latitude: 50.4372,
    longitude: 5.971,
    image_url: null,
    track_map_url: null,
    openf1_key: null,
    openf1_short_name: null,
    timezone_id: "Europe/Brussels",
    timezone_name: null,
    website_url: null,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z"
  },
  supporting_series: []
}

describe("buildRaceSummary", () => {
  it("names the race, series, circuit, place, dates and checked ticket status", () => {
    expect(buildRaceSummary(RACE, NOW)).toBe(
      "Belgian Grand Prix 2027 is an F1 race at Circuit de Spa-Francorchamps, Stavelot, Belgium, on July 23–25, 2027. Tickets: On sale (checked December 25, 2026) at Official F1 ticket store."
    )
  })

  it("marks a finished race and leaves out the ticket line", () => {
    const finished: RaceWithCircuitAndSeries = {
      ...RACE,
      id: "11111111-1111-4111-8111-111111111111",
      slug: "belgian-grand-prix-2026-f1-2026",
      name: "Belgian Grand Prix 2026",
      date: "2026-07-26T13:00:00.000Z",
      weekend_start: "2026-07-24T12:00:00.000Z",
      weekend_end: "2026-07-26T13:00:00.000Z",
      season: 2026,
      status: "completed"
    }
    const summary = buildRaceSummary(finished, NOW)
    expect(summary).toContain("The race weekend has finished.")
    expect(summary).not.toContain("Tickets:")
  })

  it.each([
    "qatar-1812km-2026-wec-2026",
    "bapco-energies-8-hours-of-bahrain-2026-wec-2026"
  ])("says the replaced round %s did not take place", slug => {
    const replaced: RaceWithCircuitAndSeries = {
      ...RACE,
      slug,
      date: "2026-10-24T00:00:00.000Z",
      weekend_start: null,
      weekend_end: null,
      season: 2026,
      status: "completed"
    }
    const summary = buildRaceSummary(replaced, NOW)
    expect(summary).toContain("This race did not take place.")
    expect(summary).not.toContain("The race weekend has finished.")
  })

  it("marks a cancelled race", () => {
    const cancelled: RaceWithCircuitAndSeries = {
      ...RACE,
      status: "cancelled"
    }
    expect(buildRaceSummary(cancelled, NOW)).toContain(
      "The organiser has cancelled this race."
    )
  })

  it("keeps the summary short and avoids repeating a place already in the circuit name", () => {
    const summary = buildRaceSummary(
      {
        ...RACE,
        series: null,
        circuit: {
          ...RACE.circuit!,
          name: "Silverstone Circuit",
          location: "Silverstone",
          country: "United Kingdom"
        },
        country: "United Kingdom"
      },
      NOW
    )
    expect(summary).toContain(
      "Belgian Grand Prix 2027 is a race at Silverstone Circuit, United Kingdom, on July 23–25, 2027."
    )
    expect(summary).not.toContain("Silverstone, Silverstone")
  })
})
