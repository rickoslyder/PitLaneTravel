import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { AffiliateAdTag, affiliateAdColors } from "./affiliate-ad-tag"

function channel(hex: string, index: number): number {
  return parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16)
}

function linearize(channelValue: number): number {
  const value = channelValue / 255
  return value <= 0.04045
    ? value / 12.92
    : Math.pow((value + 0.055) / 1.055, 2.4)
}

function luminance(hex: string): number {
  return (
    0.2126 * linearize(channel(hex, 0)) +
    0.7152 * linearize(channel(hex, 1)) +
    0.0722 * linearize(channel(hex, 2))
  )
}

function contrast(foreground: string, background: string): number {
  const lighter = Math.max(luminance(foreground), luminance(background))
  const darker = Math.min(luminance(foreground), luminance(background))
  return (lighter + 0.05) / (darker + 0.05)
}

describe("AffiliateAdTag", () => {
  it("renders a visible Ad label that screen readers can announce", () => {
    const html = renderToStaticMarkup(createElement(AffiliateAdTag))
    expect(html).toContain(">Ad<span")
    expect(html).not.toContain("aria-label")
    expect(html).toContain(" (affiliate link)")
    expect(html).toContain("sr-only")
    expect(html).not.toContain("(Ad)")
    expect(html).not.toContain("aria-hidden")
  })

  it("meets AA contrast as muted text on the muted fill, light and dark", () => {
    expect(
      contrast(affiliateAdColors.light, affiliateAdColors.lightBackground)
    ).toBeGreaterThanOrEqual(6)
    expect(
      contrast(affiliateAdColors.dark, affiliateAdColors.darkBackground)
    ).toBeGreaterThanOrEqual(4.5)
    const html = renderToStaticMarkup(createElement(AffiliateAdTag))
    expect(html).toContain("bg-muted text-muted-foreground")
    expect(html).toContain("text-[11px] font-semibold leading-4")
    expect(html).toContain("whitespace-nowrap")
    expect(html).toContain("rounded-sm border")
  })
})

describe("affiliate Ad call sites", () => {
  it("tags the ticket buy link only when the reseller is an affiliate", () => {
    const source = readFileSync(
      path.join(process.cwd(), "components/races/tickets/TicketCard.tsx"),
      "utf8"
    )
    expect(source).toMatch(
      /AffiliateAdTag id=\{`affiliate-ad-\$\{ticketId\}`\}/
    )
    expect(source).toMatch(/ticketId=\{ticket\.id\}/)
    expect(source).toMatch(/aria-describedby=\{/)
    expect(source).toMatch(/<Button\s+asChild/)
    expect(source).not.toMatch(/Find tickets/)
  })

  it("does not tag the official ticket-store fallback", () => {
    const source = readFileSync(
      path.join(process.cwd(), "components/races/tickets/TicketSection.tsx"),
      "utf8"
    )
    expect(source).not.toMatch(/AffiliateAdTag/)
  })

  it("does not tag a hotel search on the hotels travel hub", () => {
    const sources = [
      "app/hotels/page.tsx",
      "components/travel-hubs/travel-hub-page.tsx",
      "components/travel-hubs/travel-hub-article.tsx",
      "content/travel-hubs/hotels.md"
    ].map(file => readFileSync(path.join(process.cwd(), file), "utf8"))
    for (const source of sources) {
      expect(source).not.toMatch(/isHotelAffiliateConfigured/)
      expect(source).not.toMatch(/AffiliateAdTag/)
      expect(source).not.toMatch(/buildHotelSearchUrl/)
      expect(source).not.toMatch(/Search on Booking\.com/)
    }
  })
})
