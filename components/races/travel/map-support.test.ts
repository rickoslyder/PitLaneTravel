import { readFileSync } from "node:fs"
import { join } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import {
  MapUnavailable,
  disableMapboxTelemetry,
  mapPinHtml,
  webglSupported,
  whenDisclosuresOpen,
  type DisclosureNode
} from "./map-support"

const docWith = (contexts: string[]) => ({
  createElement: () =>
    ({
      getContext: (kind: string) => (contexts.includes(kind) ? {} : null)
    }) as unknown as HTMLCanvasElement
})

describe("webglSupported", () => {
  it("is false with no document", () => {
    expect(webglSupported(undefined)).toBe(false)
  })

  it("is false when no WebGL context can be made", () => {
    expect(webglSupported(docWith([]))).toBe(false)
  })

  it("is true for webgl2 or webgl", () => {
    expect(webglSupported(docWith(["webgl2"]))).toBe(true)
    expect(webglSupported(docWith(["webgl"]))).toBe(true)
  })

  it("is false when the map library says the browser is unsupported", () => {
    expect(webglSupported(docWith(["webgl"]), () => false)).toBe(false)
  })

  it("is false, not an error, when asking throws", () => {
    const doc = {
      createElement: () => {
        throw new Error("blocked")
      }
    }
    expect(webglSupported(doc as never)).toBe(false)
  })
})

describe("map fallback", () => {
  it("renders a compact note that fills the map box", () => {
    const html = renderToStaticMarkup(createElement(MapUnavailable))
    expect(html).toContain("Map unavailable in this browser")
    // It fills its wrapper (the 16:9 box), so the note is never clipped.
    expect(html).toContain("size-full")
    expect(html).not.toContain("h-[400px]")
    expect(html).not.toContain("Something went wrong")
  })

  it("wraps only the map in its own boundary and checks WebGL first", () => {
    const source = readFileSync(
      join(process.cwd(), "components/races/travel/Map.tsx"),
      "utf8"
    )
    expect(source).toContain("<MapErrorBoundary>")
    expect(source.indexOf("webglSupported(")).toBeLessThan(
      source.indexOf("new mapboxgl.Map(")
    )
  })
})

type FakeNode = DisclosureNode & {
  open?: boolean
  fire: () => void
  listeners: number
}

/** A stand-in for a DOM node: `<details>` when `open` is given. */
function fakeNode(parent: DisclosureNode | null, open?: boolean): FakeNode {
  const handlers = new Set<() => void>()
  const node: FakeNode = {
    parentElement: parent,
    tagName: open === undefined ? "DIV" : "DETAILS",
    open,
    addEventListener: (_type, listener) => void handlers.add(listener),
    removeEventListener: (_type, listener) => void handlers.delete(listener),
    fire: () => [...handlers].forEach(listener => listener()),
    get listeners() {
      return handlers.size
    }
  }
  return node
}

describe("whenDisclosuresOpen", () => {
  it("starts at once when no disclosure is around the map", () => {
    const holder = fakeNode(fakeNode(null))
    let opened = 0
    whenDisclosuresOpen(holder, () => (opened += 1))
    expect(opened).toBe(1)
  })

  it("starts at once inside a disclosure that is already open", () => {
    const holder = fakeNode(fakeNode(null, true))
    let opened = 0
    whenDisclosuresOpen(holder, () => (opened += 1))
    expect(opened).toBe(1)
  })

  it("waits inside a closed disclosure and starts once, on open", () => {
    const details = fakeNode(null, false)
    const holder = fakeNode(fakeNode(details))
    let opened = 0
    whenDisclosuresOpen(holder, () => (opened += 1))
    expect(opened).toBe(0)

    // A toggle that leaves it closed (a repeat event) does nothing.
    details.fire()
    expect(opened).toBe(0)

    details.open = true
    details.fire()
    expect(opened).toBe(1)

    details.fire()
    expect(opened).toBe(1)
    expect(details.listeners).toBe(0)
  })

  it("waits for every closed disclosure around the map", () => {
    const outer = fakeNode(null, false)
    const inner = fakeNode(outer, false)
    const holder = fakeNode(inner)
    let opened = 0
    whenDisclosuresOpen(holder, () => (opened += 1))

    outer.open = true
    outer.fire()
    expect(opened).toBe(0)

    inner.open = true
    inner.fire()
    expect(opened).toBe(1)
  })

  it("drops its listeners when the map goes away before the click", () => {
    const details = fakeNode(null, false)
    const holder = fakeNode(details)
    let opened = 0
    const stop = whenDisclosuresOpen(holder, () => (opened += 1))
    expect(details.listeners).toBe(1)

    stop()
    expect(details.listeners).toBe(0)
    details.open = true
    details.fire()
    expect(opened).toBe(0)
  })

  it("does nothing without a node", () => {
    let opened = 0
    whenDisclosuresOpen(null, () => (opened += 1))
    expect(opened).toBe(1)
  })
})

