import { describe, expect, it } from "vitest"
import { checkLivePage, GATE_LIVE_PAGE } from "./g2-live-page"
import { fetchMock, textResponse, validItem } from "./test-utils"

// The production race pages emit a SportsEvent whose property names and values
// differ from the newsletter fact keys (see lib/site-metadata.ts).
const PAGE_HTML = (overrides: Record<string, unknown> = {}) =>
  `<html><head><script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: "Belgian Grand Prix 2027",
    startDate: "2027-08-29T00:00:00.000Z",
    eventStatus: "https://schema.org/EventScheduled",
    ...overrides
  })}</script></head><body></body></html>`

describe("g2 live page", () => {
  it("maps a race_status fact to the page's eventStatus URL", async () => {
    const item = validItem({
      factKey: "race_status",
      factValue: { race_status: "cancelled" }
    })
    const result = await checkLivePage(item, {
      fetch: fetchMock(() =>
        textResponse(
          PAGE_HTML({ eventStatus: "https://schema.org/EventCancelled" })
        )
      )
    })
    expect(result.passed).toBe(true)
  })

  it("extracts a ticket_status fact from JSON-LD or offers availability", async () => {
    const item = validItem({
      factKey: "ticket_status",
      factValue: { ticket_status: "on_sale" }
    })
    const direct = await checkLivePage(item, {
      fetch: fetchMock(() =>
        textResponse(PAGE_HTML({ ticket_status: "on_sale" }))
      )
    })
    expect(direct.passed).toBe(true)

    const viaOffers = await checkLivePage(item, {
      fetch: fetchMock(() =>
        textResponse(
          PAGE_HTML({
            offers: {
              "@type": "Offer",
              availability: "https://schema.org/InStock"
            }
          })
        )
      )
    })
    expect(viaOffers.passed).toBe(true)

    const mismatch = await checkLivePage(item, {
      fetch: fetchMock(() =>
        textResponse(PAGE_HTML({ ticket_status: "coming_soon" }))
      )
    })
    expect(mismatch.passed).toBe(false)
  })

  it("compares grandstands facts regardless of order", async () => {
    const item = validItem({
      raceKey: null,
      circuitKey: "circuit-de-spa-francorchamps",
      pagePath: "/circuits/circuit-de-spa-francorchamps/grandstands",
      factKey: "grandstands",
      factValue: {
        grandstands: [
          { name: "Gold 3", slug: "gold-3" },
          { name: "Silver 2", slug: "silver-2" }
        ]
      }
    })
    const result = await checkLivePage(item, {
      fetch: fetchMock(() =>
        textResponse(
          PAGE_HTML({
            grandstands: [
              { name: "Silver 2", slug: "silver-2" },
              { name: "Gold 3", slug: "gold-3" }
            ]
          })
        )
      )
    })
    expect(result.passed).toBe(true)
  })

  it("maps a date fact to the page's startDate and normalises the day", async () => {
    const item = validItem({
      factKey: "date",
      factValue: { date: "2027-08-29" }
    })
    const result = await checkLivePage(item, {
      fetch: fetchMock(() => textResponse(PAGE_HTML()))
    })
    expect(result.passed).toBe(true)
  })

  it("fails when the page's event status differs from the claim", async () => {
    const item = validItem({
      factKey: "race_status",
      factValue: { race_status: "cancelled" }
    })
    const result = await checkLivePage(item, {
      fetch: fetchMock(() => textResponse(PAGE_HTML()))
    })
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/different fact/)
  })

  it("fails when the page's start date differs from the claim", async () => {
    const item = validItem({
      factKey: "date",
      factValue: { date: "2027-09-01" }
    })
    const result = await checkLivePage(item, {
      fetch: fetchMock(() => textResponse(PAGE_HTML()))
    })
    expect(result.passed).toBe(false)
  })

  it("fails when no structured fact is present on the page", async () => {
    const item = validItem({
      factKey: "race_status",
      factValue: { race_status: "cancelled" }
    })
    const result = await checkLivePage(item, {
      fetch: fetchMock(() =>
        textResponse("<html><body>nothing here</body></html>")
      )
    })
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/does not show the structured fact/)
  })

  it("fails when the page returns a non-200 status", async () => {
    const item = validItem()
    const result = await checkLivePage(item, {
      fetch: fetchMock(() => textResponse("not found", 404))
    })
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/HTTP 404/)
  })

  it("fails when the item has no page path", async () => {
    const item = validItem({ pagePath: null })
    const result = await checkLivePage(item, {
      fetch: fetchMock(() => textResponse(PAGE_HTML()))
    })
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/no page_path/)
  })

  it("fails closed when the fetch rejects", async () => {
    const item = validItem()
    const result = await checkLivePage(item, {
      fetch: fetchMock(() => {
        throw new Error("connection refused")
      })
    })
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/connection refused/)
  })

  it("requests the production page cache-busted", async () => {
    const item = validItem({
      pagePath: "/races/spa",
      factKey: "date",
      factValue: { date: "2027-08-29" }
    })
    const seen: string[] = []
    await checkLivePage(item, {
      fetch: fetchMock(url => {
        seen.push(url)
        return textResponse(PAGE_HTML())
      })
    })
    expect(seen[0]).toBe("https://www.pitlanetravel.com/races/spa")
  })

  it("finds a fact nested inside a JSON-LD graph", async () => {
    const item = validItem({
      factKey: "race_status",
      factValue: { race_status: "cancelled" }
    })
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@graph": [{ eventStatus: "https://schema.org/EventCancelled" }]
    })}</script>`
    const result = await checkLivePage(item, {
      fetch: fetchMock(() => textResponse(html))
    })
    expect(result.passed).toBe(true)
  })

  it("exposes the gate name", () => {
    expect(GATE_LIVE_PAGE).toBe("g2_live_page")
  })
})
