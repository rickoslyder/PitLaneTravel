import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { RaceCard } from "@/components/races/RaceCard"
import type { SeriesCalendarRace } from "@/lib/series-card-image"

const race: SeriesCalendarRace = {
  id: "race-1",
  name: "Grand Prix of Long Beach 2027",
  slug: "grand-prix-of-long-beach-2027-indycar-2027",
  date: "2027-04-18T20:00:00.000Z",
  weekend_start: "2027-04-16T07:00:00.000Z",
  weekend_end: "2027-04-18T22:00:00.000Z",
  season: 2027,
  country: "United States",
  status: "upcoming",
  series: { short_name: "IndyCar", slug: "indycar", accent_color: "#0033a0" },
  circuit: {
    name: "Streets of Long Beach",
    location: "Long Beach, California",
    country: "United States",
    image_url: null,
    timezone_id: "America/Los_Angeles"
  }
}

describe("grid race card badge", () => {
  const html = renderToStaticMarkup(
    createElement(RaceCard, { race, listingState: "empty" })
  )

  it("paints the series badge once, not again inside the designed tile", () => {
    expect(html.match(/>IndyCar</g)).toHaveLength(1)
    expect(html).toContain("data-race-image-fallback")
    expect(html).toContain('aria-label="IndyCar ')
  })

  it("feeds the tile the circuit type, the card's date and the ticket status", () => {
    expect(html).toContain('data-circuit-glyph="street"')
    expect(html).toContain("Street circuit")
    expect(html).toContain("Tickets not listed yet")
    const tile = html.slice(html.indexOf("data-race-image-fallback"))
    expect(tile).toMatch(/Apr(?:il)? 16/)
  })
})
