import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { circuitFacts } from "@/lib/circuit-facts"
import { resolveRaceVenuePhoto } from "@/lib/race-venue-photo"
import { CircuitAtAGlance } from "./circuit-at-a-glance"

const render = (props: Parameters<typeof CircuitAtAGlance>[0]) =>
  renderToStaticMarkup(createElement(CircuitAtAGlance, props))

describe("CircuitAtAGlance", () => {
  const facts = circuitFacts({
    seriesSlug: "motogp",
    circuitName: "Autodromo Internazionale del Mugello",
    season: 2026
  })

  it("leads with the facts alone when there is no photograph", () => {
    const html = render({
      circuitName: "ExCeL London Circuit",
      location: "London",
      hubPath: "/circuits/excel-london-circuit",
      facts: [],
      photo: null
    })
    expect(html).toContain("Circuit at a glance")
    expect(html).toContain("data-circuit-facts")
    expect(html).not.toContain("<img")
    expect(html).not.toContain("data-has-photo")
    expect(html).toContain('href="/circuits/excel-london-circuit"')
  })

  it("does not repeat the circuit name as its location", () => {
    const html = render({
      circuitName: "Silverstone Circuit",
      location: "Silverstone Circuit",
      facts,
      photo: null
    })
    expect(html.match(/Silverstone Circuit/g)).toHaveLength(1)
  })

  it("shows the sourced figures in the card", () => {
    const html = render({
      circuitName: "Autodromo Internazionale del Mugello",
      facts,
      photo: null
    })
    expect(html).toContain("5.245")
    expect(html).toContain("1:45.470")
  })

  it("puts the credit line with the photograph", () => {
    const photo = resolveRaceVenuePhoto({
      slug: "british-grand-prix-2025",
      series: { slug: "f1" },
      circuit: { name: "Silverstone Circuit" }
    })
    expect(photo).not.toBeNull()
    const html = render({
      circuitName: "Silverstone Circuit",
      facts,
      photo
    })
    expect(html).toContain("<img")
    expect(html).toContain(photo!.src)
    expect(html).toContain("data-race-photo-credit-anchor")
    expect(html).toContain("data-has-photo")
  })
})
