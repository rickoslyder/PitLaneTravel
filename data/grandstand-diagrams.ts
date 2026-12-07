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

const LUSAIL = "Lusail International Circuit"
const BAHRAIN = "Bahrain International Circuit"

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
  }
}

export function grandstandDiagram(
  circuitSlug: string,
  standSlug: string
): GrandstandDiagram | null {
  return GRANDSTAND_DIAGRAMS[circuitSlug]?.[standSlug] ?? null
}
