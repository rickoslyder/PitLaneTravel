import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { InlineText } from "@/components/races/inline-text"
import { heroStandfirst } from "./race-hero-copy"
import { inlineSpans, plainInline } from "./inline-markdown"
import { experienceSketch } from "./race-experience"

const NOTE =
  "**Provisional.** Dates are from the 2027 Formula 1 calendar. Session times are not published."

describe("inline Markdown in stored race copy", () => {
  it("splits bold from plain text", () => {
    expect(inlineSpans("**Provisional.** Dates")).toEqual([
      { text: "Provisional.", bold: true },
      { text: " Dates", bold: false }
    ])
  })

  it("never leaves a marker in plain text", () => {
    expect(plainInline(NOTE)).not.toContain("*")
    expect(plainInline("A [link](https://example.com) and *italic*")).toBe(
      "A link and italic"
    )
    expect(plainInline("a stray ** marker")).toBe("a stray  marker")
  })

  it("renders bold as strong with no asterisks in the hero standfirst", () => {
    const standfirst = heroStandfirst(NOTE)
    expect(standfirst).not.toBeNull()
    const html = renderToStaticMarkup(
      createElement(InlineText, { text: standfirst!.text })
    )
    expect(html).toContain("<strong>Provisional.</strong>")
    expect(html).not.toContain("*")
  })

  it("measures the sketch on what the reader sees", () => {
    const sketch = experienceSketch(NOTE)
    expect(sketch).not.toBeNull()
    const html = renderToStaticMarkup(
      createElement(InlineText, { text: sketch! })
    )
    expect(html).not.toContain("*")
  })
})
