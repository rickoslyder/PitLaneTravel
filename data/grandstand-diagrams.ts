/**
 * Where-it-sits diagrams for grandstand cards: our own drawings on
 * OpenStreetMap outlines.
 *
 * Files live in public/images/grandstand-diagrams as
 * <stem>-<size>-<theme>.<svg|webp>. Stands are keyed by circuit slug, then by
 * the stand's own slug (made from the name on its card).
 */

export type GrandstandDiagram = {
  stem: string
  caption: string
  alt: string
  /** What the stand looks onto, shown as text beside the drawing. */
  see: string
}

export const GRANDSTAND_DIAGRAM_SIZES = {
  desktop: { name: "1600x900", width: 1600, height: 900 },
  mobile: { name: "960x1200", width: 960, height: 1200 }
} as const

export function grandstandDiagramSrc(
  stem: string,
  size: keyof typeof GRANDSTAND_DIAGRAM_SIZES,
  theme: "light" | "dark",
  extension: "svg" | "webp" = "webp"
): string {
  return `/images/grandstand-diagrams/${stem}-${GRANDSTAND_DIAGRAM_SIZES[size].name}-${theme}.${extension}`
}

/** `marked` is the stand as the alt text names it. */
function diagram(
  circuit: string,
  stem: string,
  stand: string,
  see: string,
  marked: string = stand
): GrandstandDiagram {
  return {
    stem,
    caption: `Where the ${stand} sits and what you'll see`,
    alt: `Map of ${circuit}, north up, with the ${marked} marked and the part of the track it overlooks highlighted. ${see}`,
    see
  }
}

/** Placed stand whose name reads naturally without a leading "the". */
function namedStandDiagram(
  circuit: string,
  stem: string,
  stand: string,
  see: string
): GrandstandDiagram {
  return {
    stem,
    caption: `Where ${stand} sits and what you'll see`,
    alt: `Map of ${circuit}, north up, with ${stand} marked and the part of the track it overlooks highlighted. ${see}`,
    see
  }
}

const LUSAIL = "Lusail International Circuit"
const BAHRAIN = "Bahrain International Circuit"
const MADRING = "Madring"

/** Where-it-sits diagram for a stand whose official 2027 map position is not placed yet. */
function unplacedDiagram(
  circuit: string,
  stem: string,
  stand: string,
  see: string
): GrandstandDiagram {
  return {
    stem,
    caption: `Where ${stand} sits and what you'll see`,
    alt: `Map of ${circuit}, north up, showing the circuit outline for ${stand}. Official 2027 map position is not placed yet. ${see}`,
    see
  }
}

// The official ticket map shows one Victory Grandstand, so both Victory
// cards share its drawing.
const BAHRAIN_VICTORY = diagram(
  BAHRAIN,
  "bahrain-victory-grandstand-merged",
  "Victory Grandstand",
  "The final two turns before the run to the finish."
)

export const GRANDSTAND_DIAGRAMS: Readonly<
  Record<string, Readonly<Record<string, GrandstandDiagram>>>
