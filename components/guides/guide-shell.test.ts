import { createElement, type ComponentType } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { GuideCallout } from "@/components/guides/guide-callout"
import { GuideDayTabs } from "@/components/guides/guide-day-tabs"
import type { GuideHeroModel } from "@/components/guides/guide-hero"
import { GuideShell } from "@/components/guides/guide-shell"
import { getGuidePresentation } from "@/lib/guide-presentation"

/** The components take children; createElement's typing wants them as an argument. */
const Shell = GuideShell as unknown as ComponentType<Record<string, unknown>>
const Callout = GuideCallout as unknown as ComponentType<
  Record<string, unknown>
>

/** A hero the article draws itself: the shell adds nothing for it. */
const FIGURE_HERO: GuideHeroModel = { kind: "figure", id: "hero-yas-sunset" }

const days = [
  {
    id: "friday",
    label: "Friday",
    summary: "First day",
    sees: [{ label: "Standard weekend", value: "Practice" }],
    prices: [{ label: "Circuit A", value: "£1" }]
  },
  {
    id: "saturday",
    label: "Saturday",
    summary: "Second day",
    sees: [{ label: "Standard weekend", value: "Qualifying" }],
    prices: [{ label: "Circuit A", value: "£2" }]
  },
  {
    id: "sunday",
    label: "Sunday",
    summary: "Third day",
    sees: [{ label: "Standard weekend", value: "The race" }],
    prices: [{ label: "Circuit A", value: "£3" }]
  }
]

function shell(
  props: Partial<Parameters<typeof GuideShell>[0]> & {
    headings?: { id: string; text: string; level: 2 | 3 }[]
    hero?: GuideHeroModel
  }
) {
  return renderToStaticMarkup(
    createElement(
      Shell,
      {
        title: "A guide",
        publishedAt: "2026-11-28",
        updatedAt: "2026-12-07",
        readingMinutes: 5,
        headings: props.headings ?? [],
        facts: props.facts,
        hero: props.hero ?? FIGURE_HERO
      },
      createElement("p", null, "Body copy")
    )
  )
}

const three = [
  { id: "one", text: "One", level: 2 as const },
  { id: "two", text: "Two", level: 2 as const },
  { id: "three", text: "Three", level: 3 as const }
]

describe("GuideDayTabs without JavaScript", () => {
  const html = renderToStaticMarkup(
    createElement(GuideDayTabs, { title: "Days", days })
  )

  it("renders every day's panel, visible and stacked", () => {
    for (const day of days) {
      expect(html).toContain(day.label)
      expect(html).toContain(day.summary)
    }
    expect(html).toContain("The race")
    expect(html).toContain("Practice")
    expect(html).toContain("Qualifying")
    expect(html).not.toContain("hidden")
  })

  it("adds the tab controls only once the page is interactive", () => {
    expect(html).not.toContain('role="tablist"')
    expect(html).not.toContain('role="tab"')
  })
})

describe("GuideShell", () => {
  it("has exactly one h1, the guide title", () => {
    const html = shell({ headings: three })
    expect(html.match(/<h1\b/g)).toHaveLength(1)
    expect(html).toContain("A guide")
  })

  it("shows the dates month first", () => {
    const html = shell({ headings: three })
    expect(html).toContain("November 28, 2026")
    expect(html).toContain("December 7, 2026")
    expect(html).toContain('dateTime="2026-11-28"')
  })

  it("omits the facts strip, with no empty box, when a guide has none", () => {
    expect(shell({ headings: three })).not.toContain("At a glance")
    expect(shell({ headings: three, facts: [] })).not.toContain("At a glance")
  })

  it("draws the facts strip when a guide has facts", () => {
    const facts = getGuidePresentation("f1-which-day-to-go")!.facts!
    const html = shell({ headings: three, facts })
    expect(html).toContain('aria-label="At a glance"')
    for (const fact of facts) expect(html).toContain(fact.label)
  })

  it("links the contents list to each heading, as a sidebar and a jump menu", () => {
    const html = shell({ headings: three })
    expect(html).toContain('aria-label="On this page"')
    expect(html).toContain("Jump to a section")
    for (const heading of three) {
      expect(html).toContain(`href="#${heading.id}"`)
    }
  })

  it("leaves the contents list out when there is little to jump to", () => {
    const html = shell({ headings: three.slice(0, 2) })
    expect(html).not.toContain("On this page")
    expect(html).not.toContain("Jump to a section")
    expect(html).toContain("Body copy")
  })
})

describe("GuideCallout", () => {
  it("labels a quick answer", () => {
    const html = renderToStaticMarkup(
      createElement(Callout, { tone: "answer" }, "Go on Sunday.")
    )
    expect(html).toContain("Quick answer")
    expect(html).toContain("Go on Sunday.")
  })
})
