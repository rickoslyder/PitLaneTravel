import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { INDYCAR_VENUES } from "@/content/indycar-venues"
import { IndyCarCircuitBlock } from "./indycar-circuit-block"
import { INDYCAR_RELATED_GUIDES } from "./indycar-related-guides"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

const render = (venue: (typeof INDYCAR_VENUES)[number]) =>
  renderToStaticMarkup(createElement(IndyCarCircuitBlock, { venue }))

describe("related guides on the IndyCar circuit hubs", () => {
  const built = INDYCAR_VENUES.filter(venue => venue.status === "built")

  it("covers every built IndyCar venue", () => {
    expect(built.length).toBeGreaterThanOrEqual(16)
  })

  it.each(built.map(venue => [venue.slug, venue] as const))(
    "%s links the IndyCar guides in the race-page order",
    (_slug, venue) => {
      const html = render(venue)
      const start = html.indexOf("data-indycar-related-guides")
      expect(start).toBeGreaterThan(-1)
      const block = html.slice(start, html.indexOf("</ul>", start))
      const hrefs = [...block.matchAll(/href="(\/guides\/[^"]+)"/g)].map(
        match => match[1]
      )
      expect(hrefs).toEqual(
        INDYCAR_RELATED_GUIDES.map(guide => `/guides/${guide.slug}`)
      )
      expect(hrefs[0]).toBe("/guides/indycar-race-trip-cost-2027")
    }
  )

  it("sits before the sources in the IndyCar block", () => {
    const html = render(built[0])
    expect(html.indexOf("data-indycar-related-guides")).toBeLessThan(
      html.indexOf("data-indycar-sources")
    )
  })
})
