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
    expect(html).toContain(">3.3<")
    expect(html).toContain("miles (<span>5.281</span> km)")
  })

  it("keeps the published decimal figure when it adds rounded miles", () => {
    const circuit = {
      details: { length: 5.807, corners: 0, drs_zones: 0 }
    } as unknown as Parameters<typeof TrackOverview>[0]["circuit"]
    const html = renderToStaticMarkup(createElement(TrackOverview, { circuit }))
    expect(html).toContain(">3.6<")
    expect(html).toContain("miles (<span>5.807</span> km)")
  })
})

describe("TrackOverview by series", () => {
  const circuit = (name: string) =>
    ({
      name,
      details: { length: 0, corners: 0, drs_zones: 3 }
    }) as unknown as Parameters<typeof TrackOverview>[0]["circuit"]

  it("keeps DRS Zones on pre-2026 Formula 1 only", () => {
    const f1 = renderToStaticMarkup(
      createElement(TrackOverview, {
        circuit: {
          details: { length: 5.412, corners: 15, drs_zones: 3 }
        } as unknown as Parameters<typeof TrackOverview>[0]["circuit"],
        seriesSlug: "f1",
        season: 2025
      })
    )
    expect(f1).toContain("DRS Zones")
    for (const season of [2026, 2027]) {
      const html = renderToStaticMarkup(
        createElement(TrackOverview, {
          circuit: {
            details: { length: 5.412, corners: 15, drs_zones: 3 }
          } as unknown as Parameters<typeof TrackOverview>[0]["circuit"],
          seriesSlug: "f1",
          season
        })
      )
      expect(html, String(season)).not.toMatch(/DRS/i)
    }
    for (const seriesSlug of ["formula-e", "motogp", "wec", "indycar"]) {
      const html = renderToStaticMarkup(
        createElement(TrackOverview, {
          circuit: circuit("Example Circuit"),
          seriesSlug,
          season: 2027
        })
      )
      expect(html, seriesSlug).not.toMatch(/DRS/i)
    }
  })

  it("shows Formula E figures with their source year and Not listed yet for gaps", () => {
    const berlin = renderToStaticMarkup(
      createElement(TrackOverview, {
        circuit: circuit("Tempelhof Airport Street Circuit"),
        seriesSlug: "formula-e",
        season: 2027
      })
    )
    expect(berlin).toContain(">1.5<")
    expect(berlin).toContain("miles (<span>2.374</span> km)")
    expect(berlin).toContain("Turn 2")
    expect(berlin).toContain("The 2027 layout may change")

    const unknown = renderToStaticMarkup(
      createElement(TrackOverview, {
        circuit: circuit("Brands Hatch"),
        seriesSlug: "formula-e",
        season: 2027
      })
    )
    expect(unknown.match(/Not listed yet/g)).toHaveLength(3)
    expect(unknown).not.toContain("The 2027 layout may change")
  })
})
