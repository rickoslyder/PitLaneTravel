import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { CompletedRaceState } from "./completed-race-state"
import type { FinishedRaceFollowOn } from "@/lib/finished-race-next-edition"

const series = { slug: "f1", name: "Formula 1", short_name: "F1" }
const followOn: FinishedRaceFollowOn = {
  sameWeekend: null,
  nextEdition: {
    href: "/races/australian-grand-prix-2027-f1-2027",
    name: "Australian Grand Prix 2027",
    sameSeries: true
  },
  circuitHub: null,
  seriesCalendar: { href: "/series/f1", name: "Formula 1" }
}

function render(props: {
  slug: string
  followOn?: FinishedRaceFollowOn | null
  series?: typeof series | null
}) {
  return renderToStaticMarkup(
    createElement(CompletedRaceState, { series, ...props })
  )
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&")
}

function text(html: string) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")
}

describe("CompletedRaceState", () => {
  it("shows the podium, recap, source and next edition for a race with a result", () => {
    const html = render({
      slug: "australian-grand-prix-2026-f1-2026",
      followOn
    })
    const body = text(html)
    expect(html).toContain("data-completed-race-state")
    expect(body).toContain("Result")
    expect(body).toContain("George Russell")
    expect(body).toContain("Kimi Antonelli")
    expect(body).toContain("Charles Leclerc")
    expect(body).toContain("1:23:06.801")
    expect(html).toContain("data-race-recap")
    expect(body).toContain("Official results on formula1.com")
    expect(html).toContain(
      'href="https://www.formula1.com/en/results/2026/races/1279/australia/race-result"'
    )
    expect(html).toContain('href="/races/australian-grand-prix-2027-f1-2027"')
    expect(body).toContain("Next edition")
    expect(body).not.toContain("subject to appeal")
    expect(html).not.toContain("data-result-missing")
  })

  it("reads Not listed yet for a race with no stored result", () => {
    const html = render({
      slug: "unknown-race-slug-2026",
      followOn: null
    })
    expect(text(html)).toContain("Not listed yet")
    expect(html).toContain("data-result-missing")
    expect(html).not.toContain("data-race-recap")
    expect(html).not.toContain("<table")
  })

  it("explains when a race was cancelled and cites the official announcement", () => {
    const html = render({
      slug: "qatar-1812km-2026-wec-2026",
      followOn: null
    })
    const body = text(html)
    expect(body).toContain("Race cancelled")
    expect(body).toContain("This race did not take place.")
    expect(body).not.toContain("Not listed yet")
    expect(html).toContain("data-result-cancelled")
    expect(html).toContain(
      'href="https://www.fiawec.com/en/news/fia-wec-and-fia-confirm-venues-for-final-two-rounds-of-2026/13698"'
    )
    expect(html).not.toContain("<table")
  })

  it("renders both the cancellation announcement and Sprint result link for MotoGP Australia 2026", () => {
    const html = render({
      slug: "grand-prix-of-australia-2026-motogp-2026",
      followOn: null
    })
    const body = text(html)
    expect(body).toContain("Race cancelled")
    expect(body).toContain("medical helicopter")
    expect(body).toContain("Marc Marquez")
    expect(body).toContain("Official announcement on motogp.com")
    expect(body).toContain("Sprint result on motogp.com")
    expect(html).toContain(
      'href="https://www.motogp.com/en/news/2026/10/25/motogp-grand-prix-race-at-phillip-island-cancelled/1180939"'
    )
    expect(html).toContain(
      'href="https://resources.motogp.com/files/results/2026/AUS/MotoGP/SPR/Classification.pdf"'
    )
  })

  it("links the series' next race when there is no later edition", () => {
    const html = render({
      slug: "24-hours-of-le-mans-2026-wec-2026",
      series: {
        slug: "wec",
        name: "World Endurance Championship",
        short_name: "WEC"
      },
      followOn: {
        sameWeekend: null,
        nextEdition: null,
        circuitHub: null,
        seriesCalendar: { href: "/series/wec", name: "WEC" },
        nextInSeries: {
          href: "/races/6-hours-of-spa-2027-wec-2027",
          name: "6 Hours of Spa 2027"
        }
      }
    })
    expect(html).toContain('data-completed-next="next-race"')
    expect(text(html)).toContain("Next WEC race")
  })

  it("shows no ticket wording", () => {
    const html = render({
      slug: "australian-grand-prix-2026-f1-2026",
      followOn
    })
    expect(text(html)).not.toMatch(/tickets? (on sale|available)|buy tickets/i)
  })

  it("says a provisional result is subject to appeal", () => {
    const html = render({ slug: "abu-dhabi-grand-prix-2026-f1-2026", followOn })
    expect(text(html)).toMatch(/subject to appeal/)
  })
})
