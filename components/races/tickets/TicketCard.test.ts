import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { ticketOutboundRel } from "@/lib/ticket-affiliate"
import { TicketCard } from "./TicketCard"

vi.mock("server-only", () => ({}))
vi.mock("@clerk/nextjs", () => ({
  useAuth: () => ({ userId: null })
}))

// Always a future race date so the test does not expire with the calendar.
const FUTURE = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()

function ticket(overrides: Record<string, unknown> = {}) {
  return {
    id: 7,
    raceId: "00000000-0000-4000-8000-000000000007",
    title: "North grandstand",
    description: "Official seller has not opened this stand.",
    ticketType: "grandstand",
    seatingDetails: null,
    availability: "not_on_sale",
    daysIncluded: { sunday: true },
    isChildTicket: false,
    resellerUrl: "https://tickets.example.com/abu-dhabi/waitlist",
    updatedBy: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    features: [],
    currentPrice: null,
    ...overrides
  }
}

function renderCard(
  overrides: Record<string, unknown> = {},
  raceDate: string | null = FUTURE
) {
  return renderToStaticMarkup(
    createElement(TicketCard, {
      ticket: ticket(overrides) as never,
      index: 0,
      raceDate
    })
  )
}

function anchors(html: string): string[] {
  return html.match(/<a\b[^>]*>[\s\S]*?<\/a>/g) ?? []
}

