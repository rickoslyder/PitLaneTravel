import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import nextConfig from "../../next.config.mjs"
import { SITEMAP_STATIC_PATHS } from "@/lib/sitemap-routes"
import Page2027, {
  metadata as metadata2027
} from "@/app/(marketing)/f1-support-races/page"
import Page2026, {
  metadata as metadata2026
} from "@/app/(marketing)/f1-support-races/2026/page"
import {
  SUPPORT_SERIES_MORE_SOURCES,
  SUPPORT_SERIES_SOURCES
} from "@/data/f1-support-series"
import { F1SupportMatrix } from "./f1-support-matrix"

function render(season: 2026 | 2027): string {
  return renderToStaticMarkup(
    createElement("div", null, createElement(F1SupportMatrix, { season }))
  )
}

function rows(markup: string): string[] {
  return markup.match(/<tr class="align-top">/g) ?? []
}

describe("F1 support races matrix", () => {
  it("shows the 24 rounds of 2027, with a link to each race page", () => {
    const markup = render(2027)
    expect(rows(markup)).toHaveLength(24)
    expect(markup).toContain('href="/races/british-grand-prix-2027-f1-2027"')
    expect(markup).toContain('href="/races/turkish-grand-prix-2027-f1-2027"')
    expect(markup).toContain("July 2–4, 2027")
    expect(markup).toContain("2027 season")
    expect(markup).toContain("24 rounds")
  })

  it("shows 2026 with the cancelled rounds marked in house wording", () => {
    const markup = render(2026)
    expect(rows(markup)).toHaveLength(25)
    expect(markup).toContain("23 rounds held, 2 races cancelled")
    expect(markup).toContain("Race cancelled. This race did not take place.")
    expect(markup).not.toContain("Cancelled. No support races ran.")
    expect(markup).toContain("(two races)")
    expect(markup).toContain("7 (8 races)")
  })

  it("explains Yes in plain words, in the right tense", () => {
    const upcoming = render(2027)
    expect(upcoming).toContain(
      "Yes means the series has a round at that circuit that weekend, on its official calendar."
    )
    expect(upcoming).toContain(
      "list the weekend and not the day on their official calendars, as of December 14, 2026"
    )
    expect(upcoming).not.toContain("is not listed yet")
    const past = render(2026)
    expect(past).toContain(
      "Yes means the series raced at that circuit that weekend, on its official calendar."
    )
    expect(past).toContain("(ran that weekend)")
    expect(past).toContain("(not on that weekend)")
  })

  it("says why Formula 3 has nine rounds in 2026 and shows no such note for 2027", () => {
    const note =
      "Formula 3 planned 10 rounds in 2026. The Sakhir round in April was called off, so nine ran."
    expect(render(2026)).toContain(note)
    expect(render(2027)).not.toContain("called off")
  })

  it("switches seasons with plain links and marks the current one", () => {
    const markup = render(2027)
    expect(markup).toContain('href="/f1-support-races/2026"')
    expect(markup).not.toContain("?season=")
    expect(markup).toContain('aria-current="page"')
    expect(markup).not.toContain("<script")
    expect(render(2026)).toContain('href="/f1-support-races"')
  })

  it("counts the weekends for each series at the foot of the table", () => {
    const markup = render(2027)
    const foot = markup.slice(markup.indexOf("Weekends in 2027"))
    expect(foot).toContain(">10<")
    expect(foot).toContain(">14<")
    expect(foot).toContain(">7<")
    expect(foot).toContain(">8<")
  })

  it("shows the Sprint and Grand Prix days under each 2027 race", () => {
    const markup = render(2027)
    expect(markup).toContain(
      "Sprint: Saturday, July 3. Grand Prix: Sunday, July 4."
    )
    expect(markup).toContain("Grand Prix: Sunday, May 2.")
    expect(markup.match(/data-session-days/g)).toHaveLength(23)
    expect(render(2026)).not.toContain("data-session-days")
  })

  it("keeps a narrow race column in view and lets the page scroll down", () => {
    const markup = render(2027)
    // The table scrolls sideways only: no fixed height, no nested scroll.
    expect(markup).not.toContain("max-h-")
    expect(markup).not.toContain("overflow-y")
    const sticky =
      markup.match(/data-sticky-column="" class="[^"]*sticky[^"]*"/g) ?? []
    // 24 race cells, the Race heading and the counts label.
    expect(sticky).toHaveLength(26)
    for (const cell of sticky) expect(cell).toContain("left-0")
    // Every race cell and the heading are capped at 8rem.
    expect(sticky.filter(cell => cell.includes("max-w-32"))).toHaveLength(25)
    // Place, dates and session days sit in their own scrolling column.
    expect(markup).toContain("Place and dates")
    expect(markup.match(/data-when=""/g)).toHaveLength(24)
    const raceCell = markup.match(
      /<th scope="row"[^>]*data-sticky-column=""[^>]*>[\s\S]*?<\/th>/
    )?.[0]
    expect(raceCell).toContain("Bahrain Grand Prix")
    expect(raceCell).not.toContain("Sprint:")
    expect(raceCell).not.toContain("March 12")
    // Every column stays in the table.
    expect(markup.match(/<th scope="col"/g)).toHaveLength(8)
  })

  it("makes each race link at least 44px tall", () => {
    const markup = render(2027)
    const links = markup.match(/<a [^>]*href="\/races\/[^"]+"[^>]*>/g) ?? []
    expect(links).toHaveLength(24)
    for (const link of links) {
      expect(link).toContain("min-h-11")
      expect(link).toContain("inline-flex")
    }
  })

  it("merges the counts row's first cell into its label", () => {
    const markup = render(2027)
    const row = markup.slice(markup.indexOf("Weekends in 2027") - 300)
    expect(row).toContain('colSpan="2"')
    expect(markup).not.toContain('<td class="p-3"></td>')
  })

  it("uses publisher names as link text in the sources list", () => {
    const markup = render(2027)
    const list = markup.slice(markup.indexOf('id="sources-heading"'))
    expect(list).toContain(
      ">Porsche Motorsport Supercup 2027 race calendar</a>"
    )
    expect(list).toContain(">FIA Formula 2 and Formula 3 2027 calendars</a>")
    expect(list).toContain("(same page as above)")
    const links = list.match(/<a [^>]*target="_blank"[^>]*>/g) ?? []
    expect(links.length).toBeGreaterThan(5)
    for (const link of links) expect(link).toContain("min-h-11")
    expect(list).not.toMatch(/>https?:\/\//)
  })

  it("links the official source for each series, and the extra Porsche page for 2026", () => {
    for (const season of [2027, 2026] as const) {
      const markup = render(season)
      for (const url of Object.values(SUPPORT_SERIES_SOURCES[season])) {
        expect(markup).toContain(`href="${url}"`)
      }
      for (const list of Object.values(SUPPORT_SERIES_MORE_SOURCES[season])) {
        for (const extra of list ?? []) {
          expect(markup).toContain(`href="${extra.url}"`)
        }
      }
    }
    expect(SUPPORT_SERIES_SOURCES[2027].supercup).toBe(
      "https://racing.porsche.com/mobil-1-supercup/race-calendar"
    )
    expect(render(2026)).toContain(
      'href="https://racing.porsche.com/mobil-1-supercup/race-calendar-2026"'
    )
  })

  it("leaves out placeholder wording", () => {
    for (const season of [2026, 2027] as const) {
      expect(render(season)).not.toMatch(
        /TBC|coming soon|placeholder|No fan reports yet/i
      )
    }
  })
})

describe("F1 support races routes", () => {
  it("renders each season statically, with no request input", () => {
    expect(Page2027.length).toBe(0)
    expect(Page2026.length).toBe(0)
    const text = (page: typeof Page2027) =>
      renderToStaticMarkup(createElement(page)).replace(/<[^>]+>/g, "")
    expect(text(Page2027)).toContain("2027 season · 24 rounds")
    expect(text(Page2026)).toContain("2026 season · 23 rounds held")
  })

  it("gives each season its own short title, description and canonical", () => {
    for (const [season, metadata, path] of [
      [2027, metadata2027, "/f1-support-races"],
      [2026, metadata2026, "/f1-support-races/2026"]
    ] as const) {
      const title = String(metadata.title)
      expect(title).toBe(
        `Support races at every F1 weekend in ${season} | PitLane Travel`
      )
      expect(title.length).toBeLessThanOrEqual(60)
      expect(title).not.toContain("&")
      expect(metadata.description).toContain(String(season))
      expect(metadata.alternates?.canonical).toBe(
        `https://www.pitlanetravel.com${path}`
      )
    }
  })

  it("lists both seasons in the sitemap", () => {
    expect(SITEMAP_STATIC_PATHS).toContain("/f1-support-races")
    expect(SITEMAP_STATIC_PATHS).toContain("/f1-support-races/2026")
  })

  it("permanently redirects the old ?season=2026 link to the 2026 page", async () => {
    const redirects = await nextConfig.redirects?.()
    expect(redirects).toEqual(
      expect.arrayContaining([
        {
          source: "/f1-support-races",
          has: [{ type: "query", key: "season", value: "2026" }],
          destination: "/f1-support-races/2026",
          permanent: true
        }
      ])
    )
  })
})
