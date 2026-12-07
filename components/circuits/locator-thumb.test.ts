import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { LocatorThumb } from "@/components/circuits/locator-thumb"

function render(props: Partial<Parameters<typeof LocatorThumb>[0]> = {}) {
  return renderToStaticMarkup(
    createElement(LocatorThumb, {
      name: "Streets of Long Beach",
      label: "Long Beach, California, United States",
      latitude: 33.77,
      longitude: -118.19,
      circuitType: "street",
      flag: "🇺🇸",
      nextRace: {
        title: "Grand Prix of Long Beach 2027",
        dates: "April 16–18, 2027",
        href: "/races/grand-prix-of-long-beach-2027-indycar-2027"
      },
      ...props
    })
  )
}

describe("interim circuit hero", () => {
  const html = render()

  it("names the pin in HTML text, not inside the map viewport", () => {
    const svg = html.slice(html.indexOf("<svg"), html.lastIndexOf("</svg>"))
    expect(svg).not.toContain("<text")
    expect(html).toContain("data-locator-label")
    expect(html).toContain("Long Beach, California, United States")
  })

  it("shows the circuit type, flag and next race chips with US dates", () => {
    expect(html).toContain("Street circuit")
    expect(html).toContain("🇺🇸")
    expect(html).toContain(
      "Next race: Grand Prix of Long Beach 2027, April 16–18, 2027"
    )
    expect(html).toContain('data-circuit-glyph="street"')
    expect(html).toContain('aria-label="Circuit at a glance"')
  })

  it("keeps the no-photo caption, navigation note and map credit at 11px", () => {
    expect(html).toContain("We don&#x27;t have a photo of this circuit yet.")
    expect(html).toContain("For location only. Not for navigation.")
    expect(html).toContain("Map: Natural Earth (public domain)")
    expect(html).toContain("font-size:11px")
  })

  it("hides decorative svgs and leaves one labelled map", () => {
    expect(html.match(/role="img"/g)).toHaveLength(1)
    expect(html).toContain(
      'aria-label="Map locating Streets of Long Beach, Long Beach, California, United States"'
    )
    expect(html).not.toMatch(/animate|@keyframes/)
  })

  it("drops the type label and next-race chip when there is no data, without erroring", () => {
    const bare = render({ circuitType: null, flag: null, nextRace: null })
    expect(bare).toContain('data-circuit-glyph="generic"')
    expect(bare).not.toContain("Circuit type")
    expect(bare).not.toContain("Next race:")
  })
})