describe("disableMapboxTelemetry", () => {
  it("empties the events endpoint that Mapbox GL reads for every post", () => {
    const config: { EVENTS_URL?: string | null } = {}
    Object.defineProperty(config, "EVENTS_URL", {
      configurable: true,
      get: () => "https://events.mapbox.com/events/v2"
    })
    expect(config.EVENTS_URL).toContain("events.mapbox.com")
    expect(disableMapboxTelemetry(config)).toBe(true)
    expect(config.EVENTS_URL).toBeNull()
  })

  it("reports failure, never throws, when the config cannot be changed", () => {
    const config = Object.freeze({ EVENTS_URL: "https://events.mapbox.com" })
    expect(disableMapboxTelemetry(config)).toBe(false)
  })
})

describe("travel map pins", () => {
  it("draws crisp line icons on ink or paper, with no emoji and no default blue", () => {
    for (const kind of ["circuit", "airport"] as const) {
      const html = mapPinHtml(kind)
      expect(html).toContain(`data-map-pin="${kind}"`)
      expect(html).toContain("<svg")
      expect(html).toContain('stroke="currentColor"')
      expect(html).not.toMatch(/#[0-9a-f]{3,6}\b/i)
      expect(html).not.toMatch(/3b82f6|blue-|e10600/i)
      expect(html).not.toMatch(/\p{Extended_Pictographic}/u)
    }
    expect(mapPinHtml("circuit")).toContain("bg-foreground")
    expect(mapPinHtml("airport")).toContain("bg-card")
  })
})

describe("travel map loading", () => {
  const read = (file: string) => readFileSync(join(process.cwd(), file), "utf8")

  it("keeps Mapbox GL out of everything a race page loads up front", () => {
    for (const file of [
      "components/races/travel/FlightSearch.tsx",
      "components/races/tabs/TravelTab.tsx",
      "components/races/RaceDetailsPage.tsx",
      "components/races/travel/lazy-travel-map.tsx"
    ]) {
      const source = read(file)
      expect(source, file).not.toMatch(/from ["']mapbox-gl/)
      expect(source, file).not.toMatch(/mapbox-gl\/dist/)
    }
    // The one import of the map is a dynamic one, behind the disclosure gate.
    const lazy = read("components/races/travel/lazy-travel-map.tsx")
    expect(lazy).toContain('import("./Map")')
    expect(lazy).toContain("whenDisclosuresOpen(")
    expect(lazy).toContain("{mounted ? <TravelMap")
    expect(read("components/races/travel/FlightSearch.tsx")).toContain(
      "<LazyTravelMap"
    )
  })

  it("turns Mapbox telemetry off before any map is made", () => {
    const source = read("components/races/travel/Map.tsx")
    expect(
      source.indexOf("disableMapboxTelemetry(mapboxgl.config)")
    ).toBeLessThan(source.indexOf("new mapboxgl.Map("))
    expect(source).toContain("performanceMetricsCollection: false")
    expect(source).toContain("collectResourceTiming: false")
    expect(source).not.toMatch(/3b82f6/i)
    expect(source).not.toMatch(/\p{Extended_Pictographic}/u)
  })
})
