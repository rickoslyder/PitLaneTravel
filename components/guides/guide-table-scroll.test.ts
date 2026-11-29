import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { GuideMarkdown } from "@/components/guides/guide-markdown"
import {
  regionLabelForTable,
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
    ).toBe("Two races in one trip: the best two-race trips in 2027")
    expect(
      regionLabelForTable(
        "Two races in one trip",
        "Key dates and official sources (checked 31 Oct 2026)"
      )
    ).toBe("Two races in one trip: dates and sources")
    expect(regionLabelForTable("Formula 1 2027 ticket on-sale dates")).toBe(
      "Formula 1 2027 ticket on-sale dates"
    )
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
      'aria-label="Two races in one trip: the best two-race trips in 2027"'
    )
    expect(html).toContain(
      'aria-label="Two races in one trip: Weekends that clash in 2027 (so you can only pick one)"'
    )
    expect(html).toContain(
      'aria-label="Two races in one trip: dates and sources"'
    )
    expect(html.split('role="region"')).toHaveLength(4)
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
