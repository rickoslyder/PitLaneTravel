import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { RaceHero } from "@/components/races/hero/RaceHero"
import {
  RACE_TICKET_STATUS,
  type RaceTicketStatus
} from "@/data/race-ticket-status"
import { publicTicketListingState } from "@/lib/public-ticket-status"
import { ticketKeyFact } from "@/lib/race-key-facts"
import {
  TICKET_TILE_LABELS,
  ticketChip,
  ticketTileLabel
} from "@/lib/race-tile"
import type { RaceWithDetails } from "@/types/race"
import { RaceTicketStatusChip, StatusChip } from "./ticket-status-chip"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

const render = renderToStaticMarkup
const escape = (text: string) => text.replace(/'/g, "&#x27;")

describe("race page ticket chip", () => {
  it.each(Object.keys(RACE_TICKET_STATUS))(
    "shows the card's status on the race page of %s",
    slug => {
      for (const hasListings of [false, true]) {
        const listingState = publicTicketListingState({ hasListings, slug })
        const onCard = ticketTileLabel({ slug, listingState })
        expect(onCard).toBeTruthy()
        const html = render(
          createElement(RaceTicketStatusChip, { slug, listingState })
        )
        expect(html).toContain("data-race-ticket-chip")
        expect(html).toContain(escape(onCard!))
        // An icon and a word, never colour alone.
        expect(html).toContain("<svg")
      }
    }
  )

  it("has none for a race without a row, or one that is over", () => {
    const slug = "indy-grand-prix-at-barber-2027-indycar-2027"
    for (const props of [
      { slug: "no-such-race" },
      { slug, finished: true },
      { slug, cancelled: true }
    ]) {
      expect(render(createElement(RaceTicketStatusChip, props))).toBe("")
    }
  })

  it("is on the Detroit race page hero", () => {
    const race = {
      id: "detroit",
      name: "Chevrolet Detroit Grand Prix 2027",
      slug: "detroit-grand-prix-2027-indycar-2027",
      date: "2027-04-04T18:00:00.000Z",
      weekend_start: "2027-04-02T15:00:00.000Z",
      weekend_end: "2027-04-04T20:00:00.000Z",
      season: 2027,
      round: 4,
      country: "United States",
      status: "upcoming",
      series: { short_name: "IndyCar", slug: "indycar", name: "IndyCar" },
      circuit: {
        name: "Streets of Detroit",
        location: "Detroit, Michigan",
        country: "United States",
        image_url: null,
        timezone_id: "America/Detroit"
      }
    } as unknown as RaceWithDetails
    const html = render(
      createElement(RaceHero, {
        race,
        onTabChange: () => undefined,
        ticketListings: publicTicketListingState({
          hasListings: false,
          slug: race.slug
        })
      })
    )
    expect(html).toContain("data-race-ticket-chip")
    expect(html).toContain("Apply now")
    expect(html).toContain("Street circuit")
    // The page opens with its OpenStreetMap locator map, not the designed tile.
    expect(html).toContain('data-race-hero-map="detroit-street-map"')
    expect(html).not.toMatch(/coming soon\./i)
  })
})

describe("new ticket statuses", () => {
  it.each([
    ["renewals_or_presale_only", "Renewals or presale only", "info"],
    ["sold_out", "Tickets sold out", "danger"]
  ] as const)("labels and colours %s", (status, label, tone) => {
    expect(TICKET_TILE_LABELS[status]).toBe(label)
    const html = render(createElement(StatusChip, { status, label }))
    expect(html).toContain(`data-tone="${tone}"`)
    expect(html).toContain(label)
    expect(html).toContain("<svg")
  })

  it("lets an official sold-out status beat leftover ticket rows", () => {
    const slug = "test-race-sold-out"
    RACE_TICKET_STATUS[slug] = {
      status: "sold_out" satisfies RaceTicketStatus,
      checkedOn: "2026-12-07",
      sellerUrl: "https://example.com/tickets",
      sellerName: "Example"
    }
    try {
      expect(ticketChip({ slug, listingState: "listed" })).toEqual({
        status: "sold_out",
        label: "Tickets sold out"
      })
      expect(publicTicketListingState({ hasListings: false, slug })).toBe(
        "empty"
      )
      expect(ticketKeyFact(slug)?.label).toBe("Sold out at the official seller")
    } finally {
      delete RACE_TICKET_STATUS[slug]
    }
  })
})
