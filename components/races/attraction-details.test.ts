import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { AttractionDetailsList } from "./attraction-details"

describe("AttractionDetailsList", () => {
  it("renders nothing without details", () => {
    expect(
      renderToStaticMarkup(
        createElement(AttractionDetailsList, { details: null })
      )
    ).toBe("")
    expect(
      renderToStaticMarkup(
        createElement(AttractionDetailsList, { details: {} })
      )
    ).toBe("")
  })

  it("renders only the fields that exist", () => {
    const html = renderToStaticMarkup(
      createElement(AttractionDetailsList, {
        details: { address: "No. 1 Test Road" }
      })
    )
    expect(html).toContain("Address: ")
    expect(html).toContain("No. 1 Test Road")
    expect(html).not.toContain("Nearest metro")
    expect(html).not.toContain("Hours and tickets")
    expect(html).not.toContain("Official source")
  })

  it("lists several sources with what each covers", () => {
    const html = renderToStaticMarkup(
      createElement(AttractionDetailsList, {
        details: {
          sources: [
            {
              label: "First page",
              url: "https://example.gov/one",
              covers: "address"
            },
            { label: "Second page", url: "https://example.gov/two" }
          ]
        }
      })
    )
    expect(html).toContain("Official sources:")
    expect(html).toContain('href="https://example.gov/one"')
    expect(html).toContain("(address)")
    expect(html).toContain('href="https://example.gov/two"')
  })

  it("keeps a quoted Chinese title on one line", () => {
    const html = renderToStaticMarkup(
      createElement(AttractionDetailsList, {
        details: {
          sources: [
            {
              label: 'Garden site, "游览指南" (visitor notice)',
              url: "https://example.gov/garden"
            }
          ]
        }
      })
    )
    expect(html).toContain('<span class="whitespace-nowrap">游览指南</span>')
  })

  it("keeps the open hours text clear of the back-to-top button", () => {
    const html = renderToStaticMarkup(
      createElement(AttractionDetailsList, {
        details: { hoursAndTickets: "Open 9:00-17:00." }
      })
    )
    expect(html).toContain("max-sm:pr-9")
  })

  it("links the official source safely", () => {
    const html = renderToStaticMarkup(
      createElement(AttractionDetailsList, {
        details: {
          transit: "Test Station, Line 1",
          hoursAndTickets: "Open 9:00-17:00.",
          sources: [
            {
              label: 'City council, "Test"',
              url: "https://example.gov/test"
            }
          ]
        }
      })
    )
    expect(html).toContain('href="https://example.gov/test"')
    expect(html).toContain('rel="noopener noreferrer"')
    expect(html).toContain('target="_blank"')
    expect(html).toContain("Official source:")
    expect(html).toContain("Nearest metro: ")
    expect(html).toContain("Open 9:00-17:00.")
  })
})
