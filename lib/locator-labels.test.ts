import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { existsSync, readFileSync, statSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  AirportLocatorMap,
  basemapCovers,
  locatorBasemap,
  locatorLayouts
} from "@/components/travel/airport-locator-map"
import {
  LABEL_FRAME_PADDING,
  airportLabelTexts,
  labelTextWidth,
  placeLocatorLabels,
  type LocatorLabelPin
} from "@/lib/locator-labels"
import {
  LOCATOR_VARIANTS,
  layoutLocator,
  locatorVariantFor,
  type LocatorLayout
} from "@/lib/locator-crop"
import { slugify } from "@/lib/series"
import {
  EUROPE_MAP,
  WORLD_MAP,
  europePinsOverlapOnWorld,
  projectOnMap,
  separatePins
} from "@/lib/travel-hub-maps"
import { LOCATOR_CIRCUITS, locatorFixtures } from "@/scripts/locator-fixtures"

type Box = {
  id: string
  left: number
  top: number
  right: number
  bottom: number
}

/**
 * Label and pin rectangles as drawn in a container of the given width: pins at
 * percentage positions, everything else at its pixel size.
 */
function boxesAt(layout: LocatorLayout, displayWidth: number) {
  const scale = displayWidth / layout.width
  const labels: Box[] = []
  const pins: Box[] = []
  for (const pin of layout.pins) {
    const x = pin.x * scale
    const y = pin.y * scale
    pins.push({
      id: pin.id,
      left: x - pin.r,
      top: y - pin.r,
      right: x + pin.r,
      bottom: y + pin.r
    })
    if (!pin.label) continue
    const { box } = pin.label
    labels.push({
      id: pin.id,
      left: x + box.x,
      top: y + box.y,
      right: x + box.x + box.w,
      bottom: y + box.y + box.h
    })
  }
  return { labels, pins, width: displayWidth, height: layout.height * scale }
}

function intersects(a: Box, b: Box): boolean {
  return (
    a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
  )
}

function layoutProblems(layout: LocatorLayout, displayWidth: number): string[] {
  const { labels, pins, width, height } = boxesAt(layout, displayWidth)
  const problems: string[] = []
  const pad = LABEL_FRAME_PADDING - 0.01
  labels.forEach((label, index) => {
    if (
      label.left < pad ||
      label.top < pad ||
      label.right > width - pad ||
      label.bottom > height - pad
    ) {
      problems.push(`${label.id} leaves the frame`)
    }
    for (const other of labels.slice(index + 1)) {
      if (intersects(label, other)) {
        problems.push(`${label.id} overlaps ${other.id}`)
      }
    }
    for (const pin of pins) {
      if (intersects(label, pin)) {
        problems.push(`${label.id} covers the ${pin.id} pin`)
      }
    }
  })
  return problems
}

const FIXTURES = locatorFixtures()

