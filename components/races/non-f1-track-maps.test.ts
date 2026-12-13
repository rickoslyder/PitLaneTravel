import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { TrackMap } from "@/components/races/track-map"
import { slugify } from "@/lib/series"

const BUCKET =
  "https://vsszkzazjhvlecyryzon.supabase.co/storage/v1/object/public/circuit_maps"

const rounds = (stem: string, series: string, years: number[], races = [""]) =>
  years.flatMap(year =>
    races.map(race => `${stem}-${year}${race}-${series}-${year}`)
  )
const BOTH = [2026, 2027]
const DOUBLE = ["-race-1", "-race-2"]

/**
 * Every non-Formula 1 race page whose stored diagram is a Formula 1 graphic:
 * series, circuit, stored file, race slugs. Le Mans has nothing stored.
 */
const PAGES: [string, string, string | null, string[]][] = [
  [
    "formula-e",
    "Shanghai International Circuit",
    "china",
    rounds("shanghai-e-prix", "formula-e", BOTH, DOUBLE)
  ],
  [
    "formula-e",
    "Autódromo Hermanos Rodríguez",
    "mexico",
    rounds("mexico-city-e-prix", "formula-e", BOTH)
  ],
  [
    "formula-e",
    "Miami International Autodrome",
    "miami",
    rounds("miami-e-prix", "formula-e", BOTH)
  ],
  [
    "formula-e",
    "Circuit de Monaco",
    "monaco",
    rounds("monaco-e-prix", "formula-e", BOTH, DOUBLE)
  ],
  [
    "formula-e",
    "Circuit Zandvoort",
    "netherlands",
    rounds("zandvoort-e-prix", "formula-e", [2027], DOUBLE)
  ],
  [
    "formula-e",
    "Jeddah Corniche Circuit",
    "saudi_arabia",
    rounds("jeddah-e-prix", "formula-e", BOTH, DOUBLE)
  ],
  [
    "formula-e",
    "Circuit of The Americas",
    "usa",
    rounds("austin-e-prix", "formula-e", [2027])
  ],
  [
    "indycar",
    "Circuit de Barcelona-Catalunya",
    "spain",
    rounds("grand-prix-of-barcelona", "indycar", [2027])
  ],
  [
    "motogp",
    "Red Bull Ring",
    "austria",
    rounds("grand-prix-of-austria", "motogp", BOTH)
  ],
  [
    "motogp",
    "Silverstone Circuit",
    "great_britain",
    rounds("grand-prix-of-great-britain", "motogp", BOTH)
  ],
  [
    "motogp",
    "Lusail International Circuit",
    "qatar",
    rounds("grand-prix-of-qatar", "motogp", BOTH)
  ],
  [
    "motogp",
    "Circuit de Barcelona-Catalunya",
    "spain",
    rounds("grand-prix-of-catalunya", "motogp", BOTH)
  ],
  [
    "motogp",
    "Circuit of The Americas",
    "usa",
    rounds("grand-prix-of-the-united-states", "motogp", BOTH)
  ],
  [
    "wec",
    "Bahrain International Circuit",
    "bahrain",
    rounds("bapco-energies-8-hours-of-bahrain", "wec", BOTH)
  ],
  [
    "wec",
    "Circuit de Spa-Francorchamps",
    "belgium",
    rounds("totalenergies-6-hours-of-spa-francorchamps", "wec", BOTH)
  ],
  [
    "wec",
    "Autódromo José Carlos Pace",
    "brazil",
    rounds("rolex-6-hours-of-sao-paulo", "wec", BOTH)
  ],
  [
    "wec",
    "Autodromo Enzo e Dino Ferrari",
    "emilia_romagna",
    rounds("6-hours-of-imola", "wec", BOTH)
  ],
  [
    "wec",
    "Silverstone Circuit",
    "great_britain",
    rounds("6-hours-of-silverstone", "wec", [2027])
  ],
  [
    "wec",
    "Lusail International Circuit",
    "qatar",
    rounds("qatar-1812km", "wec", BOTH)
  ],
  [
    "wec",
    "Circuit of The Americas",
    "usa",
    rounds("lone-star-le-mans", "wec", BOTH)
  ],
  [
    "wec",
    "Circuit de la Sarthe",
    null,
    rounds("24-hours-of-le-mans", "wec", [2027])
  ]
]

const CASES = PAGES.flatMap(([series, circuit, file, slugs]) =>
  slugs.map(slug => ({ slug, series, circuit, file }))
)

describe("non-Formula 1 race pages at shared circuits", () => {
  it("covers the 43 pages with a Formula 1 graphic stored, and Le Mans", () => {
    expect(CASES.filter(page => page.file)).toHaveLength(43)
    expect(new Set(CASES.map(page => page.slug)).size).toBe(44)
  })

  it.each(CASES)("$slug draws an unlabelled outline", page => {
    const html = renderToStaticMarkup(
      createElement(TrackMap, {
        trackMapUrl: page.file ? `${BUCKET}/${page.file}_circuit.png` : null,
        name: page.circuit,
        circuitName: page.circuit,
        seriesSlug: page.series
      })
    )
    const src = `/images/track-maps/${slugify(page.circuit)}.svg`

    expect(html).toContain(`src="${src}"`)
    expect(html).toContain("data-track-map-credit")
    expect(html).not.toMatch(/circuit_maps|formula1\.com|DRS|SPEED TRAP/i)
    const svg = readFileSync(path.join(process.cwd(), "public", src), "utf8")
    expect(svg).toContain("<path")
    expect(svg).not.toMatch(/DRS|SPEED TRAP|<text|<image/i)
  })
})
