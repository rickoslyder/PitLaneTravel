import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { RaceKeyFacts } from "./race-key-facts"
import { SPA_WEC_2027_SLUG } from "@/lib/race-page-overrides"
import type { RaceWithDetails } from "@/types/race"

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
    slug: "bahrain-grand-prix-2027-f1-2027",
    is_sprint_weekend: false,
    supporting_series: [],
    openf1_meeting_key: null,
    openf1_session_key: null,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    circuit: {
      id: "circuit-1",
      name: "Bahrain International Circuit",
      location: "Sakhir",
      country: "Bahrain",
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

function markup(value: RaceWithDetails) {
  return renderToStaticMarkup(
    createElement(RaceKeyFacts, { race: value })
  ).replace(/&#x27;/g, "'")
}

describe("RaceKeyFacts", () => {
  it("links the circuit name to its hub only when the circuit has one", () => {
    const path = "/circuits/bahrain-international-circuit"
    expect(markup(race({ circuit_hub_path: path }))).toContain(
      `href="${path}">Bahrain International Circuit</a>`
    )
    expect(markup(race())).not.toContain("/circuits/")
  })

  it("renders the heading, dated status, and a plain official seller link", () => {
    const html = markup(race())

    expect(html).toContain("Key facts")
    expect(html).toContain("Dates")
    expect(html).toContain("Circuit")
    expect(html).toContain("On sale (checked December 17, 2026)")
    expect(html).toContain("<a")
    expect(html).toContain('href="https://ticketing.formula1.com/bahrain/"')
    expect(html).toContain('target="_blank"')
    expect(html).toContain('rel="noopener noreferrer"')
    expect(html).toContain(">Official F1 ticket store</a>")
    expect(html).not.toContain("/go/")
  })

  it("shows the finished message instead of a ticket row", () => {
    const html = markup(
      race({
        status: "completed",
        date: "2026-03-05T00:00:00.000Z",
        weekend_start: "2026-03-05T00:00:00.000Z",
        weekend_end: "2026-03-07T00:00:00.000Z"
      })
    )

    expect(html).toContain("This race has finished.")
    expect(html).not.toContain("On sale")
    expect(html).not.toContain("<a")
  })

  it("hides the ticket row when the slug has no status entry", () => {
    const html = markup(race({ slug: "plt-e2e-synthetic-grand-prix" }))

    expect(html).toContain("Key facts")
    expect(html).toContain("Dates")
    expect(html).not.toContain("Tickets")
    expect(html).not.toContain("/go/")
  })
})

describe("RaceKeyFacts glance strip", () => {
  it("leaves out the dates, circuit and ticket rows the hero and Tickets section already carry", () => {
    const html = renderToStaticMarkup(
      createElement(RaceKeyFacts, { race: race(), variant: "glance" })
    )
    expect(html).not.toContain(">Dates<")
    expect(html).not.toContain(">Circuit<")
    expect(html).not.toContain("Key facts")
  })

  it("shows the race start and track for a race with checked facts", () => {
    const html = renderToStaticMarkup(
      createElement(RaceKeyFacts, {
        race: race({ slug: SPA_WEC_2027_SLUG }),
        variant: "glance"
      })
    )
    expect(html).toContain('class="rg-glance"')
    expect(html).toContain("Race start")
    expect(html).toContain("Track")
    expect(html).toContain("7.004")
  })
})
