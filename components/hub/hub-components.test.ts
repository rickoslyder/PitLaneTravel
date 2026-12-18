import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import {
  AboutHowItWorks,
  AboutSeriesStrip
} from "@/components/about/about-sections"
import { SeasonGlance } from "@/components/hub/season-glance"
import { VenueGrid } from "@/components/hub/venue-grid"
import { PackagesOverview } from "@/components/packages/packages-overview"
import { OfficialPackageRaceSection } from "@/components/packages/official-packages"
import { SERIES_SEASONS } from "@/data/series-season-facts"
import { OFFICIAL_PACKAGE_RACES } from "@/data/official-packages"
import { FORBIDDEN_PUBLIC_COPY } from "@/lib/public-content-hygiene"

const count = (html: string, needle: string) => html.split(needle).length - 1

describe.each(Object.values(SERIES_SEASONS))("$slug hub blocks", season => {
  const grid = renderToStaticMarkup(
    createElement(VenueGrid, { venues: season.venues.slice(1) })
  )

  it("renders a credited photograph on every venue card", () => {
    expect(count(grid, "<img")).toBeGreaterThanOrEqual(3)
    expect(count(grid, "<img")).toBe(count(grid, "Photo: "))
    expect(count(grid, 'rel="license')).toBe(count(grid, "<img"))
    expect(grid).toContain('href="/circuits/')
  })

  it("never shows one image twice on the grid", () => {
    const sources = [...grid.matchAll(/<img[^>]*?src="([^"]+)"/g)].map(
      match => match[1]
    )
    expect(new Set(sources).size).toBe(sources.length)
  })

  it("shows the season facts with their source and check date", () => {
    const html = renderToStaticMarkup(createElement(SeasonGlance, { season }))
    for (const fact of season.facts) {
      expect(html).toContain(fact.label)
    }
    expect(html).toContain(season.sources[0].url)
    expect(html).toContain("checked December 15, 2026")
  })
})

describe("about page sections", () => {
  it("lists the five series and explains status, sources and credits", () => {
    const strip = renderToStaticMarkup(createElement(AboutSeriesStrip))
    expect(count(strip, 'href="/series/')).toBe(5)
    expect(count(strip, "<img")).toBe(5)
    const how = renderToStaticMarkup(createElement(AboutHowItWorks))
    expect(how).toContain("How ticket status and check dates work")
    expect(how).toContain("Tickets on sale")
    expect(how).toContain("Where the facts come from")
    expect(how).toContain("/image-credits")
    expect(count(how, "<img")).toBe(3)
  })
})

describe("packages page blocks", () => {
  it("counts the races it lists", () => {
    const html = renderToStaticMarkup(createElement(PackagesOverview))
    expect(html).toContain(`>${OFFICIAL_PACKAGE_RACES.length}<`)
    expect(html).toContain("F1 Experiences")
  })

  it("puts the venue photograph, credited, beside every race", () => {
    for (const race of OFFICIAL_PACKAGE_RACES) {
      const html = renderToStaticMarkup(
        createElement(OfficialPackageRaceSection, { race })
      )
      expect(count(html, "<img"), race.name).toBe(1)
      expect(html, race.name).toContain("Photo: ")
    }
  })

  it("links to grandstands only where the circuit has a guide", () => {
    const byName = (name: string) =>
      OFFICIAL_PACKAGE_RACES.find(race => race.name === name)!
    for (const name of ["Portuguese Grand Prix", "Turkish Grand Prix"]) {
      const html = renderToStaticMarkup(
        createElement(OfficialPackageRaceSection, { race: byName(name) })
      )
      expect(html, name).toContain("<img")
      expect(html, name).not.toMatch(/href="[^"]*\/grandstands"/)
    }
    let linked = 0
    for (const race of OFFICIAL_PACKAGE_RACES) {
      const html = renderToStaticMarkup(
        createElement(OfficialPackageRaceSection, { race })
      )
      if (/href="[^"]*\/grandstands"/.test(html)) linked += 1
    }
    expect(linked).toBe(OFFICIAL_PACKAGE_RACES.length - 2)
  })
})

describe("plan page", () => {
  const source = readFileSync(
    path.join(process.cwd(), "app/plan/page.tsx"),
    "utf8"
  )

  it("shows the sold-out breakdown card and five-column stats grid", () => {
    expect(source).toContain("lg:grid-cols-5")
    expect(source).toContain("tickets.soldOut")
    expect(source).toContain("Sold out")
    expect(count(source, 'className="bg-card rounded-xl border p-4"')).toBe(5)
  })

  it("gives the five-step links a 44px tap target", () => {
    expect(source).toContain(
      'className="text-primary inline-flex min-h-11 items-center text-sm font-medium hover:underline"'
    )
  })
})

describe("hub files", () => {
  const files = [
    "app/(marketing)/about/page.tsx",
    "app/(marketing)/faq/page.tsx",
    "app/(marketing)/guides/page.tsx",
    "app/packages/page.tsx",
    "app/plan/page.tsx",
    "app/races/compare/page.tsx",
    "app/series/page.tsx",
    "app/series/[slug]/page.tsx",
    "components/about/about-sections.tsx",
    "components/faq/faq-sections.tsx",
    "components/hub/guide-card.tsx",
    "components/hub/hub-photo.tsx",
    "components/hub/season-glance.tsx",
    "components/hub/tool-card.tsx",
    "components/hub/venue-grid.tsx",
    "components/packages/packages-overview.tsx",
    "data/guide-hub.ts",
    "data/series-season-facts.ts",
    "lib/guide-hub.ts",
    "lib/site-faq.ts"
  ]

  it("keeps internal names and placeholder wording out of public copy", () => {
    for (const file of files) {
      const source = readFileSync(path.join(process.cwd(), file), "utf8")
      for (const rule of FORBIDDEN_PUBLIC_COPY) {
        expect(source, `${file}: ${rule.label}`).not.toMatch(rule.pattern)
      }
      expect(source, file).not.toMatch(/coming soon|\bTBC\b|to be confirmed/i)
    }
  })
})
