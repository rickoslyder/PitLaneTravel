import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { RaceHistoryPage } from "@/components/races/RaceHistoryPage"
import type { RaceWithDetails } from "@/types/race"
import type { SelectRaceHistory } from "@/db/schema/race-history-schema"

const source = [
  "## Track Records",
  "",
  "Here are the fastest laps:",
  "",
  "| Year | Position | Driver | Car | Lap | Time | Avg Speed |",
  "| --- | --- | --- | --- | --- | --- | --- |",
  "| 2023 | 1 | Oscar Piastri | McLaren Mercedes | 47 | 1:35.490 | 233.779 mph |",
  "",
  "# Notes",
  "",
  "Plain paragraph."
].join("\n")

function render() {
  const race = {
    id: "race-1",
    slug: "las-vegas-grand-prix-2025",
    name: "Las Vegas Grand Prix 2025",
    series: "f1"
  } as unknown as RaceWithDetails
  const history = { fullHistory: source } as unknown as SelectRaceHistory
  return renderToStaticMarkup(createElement(RaceHistoryPage, { race, history }))
}

describe("race history tables", () => {
  it("wraps each markdown table in a sideways scroll box", () => {
    const html = render()
    expect(html).toMatch(
      /<div class="history-table-scroll"[^>]*><table[\s\S]*<\/table><\/div>/
    )
    expect(html.match(/history-table-scroll/g)).toHaveLength(1)
  })

  it("keeps the table alignment styles and does not leak plugin data", () => {
    const html = render()
    expect(html).not.toContain("data-region-title")
    expect(html).not.toContain("node=")
  })

  it("adds no Tab stop or region until the table is measured as overflowing", () => {
    const html = render()
    const box = html.match(/<div class="history-table-scroll"[^>]*>/)?.[0] ?? ""
    expect(box).toContain('data-overflow="false"')
    expect(box).not.toContain("tabindex")
    expect(box).not.toContain("role=")
  })

  it("keeps the prose table spacing by moving table margins onto the box", () => {
    const css = readFileSync(
      path.join(process.cwd(), "styles/history-table-scroll.css"),
      "utf8"
    )
    expect(css).toMatch(/overflow-x:\s*auto/)
    expect(css).toMatch(/overflow-y:\s*clip/)
    expect(css).toMatch(
      /\.prose \.history-table-scroll > table \{\s*margin-top: 0;\s*margin-bottom: 0;/
    )
    expect(css).toContain(".prose :is(h2, h3, h4, hr) + .history-table-scroll")
  })

  it("still demotes markdown H1 headings to H2", () => {
    const html = render()
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(html).toContain("<h2>Notes</h2>")
  })
})
