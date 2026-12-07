import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { LocatorThumb } from "@/components/circuits/locator-thumb"
import { nextRaceChipText } from "@/lib/circuit-locator"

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
      "Next race: Grand Prix of Long Beach, April 16–18, 2027"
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

describe("next race chip", () => {
  it.each([
    [
      "111th Indianapolis 500 presented by Gainbridge 2027",
      "May 28–30, 2027",
      "Next race: 111th Indianapolis 500 presented by Gainbridge, May 28–30, 2027"
    ],
    [
      "Spanish Grand Prix 2027",
      "June 4–6, 2027",
      "Next race: Spanish Grand Prix, June 4–6, 2027"
    ],
    [
      "Grand Prix of Catalonia 2027",
      "September 10–12, 2027",
      "Next race: Grand Prix of Catalonia, September 10–12, 2027"
    ],
    [
      "Jeddah E-Prix 2027 Race 1",
      "February 12, 2027",
      "Next race: Jeddah E-Prix Race 1, February 12, 2027"
    ],
    [
      "24 Hours of Le Mans 2027",
      "June 12–13, 2027",
      "Next race: 24 Hours of Le Mans, June 12–13, 2027"
    ]
  ])("writes the year of %s once", (title, dates, expected) => {
    const text = nextRaceChipText(title, dates)
    expect(text).toBe(expected)
    expect(text.match(/2027/g)).toHaveLength(1)
  })

  it("keeps a year the dates do not carry", () => {
    expect(nextRaceChipText("Race 2027", "To be announced")).toBe(
      "Next race: Race 2027, To be announced"
    )
  })

  it("wraps with a modest radius, not as a full pill", () => {
    const html = render()
    const link = /<a class="([^"]*)" href="\/races\//.exec(html)![1].split(" ")
    expect(link).toContain("rounded-xl")
    expect(link).not.toContain("rounded-full")
  })

  it("pads the pin label off the edge and lifts the dark land", () => {
    const html = render()
    expect(html).toContain("locator-label")
    expect(html).toMatch(/data-dock="(?:top|bottom)"/)
    expect(html).toContain("dark:stroke-muted-foreground")
    expect(html).toContain("dark:fill-border")
  })
})
