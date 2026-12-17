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
})
