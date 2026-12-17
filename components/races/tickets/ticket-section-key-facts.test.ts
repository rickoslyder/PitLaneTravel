import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { TicketSection } from "./TicketSection"
import type { TicketData } from "./use-tickets"
import type { RaceWithDetails } from "@/types/race"

vi.mock("server-only", () => ({}))
vi.mock("@clerk/nextjs", () => ({
  useAuth: () => ({ userId: null })
}))

function race(overrides: {
  name: string
  slug: string
  seriesSlug: string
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
      track_map_url: null,
      openf1_key: null,
      openf1_short_name: null,
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
      timezone_id: "UTC",
      timezone_name: "UTC",
      website_url: null
    }
  } as unknown as RaceWithDetails
}

function ticket(overrides: Record<string, unknown> = {}) {
  return {
    id: 7,
    raceId: "race-1",
    title: "Main grandstand",
    description: "Official seller description.",
    ticketType: "grandstand",
    seatingDetails: null,
    availability: "available",
    daysIncluded: null,
    isChildTicket: false,
    resellerUrl: "https://tickets.example.com/race",
    updatedBy: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    features: [],
    currentPrice: null,
    ...overrides
  }
}

function renderTicketRows(
  row: RaceWithDetails,
  stored: ReturnType<typeof ticket>[]
): string {
  return renderToStaticMarkup(
    createElement(TicketSection, {
      race: row,
      tickets: { tickets: stored, packages: [] } as unknown as TicketData
    })
  )
}

function renderTickets(
  row: RaceWithDetails,
  stored: ReturnType<typeof ticket>
): string {
  return renderTicketRows(row, [stored])
}

const PORTUGAL_WORDING =
  "Sold out (phase 2: grandstands and general admission). Phase 3 goes on sale in February 2027, with no date yet. The circuit&#x27;s travel packages still list tickets"

