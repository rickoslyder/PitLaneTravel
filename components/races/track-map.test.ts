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

const root = process.cwd()

const FACTS_CIRCUITS: Array<{
  slug: string
  name: string
  series: string
}> = [
  {
    slug: "excel-london-circuit",
    name: "ExCeL London Circuit",
    series: "formula-e"
  },
  {
    slug: "sanya-street-circuit-haitang-bay-circuit",
    name: "Sanya Street Circuit (Haitang Bay Circuit)",
    series: "formula-e"
  },
  {
    slug: "streets-of-arlington",
    name: "Streets of Arlington",
    series: "indycar"
  },
  {
    slug: "streets-of-long-beach",
    name: "Streets of Long Beach",
    series: "indycar"
  },
  { slug: "streets-of-markham", name: "Streets of Markham", series: "indycar" },
  {
    slug: "streets-of-washington-temporary-circuit-around-the-national-mall",
    name: "Streets of Washington (temporary circuit around the National Mall)",
    series: "indycar"
  },
  {
    slug: "tempelhof-airport-street-circuit",
    name: "Tempelhof Airport Street Circuit",
    series: "formula-e"
  },
  {
    slug: "tokyo-street-circuit",
    name: "Tokyo Street Circuit",
    series: "formula-e"
  },
  {
    slug: "autodromo-oscar-y-juan-galvez",
    name: "Autódromo Oscar y Juan Gálvez",
    series: "motogp"
  }
]

describe("TrackMap", () => {
  it("renders a facts card with a reason when the circuit has no drawing", () => {
    const html = renderToStaticMarkup(
      createElement(TrackMap, {
        name: "Sanya Street Circuit (Haitang Bay Circuit)",
        circuitName: "Sanya Street Circuit (Haitang Bay Circuit)",
        seriesSlug: "formula-e"
      })
    )

    expect(html).toContain("data-track-map-facts")
    expect(html).toContain("Street circuit")
    expect(html).toContain("The key facts are below.")
    expect(html).not.toContain("data-track-map-credit")
    expect(html).not.toContain("data-track-map-art")
  })

  it("serves the stored Formula 1 diagram through next/image, lazy, inside the 16:9 frame", () => {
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
    expect(html).not.toContain("data-track-map-facts")
  })

  it("serves the licensed Kansas Speedway oval, never a facts card", () => {
    const local = trackMapForSlug("kansas-speedway")
    expect(local).toBeTruthy()
    const html = renderToStaticMarkup(
      createElement(TrackMap, {
        name: "Kansas Speedway",
        circuitName: "Kansas Speedway",
        seriesSlug: "indycar"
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
          circuitName: circuit.name,
          seriesSlug: circuit.series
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

describe("TrackMap by series", () => {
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

  it("draws the licensed outline when nothing is stored, in every series", () => {
    const circuitName = "Circuit de la Sarthe"
    expect(
      raceTrackMap({ seriesSlug: "wec", circuitName, storedUrl: null })
    ).toMatchObject({
      kind: "licensed",
      map: { slug: "circuit-de-la-sarthe" }
    })
    expect(
      raceTrackMap({
        seriesSlug: "f1",
        circuitName: "Circuit de Monaco",
        storedUrl: null
      })
    ).toMatchObject({ kind: "licensed", map: { slug: "circuit-de-monaco" } })
    expect(
      raceTrackMap({ seriesSlug: null, circuitName, storedUrl: null })
    ).toBeNull()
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

  it("draws the licensed outline on a Formula 1 page with no stored diagram", () => {
    const html = renderToStaticMarkup(
      createElement(TrackMap, {
        name: "Circuit de Monaco",
        circuitName: "Circuit de Monaco",
        seriesSlug: "f1"
      })
    )

    expect(html).toContain("/images/track-maps/circuit-de-monaco.svg")
    expect(html).toContain("data-track-map-credit")
    expect(html).not.toContain("data-track-map-facts")
    expect(html).not.toMatch(/circuit_maps|formula1\.com/)
  })
})
