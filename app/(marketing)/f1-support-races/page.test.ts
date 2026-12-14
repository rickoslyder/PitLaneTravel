import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { SUPPORT_SERIES_SOURCES } from "@/data/f1-support-series"
import Page, { generateMetadata } from "./page"

async function render(season?: string): Promise<string> {
  const element = await Page({
    searchParams: Promise.resolve(season ? { season } : {})
  })
  return renderToStaticMarkup(createElement("div", null, element))
}

function rows(markup: string): string[] {
  return markup.match(/<tr class="border-border border-t align-top">/g) ?? []
}

describe("/f1-support-races", () => {
  it("shows the 24 rounds of 2027 by default, with a link to each race page", async () => {
    const markup = await render()
    expect(rows(markup)).toHaveLength(24)
    expect(markup).toContain('href="/races/british-grand-prix-2027-f1-2027"')
    expect(markup).toContain('href="/races/turkish-grand-prix-2027-f1-2027"')
    expect(markup).toContain("July 2–4, 2027")
    expect(markup).toContain("2027 season")
  })

  it("shows 2026 on request, with the cancelled rounds marked", async () => {
    const markup = await render("2026")
    expect(rows(markup)).toHaveLength(25)
    expect(markup).toContain("23 rounds held, 2 cancelled")
    expect(markup).toContain("Cancelled. No support races ran.")
    expect(markup).toContain("(ran)")
    expect(markup).toContain("(two races)")
    expect(markup).toContain("7 (8 races)")
  })

  it("falls back to 2027 for a season it does not hold", async () => {
    expect(await render("1999")).toContain("2027 season")
    expect(await render("abc")).toContain("2027 season")
  })

  it("works as plain links, with no script needed to switch seasons", async () => {
    const markup = await render()
    expect(markup).toContain('href="/f1-support-races?season=2026"')
    expect(markup).toContain('aria-current="page"')
    expect(markup).not.toContain("<script")
  })

  it("counts the weekends for each series at the foot of the table", async () => {
    const markup = await render()
    const foot = markup.slice(markup.indexOf("Weekends in 2027"))
    expect(foot).toContain(">10<")
    expect(foot).toContain(">14<")
    expect(foot).toContain(">7<")
    expect(foot).toContain(">8<")
  })

  it("links the official source for each series", async () => {
    for (const season of ["2027", "2026"] as const) {
      const markup = await render(season)
      const sources = SUPPORT_SERIES_SOURCES[Number(season) as 2026 | 2027]
      for (const url of Object.values(sources)) {
        expect(markup).toContain(`href="${url}"`)
      }
    }
  })

  it("gives each season a title and description", async () => {
    const meta2027 = await generateMetadata({
      searchParams: Promise.resolve({})
    })
    expect(String(meta2027.title)).toContain("2027")
    expect(meta2027.description).toContain("2027")
    const meta2026 = await generateMetadata({
      searchParams: Promise.resolve({ season: "2026" })
    })
    expect(String(meta2026.title)).toContain("2026")
    expect(meta2026.description).toContain("2026")
    expect(meta2026.alternates?.canonical).toBe(
      "https://www.pitlanetravel.com/f1-support-races"
    )
  })

  it("leaves out placeholder wording", async () => {
    for (const season of [undefined, "2026"]) {
      expect(await render(season)).not.toMatch(
        /TBC|coming soon|placeholder|No fan reports yet/i
      )
    }
  })
})
