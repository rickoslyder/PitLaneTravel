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
import { GrandstandComparison } from "@/components/grandstands/grandstand-comparison"
import type { SelectGrandstand } from "@/db/schema/grandstands-schema"
import { atAGlanceRows, raceHubSubpageRegistry } from "@/lib/race-hub-subpages"

const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr"
])

/**
 * Walks the markup and records, for each <table>, the closest
 * .guide-tracker-scroll-frame ancestor, then checks that every frame
 * wraps exactly one table.
 */
function tableWrapperIssues(html: string): string[] {
  const issues: string[] = []
  const stack: { tag: string; isFrame: boolean; id: number }[] = []
  const tablesPerFrame = new Map<number, number>()
  let nextFrameId = 0
  let tableIndex = 0

  const tagRe = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)\/?>/g
  let match: RegExpExecArray | null
  while ((match = tagRe.exec(html))) {
    const token = match[0]
    if (token.startsWith("<!--")) continue
    const tag = match[1].toLowerCase()
    const attrs = match[2] ?? ""
    const closing = token.startsWith("</")
    const selfClosing = token.endsWith("/>") || VOID_TAGS.has(tag)

    if (closing) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === tag) {
          stack.length = i
          break
        }
      }
      continue
    }

    if (tag === "table") {
      tableIndex += 1
      const frame = [...stack].reverse().find(el => el.isFrame)
      if (!frame) {
        issues.push(
          `table ${tableIndex} has no .guide-tracker-scroll-frame ancestor`
        )
      } else {
        tablesPerFrame.set(frame.id, (tablesPerFrame.get(frame.id) ?? 0) + 1)
      }
    }

    const isFrame = /\bguide-tracker-scroll-frame\b/.test(attrs)
    if (!selfClosing) {
      const id = isFrame ? nextFrameId++ : -1
      if (isFrame) tablesPerFrame.set(id, tablesPerFrame.get(id) ?? 0)
      stack.push({ tag, isFrame, id })
    }
  }

  if (tableIndex === 0) issues.push("expected at least one table")
  for (const [id, count] of tablesPerFrame) {
    if (count !== 1) {
      issues.push(
        `frame ${id} wraps ${count} table${count === 1 ? "" : "s"}; expected exactly one`
      )
    }
  }
  return issues
}

function coverageGrandstand(): SelectGrandstand {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    circuitId: "22222222-2222-4222-8222-222222222222",
    name: "Club Corner",
    slug: "club-corner",
    description: "Final-corner passing under a roof.",
    viewRating: 5,
    covered: true,
    hasBigScreen: true,
    priceTier: "premium",
    typicalPrice: null,
    priceCurrency: "GBP",
    bestFor: "Best overall — the finish",
    pros: ["Roofed"],
    cons: ["Premium pricing"],
    viewsOf: ["Club corner"],
    sunExposure: "shaded",
    imageUrl: null,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-06-15T00:00:00Z")
  }
}

describe("every guide and sub-guide table uses the shared wrapper", () => {
  it("wraps every markdown table on main guides, Abu Dhabi sub-guides, the ticket-sales table, at-a-glance tables and circuit grandstand tables", () => {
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
              scrollLabel: shortPageLabel(page.title, page.breadcrumbLabel)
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
    parts.push(
      renderToStaticMarkup(
        createElement(GrandstandComparison, {
          circuitName: "Silverstone Circuit",
          circuitSlug: "silverstone-circuit",
          grandstands: [coverageGrandstand()]
        })
      )
    )

    const html = parts.join("\n")
    expect(tableWrapperIssues(html)).toEqual([])
    expect(html).not.toMatch(/my-6 overflow-x-auto[\s\S]*?<table/)
  })

  it("fails if a public renderer still emits a raw table outside the shared wrapper", () => {
    const roots = [
      path.join(process.cwd(), "components/guides"),
      path.join(process.cwd(), "components/grandstands"),
      path.join(process.cwd(), "app")
    ]
    const offenders: string[] = []
    const skip = new Set(["guide-table-scroll.tsx"])

    function walk(dir: string, relative: string) {
      for (const name of readdirSync(dir, { withFileTypes: true })) {
        const rel = relative ? `${relative}/${name.name}` : name.name
        if (name.isDirectory()) {
          if (name.name === "admin") continue
          walk(path.join(dir, name.name), rel)
          continue
        }
        if (!name.name.endsWith(".tsx") || skip.has(name.name)) continue
        const source = readFileSync(path.join(dir, name.name), "utf8")
        if (!source.includes("<table")) continue
        if (!source.includes("GuideTableScroll")) offenders.push(rel)
      }
    }

    for (const root of roots) walk(root, path.relative(process.cwd(), root))
    expect(offenders).toEqual([])
  })
})
