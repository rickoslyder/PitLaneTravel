import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { AtAGlanceTable } from "@/components/guides/at-a-glance-table"
import { F1TicketSaleTable } from "@/components/guides/f1-ticket-sale-table"
import { GuideMarkdown } from "@/components/guides/guide-markdown"
import { RaceHubArticle } from "@/components/guides/race-hub-article"
import { f1TicketSales2027 } from "@/data/guides/f1-2027-ticket-sales"
import { listGuides } from "@/lib/guides"
import { shortPageLabel } from "@/lib/guide-table-scroll"
import { atAGlanceRows, raceHubSubpageRegistry } from "@/lib/race-hub-subpages"

function tablesOutsideSharedWrapper(html: string): number {
  const tables = (html.match(/<table\b/g) ?? []).length
  const frames = (html.match(/guide-tracker-scroll-frame/g) ?? []).length
  return tables - frames
}

describe("every guide and sub-guide table uses the shared wrapper", () => {
  it("wraps every markdown table on main guides, Abu Dhabi sub-guides, the ticket-sales table and at-a-glance tables", () => {
    const parts: string[] = []

    for (const guide of listGuides()) {
      parts.push(
        renderToStaticMarkup(
          createElement(GuideMarkdown, {
            source: guide.body,
            scrollLabel: shortPageLabel(guide.headline)
          })
        )
      )
    }

    for (const page of raceHubSubpageRegistry) {
      if (page.article) {
        parts.push(
          renderToStaticMarkup(
            createElement(RaceHubArticle, {
              source: page.article,
              scrollLabel: shortPageLabel(page.title)
            })
          )
        )
      } else {
        parts.push(
          renderToStaticMarkup(
            createElement(AtAGlanceTable, {
              caption: "At a glance",
              rows: atAGlanceRows(page)
            })
          )
        )
      }
    }

    parts.push(
      renderToStaticMarkup(
        createElement(F1TicketSaleTable, { rows: f1TicketSales2027 })
      )
    )
    parts.push(
      renderToStaticMarkup(
        createElement(AtAGlanceTable, {
          caption: "At a glance: ticket, stand, transport, stay and budget",
          rows: [{ topic: "Tickets", verdict: "Check the official seller" }]
        })
      )
    )

    const html = parts.join("\n")
    const tables = (html.match(/<table\b/g) ?? []).length
    expect(tables).toBeGreaterThan(0)
    expect(tablesOutsideSharedWrapper(html)).toBe(0)
    expect(html).not.toMatch(/my-6 overflow-x-auto[\s\S]*?<table/)
  })

  it("fails if a guide renderer still emits a raw table outside the shared wrapper", () => {
    const guidesDir = path.join(process.cwd(), "components/guides")
    const offenders: string[] = []
    for (const name of readdirSync(guidesDir)) {
      if (!name.endsWith(".tsx") || name === "guide-table-scroll.tsx") continue
      const source = readFileSync(path.join(guidesDir, name), "utf8")
      if (!source.includes("<table")) continue
      if (!source.includes("GuideTableScroll")) offenders.push(name)
    }
    expect(offenders).toEqual([])
  })
})
