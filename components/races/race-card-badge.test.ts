import { readFileSync } from "node:fs"
import path from "node:path"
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
    expect(html).toContain("Tickets on sale")
    const tile = html.slice(html.indexOf("data-race-image-fallback"))
    expect(tile).toMatch(/Apr(?:il)? 16/)
  })
})

describe("grid race card frame on a narrow phone", () => {
  const media = (html: string) =>
    /<div data-race-card-media="" class="([^"]*)"/.exec(html)![1].split(" ")

  it("lets the frame grow around the designed tile, so no chip is cut off", () => {
    const html = renderToStaticMarkup(
      createElement(RaceCard, { race, listingState: "empty" })
    )
    expect(media(html)).toContain("aspect-[16/9]")
    expect(media(html)).toContain("flex-col")
    expect(media(html)).not.toContain("overflow-hidden")
    expect(html).toContain('data-circuit-glyph="street"')
    expect(html).toContain("Street circuit")
    expect(html).toContain('data-ticket-status="on_sale"')
    expect(html).toContain("Tickets on sale")
  })

  it("still clips a photograph, and releases the clip for a failed one", () => {
    const html = renderToStaticMarkup(
      createElement(RaceCard, {
        race: {
          ...race,
          series: { ...race.series!, slug: "f1" },
          circuit: { ...race.circuit!, image_url: "/images/photo.webp" }
        }
      })
    )
    expect(media(html)).toContain("overflow-hidden")
    expect(media(html)).toContain("race-card-media")
    const css = readFileSync(
      path.join(process.cwd(), "styles/race-card-media.css"),
      "utf8"
    )
    expect(css).toMatch(
      /:has\(> \[data-race-image-fallback\]\)\s*\{\s*overflow: visible;/
    ) // Compact layouts (the first-visit bar on series pages) must not shorten
    // a designed tile, or its chips spill over the card text.
    expect(css).toMatch(/max-height: none !important/)
    expect(css).toMatch(/flex-shrink: 0 !important/)
  })
})
