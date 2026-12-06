import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { GuideMarkdown } from "@/components/guides/guide-markdown"
import {
  regionLabelForTable,
  shortPageLabel,
  tableOverflowState
} from "@/lib/guide-table-scroll"

describe("tableOverflowState", () => {
  it("is not overflowing when the table fits the box", () => {
    expect(tableOverflowState(624, 624, 0)).toEqual({
      overflows: false,
      atEnd: true
    })
  })

  it("overflows when the table is wider than the box, and clears at the end", () => {
    expect(tableOverflowState(896, 624, 0)).toEqual({
      overflows: true,
      atEnd: false
    })
    expect(tableOverflowState(896, 624, 272)).toEqual({
      overflows: true,
      atEnd: true
    })
  })

  it("treats a 1px rounding difference as a fit, not overflow", () => {
    expect(tableOverflowState(625, 624, 0)).toEqual({
      overflows: false,
      atEnd: true
    })
  })
})

describe("regionLabelForTable", () => {
  it("uses the heading, and shortens the dates-and-sources table", () => {
    expect(
      regionLabelForTable(
        "Two races in one trip",
        "The quick answer: the best two-race trips in 2027"
      )
    ).toBe("Two races in one trip: The best two-race trips in 2027")
    expect(
      regionLabelForTable(
        "Two races in one trip",
        "Key dates and official sources (checked 31 Oct 2026)"
      )
    ).toBe("Two races in one trip: Dates and sources")
    expect(regionLabelForTable("Formula 1 2027 ticket on-sale dates")).toBe(
      "Formula 1 2027 ticket on-sale dates"
    )
    expect(
      regionLabelForTable(
        "Which race to go to first",
        "How the five series compare as a trip"
      )
    ).toBe("Which race to go to first: How the five series compare as a trip")
    expect(
      regionLabelForTable(
        "Two races in one trip",
        "Weekends that clash in 2027 (so you can only pick one)"
      )
    ).toBe(
      "Two races in one trip: Weekends that clash in 2027 (so you can only pick one)"
    )
    expect(regionLabelForTable(undefined, "Grandstand prices and views")).toBe(
      "Grandstand prices and views"
    )
    expect(
      regionLabelForTable(
        "Abu Dhabi Grand Prix travel guide",
        "Where to stay: Yas Island vs downtown Abu Dhabi vs Dubai"
      )
    ).toBe(
      "Abu Dhabi Grand Prix travel guide – Where to stay: Yas Island vs downtown Abu Dhabi vs Dubai"
    )
    expect(
      regionLabelForTable(
        "F1 race trip cost",
        "Three worked examples: the 2027 British Grand Prix"
      )
    ).toBe(
      "F1 race trip cost – Three worked examples: the 2027 British Grand Prix"
    )
    expect(regionLabelForTable("What to bring", "Can I bring…?")).toBe(
      "What to bring: Can I bring…?"
    )
  })

  it("never joins a prefix and heading with two colons", () => {
    const name = regionLabelForTable(
      "Abu Dhabi Grand Prix travel guide",
      "Where to stay: Yas Island vs downtown Abu Dhabi vs Dubai"
    )
    expect(name).not.toMatch(/:.*:/)
    expect(name.split(":").length - 1).toBe(1)
  })
})

