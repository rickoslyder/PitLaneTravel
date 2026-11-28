import { describe, expect, it } from "vitest"
import { raceKeyFacts } from "./race-key-facts"
import type { RaceWithDetails } from "@/types/race"

const NOW = new Date("2026-11-28T12:00:00.000Z")

function race(overrides: Partial<RaceWithDetails> = {}): RaceWithDetails {
  return {
    id: "race-1",
    circuit_id: "circuit-1",
    name: "Example Grand Prix",
    date: "2027-03-05T00:00:00.000Z",
    season: 2027,
    round: 1,
    country: "Exampleland",
    description: null,
    weekend_start: "2027-03-05T00:00:00.000Z",
    weekend_end: "2027-03-07T00:00:00.000Z",
    status: "upcoming",
    slug: "example-grand-prix-2027-f1-2027",
    is_sprint_weekend: false,
    supporting_series: [],
    openf1_meeting_key: null,
    openf1_session_key: null,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    circuit: {
      id: "circuit-1",
      name: "Example Circuit",
      location: "Example City",
      country: "Exampleland",
      latitude: 0,
      longitude: 0,
      image_url: null,
      track_map_url: null,
      openf1_key: null,
      openf1_short_name: null,
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
      timezone_id: "UTC",
      timezone_name: "UTC",
      website_url: null
    },
    ...overrides
  }
}

describe("raceKeyFacts place", () => {
  it("drops the location when it only repeats the circuit name", () => {
    const facts = raceKeyFacts(
      race({
        circuit: {
          ...race().circuit!,
          name: "Silverstone Circuit",
          location: "Silverstone Circuit"
        }
      }),
      NOW
    )
    expect(facts.circuit).toBe("Silverstone Circuit")
    expect(facts.location).toBeNull()
  })
})

describe("raceKeyFacts ticket status", () => {
  it("labels an on_sale race with the seller URL and check date", () => {
    const facts = raceKeyFacts(
      race({
        slug: "bahrain-grand-prix-2027-f1-2027",
        circuit: {
          ...race().circuit!,
          name: "Bahrain International Circuit",
          location: "Sakhir"
        }
      }),
      NOW
    )

    expect(facts.finished).toBe(false)
    expect(facts.ticket).toEqual({
      label: "On sale",
      checkedOnLabel: "checked 28 November 2026",
      sellerUrl: "https://ticketing.formula1.com/bahrain/",
      sellerName: "Official F1 ticket store"
    })
    expect(facts.circuit).toBe("Bahrain International Circuit")
    expect(facts.location).toBe("Sakhir")
    expect(facts.dates).toContain("2027")
  })

  it("labels waitlist, coming soon, and register interest", () => {
    const waitlist = raceKeyFacts(
      race({ slug: "chinese-grand-prix-2027-f1-2027" }),
      NOW
    )
    expect(waitlist.ticket?.label).toBe(
      "Waitlist open (not on general sale yet)"
    )

    const comingSoon = raceKeyFacts(
      race({ slug: "grand-prix-of-japan-2027-motogp-2027" }),
      NOW
    )
    expect(comingSoon.ticket?.label).toBe("Coming soon (sign up for alerts)")
    expect(comingSoon.ticket?.sellerName).toBe("Official MotoGP ticket store")

    const register = raceKeyFacts(
      race({ slug: "sanya-e-prix-2027-formula-e-2027" }),
      NOW
    )
    expect(register.ticket?.label).toBe(
      "Register interest (not on general sale yet)"
    )
    expect(register.ticket?.sellerUrl).toBe(
      "https://www.fiaformulae.com/en/tickets"
    )
  })

  it("returns no ticket when the slug has no entry", () => {
    const facts = raceKeyFacts(
      race({ slug: "plt-e2e-synthetic-grand-prix" }),
      NOW
    )
    expect(facts.ticket).toBeNull()
    expect(facts.finished).toBe(false)
  })

  it("returns no ticket and finished true for a finished race", () => {
    const finished = raceKeyFacts(
      race({
        slug: "qatar-grand-prix-2026-f1-2026",
        status: "completed",
        date: "2026-11-29T12:00:00.000Z"
      }),
      NOW
    )
    expect(finished.finished).toBe(true)
    expect(finished.ticket).toBeNull()
  })

  it("treats a past weekend as finished even without a completed status", () => {
    const facts = raceKeyFacts(
      race({
        slug: "bahrain-grand-prix-2027-f1-2027",
        date: "2026-03-05T00:00:00.000Z",
        weekend_start: "2026-03-05T00:00:00.000Z",
        weekend_end: "2026-03-07T00:00:00.000Z"
      }),
      NOW
    )
    expect(facts.finished).toBe(true)
    expect(facts.ticket).toBeNull()
  })
})