describe("every race page locator", () => {
  it("covers every circuit with airport rows", () => {
    expect(LOCATOR_CIRCUITS.length).toBeGreaterThanOrEqual(55)
    expect(new Set(FIXTURES.map(entry => entry.circuitName)).size).toBe(
      LOCATOR_CIRCUITS.length
    )
    for (const name of [
      "Suzuka International Racing Course",
      "Marina Bay Street Circuit",
      "Petronas Sepang International Circuit",
      "Fuji Speedway",
      "Mobility Resort Motegi",
      "Tokyo Street Circuit",
      "Sachsenring",
      "Tempelhof Airport Street Circuit",
      "Automotodrom Brno",
      "Indianapolis Motor Speedway",
      "Circuit de la Sarthe",
      "Streets of Long Beach"
    ]) {
      expect(FIXTURES.map(entry => entry.circuitName)).toContain(name)
    }
  })

  it("pins every airport that has coordinates", () => {
    const unpinned = new Set<string>()
    for (const entry of FIXTURES) {
      for (const row of entry.rows) {
        if (!entry.input.airports.some(item => item.name === row.name)) {
          unpinned.add(`${row.code ?? "no code"} ${row.name}`)
        }
      }
      for (const layout of locatorLayouts(entry.input)) {
        const airports = layout.pins.filter(pin => pin.kind === "airport")
        expect(airports.length).toBe(entry.input.airports.length)
        for (const pin of airports) {
          expect(pin.x).toBeGreaterThanOrEqual(pin.r)
          expect(pin.x).toBeLessThanOrEqual(layout.width - pin.r)
          expect(pin.y).toBeGreaterThanOrEqual(pin.r)
          expect(pin.y).toBeLessThanOrEqual(layout.height - pin.r)
        }
      }
    }
    // Every listed airport, including those with no IATA code, is pinned.
    expect([...unpinned]).toEqual([])
  })

  it.each([343, 640])(
    "keeps labels inside the frame and apart in a %i px map",
    width => {
      const variant = locatorVariantFor(width)
      const problems = FIXTURES.flatMap(entry => {
        const layout = locatorLayouts(entry.input).find(
          item => item.variant.key === variant.key
        )!
        return layoutProblems(layout, width).map(
          problem => `${entry.circuitName} (${entry.source}): ${problem}`
        )
      })
      expect(problems).toEqual([])
    }
  )

  it("stays clear across the whole width range of every layout", () => {
    const problems = FIXTURES.flatMap(entry =>
      locatorLayouts(entry.input).flatMap(layout => {
        const { designWidth, maxWidth } = layout.variant
        const widths = [designWidth, (designWidth + maxWidth) / 2, maxWidth]
        return widths.flatMap(width =>
          layoutProblems(layout, width).map(
            problem =>
              `${entry.circuitName} (${entry.source}) at ${width}: ${problem}`
          )
        )
      })
    )
    expect(problems).toEqual([])
  })

  it("keeps every airport, code, distance and the circuit name", () => {
    const squash = (text: string) => text.replace(/[\s·]/g, "")
    for (const entry of FIXTURES) {
      for (const layout of locatorLayouts(entry.input)) {
        const circuit = layout.pins.find(pin => pin.kind === "circuit")!
        expect(squash(circuit.label!.lines.join(""))).toBe(
          squash(entry.circuitName)
        )
        const airports = layout.pins.filter(pin => pin.kind === "airport")
        airports.forEach((pin, index) => {
          const airport = entry.input.airports[index]!
          const text = squash(pin.label!.lines.join(""))
          expect(text).toContain(squash(airport.code ?? airport.name))
          if (pin.mergedCity) expect(text).toContain(squash(pin.mergedCity))
          for (const figure of airport.distance?.match(/\d+(\.\d+)?/g) ?? []) {
            expect(text).toContain(figure)
          }
        })
        for (const pin of layout.pins) {
          if (pin.kind === "city" && !pin.label) {
            expect(
              airports.some(airport => `city-${airport.mergedCity}` === pin.id)
            ).toBe(true)
          }
        }
      }
    }
  })

  it("has a committed basemap that covers every crop", () => {
    for (const entry of FIXTURES) {
      const basemap = locatorBasemap(entry.circuitName)
      expect(basemap, entry.circuitName).not.toBeNull()
      const file = path.join(process.cwd(), "public", basemap!.href)
      expect(existsSync(file), basemap!.href).toBe(true)
      for (const layout of locatorLayouts(entry.input)) {
        expect(
          basemapCovers(basemap!, layout.view),
          `${entry.circuitName} ${layout.variant.key}`
        ).toBe(true)
      }
    }
  })

  it("keeps basemap files small, with the two layers the map refers to", () => {
    for (const circuit of LOCATOR_CIRCUITS) {
      const file = path.join(
        process.cwd(),
        "public/maps/locators",
        `${slugify(circuit.name)}.svg`
      )
      expect(statSync(file).size, circuit.name).toBeLessThan(16 * 1024)
      const source = readFileSync(file, "utf8")
      expect(source).toContain('<path id="land"')
      expect(source).toContain('<path id="borders"')
      expect(source.match(/vector-effect="non-scaling-stroke"/g)).toHaveLength(
        2
      )
    }
  })
})

