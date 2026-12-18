import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { FlightSearchLink } from "./flight-search-link"

const window = { arrive: "2027-05-27", leave: "2027-05-31" }

describe("FlightSearchLink", () => {
  it("is an enabled black link prefilled with the airport and the plan days", () => {
    const html = renderToStaticMarkup(
      createElement(FlightSearchLink, { airportCode: "IND", window })
    )
    expect(html).toContain("<a ")
    expect(html).toContain("rg-btn rg-btn-ink")
    expect(html).not.toContain("rg-btn-cta")
    expect(html).not.toContain("disabled")
    expect(html).toContain("Search flights to IND")
    expect(html).toContain("Flights%20to%20IND%20on%202027-05-27")
    expect(html).toContain("Thu, May 27")
    expect(html).toContain("Mon, May 31")
    expect(html).toContain('rel="noopener noreferrer"')
  })

  it("renders nothing without an airport code", () => {
    expect(
      renderToStaticMarkup(
        createElement(FlightSearchLink, { airportCode: null, window })
      )
    ).toBe("")
  })

  it("is mounted on both the shared layout and the IndyCar layout", () => {
    const root = process.cwd()
    const tab = readFileSync(
      path.join(root, "components/races/tabs/TravelTab.tsx"),
      "utf8"
    )
    const indy = readFileSync(
      path.join(root, "components/indycar/indycar-race-summary.tsx"),
      "utf8"
    )
    expect(tab).toContain("<FlightSearchLink")
    expect(indy).toContain("<FlightSearchLink")
    const form = readFileSync(
      path.join(root, "components/races/travel/FlightSearch.tsx"),
      "utf8"
    )
    // The form's own button is black, 44px tall and enabled until a search runs.
    expect(form).toMatch(/bg-foreground text-background[^"]*min-h-11/)
    expect(form).toContain("disabled={isSearching}")
  })
})
