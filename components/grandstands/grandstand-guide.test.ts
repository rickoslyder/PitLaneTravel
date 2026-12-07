import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { yasMarinaSeatingMap } from "@/data/circuit-seating-maps/yas-marina-circuit"
import type { SelectGrandstand } from "@/db/schema/grandstands-schema"
import { GrandstandGuide } from "./grandstand-guide"

const stand: SelectGrandstand = {
  id: "11111111-1111-4111-8111-111111111111",
  circuitId: "22222222-2222-4222-8222-222222222222",
  name: "Gold 1",
  slug: "gold-1",
  description: null,
  viewRating: 4,
  covered: true,
  hasBigScreen: true,
  priceTier: "mid",
  typicalPrice: null,
  priceCurrency: "GBP",
  bestFor: null,
  pros: null,
  cons: null,
  viewsOf: null,
  sunExposure: null,
  imageUrl: null,
  createdAt: new Date("2026-01-01T00:00:00Z"),
  updatedAt: new Date("2026-01-01T00:00:00Z")
}

function render(
  props: Partial<Parameters<typeof GrandstandGuide>[0]> = {}
): string {
  return renderToStaticMarkup(
    createElement(GrandstandGuide, {
      circuitName: "Madring",
      circuitSlug: "madring",
      map: null,
      grandstands: [stand],
      ...props
    })
  )
}

describe("GrandstandGuide order", () => {
  it("shows the comparison first, then the map, then the stand sections", () => {
    const html = render({
      circuitName: "Yas Marina Circuit",
      circuitSlug: "yas-marina-circuit",
      map: yasMarinaSeatingMap,
      tickets: createElement("p", { "data-tickets": "" })
    })
    const order = [
      "<table",
      "data-grandstand-legend",
      "data-tickets",
      'data-locator="yas-marina-seating"',
      "data-grandstand-sections"
    ].map(marker => html.indexOf(marker))

    expect(order.every(at => at > -1)).toBe(true)
    expect(order).toEqual([...order].sort((a, b) => a - b))
  })

  it("leaves the map slot empty when there is no map of either kind", () => {
    const html = render({
      circuitName: "Example Circuit",
      circuitSlug: "example-circuit",
      trackMapUrl: "  "
    })

    expect(html).not.toContain("data-circuit-seating-map")
    expect(html).not.toContain("No circuit map")
    expect(html).toContain('id="grandstand-gold-1"')
  })

  it("keeps a licensed track map on a circuit that already had one", () => {
    const html = render({
      circuitName: "Silverstone Circuit",
      circuitSlug: "silverstone-circuit",
      map: null,
      trackMapUrl:
        "https://vsszkzazjhvlecyryzon.supabase.co/storage/v1/object/public/circuit_maps/silverstone_circuit.png"
    })

    expect(html).toContain('data-circuit-map="circuit"')
    expect(html).toContain("/images/track-maps/silverstone-circuit.svg")
    expect(html).not.toContain("circuit_maps")
    expect(html).not.toContain("formula1.com")
  })

  it("draws the licensed outline, with its credit, when one exists", () => {
    for (const trackMapUrl of [null, "https://example.com/track.png"]) {
      const html = render({ trackMapUrl })

      expect(html).toContain('src="/images/track-maps/madring.svg"')
      expect(html).toContain("data-track-map-credit")
      expect(html).not.toContain("track.png")
    }
  })
})
