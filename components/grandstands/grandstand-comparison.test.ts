import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import type { SelectCircuit } from "@/db/schema/circuits-schema"
import type { SelectGrandstand } from "@/db/schema/grandstands-schema"
import {
  GRANDSTAND_METHOD_NOTE,
  GRANDSTAND_PRICE_LEGEND,
  GRANDSTAND_VIEW_LEGEND
} from "@/lib/grandstand-copy"
import { seedGrandstandsForCircuit } from "@/lib/grandstand-seed-fallback"
import { GrandstandComparison } from "./grandstand-comparison"

function stand(overrides: Partial<SelectGrandstand> = {}): SelectGrandstand {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    circuitId: "22222222-2222-4222-8222-222222222222",
    name: "Club Corner",
    slug: "club-corner",
    description: "Final-corner passing under a roof.",
    viewRating: 5,
    covered: true,
    hasBigScreen: true,
    priceTier: "premium",
    typicalPrice: null,
    priceCurrency: "GBP",
    bestFor: "Best overall — the finish",
    pros: ["Roofed"],
    cons: ["Premium pricing"],
    viewsOf: ["Club corner"],
    sunExposure: "shaded",
    imageUrl: null,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-06-15T00:00:00Z"),
    ...overrides
  }
}

function render(grandstands: SelectGrandstand[]): string {
  return renderToStaticMarkup(
    createElement(GrandstandComparison, {
      circuitName: "Silverstone Circuit",
      grandstands
    })
  )
}

