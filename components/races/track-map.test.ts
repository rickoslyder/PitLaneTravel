import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { TrackMap } from "@/components/races/track-map"
import { trackMapForSlug } from "@/data/track-maps"

const root = process.cwd()

const FACTS_CIRCUITS: Array<{ slug: string; name: string }> = [
  { slug: "excel-london-circuit", name: "ExCeL London Circuit" },
  {
    slug: "sanya-street-circuit-haitang-bay-circuit",
    name: "Sanya Street Circuit (Haitang Bay Circuit)"
  },
  { slug: "streets-of-arlington", name: "Streets of Arlington" },
  { slug: "streets-of-long-beach", name: "Streets of Long Beach" },
  { slug: "streets-of-markham", name: "Streets of Markham" },
  {
    slug: "streets-of-washington-temporary-circuit-around-the-national-mall",
    name: "Streets of Washington (temporary circuit around the National Mall)"
  },
  {
    slug: "tempelhof-airport-street-circuit",
    name: "Tempelhof Airport Street Circuit"
  },
  { slug: "tokyo-street-circuit", name: "Tokyo Street Circuit" },
  {
    slug: "autodromo-oscar-y-juan-galvez",
    name: "Autódromo Oscar y Juan Gálvez"
  }
]

describe("TrackMap", () => {
  it("renders a facts card with a reason when the circuit has no drawing", () => {
    const html = renderToStaticMarkup(
      createElement(TrackMap, {
        name: "Sanya Street Circuit (Haitang Bay Circuit)",
        circuitName: "Sanya Street Circuit (Haitang Bay Circuit)"
      })
    )

    expect(html).toContain("data-track-map-facts")
    expect(html).toContain("Street circuit")
    expect(html).toContain("no tagged race route")
    expect(html).not.toContain("data-track-map-credit")
    expect(html).not.toContain("data-track-map-art")
  })

  it("serves the licensed drawing, lazy, inside the 16:9 frame", () => {
    const local = trackMapForSlug("yas-marina-circuit")
    expect(local).toBeTruthy()
    const html = renderToStaticMarkup(
      createElement(TrackMap, {
        circuitName: "Yas Marina Circuit",
        name: "Yas Marina Circuit"
      })
    )

    expect(html).toContain("aspect-[16/9]")
    expect(html).toContain('alt="Yas Marina Circuit track map"')
    expect(html).toContain('loading="lazy"')
    expect(html.toLowerCase()).not.toContain("fetchpriority")
    expect(html).not.toContain('priority="true"')
    expect(html).toContain(local!.src)
    expect(html).toContain("https://www.openstreetmap.org/copyright")
    expect(html).toContain('class="attribution"')
    expect(html).not.toContain("data-track-map-facts")
    expect(html).not.toContain("circuit_maps")
    expect(html).not.toContain("formula1.com")
  })

  it("serves the licensed Kansas Speedway oval, never a facts card", () => {
    const local = trackMapForSlug("kansas-speedway")
    expect(local).toBeTruthy()
    const html = renderToStaticMarkup(
      createElement(TrackMap, {
        name: "Kansas Speedway",
        circuitName: "Kansas Speedway"
      })
    )

    expect(html).toContain(local!.src)
    expect(html).toContain("data-track-map-credit")
    expect(html).not.toContain("data-track-map-facts")
  })

  it("gives every gap circuit a facts card, never an official graphic", () => {
    for (const circuit of FACTS_CIRCUITS) {
      const local = trackMapForSlug(circuit.slug)
      expect(local, circuit.slug).toBeNull()
      const html = renderToStaticMarkup(
        createElement(TrackMap, {
          name: circuit.name,
          circuitName: circuit.name
        })
      )
      expect(html, circuit.slug).toContain("data-track-map-facts")
      expect(html, circuit.slug).not.toContain("data-track-map-art")
      expect(html, circuit.slug).not.toContain("circuit_maps")
      expect(html, circuit.slug).not.toContain("formula1.com")
    }
  })

  it("stops serialising the legacy official map url to the page", () => {
    const racePage = readFileSync(
      path.join(root, "app/races/[id]/page.tsx"),
      "utf8"
    )
    const tripPage = readFileSync(
      path.join(root, "app/trips/[id]/page.tsx"),
      "utf8"
    )

    expect(racePage).toMatch(/track_map_url:\s*null/)
    expect(tripPage).toMatch(/track_map_url:\s*null/)
    expect(racePage).not.toMatch(/track_map_url:\s*circuitData\.trackMapUrl/)
    expect(tripPage).not.toMatch(
      /track_map_url:\s*circuitResult\.data\.trackMapUrl/
    )
  })
})