describe("tickets tab agrees with Key facts", () => {
  it("shows Portugal as sold out at the circuit, not available at the F1 store", () => {
    const html = renderTickets(
      race({
        name: "Portuguese Grand Prix 2027",
        slug: "portuguese-grand-prix-2027-f1-2027",
        seriesSlug: "f1"
      }),
      ticket({
        title:
          "Formula 1 Portuguese Grand Prix 2027 - official F1 ticket store",
        seatingDetails: "F1® Tickets (official)",
        description: "Official Formula 1 ticket store. Tickets on sale now.",
        availability: "available",
        resellerUrl: "https://ticketing.formula1.com/portugal/"
      })
    )

    expect(html).toContain(
      'href="https://portugalf1gp.com/en/events/formula1-portuguese-grand-prix-2027"'
    )
    // Sold out: an ink "official ticket page" link, not a buy button.
    expect(html).toContain("Official ticket page")
    expect(html).not.toContain("Buy from Autódromo Internacional do Algarve")
    expect(html).not.toContain("rg-btn-cta")
    expect(html).toContain("Opens portugalf1gp.com. Official seller.")
    expect(html).toContain("checked December 16, 2026")
    expect(html).toContain("Autódromo Internacional do Algarve")
    expect(html).toContain(PORTUGAL_WORDING)
    expect(html).not.toContain(">Available<")
    expect(html).not.toContain("Tickets on sale now")
    expect(html).not.toContain('href="/go/7"')
    expect(html).not.toContain("Buy from the official F1® Ticket Store")
  })

  it("links Qatar to the Lusail circuit ticket shop from the top of the tab", () => {
    const html = renderTickets(
      race({
        name: "Grand Prix of Qatar 2027",
        slug: "grand-prix-of-qatar-2027-motogp-2027",
        seriesSlug: "motogp"
      }),
      ticket({
        title: "MotoGP Grand Prix of Qatar 2027 - official MotoGP ticket store",
        availability: "available",
        resellerUrl: "https://tickets.lcsc.qa"
      })
    )

    expect(html).toContain('href="https://tickets.lcsc.qa/"')
    expect(html).toContain("Buy from Lusail International Circuit ticket shop")
    expect(html).toContain("Opens tickets.lcsc.qa. Official seller.")
    expect(html).not.toContain("Partner link")
    expect(html).not.toContain("Buy from the official MotoGP™ Ticket Store")
    expect(html).not.toContain("tickets.motogp.com")
  })

  it("names the Czech organiser on the top link and the card", () => {
    const html = renderTickets(
      race({
        name: "Grand Prix of Czechia 2027",
        slug: "grand-prix-of-czechia-2027-motogp-2027",
        seriesSlug: "motogp"
      }),
      ticket({
        title:
          "MotoGP Grand Prix of Czechia 2027 - official MotoGP ticket store",
        description: "Official MotoGP ticket store. Tickets on sale now.",
        availability: "available",
        resellerUrl: "https://tickets.motogp.com/en/"
      })
    )

    expect(html).toContain(
      'href="https://www.motogpczechia.com/en/ticket-prices"'
    )
    expect(html).toContain("Buy from the official Czech Grand Prix ticket page")
    expect(html).toContain("On sale at Official Czech Grand Prix ticket page")
    expect(html).toContain("checked December 14, 2026")
    expect(html).not.toContain(">Available<")
    expect(html).not.toContain("Tickets on sale now")
    expect(html).not.toContain('href="/go/7"')
    expect(html).not.toContain("Buy from the official MotoGP™ Ticket Store")
  })

  it("names the French organiser on the top link and the card", () => {
    const html = renderTickets(
      race({
        name: "Grand Prix of France 2027",
        slug: "grand-prix-of-france-2027-motogp-2027",
        seriesSlug: "motogp"
      }),
      ticket({
        title:
          "MotoGP Grand Prix of France 2027 - official MotoGP ticket store",
        description: "Official MotoGP ticket store. Tickets on sale now.",
        availability: "available",
        resellerUrl: "https://tickets.motogp.com/en/"
      })
    )

    expect(html).toContain('href="https://www.gpfrancemoto.com/en/offers"')
    expect(html).toContain("Buy from the official French MotoGP ticket site")
    expect(html).toContain(
      "Grandstand and VIP tickets sold out, general admission on sale"
    )
    expect(html).toContain("On sale at Official French MotoGP ticket site")
    expect(html).toContain("checked December 14, 2026")
    expect(html).not.toContain(">Available<")
    expect(html).not.toContain("Tickets on sale now")
    expect(html).not.toContain('href="/go/7"')
    expect(html).not.toContain("Buy from the official MotoGP™ Ticket Store")
  })

  it("keeps both not_on_sale rows for an unflagged Abu Dhabi 2026 on-sale check", () => {
    const waitlist =
      "https://ticketing.formula1.com/tickets/en/abu-dhabi/general-admission-f1-yas-marina-waitlist"
    const ticketPage = "https://tickets.formula1.com/en/f1-3312-abu-dhabi"
    const html = renderTicketRows(
      race({
        name: "Abu Dhabi Grand Prix 2026",
        slug: "abu-dhabi-grand-prix-2026-f1-2026",
        seriesSlug: "f1"
      }),
      [
        ticket({
          id: 7,
          title: "Yas Marina grandstand waitlist",
          availability: "not_on_sale",
          resellerUrl: waitlist
        }),
        ticket({
          id: 8,
          title: "Yas Marina grandstand",
          availability: "not_on_sale",
          resellerUrl: ticketPage
        })
      ]
    )

    expect(html).toContain("Join official waitlist")
    expect(html).toContain("Official ticket page")
    expect(html).toContain('href="/go/7"')
    expect(html).toContain('href="/go/8"')
    expect((html.match(/not_on_sale/g) ?? []).length).toBeGreaterThanOrEqual(2)
  })

  it("keeps the Abu Dhabi 2027 official waitlist on its stored row", () => {
    const waitlist =
      "https://ticketing.formula1.com/tickets/en/abu-dhabi/general-admission-f1-yas-marina-waitlist"
    const html = renderTickets(
      race({
        name: "Abu Dhabi Grand Prix 2027",
        slug: "abu-dhabi-grand-prix-2027-f1-2027",
        seriesSlug: "f1"
      }),
      ticket({
        title: "Yas Marina grandstand",
        seatingDetails: "Yas Marina grandstand",
        availability: "not_on_sale",
        description: "Not on sale yet.",
        resellerUrl: waitlist
      })
    )

    expect(html).toContain('data-ticket-availability="not_on_sale"')
    expect(html).toContain("Not on sale yet.")
    expect(html).toContain("Join official waitlist")
    expect(html).toContain('href="/go/7"')
    expect(html).toContain(`href="${waitlist}"`)
    // The checked waitlist note is the dated status line only; it does not
    // replace the stored row's own status.
    expect(
      html.match(/Waitlist open \(not on general sale yet\)/g)
    ).toHaveLength(1)
    expect(html).not.toContain("Tickets on sale now")
  })
})
