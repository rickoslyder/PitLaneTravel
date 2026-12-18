import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { TicketSection } from "@/components/races/tickets/TicketSection"
import type { RaceWithDetails } from "@/types/race"

vi.mock("server-only", () => ({}))
vi.mock("@clerk/nextjs", () => ({
  useAuth: () => ({ userId: null })
}))

function race(slug: string, seriesSlug = "motogp"): RaceWithDetails {
  return {
    id: "race-1",
    name: "Example Grand Prix",
    slug,
    date: "2027-06-13T12:00:00.000Z",
    season: 2027,
    status: "upcoming",
    weekend_start: null,
    weekend_end: null,
    series: { slug: seriesSlug, name: seriesSlug, short_name: seriesSlug },
    circuit: { name: "Example Circuit", location: "Example City" }
  } as unknown as RaceWithDetails
}

function row(id: number, over: Record<string, unknown> = {}) {
  return {
    id,
    raceId: "race-1",
    title: `Sunday grandstand ${id}`,
    description: "A seat on race day.",
    ticketType: "grandstand",
    seatingDetails: null,
    availability: "available",
    daysIncluded: { sunday: true },
    isChildTicket: false,
    resellerUrl: `https://tickets.example-circuit.com/${id}`,
    updatedBy: null,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    features: [],
    currentPrice: { price: "80", currency: "€" },
    ...over
  }
}

const render = (slug: string, rows: ReturnType<typeof row>[]) =>
  renderToStaticMarkup(
    createElement(TicketSection, {
      race: race(slug),
      tickets: { tickets: rows as never, packages: [] }
    })
  )

const SLUG = "example-grand-prix-2027-motogp-2027"

describe("Tickets section colour and disclosure", () => {
  it("paints exactly one button red when tickets can be bought, and says where it opens", () => {
    const html = render(SLUG, [row(1), row(2, { availability: "limited" })])
    expect(html.match(/(?<![\w:-])bg-cta(?![\w-])/g)).toHaveLength(1)
    expect(html.match(/data-race-buy="tickets"/g)).toHaveLength(1)
    expect(html).toContain("Opens tickets.example-circuit.com.")
    expect(html).toContain("Buying as a gift")
    expect(html.match(/data-gift-cell=/g)).toHaveLength(6)
  })

  it("has no red button when every tier is sold out", () => {
    const html = render(SLUG, [
      row(1, { availability: "sold_out" }),
      row(2, { availability: "sold_out" })
    ])
    expect(html).not.toMatch(/(?<![\w:-])bg-cta(?![\w-])/)
    expect(html).not.toContain("data-race-buy")
    expect(html).toContain('data-race-tickets="sold_out"')
    expect(html).toContain("Sold out")
  })

  it("has no red button when nothing is on sale yet", () => {
    const html = render(SLUG, [row(1, { availability: "not_on_sale" })])
    expect(html).not.toMatch(/(?<![\w:-])bg-cta(?![\w-])/)
    expect(html).toContain('data-race-tickets="not_on_sale"')
    expect(html).toContain("How to get tickets")
  })

  it("shows no search, filter or empty packages tab below seven offers", () => {
    const html = render(SLUG, [row(1), row(2)])
    expect(html).not.toContain("Search tickets")
    expect(html).not.toContain('aria-label="Ticket type"')
    expect(html).not.toContain("Ticket Packages")
  })

  it("shows the search and filter from seven offers", () => {
    const html = render(
      SLUG,
      Array.from({ length: 7 }, (_, index) => row(index + 1))
    )
    expect(html).toContain("Search tickets")
    expect(html).toContain('aria-label="Ticket type"')
  })

  it("never shows an internal status or an empty-database line", () => {
    const html = render(SLUG, [row(1)])
    expect(html).not.toMatch(/No verified coverage|No current offers/)
  })
})
