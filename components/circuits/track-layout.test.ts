import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { readFileSync } from "node:fs"
import path from "node:path"
import { trackFacilities } from "@/data/track-facilities"
import { trackMapForSlug } from "@/data/track-maps"
import { LocationMap } from "./location-map"
import { TrackLayout } from "./track-layout"
import { MapToggle } from "./map-toggle"

describe("circuit map controls", () => {
  it("starts on the simple location map without a live canvas", () => {
    const html = renderToStaticMarkup(
      createElement(
        LocationMap,
        {
          latitude: 1,
          longitude: 2,
          name: "Test"
        },
        "Locator"
      )
    )
    expect(html).toContain('aria-pressed="true">Simple map')
    expect(html).toContain('aria-pressed="false">Interactive map')
    expect(html).toContain("Locator")
    expect(html).not.toContain('role="region"')
  })
  it.each([true, false])(
    "changes a pressed control from %s on activation",
    pressed => {
      const onChange = vi.fn()
      const button = MapToggle({ pressed, onChange, children: "Layer" })
      button.props.onClick()
      expect(onChange).toHaveBeenCalledWith(!pressed)
    }
  )
  it("shows only available layers once each, initially off", () => {
    const html = renderToStaticMarkup(
      createElement(
        TrackLayout,
        {
          features: trackFacilities["albert-park-circuit"]
        },
        "Track"
      )
    )
    expect(html.match(/aria-pressed="false"/g)).toHaveLength(2)
    expect(html).toContain("Pit lane")
    expect(html).toContain("Pit buildings")
    expect(html).not.toContain("Grandstands")
    expect(html).not.toContain("Pit lane entry")
  })
  it("keeps the bare drawing when there are no facilities", () => {
    const html = renderToStaticMarkup(
      createElement(TrackLayout, {}, "Bare drawing")
    )
    expect(html).toContain("Bare drawing")
    expect(html).toContain("Detailed map not available yet")
    expect(html).not.toContain("<button")
  })
  it("pairs each marker with a sourced drawing and an OSM element", () => {
    for (const [slug, features] of Object.entries(trackFacilities)) {
      expect(trackMapForSlug(slug)?.source).toBe("openstreetmap")
      for (const [, label, x, y, id] of features ?? []) {
        expect(id).toMatch(/^[nw]\d+$/)
        expect(label).toBeTruthy()
        expect(x).toBeGreaterThan(0)
        expect(x).toBeLessThan(1920)
        expect(y).toBeGreaterThan(0)
        expect(y).toBeLessThan(1080)
      }
    }
  })
  it("places each marker by its drawing unit, inside the crop only on phones", () => {
    const css = readFileSync(
      path.join(process.cwd(), "styles/circuit-hub.css"),
      "utf8"
    )
    const flat = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ")
    const whole = "left: calc(var(--marker-x) / 1920 * 100%); "
    const cropped = "left: calc((var(--marker-x) - 360) / 1200 * 100%); "
    const every = "[data-track-layout] [data-facility] { " + whole + "}"
    const phone =
      "[data-track-layout][data-narrow] [data-facility] { " + cropped + "}"
    const desktop =
      "@media (min-width: 640px) { [data-track-layout][data-narrow] [data-facility] { " +
      whole +
      "} }"
    expect(flat).toContain(every)
    expect(flat.indexOf(phone)).toBeGreaterThan(flat.indexOf(every))
    expect(flat.indexOf(desktop)).toBeGreaterThan(flat.indexOf(phone))
  })
})
