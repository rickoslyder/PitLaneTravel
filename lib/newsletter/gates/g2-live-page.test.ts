import { describe, expect, it } from "vitest"
import { checkLivePage, GATE_LIVE_PAGE } from "./g2-live-page"
import { fetchMock, textResponse, validItem } from "./test-utils"

const PAGE_HTML = (fact: unknown) =>
  `<html><head><script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: "Belgian Grand Prix 2027",
    ...(fact as object)
  })}</script></head><body></body></html>`

describe("g2 live page", () => {
  it("passes when the live page shows the same fact", async () => {
    const item = validItem({
      factKey: "status",
      factValue: { status: "on-sale" }
    })
    const result = await checkLivePage(item, {
      fetch: fetchMock(() => textResponse(PAGE_HTML({ status: "on-sale" })))
    })
    expect(result.passed).toBe(true)
  })

  it("fails when the page is missing the fact", async () => {
    const item = validItem({
      factKey: "status",
      factValue: { status: "on-sale" }
    })
    const result = await checkLivePage(item, {
      fetch: fetchMock(() => textResponse(PAGE_HTML({ status: "cancelled" })))
    })
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/different fact/)
  })

  it("fails when no structured fact is present on the page", async () => {
    const item = validItem({
      factKey: "status",
      factValue: { status: "on-sale" }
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
      fetch: fetchMock(() => textResponse(PAGE_HTML({ status: "on-sale" })))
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
    const item = validItem({ pagePath: "/races/spa" })
    const seen: string[] = []
    await checkLivePage(item, {
      fetch: fetchMock(url => {
        seen.push(url)
        return textResponse(PAGE_HTML({ status: "on-sale" }))
      })
    })
    expect(seen[0]).toBe("https://www.pitlanetravel.com/races/spa")
  })

  it("finds a fact nested inside a JSON-LD graph", async () => {
    const item = validItem({
      factKey: "status",
      factValue: { status: "cancelled" }
    })
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@graph": [{ status: "cancelled" }]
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