describe("not_on_sale ticket card", () => {
  it("adds a secondary official waitlist link through the same seller hop", () => {
    const html = renderCard()
    const links = anchors(html)

    expect(links).toHaveLength(1)
    expect(links[0]).toContain('href="/go/7"')
    expect(links[0]).toContain('target="_blank"')
    expect(links[0]).toContain('rel="noopener noreferrer"')
    expect(links[0]).toContain("bg-secondary")
    expect(links[0]).not.toContain("bg-brand")
    expect(links[0]).toContain("Join official waitlist")
    expect(html).toContain("Not on sale yet.")
    expect(html).toContain("Opens tickets.example.com")
    expect(html).not.toContain("Join Waitlist")
    expect(html).not.toContain("https://tickets.example.com/abu-dhabi/waitlist")
    expect(html).not.toContain("/api/redirect")
  })

  it("names a non-waitlist seller URL as the official ticket page", () => {
    const html = renderCard({
      resellerUrl: "https://tickets.formula1.com/en/f1-3325-brazil"
    })
    const links = anchors(html)

    expect(links).toHaveLength(1)
    expect(links[0]).toContain('href="/go/7"')
    expect(links[0]).toContain('rel="noopener noreferrer"')
    expect(links[0]).toContain("Official ticket page")
    expect(html).not.toContain("Join official waitlist")
    expect(html).not.toContain("Join Waitlist")
  })

  it("hides the button when the stored URL is empty and keeps the site waitlist hidden", () => {
    const html = renderCard({ resellerUrl: "   " })

    expect(anchors(html)).toEqual([])
    expect(html).toContain("Not on sale yet.")
    expect(html).not.toContain("Join official waitlist")
    expect(html).not.toContain("Official ticket page")
    expect(html).not.toContain("Join Waitlist")
    expect(html).not.toContain("/go/")
  })

  it("keeps affiliate disclosure on a not_on_sale seller hop", () => {
    const resellerUrl =
      "https://p1travel.prf.hn/click/camref:abc/destination:https%3A%2F%2Fwww.p1travel.com%2Ff1"
    const html = renderCard({ resellerUrl })
    const links = anchors(html)

    expect(links).toHaveLength(1)
    expect(links[0]).toContain(`rel="${ticketOutboundRel("P1 Travel")}"`)
    expect(links[0]).toContain('href="/go/7"')
    expect(html).toContain(">Ad")
    expect(html).not.toContain(resellerUrl)
    expect(html).not.toContain("Join Waitlist")
  })

  it("leaves the available buy link on the same hop and does not add the secondary link", () => {
    const html = renderCard({
      availability: "available",
      resellerUrl: "https://tickets.example.com/abu-dhabi"
    })
    const links = anchors(html)

    expect(links).toHaveLength(1)
    expect(links[0]).toContain('href="/go/7"')
    expect(links[0]).toContain("bg-foreground")
    expect(links[0]).not.toContain("bg-cta")
    expect(links[0]).not.toContain("data-race-buy")
    expect(links[0]).toContain("Buy from official seller")
    expect(html).not.toContain("Join official waitlist")
    expect(html).not.toContain("Official ticket page")
    expect(html).not.toContain("Join Waitlist")
  })

  it("does not offer a seller hop after the race date", () => {
    const html = renderCard({}, "2025-03-16T00:00:00.000Z")

    expect(anchors(html)).toEqual([])
    expect(html).toContain("This race date has passed.")
    expect(html).not.toContain("Join Waitlist")
  })

  it("replaces an available F1 store row when the checked seller is the organiser", () => {
    const html = renderToStaticMarkup(
      createElement(TicketCard, {
        ticket: ticket({
          availability: "available",
          seatingDetails: "F1® Tickets (official)",
          title:
            "Formula 1 Australian Grand Prix 2027 - official F1 ticket store",
          description: "Official Formula 1 ticket store. Tickets on sale now.",
          resellerUrl: "https://ticketing.formula1.com/australia/"
        }) as never,
        index: 0,
        raceDate: FUTURE,
        checked: {
          label: "On sale from the organiser; the F1 store's listing is closed",
          checkedOnLabel: "checked December 17, 2026",
          sellerUrl: "https://www.grandprix.com.au/en/tickets",
          sellerName: "Official Australian Grand Prix ticket page"
        }
      })
    )

    expect(html).not.toContain(">Available<")
    expect(html).not.toContain("Tickets on sale now")
    expect(html).not.toContain("F1® Tickets (official)")
    expect(html).not.toContain("official F1 ticket store")
    expect(html).toContain("Tickets (official organiser)")
    expect(html).toContain("Australian Grand Prix 2027 - official ticket page")
    expect(html).toContain("Official Australian Grand Prix ticket page")
    expect(html).toContain("listing is closed")
    expect(html).toContain("checked December 17, 2026")
    expect(html).toContain('href="https://www.grandprix.com.au/en/tickets"')
    expect(html).not.toContain('href="/go/7"')
    expect(html).toContain("Not an affiliate link")
  })

  it("keeps the stored card heading when the checked seller is the same", () => {
    const html = renderToStaticMarkup(
      createElement(TicketCard, {
        ticket: ticket({
          availability: "not_on_sale",
          seatingDetails: "F1® Tickets (official)",
          title:
            "Formula 1 Australian Grand Prix 2027 - official F1 ticket store",
          resellerUrl: "https://ticketing.formula1.com/australia/"
        }) as never,
        index: 0,
        raceDate: FUTURE,
        checked: {
          label: "On sale",
          checkedOnLabel: "checked December 17, 2026",
          sellerUrl: "https://ticketing.formula1.com/australia/",
          sellerName: "Official F1 ticket store"
        }
      })
    )

    expect(html).toContain("F1® Tickets (official)")
    expect(html).toContain(
      "Formula 1 Australian Grand Prix 2027 - official F1 ticket store"
    )
    expect(html).not.toContain("Tickets (official organiser)")
  })
})

function chipText(html: string): string {
  const chip = html.match(
    /<span[^>]*class="[^"]*(?:ticket-status-chip|rg-status)[^"]*"[^>]*>([\s\S]*?)<\/span>/
  )?.[1]
  return (chip ?? "").replace(/<[^>]+>/g, "").trim()
}

