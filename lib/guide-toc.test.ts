import { readdirSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { GuideMarkdown } from "@/components/guides/guide-markdown"
import { extractGuideHeadings, guideHeadingAnchor } from "@/lib/guide-toc"
import { listGuides } from "@/lib/guides"
import { raceHubSubpageRegistry } from "@/lib/race-hub-subpages"

describe("guideHeadingAnchor", () => {
  it("matches the id the renderer gives a heading", () => {
    expect(guideHeadingAnchor("Rules that matter once you've bought")).toBe(
      "rules-that-matter-once-youve-bought"
    )
    expect(guideHeadingAnchor("What each day costs: three examples")).toBe(
      "what-each-day-costs-three-examples"
    )
    expect(guideHeadingAnchor("Does the ticket price change?")).toBe(
      "does-the-ticket-price-change"
    )
  })
})

describe("extractGuideHeadings", () => {
  it("keeps the first of two headings that share an id", () => {
    const markdown = ["## Who sells it", "### Who sells it?"].join("\n")
    expect(extractGuideHeadings(markdown)).toEqual([
      { id: "who-sells-it", text: "Who sells it", level: 2 }
    ])
  })

  it("lists H2 and H3 in order and ignores H1, H4 and code fences", () => {
    const markdown = [
      "# Title",
      "",
      "Intro.",
      "",
      "## First section",
      "```",
      "## not a heading",
      "```",
      "### Part **one**",
      "#### too deep",
      "## Second [section](/guides/x)"
    ].join("\n")
    expect(extractGuideHeadings(markdown)).toEqual([
      { id: "first-section", text: "First section", level: 2 },
      { id: "part-one", text: "Part one", level: 3 },
      { id: "second-section", text: "Second section", level: 2 }
    ])
  })
})

describe("contents links land on a heading", () => {
  const pages = [
    ...listGuides().map(guide => ({
      name: guide.slug,
      source: guide.body.replace(/^# .+\n+/, "")
    })),
    ...raceHubSubpageRegistry
      .filter(page => page.article)
      .map(page => ({
        name: `${page.hubSlug}/${page.slug}`,
        source: page.article as string
      }))
  ]

  it("covers every guide and sub-page", () => {
    expect(pages.length).toBe(20)
  })

  for (const page of pages) {
    it(`${page.name}: every contents id exists in the rendered article, once in the list`, () => {
      const html = renderToStaticMarkup(
        createElement(GuideMarkdown, { source: page.source })
      )
      const headings = extractGuideHeadings(page.source)
      for (const heading of headings) {
        expect(html, heading.id).toContain(`id="${heading.id}"`)
      }
      const ids = headings.map(heading => heading.id)
      expect(new Set(ids).size).toBe(ids.length)
    })
  }

  it("has one guide file per guide", () => {
    const files = readdirSync("content/guides").filter(f => f.endsWith(".mdx"))
    expect(files.length).toBe(listGuides().length)
  })
})
