import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const read = (file: string) =>
  readFileSync(path.join(process.cwd(), file), "utf8")

describe("race page hooks the browser specs rely on", () => {
  const hero = read("components/races/hero/RaceHero.tsx")

  it("gives each hero button group its own hook", () => {
    expect(hero.match(/data-race-hero-ctas=""/g)).toHaveLength(1)
    expect(hero.match(/data-race-deck-ctas=""/g)).toHaveLength(1)
  })

  it("writes the status word once, as its own element", () => {
    expect(hero.match(/data-race-status=""/g)).toHaveLength(1)
    for (const word of ["Live", "Upcoming", "Completed", "Cancelled"]) {
      expect(hero).toContain(`"${word}"`)
    }
  })

  it("writes the shared words of the place line once", () => {
    expect(hero).toContain("placeExtra")
  })

  it("puts a shadow on the jump nav once the page leaves the top", () => {
    const nav = read("components/races/guide/race-section-nav.tsx")
    expect(nav).toContain("isScrolledFromTop")
    expect(nav).toContain("rg-jump shadow-md")
  })

  it("leaves the last jump chip room to scroll clear, with an edge fade", () => {
    const css = read("styles/race-guide.css")
    expect(css).toMatch(
      /\.rg-jump li:last-child\s*\{\s*margin-inline-end: 40px/
    )
    expect(css).toMatch(/\.rg-jump-scroll::after[\s\S]*?data-fade-end/)
    const nav = read("components/races/guide/race-section-nav.tsx")
    expect(nav).toContain("ResizeObserver(measure)")
    expect(nav).toContain("document.fonts")
  })

  describe("secondary and ink buttons in dark mode", () => {
    const css = read("styles/race-guide.css")
    const cta = read("components/races/hero/HeroTicketCta.tsx")

    it("colours the deck buttons from the theme, not a fixed dark token", () => {
      const deck = [
        /inkClassName = \{\s*deck: "([^"]*)"/.exec(cta)?.[1] ?? "",
        /quietClassName = \{\s*deck: "([^"]*)"/.exec(cta)?.[1] ?? ""
      ]
      for (const classes of deck) {
        expect(classes).not.toMatch(/band-ink|text-white|bg-white/)
        expect(classes).toMatch(/foreground/)
      }
      // The quiet button keeps a visible one pixel border in both themes.
      expect(deck[1]).toMatch(/border-foreground/)
    })

    it("fills the ink button from the theme tokens that swap in dark mode", () => {
      expect(css).toMatch(
        /\n\.rg-btn-ink \{[^}]*background: var\(--rg-ink\);[^}]*color: var\(--rg-paper\)/
      )
      expect(css).toMatch(/--rg-ink: hsl\(var\(--foreground\)\)/)
      expect(css).toMatch(/--rg-paper: hsl\(var\(--background\)\)/)
    })
  })

  describe("tickets panels at phone width", () => {
    const css = read("styles/race-guide.css")
    const rule = (selector: string) => {
      const escaped = selector.replace(/[.[\]>+]/g, "\\$&")
      const match = new RegExp(`(?:^|\\n)${escaped} \\{([^}]*)\\}`).exec(css)
      return match?.[1] ?? ""
    }

    it("gives the tier grid and the how-to card one shrinkable column", () => {
      for (const selector of [
        ".rg-tiers",
        ".rg-howto",
        ".rg-howto > div + div",
        ".rg-tier-foot"
      ]) {
        expect(rule(selector), selector).toMatch(
          /grid-template-columns: minmax\(0, 1fr\)/
        )
      }
      expect(rule(".rg-tier")).toMatch(/min-width: 0/)
      expect(rule(".rg-howto > div")).toMatch(/min-width: 0/)
    })

    it("keeps the wider layouts from 1024px", () => {
      expect(css).toMatch(
        /@media \(min-width: 1024px\) \{\s*\.rg-tiers \{\s*grid-template-columns: 1fr 1\.15fr 1fr/
      )
      expect(css).toMatch(
        /@media \(min-width: 1024px\) \{\s*\.rg-howto \{\s*grid-template-columns: 7fr 5fr/
      )
    })

    it("lets a long seller label wrap inside the button", () => {
      const button = rule(".rg-btn")
      expect(button).toMatch(/white-space: normal/)
      expect(button).toMatch(/max-width: 100%/)
      expect(button).toMatch(/min-height: 48px/)
      expect(button).not.toMatch(/nowrap/)
      // The sticky nav button stays on one line.
      expect(rule(".rg-jump-cta .rg-btn")).toMatch(/white-space: nowrap/)
    })
  })
})
