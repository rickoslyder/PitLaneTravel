import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import ImageCreditsPage from "@/app/(marketing)/image-credits/page"
import { CircuitSeatingMap } from "@/components/maps/circuit-seating-map"
import { TrackMap } from "@/components/races/track-map"
import {
  PREVIOUS_OFFICIAL_MAP_SLUGS,
  TRACK_MAPS,
  trackMapForSlug
} from "@/data/track-maps"
import { slugify } from "@/lib/series"

const root = process.cwd()
const OFFICIAL =
  "https://vsszkzazjhvlecyryzon.supabase.co/storage/v1/object/public/circuit_maps/abu_dhabi_circuit.png"

function renderedSources(html: string): string[] {
  return [...html.matchAll(/\bsrc="([^"]+)"/g)].map(match =>
    decodeURIComponent(match[1])
  )
}

describe("track map catalogue", () => {
  it("gives every map a file and a complete credit", () => {
    expect(TRACK_MAPS.length).toBeGreaterThan(0)
    const slugs = TRACK_MAPS.map(map => map.slug)
    expect(new Set(slugs).size).toBe(slugs.length)

    for (const map of TRACK_MAPS) {
      expect(map.slug).toBe(slugify(map.name))
      expect(map.src).toBe(`/images/track-maps/${map.slug}.svg`)
      expect(existsSync(path.join(root, "public", map.src))).toBe(true)
      expect(map.author.trim().length).toBeGreaterThan(0)
      expect(map.licence.trim().length).toBeGreaterThan(0)
      expect(map.licenceUrl).toMatch(/^https:\/\//)
      expect(map.sourceUrl).toMatch(/^https:\/\//)
      expect(map.note.trim().length).toBeGreaterThan(0)
      expect(map.usedOn.length).toBeGreaterThan(0)
      const svg = readFileSync(path.join(root, "public", map.src), "utf8")
      expect(svg).toContain("<svg")
      expect(svg.toLowerCase()).not.toContain("formula1.com")
      expect(svg).not.toContain("circuit_maps")
      if (map.source === "openstreetmap") {
        expect(map.author).toBe("OpenStreetMap contributors")
        expect(map.licence).toBe("ODbL")
        expect(map.licenceUrl).toBe(
          "https://opendatacommons.org/licenses/odbl/"
        )
      }
    }
  })

  it("links a grandstand guide only for a circuit that has one", () => {
    const seeds = JSON.parse(
      readFileSync(path.join(root, "data/seeds/grandstands.json"), "utf8")
    ) as { circuits: Record<string, unknown> }
    const withGuide = new Set(Object.keys(seeds.circuits).map(slugify))
    const guides = TRACK_MAPS.flatMap(map =>
      map.usedOn.filter(use => use.href.endsWith("/grandstands"))
    )
    expect(guides.length).toBeGreaterThan(0)
    for (const map of TRACK_MAPS) {
      for (const use of map.usedOn) {
        const slug = /^\/circuits\/([^/]+)\/grandstands$/.exec(use.href)?.[1]
        if (!slug) continue
        expect(withGuide.has(slug), `${map.slug} links ${use.href}`).toBe(
          true
        )
      }
    }
  })

  it("keeps a licensed map for every circuit that previously showed one", () => {
    expect(PREVIOUS_OFFICIAL_MAP_SLUGS).toHaveLength(24)
    for (const slug of PREVIOUS_OFFICIAL_MAP_SLUGS) {
      const map = trackMapForSlug(slug)
      expect(map, slug).toBeTruthy()
      const html = renderToStaticMarkup(
        createElement(TrackMap, {
          name: map!.name,
          circuitName: map!.name,
          seriesSlug: "motogp"
        })
      )
      expect(html, slug).toContain(map!.src)
      expect(html, slug).toContain("Map data ©")
      expect(html, slug).toContain("https://www.openstreetmap.org/copyright")
      expect(html, slug).toContain('class="attribution"')
      const sources = renderedSources(html)
      expect(
        sources.some(src => src.includes(map!.src)),
        slug
      ).toBe(true)
      expect(sources.join(" "), slug).not.toMatch(/circuit_maps|formula1\.com/)
    }
  })

  it("does not paint an official graphic when a circuit has no local map", () => {
    const html = renderToStaticMarkup(
      createElement(TrackMap, {
        name: "Nowhere Circuit",
        circuitName: "Nowhere Circuit",
        seriesSlug: "motogp"
      })
    )
    expect(html).toContain("data-track-map-facts")
    expect(html).not.toContain("data-track-map-art")
    expect(renderedSources(html).join(" ")).not.toMatch(
      /circuit_maps|formula1\.com/
    )

    const grandstand = renderToStaticMarkup(
      createElement(CircuitSeatingMap, {
        circuitName: "Nowhere Circuit",
        circuitSlug: "nowhere-circuit",
        map: null,
        trackMapUrl: OFFICIAL,
        grandstands: []
      })
    )
    expect(grandstand).toContain('data-circuit-map="placeholder"')
    expect(renderedSources(grandstand).join(" ")).not.toMatch(
      /circuit_maps|formula1\.com/
    )
  })
})

describe("image credits track maps", () => {
  it("lists each track map and the OpenStreetMap copyright link", () => {
    const html = renderToStaticMarkup(createElement(ImageCreditsPage))
    expect(html).toContain("Track maps")
    expect(html).toContain('id="track-maps"')
    expect(html).toContain("data-track-map-credits")
    expect(html).toContain("https://www.openstreetmap.org/copyright")
    expect(html).toContain("OpenStreetMap contributors")
    for (const map of TRACK_MAPS) {
      expect(html).toContain(map.name)
      expect(html).toContain(map.src)
      expect(html).toContain(map.licence)
    }
    expect(html).not.toMatch(/circuit_maps|formula1\.com/)
  })
})
