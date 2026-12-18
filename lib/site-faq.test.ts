import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { FaqSections } from "@/components/faq/faq-sections"
import { siteCopy } from "@/config/site-copy"
import { FORBIDDEN_PUBLIC_COPY } from "@/lib/public-content-hygiene"
import {
  TICKET_LABEL_MEANINGS,
  buildFaqJsonLd,
  buildSiteFaq
} from "@/lib/site-faq"

const escape = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")

describe.each([false, true])("site FAQ (packages live: %s)", live => {
  const sections = buildSiteFaq(siteCopy(live))
  const items = sections.flatMap(section => section.items)

  it("asks each question once", () => {
    const questions = items.map(item => item.question)
    expect(new Set(questions).size).toBe(questions.length)
    expect(items.length).toBeGreaterThanOrEqual(20)
  })

  it("keeps the worldwide question out", () => {
    expect(items.map(item => item.question)).not.toContain(
      "Do you cover every circuit or series worldwide?"
    )
  })

  it("puts every answer in the server-rendered HTML, open or closed", () => {
    const html = renderToStaticMarkup(createElement(FaqSections, { sections }))
    expect(html).toContain("<details")
    for (const item of items) {
      expect(html, item.question).toContain(escape(item.question))
      expect(html, item.question).toContain(escape(item.answer))
    }
  })

  it("marks up the same questions for search engines", () => {
    const jsonLd = buildFaqJsonLd(sections)
    expect(jsonLd["@type"]).toBe("FAQPage")
    expect(jsonLd.mainEntity).toHaveLength(items.length)
  })

  it("avoids internal names and unpublished-fact wording", () => {
    const text = JSON.stringify(sections)
    for (const rule of FORBIDDEN_PUBLIC_COPY) {
      expect(text, rule.label).not.toMatch(rule.pattern)
    }
    expect(text).not.toMatch(/coming soon|\bTBC\b|to be confirmed/i)
  })
})

describe("ticket label meanings", () => {
  it("covers every status label once", () => {
    expect(TICKET_LABEL_MEANINGS).toHaveLength(6)
    expect(new Set(TICKET_LABEL_MEANINGS.map(item => item.label)).size).toBe(6)
  })
})
