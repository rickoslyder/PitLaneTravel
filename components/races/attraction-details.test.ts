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

  it("links the official source safely", () => {
    const html = renderToStaticMarkup(
      createElement(AttractionDetailsList, {
        details: {
          transit: "Test Station, Line 1",
          hoursAndTickets: "Open 9:00-17:00.",
          source: {
            label: 'City council, "Test"',
            url: "https://example.gov/test"
          }
        }
      })
    )
    expect(html).toContain('href="https://example.gov/test"')
    expect(html).toContain('rel="noopener noreferrer"')
    expect(html).toContain('target="_blank"')
    expect(html).toContain("Official source: ")
    expect(html).toContain("Nearest metro: ")
    expect(html).toContain("Open 9:00-17:00.")
  })
})
