import { readFileSync } from "node:fs"
import { join } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { GuideCard } from "@/components/hub/guide-card"
import { SeriesBadge } from "@/components/series/series-badge"
import * as guideHub from "@/data/guide-hub"
import type { Guide } from "@/lib/guides"

const read = (file: string) => readFileSync(join(process.cwd(), file), "utf8")

/**
 * DECISIONS.md T3: #e10600 is for primary buttons. Series names are plain
 * chips, so the series pages and indexes never paint a series colour.
 */
describe("series colours stay off badges, stripes and dots", () => {
  const guide = {
    slug: "f1-which-day-to-go",
    title: "Which day to go",
    description: "Pick a day.",
    updatedAt: "2026-12-20",
    readingMinutes: 5
  } as unknown as Guide

  it("draws an imageless guide card with an ink rule, not a series stripe", () => {
    for (const series of ["f1", "motogp", "formula-e", "multi"] as const) {
      const html = renderToStaticMarkup(
        createElement(GuideCard, { guide, series, photo: null })
      )
      expect(html, series).not.toMatch(/background-color|style=/)
      expect(html, series).not.toMatch(/#e10600|#cc0000|#00b1eb/i)
      expect(html, series).toContain("bg-foreground")
    }
  })

  it("no longer exports series accents for the guides hub", () => {
    expect("GUIDE_SERIES_ACCENT" in guideHub).toBe(false)
    expect(JSON.stringify(guideHub)).not.toMatch(/#e10600|#cc0000/i)
  })

  it("renders every series chip as the neutral one on the pages in the audit", () => {
    for (const file of [
      "components/races/RaceCard.tsx",
      "app/series/[slug]/page.tsx",
      "app/series/page.tsx",
      "app/circuits/_components/circuit-index-list.tsx"
    ]) {
      const source = read(file)
      const badges = source.match(/<SeriesBadge[\s\S]*?\/>/g) ?? []
      expect(badges.length, file).toBeGreaterThan(0)
      for (const badge of badges) {
        expect(badge, file).toContain("neutral")
        expect(badge, file).not.toContain("accentColor")
      }
    }
    const html = renderToStaticMarkup(
      createElement(SeriesBadge, { label: "F1", neutral: true })
    )
    expect(html).toContain('data-series-badge="neutral"')
    expect(html).not.toMatch(/#e10600|background-color/i)
  })

  it("paints no series dot or stripe on /guides, /about, /series and /plan", () => {
    for (const file of [
      "app/(marketing)/guides/page.tsx",
      "components/hub/guide-card.tsx",
      "components/about/about-sections.tsx",
      "app/series/page.tsx",
      "app/plan/page.tsx"
    ]) {
      const source = read(file)
      expect(source, file).not.toMatch(
        /backgroundColor:\s*(?:entry|accent|group)/
      )
      expect(source, file).not.toContain("GUIDE_SERIES_ACCENT")
      expect(source, file).not.toMatch(/\.accentColor/)
    }
  })
})