describe("GuideMarkdown scroll regions", () => {
  const source = `## The quick answer: the best two-race trips in 2027

| Pairing | Dates |
| --- | --- |
| A | B |

## Weekends that clash in 2027 (so you can only pick one)

| Weekend | Clashing events | Sources |
| --- | --- | --- |
| X | Y | Z |

## Key dates and official sources (checked 31 Oct 2026)

| Event | Dates | Official source |
| --- | --- | --- |
| Imola | 9–11 Apr | FIA WEC |
`

  it("gives each table a unique region name from the heading above it", () => {
    const html = renderToStaticMarkup(
      createElement(GuideMarkdown, {
        source,
        scrollLabel: "Two races in one trip"
      })
    )
    expect(html).toContain(
      'aria-label="Two races in one trip: The best two-race trips in 2027"'
    )
    expect(html).toContain(
      'aria-label="Two races in one trip: Weekends that clash in 2027 (so you can only pick one)"'
    )
    expect(html).toContain(
      'aria-label="Two races in one trip: Dates and sources"'
    )
    // role and tabindex are applied only after overflow is measured on the client.
    expect(html).not.toContain('role="region"')
    expect(html).not.toContain('tabindex="0"')
  })

  it("keeps table semantics in card mode with explicit roles", () => {
    const html = renderToStaticMarkup(
      createElement(GuideMarkdown, {
        source:
          "| Race | Date | Seller | Status | Source |\n| --- | --- | --- | --- | --- |\n| A | B | C | D | E |\n",
        fitWideTables: true,
        scrollWideTables: true,
        scrollLabel: "World Endurance Championship 2027 launch week"
      })
    )
    expect(html).toContain('role="table"')
    expect(html).toContain('role="row"')
    expect(html).toContain('role="columnheader"')
    expect(html).toContain('role="cell"')
  })

  it("wraps every markdown table even when no page label is set", () => {
    const html = renderToStaticMarkup(
      createElement(GuideMarkdown, {
        source: `## Choose your ticket

| Decision | Option | What it is | Full rate |
| --- | --- | --- | --- |
| A | B | C | D |
`
      })
    )
    expect(html).toContain("guide-tracker-scroll-wrap")
    expect(html).toContain('aria-label="Choose your ticket"')
    expect(html).not.toContain("my-6 overflow-x-auto")
  })

  it("names a table split from its heading using sectionTitle", () => {
    const html = renderToStaticMarkup(
      createElement(GuideMarkdown, {
        source:
          "| | Yas Island | Downtown Abu Dhabi | Dubai |\n| --- | --- | --- | --- |\n| Getting to the circuit | Walk | Taxi | Transfer |\n",
        scrollLabel: "Abu Dhabi Grand Prix travel guide",
        sectionTitle: "Where to stay: Yas Island vs downtown Abu Dhabi vs Dubai"
      })
    )
    expect(html).toContain(
      'aria-label="Abu Dhabi Grand Prix travel guide – Where to stay: Yas Island vs downtown Abu Dhabi vs Dubai"'
    )
    expect(html).not.toContain('aria-label="Table"')
  })

  it("uses sectionTitle when the heading is in an earlier chunk", () => {
    const html = renderToStaticMarkup(
      createElement(GuideMarkdown, {
        source:
          "| Weekend | Clashing events | Sources |\n| --- | --- | --- |\n| X | Y | Z |\n",
        scrollLabel: "Two races in one trip",
        sectionTitle: "Weekends that clash in 2027 (so you can only pick one)"
      })
    )
    expect(html).toContain(
      'aria-label="Two races in one trip: Weekends that clash in 2027 (so you can only pick one)"'
    )
  })
})

describe("scroll labels for the remaining wide-table guides", () => {
  const page = readFileSync(
    path.join(process.cwd(), "app/(marketing)/guides/[slug]/page.tsx"),
    "utf8"
  )

  it("puts hospitality, trip-cost, which-day and MotoGP first-timer tables in the scroll wrapper", () => {
    for (const slug of [
      "f1-hospitality-vs-grandstand-2027",
      "f1-race-trip-cost-2027",
      "f1-which-day-to-go",
      "motogp-2027-first-timer-guide"
    ]) {
      expect(page).toContain(`slug === "${slug}"`)
    }
  })
})

describe("shortPageLabel", () => {
  it("uses the part of the title before a colon", () => {
    expect(
      shortPageLabel(
        "Abu Dhabi Grand Prix travel guide: dates, where to stay and getting to Yas Marina"
      )
    ).toBe("Abu Dhabi Grand Prix travel guide")
    expect(
      shortPageLabel(
        "Abu Dhabi GP for first-timers: tickets, app, what to expect"
      )
    ).toBe("Abu Dhabi GP for first-timers")
  })

  it("uses a short label when the title has no colon", () => {
    expect(
      shortPageLabel(
        "What can you bring to the Abu Dhabi GP? Yas Marina rules",
        "What to bring"
      )
    ).toBe("What to bring")
    expect(
      regionLabelForTable(
        shortPageLabel(
          "What can you bring to the Abu Dhabi GP? Yas Marina rules",
          "What to bring"
        ),
        "Can I bring…?"
      )
    ).toBe("What to bring: Can I bring…?")
  })
})

describe("Abu Dhabi stay-zones table naming", () => {
  const page = readFileSync(
    path.join(process.cwd(), "app/(marketing)/guides/[slug]/page.tsx"),
    "utf8"
  )

  it("passes the stay heading into the chunk after the locator", () => {
    expect(page).toContain("STAY_HEADING_TEXT")
    expect(page).toContain(
      "Where to stay: Yas Island vs downtown Abu Dhabi vs Dubai"
    )
  })
})

describe("overflow tolerance", () => {
  it("makes a non-overflowing wrapper a visible box, not a scroller", () => {
    const css = readFileSync(
      path.join(process.cwd(), "styles/guide-tracker.css"),
      "utf8"
    )
    expect(css).toMatch(/data-overflow="false"[\s\S]*overflow-x:\s*visible/)
  })
})
