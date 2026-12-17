import { readFileSync } from "node:fs"
import { join } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { MapUnavailable, webglSupported } from "./map-support"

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
