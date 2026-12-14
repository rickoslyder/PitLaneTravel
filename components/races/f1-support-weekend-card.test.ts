import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { F1_SUPPORT_WEEKENDS } from "@/data/f1-support-series"
import {
  F1SupportWeekendCard,
  supportStatusText
} from "./f1-support-weekend-card"

const NOW = new Date("2026-12-14T12:00:00Z")

function html(
  race: { slug: string | null; status?: string; series?: string; date: string },
  now: Date
) {
  return renderToStaticMarkup(
    createElement(F1SupportWeekendCard, {
      race: {
        slug: race.slug,
        status: race.status ?? "upcoming",
        date: race.date,
        weekend_end: race.date,
        series: { slug: race.series ?? "f1" }
      },
      now
    })
  )
}

function tile(markup: string, series: string): string {
  const start = markup.indexOf(`data-series="${series}"`)
  expect(start, series).toBeGreaterThan(-1)
  const end = markup.indexOf("</li>", start)
  return markup
    .slice(start, end)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
}

const british2027 = {
  slug: "british-grand-prix-2027-f1-2027",
  date: "2027-07-04T14:00:00Z"
}

describe("F1SupportWeekendCard", () => {
  it("lists the Grand Prix, the Sprint and the four support series on a Sprint weekend", () => {
    const markup = html(british2027, NOW)
    expect(markup).toContain("Racing this weekend")
    expect(markup).toContain('data-sprint="true"')
    expect(tile(markup, "grand-prix")).toContain("On this weekend")
    expect(tile(markup, "sprint")).toContain("F1 Sprint On this weekend")
    expect(tile(markup, "sprint")).toContain("100 km (62 miles)")
    expect(tile(markup, "f2")).toContain("Formula 2 On this weekend")
    expect(tile(markup, "f3")).toContain("Formula 3 On this weekend")
    expect(tile(markup, "f1Academy")).toContain("F1 Academy On this weekend")
    expect(tile(markup, "supercup")).toContain(
      "Porsche Supercup Not on this weekend"
    )
    expect(markup).toContain(
      "On this weekend: the Grand Prix, the Sprint, Formula 2, Formula 3 and F1 Academy."
    )
    expect(markup).toContain("4 series racing")
  })

  it("shows the Sprint as not on a weekend without one, and the series that are on", () => {
    const markup = html(
      {
        slug: "austrian-grand-prix-2027-f1-2027",
        date: "2027-07-11T13:00:00Z"
      },
      NOW
    )
    expect(markup).toContain('data-sprint="false"')
    expect(tile(markup, "sprint")).toContain("F1 Sprint Not on this weekend")
    expect(tile(markup, "f2")).toContain("On this weekend")
    expect(tile(markup, "supercup")).toContain("On this weekend")
    expect(tile(markup, "f1Academy")).toContain("Not on this weekend")
  })

  it("says so when only the Grand Prix is on", () => {
    const markup = html(
      { slug: "miami-grand-prix-2027-f1-2027", date: "2027-05-02T20:00:00Z" },
      NOW
    )
    expect(markup).toContain("Only the Grand Prix is on this weekend")
    expect(markup).toContain("1 series racing")
  })

  it("says what ran for a finished race, in the past tense", () => {
    const markup = html(
      { slug: "dutch-grand-prix-2026-f1-2026", date: "2026-08-23T13:00:00Z" },
      NOW
    )
    expect(markup).toContain("What ran that weekend")
    expect(markup).not.toContain("Racing this weekend")
    expect(tile(markup, "grand-prix")).toContain("Ran this weekend")
    expect(tile(markup, "sprint")).toContain("Ran this weekend")
    expect(tile(markup, "supercup")).toContain("Ran this weekend (two races)")
    expect(tile(markup, "f2")).toContain("Not on this weekend")
    expect(markup).toContain(
      "Ran that weekend: the Grand Prix, the Sprint, F1 Academy and Porsche Supercup."
    )
    expect(markup).toContain("3 series raced")
    expect(markup).not.toContain("is not listed yet")
  })

  it("renders no support list for a cancelled race", () => {
    expect(
      html(
        {
          slug: "bahrain-grand-prix-2026-f1-2026",
          status: "cancelled",
          date: "2026-04-12T12:00:00Z"
        },
        NOW
      )
    ).toBe("")
    // The data alone is enough, even if the database status is stale.
    expect(
      html(
        {
          slug: "saudi-arabian-grand-prix-2026-f1-2026",
          date: "2026-04-19T12:00:00Z"
        },
        NOW
      )
    ).toBe("")
  })

  it("says Not listed yet for a race the data does not hold", () => {
    const markup = html(
      { slug: "british-grand-prix-2030-f1-2030", date: "2030-07-07T14:00:00Z" },
      NOW
    )
    expect(markup).toContain("Racing this weekend")
    expect(markup).toContain("Not listed yet")
    expect(markup).not.toContain("Formula 2")
  })

  it("shows nothing on a race page for another series", () => {
    expect(
      html(
        {
          slug: "monaco-grand-prix-2027-f1-2027",
          series: "motogp",
          date: "2027-06-06T13:00:00Z"
        },
        NOW
      )
    ).toBe("")
  })

  it("links to the season matrix and the checked date", () => {
    const upcoming = html(british2027, NOW)
    expect(upcoming).toContain('href="/f1-support-races"')
    expect(upcoming).toContain("Checked December 14, 2026")
    expect(upcoming).toContain("Which day each series runs is not listed yet.")
    const past = html(
      { slug: "monaco-grand-prix-2026-f1-2026", date: "2026-06-07T13:00:00Z" },
      NOW
    )
    expect(past).toContain('href="/f1-support-races?season=2026"')
  })

  it("renders a card for every scheduled weekend without placeholder wording", () => {
    for (const row of F1_SUPPORT_WEEKENDS) {
      const markup = html({ slug: row.slug, date: `${row.end}T13:00:00Z` }, NOW)
      if (row.status === "cancelled") {
        expect(markup, row.slug).toBe("")
        continue
      }
      expect(markup, row.slug).toContain("data-f1-support-weekend")
      expect(markup, row.slug).not.toMatch(/TBC|coming soon|placeholder/i)
    }
  })
})

describe("supportStatusText", () => {
  it("covers on, not on and unknown, now and after the weekend", () => {
    expect(supportStatusText(true, false)).toBe("On this weekend")
    expect(supportStatusText(true, true)).toBe("Ran this weekend")
    expect(supportStatusText(false, false)).toBe("Not on this weekend")
    expect(supportStatusText(false, true)).toBe("Not on this weekend")
    expect(supportStatusText(null, false)).toBe("Not listed yet")
    expect(supportStatusText(null, true)).toBe("Not listed yet")
    expect(supportStatusText(true, false, 2)).toBe(
      "On this weekend (two races)"
    )
  })
})