> = {
  "lusail-international-circuit": {
    "main-grandstand-zones-a-f-main-straight": diagram(
      LUSAIL,
      "lusail-main-grandstand",
      "Main Grandstand",
      "The main straight, the pit garages, the starting grid and grid ceremony, and pit stops. Some seats also see the podium."
    ),
    "north-grandstand-grandstand-nord-turn-1": diagram(
      LUSAIL,
      "lusail-north-grandstand",
      "North Grandstand",
      "The main straight and pit lane, next to the Main Grandstand: the grid lining up, cars leaving the pit lane, and the start as the field launches towards Turn 1."
    ),
    "t16-grandstand-turn-16": diagram(
      LUSAIL,
      "lusail-t16-grandstand",
      "T16 Grandstand",
      "Turn 16, the final corner: braking, late overtakes and the run onto the main straight."
    ),
    "t2-grandstand-turn-2": diagram(
      LUSAIL,
      "lusail-t2-grandstand",
      "T2 Grandstand",
      "The fast change of direction from Turn 1 into Turn 2, on the inside of Turn 2. Depending on your seat, cars approaching from Turn 1 or powering out towards Turn 3."
    ),
    "lusail-hill-general-admission-turn-1": diagram(
      LUSAIL,
      "lusail-hill",
      "Lusail Hill",
      "Turn 1 from a raised general-admission viewing area at the end of the corner.",
      "Lusail Hill (general admission)"
    )
  },
  "bahrain-international-circuit": {
    "turn-1-grandstand": diagram(
      BAHRAIN,
      "bahrain-turn-1-grandstand",
      "Turn 1 Grandstand",
      "Turn 1, the 'Michael Schumacher' corner, at the end of the main straight."
    ),
    "beyon-grandstand-formerly-batelco-oasis": diagram(
      BAHRAIN,
      "bahrain-beyon-grandstand",
      "Beyon Grandstand",
      "The inner parts of the track, plus the support-race pit lane."
    ),
    "main-grandstand": diagram(
      BAHRAIN,
      "bahrain-main-grandstand",
      "Main Grandstand",
      "The start and finish line, the F1 pit lane and the main straight."
    ),
    "university-grandstand-1-2-3": diagram(
      BAHRAIN,
      "bahrain-university-grandstand",
      "University Grandstand",
      "Turns 2 and 3, and the straight heading into Turn 4."
    ),
    "victory-grandstand-1": BAHRAIN_VICTORY,
    "victory-grandstand-2": BAHRAIN_VICTORY
  },
  madring: {
    "straight-1a-1b-1c-main-straight-zone-a-gold": namedStandDiagram(
      MADRING,
      "madring-straight-1a-1b-1c",
      "Straight 1A, 1B and 1C",
      "The starting grid, main straight and pit lane, with final-turn views from 1A and podium views from 1C."
    ),
    "straight-3-zone-c": namedStandDiagram(
      MADRING,
      "madring-straight-3",
      "Straight 3 (Zone C)",
      "Exit of Turn 3 onto the circuit's longest straight (over 800 m, about 0.5 miles), with views of the pit lane exit."
    ),
    "turn-4a-turns-4-and-5": namedStandDiagram(
      MADRING,
      "madring-turn-4a",
      "Turn 4A — Turns 4 and 5",
      "Turns 4 and 5, the first chicane and a heavy-braking overtaking zone at the end of the long straight."
    ),
    "turn-10-las-carcavas-zone-e": namedStandDiagram(
      MADRING,
      "madring-turn-10",
      "Turn 10 — Las Cárcavas",
      "The climb to Las Cárcavas, one of the highest points of the lap, with an 8% uphill gradient before a blind corner."
    ),
    "monumental-12a-12b-la-monumental": namedStandDiagram(
      MADRING,
      "madring-monumental-12a-12b",
      "Monumental 12A and 12B",
      "Entrance to and outside of La Monumental (Turn 12), the 550 m (0.3 miles) corner banked at 24%."
    ),
    "monumental-12c-exit-of-la-monumental": namedStandDiagram(
      MADRING,
      "madring-monumental-12c",
      "Monumental 12C",
      "The exit of La Monumental (Turn 12) as cars run off the 24% banking towards the Turn 13 braking zone."
    ),
    "straight-13a-zone-e": namedStandDiagram(
      MADRING,
      "madring-straight-13a",
      "Straight 13A (Zone E)",
      "The heavy braking zone into Turn 13, an overtaking spot before the Valdebebas S-curves."
    ),
    "straight-14a-turn-14b-turn-15-valdebebas-s-curves": namedStandDiagram(
      MADRING,
      "madring-straight-14a-14b-15",
      "Straight 14A, Turn 14B and Turn 15",
      "The Valdebebas S-curves (Las Enlazadas), a fast sequence of linked corners through Turns 14 and 15."
    ),
    "silver-6-7-8-bunker-technical-turns-6-11": unplacedDiagram(
      MADRING,
      "madring-silver-6-7-8",
      "Silver 6, 7 & 8",
      "Technical mid-lap section around Turns 6 to 11. Official 2027 ticket pages sell Turn 10 in Zone E and do not map the 2026 Silver 6, 7 and 8 names yet."
    ),
    "pelouse-zone-e": unplacedDiagram(
      MADRING,
      "madring-pelouse",
      "Pelouse (Zone E)",
      "Unreserved open green viewing areas in Zone E, with surface and visibility upgrades announced for 2027."
    )
  }
}

export function grandstandDiagram(
  circuitSlug: string,
  standSlug: string
): GrandstandDiagram | null {
  return GRANDSTAND_DIAGRAMS[circuitSlug]?.[standSlug] ?? null
}
