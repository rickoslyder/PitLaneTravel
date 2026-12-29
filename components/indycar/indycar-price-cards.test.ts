import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { unknownCoverage } from "@/lib/ticket-coverage"
import { INDYCAR_VENUES } from "@/content/indycar-venues"
import type { IndyCarPriceCard } from "@/content/indycar-venues/types"
import { IndyCarPriceCards } from "./indycar-price-cards"

const visible = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()

const card = (overrides: Partial<IndyCarPriceCard>): IndyCarPriceCard => ({
  title: "Two-day ticket",
  price: 89,
  covers: unknownCoverage,
  includes: [],
  ...overrides
})

describe("IndyCar price cards", () => {
  it("does not repeat the currency code after a price that has its mark", () => {
    const html = renderToStaticMarkup(
      createElement(IndyCarPriceCards, {
        cards: [card({ from: true, unit: "two days" })],
        currency: "USD"
      })
    )
    expect(visible(html)).toContain("US$89 from, two days")
    expect(visible(html)).not.toContain("USD")
  })

  it("leaves out the small suffix when there is nothing to say", () => {
    const html = renderToStaticMarkup(
      createElement(IndyCarPriceCards, {
        cards: [card({})],
        currency: "EUR"
      })
    )
    expect(visible(html)).toContain("€89")
    expect(html).not.toContain('text-sm font-medium"></span>')
  })

  it("never shows a currency code beside the price on any venue", () => {
    for (const venue of INDYCAR_VENUES) {
      const cards = venue.template?.priceCards ?? []
      if (cards.length === 0) continue
      const text = visible(
        renderToStaticMarkup(
          createElement(IndyCarPriceCards, {
            cards,
            currency: venue.template!.race.currency
          })
        )
      )
      expect(text, venue.slug).not.toMatch(
        /(US\$|€|C\$)[\d,.]+ (USD|EUR|CAD)\b/
      )
    }
  })
})
