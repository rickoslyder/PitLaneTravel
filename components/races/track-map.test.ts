import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { TrackMap } from "@/components/races/track-map"
import { PREVIOUS_OFFICIAL_MAP_SLUGS, trackMapForSlug } from "@/data/track-maps"
import { isFormula1Diagram, raceTrackMap } from "@/lib/race-track-map"
import { slugify } from "@/lib/series"

const ABU_DHABI_MAP =
  "https://vsszkzazjhvlecyryzon.supabase.co/storage/v1/object/public/circuit_maps/abu_dhabi_circuit.png"

describe("TrackMap", () => {
  it("renders nothing without a map url", () => {
    expect(
      renderToStaticMarkup(
        createElement(TrackMap, {
          trackMapUrl: null,
          name: "Yas Marina",
          seriesSlug: "f1"
        })
      )
    ).toBe("")
  })

  it("serves the circuit map through next/image, lazy, inside the 16:9 frame", () => {
    const html = renderToStaticMarkup(
      createElement(TrackMap, {
        trackMapUrl: ABU_DHABI_MAP,
        name: "Yas Marina Circuit",
        circuitName: "Yas Marina Circuit",
        seriesSlug: "f1"
      })
    )

    expect(html).toContain("aspect-[16/9]")
    expect(html).toContain('alt="Yas Marina Circuit track map"')
    expect(html).toContain("data-nimg")
    expect(html).toContain('loading="lazy"')
    expect(html.toLowerCase()).not.toContain("fetchpriority")
    expect(html).not.toContain('priority="true"')
    expect(html).not.toMatch(
      /<img[^>]*src="https:\/\/vsszkzazjhvlecyryzon\.supabase\.co/
    )
    expect(html).toContain(encodeURIComponent(ABU_DHABI_MAP))
  })
})

const NON_F1_SERIES = ["indycar", "motogp", "wec", "formula-e"]
const BUCKET =
  "https://vsszkzazjhvlecyryzon.supabase.co/storage/v1/object/public/circuit_maps"

/** Shared venues whose stored diagram is the Formula 1 graphic. */
const SHARED_VENUES = [
  "Autodromo Enzo e Dino Ferrari",
  "Autódromo Hermanos Rodríguez",
  "Autódromo José Carlos Pace",
  "Bahrain International Circuit",
  "Circuit de Barcelona-Catalunya",
  "Circuit de Monaco",
  "Circuit de Spa-Francorchamps",
  "Circuit of The Americas",
  "Circuit Zandvoort",
  "Jeddah Corniche Circuit",
  "Lusail International Circuit",
  "Miami International Autodrome",
  "Red Bull Ring",
  "Shanghai International Circuit",
  "Silverstone Circuit"
]

describe("TrackMap outside Formula 1", () => {
  it("draws a licensed outline with a credit and no DRS text at every shared venue", () => {
    const circuits = new Set([
      ...SHARED_VENUES,
      ...PREVIOUS_OFFICIAL_MAP_SLUGS.map(slug => trackMapForSlug(slug)!.name)
    ])
    for (const circuitName of circuits) {
      for (const seriesSlug of NON_F1_SERIES) {
        const html = renderToStaticMarkup(
          createElement(TrackMap, {
            trackMapUrl: `${BUCKET}/example_circuit.png`,
            name: circuitName,
            circuitName,
            seriesSlug
          })
        )
        const src = `/images/track-maps/${slugify(circuitName)}.svg`
        expect(html, circuitName).toContain(src)
        expect(html, circuitName).toContain("OpenStreetMap contributors")
        expect(html, circuitName).not.toMatch(/DRS|circuit_maps|formula1\.com/i)
        const svg = readFileSync(
          path.join(process.cwd(), "public", src),
          "utf8"
        )
        expect(svg, circuitName).toContain("<path")
        expect(svg, circuitName).not.toMatch(/DRS|<text|<image/i)
      }
    }
  })

  it("never serves a Formula 1 graphic, even for a circuit with no outline", () => {
    for (const storedUrl of [
      `${BUCKET}/nowhere_circuit.png`,
      "https://media.formula1.com/image/upload/nowhere.png"
    ]) {
      expect(isFormula1Diagram(storedUrl)).toBe(true)
      expect(
        raceTrackMap({
          seriesSlug: "motogp",
          circuitName: "Nowhere Circuit",
          storedUrl
        })
      ).toBeNull()
    }
  })

  it("draws the licensed outline when nothing is stored, outside Formula 1", () => {
    const circuitName = "Circuit de la Sarthe"
    expect(
      raceTrackMap({ seriesSlug: "wec", circuitName, storedUrl: null })
    ).toMatchObject({
      kind: "licensed",
      map: { slug: "circuit-de-la-sarthe" }
    })
    for (const seriesSlug of ["f1", null]) {
      expect(
        raceTrackMap({ seriesSlug, circuitName, storedUrl: null })
      ).toBeNull()
    }
    expect(
      trackMapForSlug("circuit-de-la-sarthe")!.usedOn.map(use => use.href)
    ).toContain("/races/24-hours-of-le-mans-2027-wec-2027")
  })

  it("keeps the stored diagram on Formula 1 pages", () => {
    const storedUrl = `${BUCKET}/spain_circuit.png`
    expect(
      raceTrackMap({
        seriesSlug: "f1",
        circuitName: "Circuit de Barcelona-Catalunya",
        storedUrl
      })
    ).toEqual({ kind: "stored", src: storedUrl })
  })
})