describe("checked ticket card chip", () => {
  const stored = {
    availability: "available",
    seatingDetails: "F1® Tickets (official)",
    title: "Formula 1 Australian Grand Prix 2027 - official F1 ticket store",
    description: "Official Formula 1 ticket store. Tickets on sale now.",
    resellerUrl: "https://ticketing.formula1.com/australia/"
  }
  const organiser = {
    label: "On sale from the organiser; the F1 store's listing is closed",
    checkedOnLabel: "checked December 17, 2026",
    sellerUrl: "https://www.grandprix.com.au/en/tickets",
    sellerName: "Official Australian Grand Prix ticket page"
  }

  function renderChecked(checked: Record<string, unknown>) {
    return renderToStaticMarkup(
      createElement(TicketCard, {
        ticket: ticket(stored) as never,
        index: 0,
        raceDate: FUTURE,
        checked: checked as never
      })
    )
  }

  it("shows the status word on the chip and the full sentence under the title", () => {
    const html = renderChecked({ ...organiser, status: "on_sale" })

    expect(chipText(html)).toBe("On sale")
    expect(html).toContain(
      "Official Australian Grand Prix ticket page. On sale from the organiser; the F1 store"
    )
    expect(html).toContain("listing is closed (checked December 17, 2026).")
  })

  it("uses the catalogue's short chip wording where one is set", () => {
    const html = renderChecked({
      ...organiser,
      status: "on_sale",
      label: "Grandstand and VIP tickets sold out, general admission on sale",
      chipLabel: "Grandstands sold out"
    })

    expect(chipText(html)).toBe("Grandstands sold out")
    // Partial: the amber style, never the green check of a full on-sale.
    expect(html).toContain('data-offer-status="limited"')
    expect(html).not.toContain('data-offer-status="on_sale"')
    expect(html).toContain(
      "Grandstand and VIP tickets sold out, general admission on sale (checked December 17, 2026)"
    )
  })

  it("reads Sold out on a sold-out check", () => {
    const html = renderChecked({
      ...organiser,
      status: "sold_out",
      label:
        "Sold out (phase 2: grandstands and general admission). Phase 3 goes on sale in February 2027, with no date yet."
    })

    expect(chipText(html)).toBe("Sold out")
    expect(html).toContain("Phase 3 goes on sale in February 2027")
  })
})

describe("ticket link analytics attributes", () => {
  it("marks an official seller hop as a ticket link with partner official and the ticket type", () => {
    const html = renderCard({
      availability: "available",
      resellerUrl: "https://tickets.example.com/abu-dhabi"
    })
    const [link] = anchors(html)

    expect(link).toContain('href="/go/7"')
    expect(link).toContain('data-analytics-event="ticket"')
    expect(link).toContain('data-analytics-placement="race_tickets_tab"')
    expect(link).toContain('data-analytics-partner="official"')
    expect(link).toContain('data-analytics-ticket-type="grandstand"')
  })

  it("marks an affiliate seller hop with the P1 Travel partner token and never exposes the affiliate URL", () => {
    const resellerUrl =
      "https://p1travel.prf.hn/click/camref:abc/destination:https%3A%2F%2Fwww.p1travel.com%2Ff1"
    const html = renderCard({ availability: "available", resellerUrl })
    const [link] = anchors(html)

    expect(link).toContain('data-analytics-partner="p1_travel"')
    expect(link).toContain('data-analytics-event="ticket"')
    expect(html).not.toContain(resellerUrl)
    expect(link).not.toMatch(/data-analytics-[a-z-]+="[^"]*(prf\.hn|camref)/)
  })

  it("marks a checked direct seller link as a ticket link too", () => {
    const html = renderToStaticMarkup(
      createElement(TicketCard, {
        ticket: ticket({
          availability: "available",
          resellerUrl: "https://ticketing.formula1.com/australia/"
        }) as never,
        index: 0,
        raceDate: FUTURE,
        checked: {
          label: "On sale from the organiser",
          checkedOnLabel: "checked December 17, 2026",
          sellerUrl: "https://www.grandprix.com.au/en/tickets",
          sellerName: "Official Australian Grand Prix ticket page"
        }
      })
    )
    const [link] = anchors(html)

    expect(link).toContain('href="https://www.grandprix.com.au/en/tickets"')
    expect(link).toContain('data-analytics-event="ticket"')
    expect(link).toContain('data-analytics-partner="official"')
    expect(link).toContain('data-analytics-placement="race_tickets_tab"')
  })

  it("carries no analytics attributes when there is no seller link", () => {
    const html = renderCard({ resellerUrl: "   " })
    expect(html).not.toContain("data-analytics-")
  })
})