describe("GrandstandComparison table", () => {
  it("renders a labelled table of the existing facts and a section link", () => {
    const html = render([
      stand(),
      stand({
        id: "33333333-3333-4333-8333-333333333333",
        name: "Copse",
        slug: "copse",
        covered: false,
        sunExposure: "afternoon",
        viewRating: 3,
        hasBigScreen: false,
        priceTier: "budget",
        bestFor: "Best for first-timers — the opening corner"
      })
    ])

    expect(html).toContain("<table")
    expect(html).toContain("<caption")
    expect(html).toContain("Grandstands at Silverstone Circuit")
    expect(html).toContain("guide-tracker-scroll-frame")
    expect(html).toContain('aria-label="Grandstands at Silverstone Circuit"')
    expect(html).toContain('data-overflow="false"')
    expect(html).toContain('scope="col"')
    expect(html).toContain('scope="row"')
    expect(html).toContain(">Name<")
    const table = html.slice(html.indexOf("<table"), html.indexOf("</table>"))
    expect(
      [...table.matchAll(/<th[^>]*scope="col"[^>]*>([^<]*)</g)].map(m => m[1])
    ).toEqual(["Name", "View", "Covered", "Big screen", "Price", "Best for"])
    const rows = table
      .split("<tbody")[1]
      .split("</tr>")
      .slice(0, 2)
      .map(row =>
        row
          .replace(/<span aria-hidden="true"[^>]*>[^<]*<\/span>/g, "")
          .split(/<\/t[hd]>/)
          .map(chunk => chunk.replace(/^.*<t[hd][^>]*>/, ""))
          .map(chunk => chunk.replace(/<[^>]+>/g, ""))
          .filter(Boolean)
      )
    expect(rows).toEqual([
      [
        "Club Corner",
        "5/5",
        "Yes",
        "Yes",
        "Premium",
        "Best overall — the finish"
      ],
      [
        "Copse",
        "3/5",
        "No",
        "No",
        "Budget",
        "Best for first-timers — the opening corner"
      ]
    ])
    // Sun exposure stays on the stand section.
    expect(html).toContain("Covered, Shaded")
    expect(html).toContain("5/5")
    expect(html).toContain("Premium")
    expect(html).toContain("Best overall — the finish")
    expect(html).toContain("Uncovered, Afternoon sun")
    expect(html).toContain("Budget")
    expect(html).toContain('href="#grandstand-club-corner"')
    expect(html).toContain('href="#grandstand-copse"')
    expect(html).toContain("Filter stands")
    expect(html).not.toContain("applied")
    expect(html).toContain("lucide-chevron-down")
    expect(html).toContain('aria-controls="grandstand-filters"')
    expect(html).toContain("aria-expanded")
    expect(html).toContain('id="grandstand-filters"')
    expect(html).toContain('for="grandstand-filter-cover"')
    expect(html).toContain('for="grandstand-filter-price"')
    expect(html).toContain('for="grandstand-filter-best-for"')
    expect(html).toMatch(
      /for="grandstand-filter-best-for"[^>]*>\s*Best for\s*</
    )
    expect(html).toContain('aria-live="polite"')
    expect(html).toContain("Showing 2 of 2 grandstands.")
    expect(html).toContain(GRANDSTAND_METHOD_NOTE)
    expect(html).toContain("Final-corner passing under a roof.")
    expect(html).not.toMatch(/last checked/i)
    expect(html).not.toContain("2026-06-15")
    expect(html).not.toContain("updatedAt")
    expect(html).not.toMatch(/[£$€]/)
    expect(html).not.toContain("/go/")
    expect(html).not.toContain("/api/redirect/")
    expect(html).not.toContain("min-w-[")
  })

  it("puts the filters, then the table, then one key, then one column of stand sections", () => {
    const html = render([stand()])
    const tableAt = html.indexOf("<table")
    const keyAt = html.indexOf("data-grandstand-legend")
    const disclosureAt = html.indexOf("Filter stands")
    const filtersAt = html.indexOf("grandstand-filter-cover")
    const countAt = html.indexOf("data-comparison-count")
    const sectionsAt = html.indexOf("data-grandstand-sections")

    expect(tableAt).toBeGreaterThan(-1)
    expect(disclosureAt).toBeGreaterThan(-1)
    expect(filtersAt).toBeGreaterThan(disclosureAt)
    expect(countAt).toBeGreaterThan(filtersAt)
    expect(tableAt).toBeGreaterThan(countAt)
    expect(keyAt).toBeGreaterThan(tableAt)
    expect(sectionsAt).toBeGreaterThan(keyAt)
    expect(html.split(GRANDSTAND_PRICE_LEGEND)).toHaveLength(2)
    expect(html.match(/data-grandstand-legend/g)).toHaveLength(1)
    expect(html).toContain('id="grandstand-club-corner"')
    expect(html.slice(sectionsAt)).not.toMatch(/grid-cols-3|md:grid-cols-2/)
  })

  it("omits columns whose cells would all be dashes and filters with only Any", () => {
    const html = render([
      stand({
        viewRating: null,
        priceTier: null,
        bestFor: "Best for overtaking"
      }),
      stand({
        id: "44444444-4444-4444-8444-444444444444",
        name: "Turn 3",
        slug: "turn-3",
        viewRating: null,
        priceTier: null,
        bestFor: "Best for braking"
      })
    ])

    const table = html.slice(html.indexOf("<table"), html.indexOf("</table>"))
    expect(
      [...table.matchAll(/<th[^>]*scope="col"[^>]*>([^<]*)</g)].map(m => m[1])
    ).toEqual(["Name", "Covered", "Big screen", "Best for"])
    expect(table).not.toContain(">—<")
    expect(html).toContain('id="grandstand-filter-cover"')
    expect(html).not.toContain('id="grandstand-filter-price"')
    expect(html).toContain('id="grandstand-filter-best-for"')
    expect(html).not.toContain(GRANDSTAND_PRICE_LEGEND)
    expect(html).not.toContain(GRANDSTAND_VIEW_LEGEND)
  })

  it("omits only the empty View column while keeping Price and its legend", () => {
    const html = render([
      stand({
        viewRating: null,
        priceTier: "premium",
        bestFor: null
      })
    ])

    const table = html.slice(html.indexOf("<table"), html.indexOf("</table>"))
    expect(
      [...table.matchAll(/<th[^>]*scope="col"[^>]*>([^<]*)</g)].map(m => m[1])
    ).toEqual(["Name", "Covered", "Big screen", "Price"])
    expect(table).not.toContain(">—<")
    expect(html).toContain('id="grandstand-filter-price"')
    expect(html).not.toContain('id="grandstand-filter-best-for"')
    expect(html).toContain(GRANDSTAND_PRICE_LEGEND)
    expect(html).not.toContain(GRANDSTAND_VIEW_LEGEND)
  })

  it("uses the visible column count for the empty filter message colSpan", () => {
    const html = renderToStaticMarkup(
      createElement(GrandstandComparison, {
        circuitName: "Silverstone Circuit",
        grandstands: [stand({ viewRating: null, priceTier: null })],
        filters: { cover: "uncovered", price: "", bestFor: "" }
      })
    )

    expect(html).toContain('colSpan="4"')
    expect(html).toContain("No grandstands match these filters.")
  })

  it("renders all six Chang International Circuit seed stands with sourced View and Price values", () => {
    const changCircuit: SelectCircuit = {
      id: "circuit-chang",
      name: "Chang International Circuit",
      location: "Buriram",
      country: "Thailand",
      latitude: "14.9",
      longitude: "103.0",
      imageUrl: null,
      trackMapUrl: null,
      timezoneId: null,
      timezoneName: null,
      openf1Key: null,
      openf1ShortName: null,
      websiteUrl: null,
      createdAt: new Date(0),
      updatedAt: new Date(0)
    }
    const html = renderToStaticMarkup(
      createElement(GrandstandComparison, {
        circuitName: changCircuit.name,
        circuitSlug: "chang-international-circuit",
        grandstands: seedGrandstandsForCircuit(changCircuit)
      })
    )

    const table = html.slice(html.indexOf("<table"), html.indexOf("</table>"))
    expect(
      [...table.matchAll(/<th[^>]*scope="col"[^>]*>([^<]*)</g)].map(m => m[1])
    ).toEqual(["Name", "View", "Covered", "Big screen", "Price", "Best for"])
    expect(table).not.toContain(">—<")
    expect(table).toContain("5/5")
    expect(table).toContain("4/5")
    expect(table).toContain("Premium")
    expect(table).toContain("Mid-range")
    expect(table).toContain("Budget")
    expect(html).toContain('id="grandstand-filter-price"')
    expect(html).toContain(GRANDSTAND_METHOD_NOTE)
  })
})
