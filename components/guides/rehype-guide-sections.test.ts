import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { GuideMarkdown } from "@/components/guides/guide-markdown"
import { getGuide, listGuides } from "@/lib/guides"

function render(source: string): string {
  return renderToStaticMarkup(createElement(GuideMarkdown, { source }))
}

/** Visible words, tags dropped, so two renderings can be compared. */
function words(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

describe("rehypeGuideSections", () => {
  const source = [
    "## Frequently asked questions",
    "",
    "**Is it good?**",
    "Yes, it is.",
    "",
    "**Is it cheap?**",
    "Not always.",
    "",
    "## Where next",
    "",
    "- [One](/guides/one)",
    "- [Two](/guides/two)",
    "",
    "## Sources",
    "",
    "- Source [a](https://example.com/a)"
  ].join("\n")

  it("wraps question-and-answer paragraphs, keeping every word", () => {
    const html = render(source)
    expect(html).toContain("data-guide-faq")
    expect(html).toContain("Is it good?")
    expect(html).toContain("Yes, it is.")
    expect(html).toContain("Not always.")
  })

  it("tags the next-steps and sources lists, keeping every link", () => {
    const html = render(source)
    expect(html).toMatch(/<ul class="guide-link-list">/)
    expect(html).toContain('href="/guides/one"')
    expect(html).toContain('href="/guides/two"')
    expect(html).toMatch(/<ul class="guide-source-list">/)
    expect(html).toContain('href="https://example.com/a"')
  })

  it("leaves a FAQ with sub-headings alone", () => {
    const html = render(
      ["## FAQ", "", "### A question?", "", "An answer."].join("\n")
    )
    expect(html).not.toContain("data-guide-faq")
    expect(html).toContain("An answer.")
  })

  it("keeps the first FAQ question visible on every guide that has one", () => {
    for (const guide of listGuides()) {
      const body = guide.body.replace(/^# .+\n+/, "")
      const html = render(body)
      expect(words(html).length).toBeGreaterThan(200)
      const faq = html.includes("data-guide-faq")
      if (faq) {
        const question = /\*\*([^*]+\?)\*\*/.exec(body)
        if (question) expect(words(html)).toContain(question[1])
      }
    }
  })

  it("is applied to the named guides' FAQ", () => {
    for (const slug of ["f1-which-day-to-go", "f1-race-trip-cost-2027"]) {
      const body = getGuide(slug)!.body.replace(/^# .+\n+/, "")
      expect(render(body)).toContain("data-guide-faq")
    }
  })
})
