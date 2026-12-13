import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { TrackOverview } from "./TrackOverview"

describe("TrackOverview", () => {
  it("shows the official track length in km with miles", () => {
    const circuit = {
      details: { length: 5.281, corners: 16, drs_zones: 2 }
    } as unknown as Parameters<typeof TrackOverview>[0]["circuit"]
    const html = renderToStaticMarkup(createElement(TrackOverview, { circuit }))
    expect(html).toContain(">5.281<")
    expect(html).toContain("km (3.3 miles)")
    expect(html).toContain(">5.281<")
  })

  it("keeps the published decimal figure when it adds rounded miles", () => {
    const circuit = {
      details: { length: 5.807, corners: 0, drs_zones: 0 }
    } as unknown as Parameters<typeof TrackOverview>[0]["circuit"]
    const html = renderToStaticMarkup(createElement(TrackOverview, { circuit }))
    expect(html).toContain(">5.807<")
    expect(html).toContain("km (3.6 miles)")
  })
})
