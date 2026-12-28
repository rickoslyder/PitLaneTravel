import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import {
  RaceInfoTab,
  raceInfoTabHasData
} from "@/components/races/tabs/RaceInfoTab"
import { RaceHero } from "@/components/races/hero/RaceHero"
import { RaceCardCtas } from "@/components/races/race-card-ctas"
import { TicketSection } from "@/components/races/tickets/TicketSection"
import { SERIES_TICKET_SALES } from "@/data/series-ticket-on-sale"
import {
  officialTicketStatusEntry,
  publicTicketListingState
} from "@/lib/public-ticket-status"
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
  season?: number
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
    season: overrides.season ?? 2027,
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
    expect(html).toContain(">2.9<")
    expect(html).toContain("miles (<span>")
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
    expect(html).toContain("On sale (checked December 15, 2026)")
    expect(html).toContain("https://www.24h-lemans.com/en/tickets")
    expect(html).toContain("24 Hours of Le Mans ticket site")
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

  it("keeps DRS zones only on pre-2026 Formula 1 pages", () => {
    const historic = serverHtml(
      race({
        name: "Bahrain Grand Prix 2025",
        slug: "bahrain-grand-prix-2025-f1-2025",
        seriesSlug: "f1",
        season: 2025,
        length: 5.412,
        corners: 15,
        drs: 3
      })
    )
    expect(historic).toContain("DRS Zones")
    for (const season of [2026, 2027]) {
      const html = serverHtml(
        race({
          name: `Bahrain Grand Prix ${season}`,
          slug: `bahrain-grand-prix-${season}-f1-${season}`,
          seriesSlug: "f1",
          season,
          length: 5.412,
          corners: 15,
          drs: 3
        })
      )
      expect(html, String(season)).not.toMatch(/DRS Zones/i)
    }
  })

  it("shows the organiser link and overrides a stale F1 store row for Australia 2027", () => {
    const row = race({
      name: "Australian Grand Prix 2027",
      slug: "australian-grand-prix-2027-f1-2027",
      seriesSlug: "f1",
      circuitName: "Albert Park Circuit"
    })
    const html = renderToStaticMarkup(
      createElement(TicketSection, {
        race: row,
        tickets: {
          tickets: [
            {
              id: 2210,
              raceId: "race-1",
              title: "Official F1 ticket store",
              description:
                "Official Formula 1 ticket store. Tickets on sale now.",
              ticketType: "official_store",
              seatingDetails: null,
              availability: "available",
              daysIncluded: null,
              isChildTicket: false,
              resellerUrl: "https://ticketing.formula1.com/australia/",
              updatedBy: null,
              createdAt: new Date("2026-01-01T00:00:00.000Z"),
              updatedAt: new Date("2026-01-01T00:00:00.000Z"),
              features: [],
              currentPrice: null
            }
          ],
          packages: []
        }
      })
    )

    expect(html).toContain(
      "Buy from the official Australian Grand Prix ticket page"
    )
    expect(html).not.toContain("Buy from the official F1® Ticket Store")
    expect(html).not.toContain("Tickets on sale now")
    expect(html).not.toContain(">Available<")
    expect(html).toContain("checked December 17, 2026")
    expect(html).toContain("Opens grandprix.com.au.")
    expect(html).toMatch(
      /Official seller\. PitLane Travel doesn(?:'|&#x27;)t sell tickets or earn from this link\./
    )
    expect(html).not.toContain("Not an affiliate link")
  })

  it("hides the empty Ticket Packages sub-tab when a race has no packages", () => {
    const row = race({
      name: "Australian Grand Prix 2027",
      slug: "australian-grand-prix-2027-f1-2027",
      seriesSlug: "f1",
      circuitName: "Albert Park Circuit"
    })
    const ticketRow = {
      id: 2210,
      raceId: "race-1",
      title: "Park Pass",
      description: "Official seller.",
      ticketType: "general_admission" as const,
      seatingDetails: null,
      availability: "available",
      daysIncluded: null,
      isChildTicket: false,
      resellerUrl: "https://www.grandprix.com.au/en/tickets",
      updatedBy: null,
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
      updatedAt: new Date("2026-01-01T00:00:00.000Z"),
      features: [],
      currentPrice: null
    }
    const withoutPackages = renderToStaticMarkup(
      createElement(TicketSection, {
        race: row,
        tickets: { tickets: [ticketRow], packages: [] }
      })
    )
    expect(withoutPackages).toContain("Park Pass")
    expect(withoutPackages).not.toContain("Ticket Packages")
    expect(withoutPackages).not.toContain("Individual Tickets")

    const withPackages = renderToStaticMarkup(
      createElement(TicketSection, {
        race: row,
        tickets: {
          tickets: [ticketRow],
          packages: [
            {
              id: 1,
              name: "Weekend package",
              description: "Hotel and tickets.",
              tickets: []
            } as never
          ]
        }
      })
    )
    expect(withPackages).toContain("Ticket Packages")
    expect(withPackages).toContain("Individual Tickets")
  })

  it("puts an on-sale status, not the not-listed note, on WEC race cards", () => {
    for (const slug of Object.keys(SERIES_TICKET_SALES).filter(key =>
      key.endsWith("-wec-2027")
    )) {
      // The state the race lists pass: a round with a checked on-sale entry
      // offers Find tickets, a round with any other checked status shows its
      // chip only, and the rest carry the sentence.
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
      if (listingState === "listed") {
        expect(html, slug).toMatch(/Find tickets/)
      } else if (officialTicketStatusEntry(slug)) {
        expect(html, slug).not.toMatch(/On sale|Tickets not on sale yet/)
      } else {
        expect(html, slug).toMatch(
          /On sale (from |at )|Tickets not on sale yet/
        )
      }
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
    expect(html).toContain("Attack Mode")
    expect(html).toContain("Not listed yet")
    expect(html).not.toMatch(/DRS/i)
    expect(html).not.toContain("Loading tickets")
    expect(html).toContain("On sale at ")
    expect(html).toContain("Formula E")
  })

  it.each([
    [
      "berlin-e-prix-2027-race-1-formula-e-2027",
      "Berlin E-Prix 2027 (Race 1)",
      "Tempelhof Airport Street Circuit",
      "Turn 2"
    ],
    [
      "madrid-e-prix-2027-race-2-formula-e-2027",
      "Madrid E-Prix 2027 (Race 2)",
      "Circuito del Jarama",
      "Turn 7"
    ],
    [
      "tokyo-e-prix-2027-race-1-formula-e-2027",
      "Tokyo E-Prix 2027 (Race 1)",
      "Tokyo Street Circuit",
      "Turn 4"
    ],
    [
      "sanya-e-prix-2027-formula-e-2027",
      "Sanya E-Prix 2027",
      "Sanya Street Circuit (Haitang Bay Circuit)",
      "Not listed yet"
    ],
    [
      "sao-paulo-e-prix-2027-formula-e-2027",
      "São Paulo E-Prix 2027",
      "São Paulo Street Circuit",
      "Not listed yet"
    ],
    [
      "london-e-prix-2027-race-1-formula-e-2027",
      "London E-Prix 2027 (Race 1)",
      "Brands Hatch",
      "Not listed yet"
    ]
  ])(
    "gives the %s page an Information tab, a series-aware circuit box and a ticket sentence",
    (slug, name, circuitName, attack) => {
      const row = race({ name, slug, seriesSlug: "formula-e", circuitName })
      const html = serverHtml(row)
      expect(html.startsWith("Information")).toBe(true)
      expect(html).toContain("Track Overview")
      expect(html).toContain("Attack Mode")
      expect(html).toContain(attack)
      expect(html).not.toMatch(/DRS/i)
      expect(html).not.toContain("Loading tickets")
      expect(html).not.toMatch(/coming soon|TBC|placeholder/i)
      // The ticket status is a sentence in the server HTML, not a spinner.
      expect(html).toMatch(/On sale at |Not on sale yet|not listed yet/i)
    }
  )

  it.each([
    ["argentina", "Autódromo Oscar y Juan Gálvez", "4.259"],
    ["brazil", "Autódromo Internacional Ayrton Senna", "3.835"],
    ["germany", "Sachsenring", "3.671"],
    ["japan", "Mobility Resort Motegi", "4.801"],
    ["malaysia", "Petronas Sepang International Circuit", "5.543"],
    ["thailand", "Chang International Circuit", "4.554"],
    ["aragon", "MotorLand Aragón", "5.077"],
    ["australia", "Phillip Island Grand Prix Circuit", "4.448"],
    ["czechia", "Automotodrom Brno", "5.403"],
    ["france", "Bugatti Circuit", "4.185"],
    ["indonesia", "Pertamina Mandalika International Circuit", "4.301"],
    ["italy", "Autodromo Internazionale del Mugello", "5.245"],
    ["portugal", "Autódromo Internacional do Algarve", "4.592"],
    [
      "san-marino-and-the-rimini-riviera",
      "Misano World Circuit Marco Simoncelli",
      "4.226"
    ],
    ["spain", "Circuito de Jerez - Ángel Nieto", "4.423"],
    ["the-netherlands", "TT Circuit Assen", "4.542"],
    ["valencia", "Circuit Ricardo Tormo", "4.005"]
  ])(
    "gives the 2027 MotoGP %s page an Information tab with a sourced circuit box",
    (event, circuitName, km) => {
      const slug =
        event === "the-netherlands"
          ? "grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027"
          : `grand-prix-of-${event}-2027-motogp-2027`
      const html = serverHtml(
        race({
          name: `Grand Prix of ${event} 2027`,
          slug,
          seriesSlug: "motogp",
          circuitName
        })
      )
      expect(html.startsWith("Information")).toBe(true)
      expect(html).toContain("Track Overview")
      expect(html).toContain(`>${km}<`)
      // Dresden Airport is coded DRS, so look for the field, not the letters.
      expect(html).not.toMatch(/DRS zones/i)
      expect(html).not.toContain("Loading tickets")
      expect(html).not.toMatch(/coming soon|TBC|placeholder/i)
    }
  )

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

  it.each([
    {
      name: "Qatar 1812km 2026",
      slug: "qatar-1812km-2026-wec-2026",
      circuitName: "Lusail International Circuit",
      replacement: "Barcelona"
    },
    {
      name: "Bapco Energies 8 Hours of Bahrain 2026",
      slug: "bapco-energies-8-hours-of-bahrain-2026-wec-2026",
      circuitName: "Bahrain International Circuit",
      replacement: "Monza"
    }
  ])(
    "keeps the old relocation note out of the hero for $name",
    ({ replacement, ...round }) => {
      const html = renderToStaticMarkup(
        createElement(RaceHero, {
          race: {
            ...race({ ...round, seriesSlug: "wec" }),
            date: "2026-10-24T00:00:00.000Z",
            season: 2026,
            status: "completed" as const,
            description: `Note: PROVISIONAL - relocation to ${replacement} reported, not yet official`
          },
          onTabChange: () => undefined
        })
      )

      expect(html).toContain(round.name)
      expect(html).not.toMatch(/PROVISIONAL|not yet official/)
    }
  )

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
