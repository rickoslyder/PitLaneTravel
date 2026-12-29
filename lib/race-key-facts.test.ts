import { passFor } from "@/lib/ticket-coverage"
import { describe, expect, it } from "vitest"
import { raceDatesLabel, raceKeyFacts } from "./race-key-facts"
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
    const { prices, ...ticket } = facts.ticket!
    expect(ticket).toEqual({
      label: "On sale",
      checkedOnLabel: "checked December 17, 2026",
      sellerUrl: "https://ticketing.formula1.com/bahrain/",
      sellerName: "Official F1 ticket store"
    })
    // The store's listing was read ticket type by ticket type on December 17.
    expect(prices?.headline).toContain("all 5 three-day grandstand passes")
    expect(prices?.lines[0]).toEqual({
      label: "Victory Grandstand, 3 days",
      price: "US$157.22",
      covers: passFor("2027-03-12", "2027-03-14")
    })
    expect(facts.circuit).toBe("Bahrain International Circuit")
    expect(facts.location).toBe("Sakhir")
    expect(facts.dates).toContain("2027")
  })

  it("labels waitlist, not on sale yet, and register interest", () => {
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
    expect(comingSoon.ticket?.label).toBe(
      "Not on sale yet (sign up for alerts)"
    )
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

describe("raceDatesLabel", () => {
  it("shows a weekend range", () => {
    expect(
      raceDatesLabel({
        date: "2026-06-13T00:00:00.000Z",
        weekend_start: "2026-06-10T00:00:00.000Z",
        weekend_end: "2026-06-14T00:00:00.000Z"
      })
    ).toBe("June 10\u201314, 2026")
  })

  it("shows one date when the weekend starts and ends on the same day", () => {
    expect(
      raceDatesLabel({
        date: "2027-05-08T00:00:00.000Z",
        weekend_start: "2027-05-08T00:00:00.000Z",
        weekend_end: "2027-05-08T00:00:00.000Z",
        circuit: { timezone_id: "Europe/Berlin" }
      })
    ).toBe("May 8, 2027")
  })

  it("falls back to the race date when no weekend is stored", () => {
    expect(
      raceDatesLabel({
        date: "2027-05-08T00:00:00.000Z",
        weekend_start: null,
        weekend_end: null
      })
    ).toBe("May 8, 2027")
  })

  it("feeds the race key facts for a one-day event", () => {
    const facts = raceKeyFacts(
      race({
        date: "2027-05-08T00:00:00.000Z",
        weekend_start: "2027-05-08T00:00:00.000Z",
        weekend_end: "2027-05-08T00:00:00.000Z"
      }),
      NOW
    )
    expect(facts.dates).toBe("May 8, 2027")
  })
})
