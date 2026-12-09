import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import {
  RaceInfoTab,
  raceInfoTabHasData
} from "@/components/races/tabs/RaceInfoTab"
import { RaceCardCtas } from "@/components/races/race-card-ctas"
import { TicketSection } from "@/components/races/tickets/TicketSection"
import { SERIES_TICKET_SALES } from "@/data/series-ticket-on-sale"
import { publicTicketListingState } from "@/lib/public-ticket-status"
import { ticketChip } from "@/lib/race-tile"
import { slugify } from "@/lib/series"
import type { RaceWithDetails } from "@/types/race"

vi.mock("server-only", () => ({}))
vi.mock("@clerk/nextjs", () => ({
  useAuth: () => ({ userId: null })
}))

function race(overrides: {
  name: string
  slug: string
  seriesSlug: string
  length?: number
  corners?: number
  drs?: number
  trackMapUrl?: string | null
  circuitName?: string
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
      name: overrides.circuitName ?? "Example Circuit",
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
  const ticketHtml = renderToStaticMarkup(
    createElement(TicketSection, { race: row })
  )
  return `${tabs.join(" ")}\n${infoHtml}\n${ticketHtml}`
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

  it("renders an IndyCar page with circuit facts, track type, and no DRS", () => {
    const html = serverHtml(
      race({
        name: "Grand Prix of Barcelona 2027",
        slug: "grand-prix-of-barcelona-2027-indycar-2027",
        seriesSlug: "indycar",
        circuitName: "Circuit de Barcelona-Catalunya",
        length: 4.675,
        corners: 16,
        drs: 2
      })
    )
    expect(html).toContain("Information")
    expect(html).toContain("km (2.9 miles)")
    expect(html).toContain("Turns")
    expect(html).toContain("Track type")
    expect(html).toContain("Road course")
    expect(html).not.toMatch(/DRS/i)
    expect(html).not.toContain("Loading tickets")
    expect(html).toContain("On sale (checked December 7, 2026)")
    expect(html).not.toContain("listed yet. Check back")
  })

  it("renders Le Mans with lap length, the 24 hour format and the official seller", () => {
    const html = serverHtml(
      race({
        name: "24 Hours of Le Mans 2027",
        slug: "24-hours-of-le-mans-2027-wec-2027",
        seriesSlug: "wec",
        circuitName: "Circuit de la Sarthe",
        drs: 0
      })
    )
    expect(html).toContain("Information")
    expect(html).toContain("Lap length")
    expect(html).toContain("13.626")
    expect(html).toContain("Race format")
    expect(html).toContain("24 hours")
    expect(html).not.toContain("No circuit map")
    expect(html).toContain("Track Map")
    expect(html).toContain('src="/images/track-maps/circuit-de-la-sarthe.svg"')
    expect(html).toContain("data-track-map-credit")
    expect(html).not.toMatch(/DRS/i)
    expect(html).not.toContain("Loading tickets")
    expect(html).not.toContain("listed yet. Check back")
    expect(html).toContain("On sale at ")
    expect(html).toContain("https://www.24h-lemans.com/en/tickets")
  })

  it("keeps a stored circuit diagram on every series", () => {
    const html = serverHtml(
      race({
        name: "6 Hours of Imola 2027",
        slug: "6-hours-of-imola-2027-wec-2027",
        seriesSlug: "wec",
        length: 4.909,
        corners: 19,
        drs: 1,
        trackMapUrl: "https://cdn.example.com/maps/imola.png"
      })
    )
    expect(html).toContain("Track Map")
    expect(html).toContain("imola.png")
    expect(html).not.toContain("No circuit map")
    expect(html).not.toContain("DRS Zones")
  })

  it("still shows DRS zones on a Formula 1 page", () => {
    const html = serverHtml(
      race({
        name: "Bahrain Grand Prix 2027",
        slug: "bahrain-grand-prix-2027-f1-2027",
        seriesSlug: "f1",
        length: 5.412,
        corners: 15,
        drs: 3
      })
    )
    expect(html).toContain("DRS Zones")
  })

  it("puts an on-sale status, not the not-listed note, on WEC race cards", () => {
    for (const slug of Object.keys(SERIES_TICKET_SALES).filter(key =>
      key.endsWith("-wec-2027")
    )) {
      // The state the race lists pass: a round with a checked on-sale entry
      // offers Find tickets, and the rest carry the sentence.
      const listingState = publicTicketListingState({
        hasListings: false,
        slug
      })
      const html = renderToStaticMarkup(
        createElement(RaceCardCtas, {
          raceName: "A WEC round",
          raceHref: `/races/${slug}`,
          listingState,
          slug,
          seriesSlug: "wec",
          season: 2027
        })
      )
      expect(html, slug).toMatch(
        listingState === "listed"
          ? /Find tickets/
          : /On sale (from |at )|Tickets not on sale yet/
      )
      expect(html, slug).not.toContain("listed yet. Check back")
      expect(ticketChip({ slug, listingState })?.label, slug).toMatch(
        /^Tickets (on sale|not on sale yet)$/
      )
    }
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
        drs: 3
      })
    )
    expect(html).toContain("Information")
    expect(html).toContain("Length")
    expect(html).toContain("Turns")
    expect(html).not.toContain("Attack mode")
    expect(html).not.toMatch(/DRS/i)
    expect(html).not.toContain("Loading tickets")
    expect(html).toContain("On sale at ")
    expect(html).toContain("Formula E")
  })

  it.each([
    {
      name: "Grand Prix of Barcelona 2027",
      slug: "grand-prix-of-barcelona-2027-indycar-2027",
      seriesSlug: "indycar",
      circuitName: "Circuit de Barcelona-Catalunya",
      file: "spain"
    },
    {
      name: "Grand Prix of Austria 2027",
      slug: "grand-prix-of-austria-2027-motogp-2027",
      seriesSlug: "motogp",
      circuitName: "Red Bull Ring",
      file: "austria"
    },
    {
      name: "Mexico City E-Prix 2027",
      slug: "mexico-city-e-prix-2027-formula-e-2027",
      seriesSlug: "formula-e",
      circuitName: "Autódromo Hermanos Rodríguez",
      file: "mexico"
    }
  ])(
    "shows $circuitName on the $seriesSlug page with no DRS in the diagram",
    ({ file, ...row }) => {
      const html = serverHtml(
        race({
          ...row,
          length: 4.3,
          corners: 15,
          drs: 3,
          trackMapUrl: `https://vsszkzazjhvlecyryzon.supabase.co/storage/v1/object/public/circuit_maps/${file}_circuit.png`
        })
      )
      const src = `/images/track-maps/${slugify(row.circuitName)}.svg`

      expect(html).toContain("Track Map")
      expect(html).toContain(`src="${src}"`)
      expect(html).toContain(`alt="${row.circuitName} track map"`)
      expect(html).toContain("data-track-map-credit")
      expect(html).not.toContain("No circuit map")
      expect(html).not.toContain("coming soon")
      expect(html).not.toContain(`${file}_circuit`)
      expect(html).not.toMatch(/DRS/i)
      expect(
        readFileSync(path.join(process.cwd(), "public", src), "utf8")
      ).not.toMatch(/DRS|<text|<image/i)
    }
  )

  it("says a moved 2026 WEC round did not take place", () => {
    const row = {
      ...race({
        name: "Qatar 1812km 2026",
        slug: "qatar-1812km-2026-wec-2026",
        seriesSlug: "wec",
        circuitName: "Lusail International Circuit"
      }),
      date: "2026-10-24T00:00:00.000Z",
      season: 2026,
      status: "completed" as const,
      description:
        "Note: PROVISIONAL - relocation to Barcelona reported, not yet official"
    }
    const html = serverHtml(row)

    expect(html).toContain("This race did not take place.")
    expect(html).not.toContain("This race has finished.")
    expect(html).not.toMatch(/PROVISIONAL|not yet official/)
    expect(html).toContain("6 Hours of Barcelona")
  })

  it("keeps the weekday comma and day ranges in About the Race", () => {
    const html = serverHtml({
      ...race({
        name: "Grand Prix of Austria 2027",
        slug: "grand-prix-of-austria-2027-motogp-2027",
        seriesSlug: "motogp"
      }),
      description: "Moved to Sunday 6 December 2026, from 29–30 May 2027."
    })

    expect(html).toContain("Sunday, December 6, 2026")
    expect(html).toContain("May 29–30, 2027")
  })

  it("writes About the Race dates month first and leaves the stored note alone", () => {
    const stored =
      "Calendar published on 16 Sep 2026 and checked again on 25 Sep 2026."
    const row = {
      ...race({
        name: "Grand Prix of Austria 2027",
        slug: "grand-prix-of-austria-2027-motogp-2027",
        seriesSlug: "motogp"
      }),
      description: stored
    }
    const html = serverHtml(row)

    expect(html).toContain("About the Race")
    expect(html).toContain("September 16, 2026")
    expect(html).toContain("September 25, 2026")
    expect(html).not.toMatch(/\b(16|25) Sep 2026/)
    expect(row.description).toBe(stored)
  })
})
