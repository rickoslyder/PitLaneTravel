import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { HeroTicketCta } from "./HeroTicketCta"

const RACE_NAME = "Abu Dhabi Grand Prix 2026"

function render(
  listingState: "unknown" | "listed" | "empty",
  ticketState?: Parameters<typeof HeroTicketCta>[0]["ticketState"]
) {
  return renderToStaticMarkup(
    createElement(HeroTicketCta, {
      listingState,
      raceName: RACE_NAME,
      ticketState
    })
  )
}

/** Buttons painted with the buy-now red. */
function redCount(html: string): number {
  return html.match(/(?<![\w:-])bg-cta(?![\w-])/g)?.length ?? 0
}

function copperCount(html: string): number {
  return html.match(/(?<![\w:-])bg-brand(?![\w-])/g)?.length ?? 0
}

describe("race hero ticket CTA", () => {
  it("hides the CTA until listings are known", () => {
    expect(render("unknown")).toBe("")
  })

  it("uses one red Find tickets link and a quiet Plan your trip link when tickets can be bought", () => {
    const html = render("listed", "buy_now")
    expect(html).toContain("Find tickets")
    expect(html).toContain(`aria-label="Find tickets for ${RACE_NAME}"`)
    expect(html).toContain('href="#tickets"')
    expect(html).toContain('data-race-buy="hero"')
    expect(html).toContain("Plan your trip")
    expect(html).toContain(`aria-label="Plan your trip to ${RACE_NAME}"`)
    expect(html).toContain('href="#travel"')
    expect(html).not.toMatch(/Book Now|Book now|Buy tickets|Get ticket alerts/)
    expect(redCount(html)).toBe(1)
    expect(copperCount(html)).toBe(0)
    expect(html).toContain("bg-white/10")
  })

  it("keeps a listed race red when no state was worked out", () => {
    expect(redCount(render("listed"))).toBe(1)
  })

  it("is ink, never red, when tickets are not on sale, on a waitlist or sold out", () => {
    for (const [state, label] of [
      ["not_on_sale", "How to get tickets"],
      ["waitlist", "How to get tickets"],
      ["sold_out", "See ticket options"]
    ] as const) {
      const html = render("listed", state)
      expect(html, state).toContain(label)
      expect(html, state).not.toContain("Find tickets")
      expect(html, state).not.toContain("data-race-buy")
      expect(redCount(html), state).toBe(0)
      expect(html, state).toContain('href="#tickets"')
    }
  })

  it("uses one ink Plan your trip link and no ticket link when nothing is listed", () => {
    const html = render("empty")
    expect(html).toContain("Plan your trip")
    expect(html).toContain(`aria-label="Plan your trip to ${RACE_NAME}"`)
    expect(html).not.toContain("Find tickets")
    expect(html).not.toMatch(/Book Now|Book now|Buy tickets|Get ticket alerts/)
    expect(redCount(html)).toBe(0)
    expect(copperCount(html)).toBe(0)
  })
})
