import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import {
  RaceInfoTab,
  raceInfoTabHasData
} from "@/components/races/tabs/RaceInfoTab"
import { TicketsEmptyState } from "@/components/races/tickets/TicketsEmptyState"
import { raceTicketState } from "@/lib/race-ticket-sale"
import type { RaceWithDetails } from "@/types/race"

function race(overrides: {
  name: string
  slug: string
  seriesSlug: string
  length?: number
  corners?: number
  drs?: number
  trackMapUrl?: string | null
}): RaceWithDetails {
  return {
    id: "race-1",
    circuit_id: "circuit-1",
    name: overrides.name,
    slug: overrides.slug,
    date: "2027-06-13T00:00:00.000Z",
    season: 2027,
    round: 1,
    country: "Example",
    description: null,
    status: "upcoming",
    weekend_start: null,
    weekend_end: null,
    is_sprint_weekend: false,
    openf1_meeting_key: null,
    openf1_session_key: null,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    series: {
      id: "series-1",
      name: overrides.seriesSlug,
      short_name: overrides.seriesSlug,
      slug: overrides.seriesSlug,
      event_noun: "race",
      accent_color: null
    },
    circuit: {
      id: "circuit-1",
      name: "Example Circuit",
      location: "Example City",
      country: "Example",
      latitude: 0,
      longitude: 0,
      image_url: null,
      track_map_url: overrides.trackMapUrl ?? null,
      openf1_key: null,
      openf1_short_name: null,
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
      timezone_id: "UTC",
      timezone_name: "UTC",
      website_url: null,
      details:
        overrides.length || overrides.corners || overrides.drs
          ? {
              id: "details-1",
              circuit_id: "circuit-1",
              length: overrides.length ?? 0,
              corners: overrides.corners ?? 0,
              drs_zones: overrides.drs ?? 0,
              lap_record_time: null,
              lap_record_year: null,
              lap_record_driver: null,
              created_at: "",
              updated_at: ""
            }
          : undefined
    }
  } as RaceWithDetails
}

function serverHtml(row: RaceWithDetails): string {
  const info = raceInfoTabHasData(row)
  const tabs = ["Tickets", "Travel"]
  if (info) tabs.unshift("Information")
  const infoHtml = info
    ? renderToStaticMarkup(createElement(RaceInfoTab, { race: row }))
    : ""
  const state = raceTicketState({
    hasListings: false,
    slug: row.slug,
    seriesSlug: row.series?.slug,
    season: row.season
  })
  const ticketHtml =
    state.kind === "on_sale" || state.kind === "not_on_sale"
      ? renderToStaticMarkup(
          createElement(TicketsEmptyState, {
            raceName: row.name,
            notice: state
          })
        )
      : ""
  const active = info ? infoHtml : ticketHtml
  return `${tabs.join(" ")}\n${active}\n${ticketHtml}`
}

describe("series race page server HTML", () => {
  it("does not server-render a client-only loading ticket state", () => {
    const source = readFileSync(
      path.join(process.cwd(), "components/races/tickets/TicketSection.tsx"),
      "utf8"
    )
    expect(source).not.toContain("Loading tickets")
    expect(source).not.toContain("useTickets")
  })

  it("renders an IndyCar page with circuit facts, no DRS, and no loading tickets", () => {
    const html = serverHtml(
      race({
        name: "Grand Prix of Barcelona 2027",
        slug: "grand-prix-of-barcelona-2027-indycar-2027",
        seriesSlug: "indycar",
        length: 4.657,
        corners: 14,
        drs: 2
      })
    )
    expect(html).toContain("Information")
    expect(html).toContain("Length")
    expect(html).toContain("Turns")
    expect(html).not.toMatch(/DRS/i)
    expect(html).not.toContain("Loading tickets")
    expect(html).toContain("Tickets not on sale yet")
  })

  it("renders Le Mans with the 24 hour format, a map slot, and the official seller", () => {
    const html = serverHtml(
      race({
        name: "24 Hours of Le Mans 2027",
        slug: "24-hours-of-le-mans-2027-wec-2027",
        seriesSlug: "wec",
        drs: 0
      })
    )
    expect(html).toContain("Information")
    expect(html).toContain("Race format")
    expect(html).toContain("24 hours")
    expect(html).toContain("Track Map")
    expect(html).toContain("No circuit map for")
    expect(html).not.toMatch(/DRS/i)
    expect(html).not.toContain("Loading tickets")
    expect(html).toContain("On sale at ")
    expect(html).toContain("24h-lemans.com")
    expect(html).toContain("https://www.24h-lemans.com/en/tickets")
    expect(html).not.toContain("formula1.com")
  })

  it("renders a MotoGP page without DRS and without a loading ticket state", () => {
    const html = serverHtml(
      race({
        name: "Grand Prix of Austria 2027",
        slug: "grand-prix-of-austria-2027-motogp-2027",
        seriesSlug: "motogp",
        length: 4.318,
        corners: 10,
        drs: 3
      })
    )
    expect(html).toContain("Information")
    expect(html).toContain("Length")
    expect(html).toContain("Turns")
    expect(html).not.toMatch(/DRS/i)
    expect(html).not.toContain("Loading tickets")
    expect(html).toContain("On sale at ")
    expect(html).toContain("MotoGP ticket store")
  })

  it("renders a Formula E page without DRS or attack mode, and without loading tickets", () => {
    const html = serverHtml(
      race({
        name: "Mexico City E-Prix 2027",
        slug: "mexico-city-e-prix-2027-formula-e-2027",
        seriesSlug: "formula-e",
        length: 4.304,
        corners: 17,
        drs: 3,
        trackMapUrl:
          "https://www.formula1.com/content/dam/fom-website/Circuit%20maps/Mexico.png"
      })
    )
    expect(html).toContain("Information")
    expect(html).toContain("Length")
    expect(html).toContain("Turns")
    expect(html).not.toContain("Attack mode")
    expect(html).not.toMatch(/DRS/i)
    expect(html).not.toContain("formula1.com")
    expect(html).toContain("No circuit map for")
    expect(html).not.toContain("Loading tickets")
    expect(html).toContain("On sale at ")
    expect(html).toContain("Formula E")
  })
})