describe("AirportLocatorMap markup", () => {
  const suzuka = FIXTURES.find(
    entry =>
      entry.circuitName === "Suzuka International Racing Course" &&
      entry.source === "stored"
  )!
  const html = renderToStaticMarkup(
    createElement(AirportLocatorMap, {
      circuitName: suzuka.circuitName,
      latitude: suzuka.input.latitude,
      longitude: suzuka.input.longitude,
      airports: suzuka.rows
    })
  )

  it("draws pixel-sized strokes and fonts over the static basemap", () => {
    expect(html).toContain(
      "/maps/locators/suzuka-international-racing-course.svg#land"
    )
    expect(html).toContain('font-size="12"')
    expect(html).toContain('font-size="11"')
    const widths = [...html.matchAll(/stroke-width="([\d.]+)"/g)].map(match =>
      Number(match[1])
    )
    expect(Math.max(...widths)).toBeLessThanOrEqual(3)
  })

  it("switches layouts with a style block that needs no escaping", () => {
    const css = html.match(/<style>(.*?)<\/style>/)![1]!
    expect(css).not.toContain("&")
    for (const variant of LOCATOR_VARIANTS.slice(1)) {
      expect(css).toContain(`@container (min-width:${variant.minWidth}px)`)
      expect(css).toContain(`[data-variant=${variant.key}]{display:block}`)
    }
  })

  it("renders one layout per design width and one accessible name", () => {
    for (const variant of LOCATOR_VARIANTS) {
      expect(html).toContain(`data-variant="${variant.key}"`)
    }
    expect(
      html.match(
        /aria-label="Airports for Suzuka International Racing Course"/g
      )
    ).toHaveLength(1)
  })
})

describe("AirportLocatorMap without a basemap", () => {
  const html = renderToStaticMarkup(
    createElement(AirportLocatorMap, {
      circuitName: "A circuit without a basemap file",
      latitude: 29.1852,
      longitude: -81.0705,
      airports: [{ name: "Orlando", code: "MCO" }] as never
    })
  )

  it("refers to the static world outline instead of carrying it", () => {
    expect(html).toContain('href="/maps/world-outline.svg#land"')
    expect(html).toContain('href="/maps/world-outline.svg#borders"')
    // The inline outline was about 200 KB for each of five layouts.
    expect(html.length).toBeLessThan(40_000)
  })

  it("places the borders with the same projection as the circuit", () => {
    const matrix = html
      .match(/<use href="[^"]*#borders" transform="matrix\(([^)]*)\)"/)![1]!
      .split(" ")
      .map(Number)
    const [a, , , d, e, f] = matrix as [
      number,
      number,
      number,
      number,
      number,
      number
    ]
    // The circuit's own point lands on the origin of the drawing.
    expect(a * -81.0705 + e).toBeCloseTo(0, 6)
    expect(d * -29.1852 + f).toBeCloseTo(0, 6)
  })
})

