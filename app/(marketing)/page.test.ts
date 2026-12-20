import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { HeroContent } from "@/components/home/hero"

describe("marketing home race status filter", () => {
  const source = readFileSync(
    path.join(process.cwd(), "app/(marketing)/page.tsx"),
    "utf8"
  )

  it("does not use startDate as a status cutoff and filters derived active statuses", () => {
    expect(source).not.toMatch(/startDate:\s*new Date\(\)\.toISOString\(\)/)
    expect(source).toMatch(
      /import\s*\{[^}]*isActiveRaceStatus[^}]*\}\s*from\s*["']@\/lib\/race-status["']/
    )
    expect(source).toMatch(/isActiveRaceStatus\(\s*race\.status\s*\)/)
    expect(source).toMatch(
      /getRacesAction\(\s*\{\s*excludeCancelled:\s*true\s*\}\s*\)/
    )
    expect(source).toContain("export const revalidate = 3600")
    expect(source).not.toContain('export const dynamic = "force-dynamic"')
    expect(source).toMatch(/buildHomePageCopy\s*\(/)
    expect(source).toMatch(/buildHomeShelf\s*\(/)
    expect(source).toMatch(/buildHomeCircuits\s*\(/)
    expect(source).toMatch(/selectNextCountdownRace\s*\(/)
    expect(source).not.toMatch(/endDate:/)
    expect(source).not.toMatch(/year:\s*2026/)
  })

  it("emits a single h1 by rendering the hero Suspense fallback as a paragraph", () => {
    expect(source).toMatch(/<HeroContent[^>]*headingAs="p"/)
    const headline = "Monaco. Le Mans. The Indy 500."
    const fallbackHtml = renderToStaticMarkup(
      createElement(HeroContent, { headline, headingAs: "p" })
    )
    const primaryHtml = renderToStaticMarkup(
      createElement(HeroContent, { headline, nextRace: null })
    )
    expect(fallbackHtml.match(/<h1\b/g)).toBeNull()
    expect(primaryHtml.match(/<h1\b/g)).toHaveLength(1)
    expect(primaryHtml).toContain('id="home-title"')
    expect(primaryHtml).toContain("Monaco. Le Mans. <br/>The Indy 500.")
  })

  it("names the date and status on the next race line, without a countdown", () => {
    const html = renderToStaticMarkup(
      createElement(HeroContent, {
        headline: "Monaco.",
        nextRace: {
          href: "/races/example",
          name: "Example Grand Prix",
          dateLabel: "March 7, 2027",
          statusLabel: "On sale",
          tone: "green"
        }
      })
    )
    expect(html).toContain('href="/races/example"')
    expect(html).toContain("March 7, 2027")
    expect(html).toContain("On sale")
    expect(html).not.toMatch(/\bdays\b|countdown/i)
  })
})
