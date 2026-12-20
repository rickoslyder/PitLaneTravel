import { existsSync, readdirSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { GrandstandCard } from "@/components/grandstands/grandstand-card"
import { GrandstandDiagramFigure } from "@/components/maps/grandstand-diagram"
import {
  GRANDSTAND_DIAGRAMS,
  grandstandDiagram,
  grandstandDiagramSrc
} from "@/data/grandstand-diagrams"
import seeds from "@/data/seeds/grandstands.json"
import type { SelectGrandstand } from "@/db/schema/grandstands-schema"
import { slugify } from "@/lib/series"

const LUSAIL = "lusail-international-circuit"
const BAHRAIN = "bahrain-international-circuit"
const MADRING = "madring"
const directory = path.join(process.cwd(), "public/images/grandstand-diagrams")

const entries = Object.entries(GRANDSTAND_DIAGRAMS).flatMap(
  ([circuit, stands]) =>
    Object.entries(stands).map(([stand, diagram]) => ({
      circuit,
      stand,
      diagram
    }))
)
const stems = [...new Set(entries.map(entry => entry.diagram.stem))]

const map = (circuit: string, stand: string, see: string) =>
  `Map of ${circuit}, north up, with the ${stand} marked and the part of the track it overlooks highlighted. ${see}`

const madringMap = (stand: string, see: string) =>
  `Map of Madring, north up, with ${stand} marked and the part of the track it overlooks highlighted. ${see}`

const madringUnplacedMap = (stand: string, see: string) =>
  `Map of Madring, north up, showing the circuit outline for ${stand}. Official 2027 map position is not placed yet. ${see}`

/** Caption and alt text as supplied with the drawings. */
const EXPECTED: Record<string, [string, string]> = {
  "lusail-main-grandstand": [
    "Where the Main Grandstand sits and what you'll see",
    map(
      "Lusail International Circuit",
      "Main Grandstand",
      "The main straight, the pit garages, the starting grid and grid ceremony, and pit stops. Some seats also see the podium."
    )
  ],
  "lusail-north-grandstand": [
    "Where the North Grandstand sits and what you'll see",
    map(
      "Lusail International Circuit",
      "North Grandstand",
      "The main straight and pit lane, next to the Main Grandstand: the grid lining up, cars leaving the pit lane, and the start as the field launches towards Turn 1."
    )
  ],
  "lusail-t16-grandstand": [
    "Where the T16 Grandstand sits and what you'll see",
    map(
      "Lusail International Circuit",
      "T16 Grandstand",
      "Turn 16, the final corner: braking, late overtakes and the run onto the main straight."
    )
  ],
  "lusail-t2-grandstand": [
    "Where the T2 Grandstand sits and what you'll see",
    map(
      "Lusail International Circuit",
      "T2 Grandstand",
      "The fast change of direction from Turn 1 into Turn 2, on the inside of Turn 2. Depending on your seat, cars approaching from Turn 1 or powering out towards Turn 3."
    )
  ],
  "lusail-hill": [
    "Where the Lusail Hill sits and what you'll see",
    map(
      "Lusail International Circuit",
      "Lusail Hill (general admission)",
      "Turn 1 from a raised general-admission viewing area at the end of the corner."
    )
  ],
  "bahrain-turn-1-grandstand": [
    "Where the Turn 1 Grandstand sits and what you'll see",
    map(
      "Bahrain International Circuit",
      "Turn 1 Grandstand",
      "Turn 1, the 'Michael Schumacher' corner, at the end of the main straight."
    )
  ],
  "bahrain-beyon-grandstand": [
    "Where the Beyon Grandstand sits and what you'll see",
    map(
      "Bahrain International Circuit",
      "Beyon Grandstand",
      "The inner parts of the track, plus the support-race pit lane."
    )
  ],
  "bahrain-main-grandstand": [
    "Where the Main Grandstand sits and what you'll see",
    map(
      "Bahrain International Circuit",
      "Main Grandstand",
      "The start and finish line, the F1 pit lane and the main straight."
    )
  ],
  "bahrain-university-grandstand": [
    "Where the University Grandstand sits and what you'll see",
    map(
      "Bahrain International Circuit",
      "University Grandstand",
      "Turns 2 and 3, and the straight heading into Turn 4."
    )
  ],
  "bahrain-victory-grandstand-merged": [
    "Where the Victory Grandstand sits and what you'll see",
    "Map of Bahrain International Circuit, north up, with the Victory Grandstand marked and the part of the track it overlooks highlighted. The final two turns before the run to the finish."
  ],
  "madring-straight-1a-1b-1c": [
    "Where Straight 1A, 1B and 1C sits and what you'll see",
    madringMap(
      "Straight 1A, 1B and 1C",
      "The starting grid, main straight and pit lane, with final-turn views from 1A and podium views from 1C."
    )
  ],
  "madring-straight-3": [
    "Where Straight 3 (Zone C) sits and what you'll see",
    madringMap(
      "Straight 3 (Zone C)",
      "Exit of Turn 3 onto the circuit's longest straight (over 800 m, about 0.5 miles), with views of the pit lane exit."
    )
  ],
  "madring-turn-4a": [
    "Where Turn 4A — Turns 4 and 5 sits and what you'll see",
    madringMap(
      "Turn 4A — Turns 4 and 5",
      "Turns 4 and 5, the first chicane and a heavy-braking overtaking zone at the end of the long straight."
    )
  ],
  "madring-turn-10": [
    "Where Turn 10 — Las Cárcavas sits and what you'll see",
    madringMap(
      "Turn 10 — Las Cárcavas",
      "The climb to Las Cárcavas, one of the highest points of the lap, with an 8% uphill gradient before a blind corner."
    )
  ],
  "madring-monumental-12a-12b": [
    "Where Monumental 12A and 12B sits and what you'll see",
    madringMap(
      "Monumental 12A and 12B",
      "Entrance to and outside of La Monumental (Turn 12), the 550 m (0.3 miles) corner banked at 24%."
    )
  ],
  "madring-monumental-12c": [
    "Where Monumental 12C sits and what you'll see",
    madringMap(
      "Monumental 12C",
      "The exit of La Monumental (Turn 12) as cars run off the 24% banking towards the Turn 13 braking zone."
    )
  ],
  "madring-straight-13a": [
    "Where Straight 13A (Zone E) sits and what you'll see",
    madringMap(
      "Straight 13A (Zone E)",
      "The heavy braking zone into Turn 13, an overtaking spot before the Valdebebas S-curves."
    )
  ],
  "madring-straight-14a-14b-15": [
    "Where Straight 14A, Turn 14B and Turn 15 sits and what you'll see",
    madringMap(
      "Straight 14A, Turn 14B and Turn 15",
      "The Valdebebas S-curves (Las Enlazadas), a fast sequence of linked corners through Turns 14 and 15."
    )
  ],
  "madring-silver-6-7-8": [
    "Where Silver 6, 7 & 8 sits and what you'll see",
    madringUnplacedMap(
      "Silver 6, 7 & 8",
      "Technical mid-lap section around Turns 6 to 11. Official 2027 ticket pages sell Turn 10 in Zone E and do not map the 2026 Silver 6, 7 and 8 names yet."
    )
  ],
  "madring-pelouse": [
    "Where Pelouse (Zone E) sits and what you'll see",
    madringUnplacedMap(
      "Pelouse (Zone E)",
      "Unreserved open green viewing areas in Zone E, with surface and visibility upgrades announced for 2027."
    )
  ]
}

describe("grandstand diagrams", () => {
  it("covers five Lusail, five Bahrain and ten Madring drawings", () => {
    expect(stems.sort()).toEqual(Object.keys(EXPECTED).sort())
    expect(Object.keys(GRANDSTAND_DIAGRAMS).sort()).toEqual([
      BAHRAIN,
      LUSAIL,
      MADRING
    ])
  })

  it("uses the supplied captions and alt text", () => {
    for (const { diagram } of entries) {
      expect([diagram.caption, diagram.alt]).toEqual(EXPECTED[diagram.stem])
    }
  })

  it("matches every key to a stand card", () => {
    const circuitNames: Record<string, string> = {
      [LUSAIL]: "Lusail International Circuit",
      [BAHRAIN]: "Bahrain International Circuit",
      [MADRING]: "Madring"
    }
    for (const { circuit, stand } of entries) {
      const name = circuitNames[circuit]!
      const cards = (
        seeds.circuits as unknown as Record<
          string,
          { name: string; slug?: string }[]
        >
      )[name]
      expect(cards.map(card => card.slug ?? slugify(card.name))).toContain(
        stand
      )
    }
  })

  it("has every file in both sizes, themes and formats", () => {
    const expected = stems.flatMap(stem =>
      (["desktop", "mobile"] as const).flatMap(size =>
        (["light", "dark"] as const).flatMap(theme =>
          (["svg", "webp"] as const).map(extension =>
            grandstandDiagramSrc(stem, size, theme, extension)
          )
        )
      )
    )
    for (const src of expected) {
      expect(existsSync(path.join(process.cwd(), "public", src)), src).toBe(
        true
      )
    }
    const files = readdirSync(directory)
    expect(files).toHaveLength(expected.length)
    for (const file of files) {
      expect(file).not.toMatch(/victory-grandstand-[12]/)
    }
  })

  it("gives both Victory cards the one Victory drawing", () => {
    expect(grandstandDiagram(BAHRAIN, "victory-grandstand-1")).toBe(
      grandstandDiagram(BAHRAIN, "victory-grandstand-2")
    )
    expect(grandstandDiagram(LUSAIL, "t3-grandstand-turn-3")).toBeNull()
    expect(grandstandDiagram(MADRING, "main-grandstand")).toBeNull()
    expect(
      grandstandDiagram(MADRING, "turn-10-las-carcavas-zone-e")?.stem
    ).toBe("madring-turn-10")
    expect(grandstandDiagram(MADRING, "pelouse-zone-e")?.stem).toBe(
      "madring-pelouse"
    )
  })

  it("renders sized, lazy, themed images with the map credit", () => {
    const diagram = grandstandDiagram(LUSAIL, "t2-grandstand-turn-2")!
    const html = renderToStaticMarkup(
      createElement(GrandstandDiagramFigure, { diagram })
    )
    expect(html).toContain("Where it sits")
    expect(html).toContain("block dark:hidden")
    expect(html).toContain("hidden dark:block")
    expect(html).toContain('media="(min-width: 768px)"')
    for (const theme of ["light", "dark"]) {
      expect(html).toContain(
        `lusail-t2-grandstand-1600x900-${theme}.webp" width="1600" height="900"`
      )
      expect(html).toContain(
        `lusail-t2-grandstand-960x1200-${theme}.webp" width="960" height="1200"`
      )
    }
    expect(html.match(/loading="lazy"/g)).toHaveLength(2)
    expect(html).toContain("attribution block")
    expect(html).toMatch(
      /Map data © OpenStreetMap contributors, <a href="https:\/\/www\.openstreetmap\.org\/copyright"[^>]*>ODbL<\/a>/
    )
  })

  it("appears on a grandstand card only when one is given", () => {
    const stand = {
      slug: "main-grandstand",
      name: "Main Grandstand",
      viewsOf: [],
      pros: [],
      cons: [],
      bestFor: null
    } as unknown as SelectGrandstand
    const render = (diagram: ReturnType<typeof grandstandDiagram>) =>
      renderToStaticMarkup(
        createElement(GrandstandCard, { grandstand: stand, diagram })
      )
    expect(render(grandstandDiagram(BAHRAIN, stand.slug))).toContain(
      'data-grandstand-diagram="bahrain-main-grandstand"'
    )
    expect(render(null)).not.toContain("data-grandstand-diagram")
  })
})