describe("placeLocatorLabels", () => {
  const options = { width: 240, height: 150, fontSize: 10 }
  const pin = (id: string, x: number, y: number): LocatorLabelPin => ({
    id,
    x,
    y,
    r: 4,
    texts: [[id]]
  })

  it("keeps the DRS distance label off the Sachsenring pin", () => {
    const placed = placeLocatorLabels(
      [pin("Sachsenring", 100, 80), pin("DRS · 59 miles (95 km)", 118, 78)],
      options
    )
    expect(placed.every(label => label.fits)).toBe(true)
    const drs = placed[1]!
    expect(
      118 + drs.box.x + drs.box.w < 96 ||
        118 + drs.box.x > 104 ||
        78 + drs.box.y + drs.box.h < 76 ||
        78 + drs.box.y > 84
    ).toBe(true)
  })

  it("turns a label inward at the frame edge", () => {
    const [label] = placeLocatorLabels([pin("Marina Bay", 234, 75)], options)
    expect(label!.fits).toBe(true)
    expect(234 + label!.box.x + label!.box.w).toBeLessThanOrEqual(236)
  })

  it("uses a leader line when the places beside a pin are taken", () => {
    const crowd = [-18, 0, 18].flatMap(dx =>
      [-14, 0, 14].map(dy => pin(`${dx}/${dy}`, 120 + dx, 75 + dy))
    )
    const placed = placeLocatorLabels(
      crowd.map(item =>
        item.id === "0/0" ? item : { ...item, texts: [] as string[][] }
      ),
      options
    )
    expect(placed).toHaveLength(1)
    expect(placed[0]!.fits).toBe(true)
    expect(placed[0]!.leader).not.toBeNull()
  })

  it("reports a label that cannot fit but still draws it", () => {
    const [label] = placeLocatorLabels(
      [pin("A name far wider than this tiny frame", 20, 10)],
      { width: 40, height: 20, fontSize: 10 }
    )
    expect(label!.fits).toBe(false)
    expect(label!.lines).toEqual(["A name far wider than this tiny frame"])
  })
})

describe("airport and city labels", () => {
  it("keeps both names in a merged label", () => {
    expect(
      airportLabelTexts({
        code: "LEJ",
        name: "Leipzig/Halle Airport",
        city: "Leipzig",
        distance: "93 miles (150 km)"
      })[0]
    ).toEqual(["LEJ · Leipzig 93 miles (150 km)"])
  })

  it("merges Leipzig and Prague with their airports on the Sachsenring map", () => {
    const entry = FIXTURES.find(item => item.circuitName === "Sachsenring")!
    for (const variant of LOCATOR_VARIANTS) {
      const layout = layoutLocator(entry.input, variant)
      const merged = layout.pins.flatMap(item =>
        item.mergedCity ? [item.mergedCity] : []
      )
      expect(merged).toEqual(expect.arrayContaining(["Leipzig", "Prague"]))
    }
  })

  it("measures wider text for wider letters", () => {
    expect(labelTextWidth("WWW", 12)).toBeGreaterThan(labelTextWidth("iii", 12))
  })
})

describe("separatePins", () => {
  it("moves pins that start closer than 16 px apart", () => {
    const [left, right] = separatePins([
      { slug: "tempelhof", x: 100, y: 80 },
      { slug: "sachsenring", x: 105, y: 80 }
    ])
    expect(
      Math.hypot(right!.x - left!.x, right!.y - left!.y)
    ).toBeGreaterThanOrEqual(16)
  })
})

describe("europePinsOverlapOnWorld", () => {
  it("detects Tempelhof and Sachsenring on the world map", () => {
    const tempelhof = { longitude: 13.3889, latitude: 52.473 }
    const sachsenring = { longitude: 12.6889, latitude: 50.7917 }
    const onWorld = [tempelhof, sachsenring].map(point =>
      projectOnMap(WORLD_MAP, point.longitude, point.latitude)
    )
    expect(onWorld[0]).toBeTruthy()
    expect(onWorld[1]).toBeTruthy()
    expect(
      Math.hypot(onWorld[1]!.x - onWorld[0]!.x, onWorld[1]!.y - onWorld[0]!.y)
    ).toBeLessThan(16)
    expect(
      projectOnMap(EUROPE_MAP, sachsenring.longitude, sachsenring.latitude)
    ).toBeTruthy()
    expect(europePinsOverlapOnWorld([tempelhof, sachsenring])).toBe(true)
    expect(europePinsOverlapOnWorld([sachsenring])).toBe(false)
  })
})
