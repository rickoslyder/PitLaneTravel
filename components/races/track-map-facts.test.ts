import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { TrackMapFacts } from "@/components/races/track-map-facts"

describe("TrackMapFacts", () => {
  it("shows the type, published length and turns", () => {
    const html = renderToStaticMarkup(
      createElement(TrackMapFacts, {
        slug: "tempelhof-airport-street-circuit"
      })
    )
    expect(html).toContain("Street circuit")
    expect(html).toContain("Length")
    expect(html).toContain("2.374 km (1.5 miles)")
    expect(html).toContain("Turns")
    expect(html).toContain("15")
  })

  it("omits turns for a circuit whose source has none", () => {
    const html = renderToStaticMarkup(
      createElement(TrackMapFacts, {
        slug: "streets-of-washington-temporary-circuit-around-the-national-mall"
      })
    )
    expect(html).toContain("Street circuit")
    expect(html).toContain("Length")
    expect(html).toContain("2.736 km (1.7 miles)")
    expect(html).not.toContain("Turns")
  })

  it("sizes to its content instead of a fixed 16:9 frame", () => {
    const html = renderToStaticMarkup(
      createElement(TrackMapFacts, {
        slug: "tempelhof-airport-street-circuit"
      })
    )
    expect(html).not.toContain("aspect-[16/9]")
    expect(html).not.toContain(" border")
  })

  it("keeps the reason and type, with no length or turns, for an unsourced circuit", () => {
    const html = renderToStaticMarkup(
      createElement(TrackMapFacts, {
        slug: "autodromo-oscar-y-juan-galvez"
      })
    )
    expect(html).toContain("Road course")
    expect(html).toContain("no single tagged Grand Prix or MotoGP racing line")
    expect(html).not.toContain("Length")
    expect(html).not.toContain("Turns")
  })
})
