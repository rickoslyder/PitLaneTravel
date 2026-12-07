/**
 * "Where it sits" diagrams for individual Formula 1 grandstands. The track
 * outline is redrawn from OpenStreetMap geometry (ODbL). Files live in
 * public/images/seat-views/<stem>-<size>-<theme>.{svg,webp}.
 */

export type SeatViewSource = { name: string; url: string }

export type SeatView = {
  /** File name stem. */
  stem: string
  circuitSlug: string
  /** Stored grandstand slug. */
  standSlug: string
  /** Short name for lists. */
  label: string
  caption: string
  alt: string
  /** Where the stand facts come from. */
  sources: readonly SeatViewSource[]
  /** Said under the figure where the drawing's own text is out of date. */
  correction?: string
}

export type SeatViewSize = "1600x900" | "960x1200"
export type SeatViewTheme = "light" | "dark"

const SPA = "circuit-de-spa-francorchamps"
const YAS = "yas-marina-circuit"

function spaSource(path: string): SeatViewSource[] {
  return [
    {
      name: "spagrandprix.com",
      url: `https://www.spagrandprix.com/en/${path}`
    }
  ]
}

function yasSources(path: string, f1Experiences = true): SeatViewSource[] {
  const official = {
    name: "abudhabigp.com",
    url: `https://www.abudhabigp.com/en/formula1/tickets-2026/${path}`
  }
  return f1Experiences
    ? [
        official,
        {
          name: "F1 Experiences",
          url: "https://f1experiences.com/blog/where-to-watch-the-action-at-the-abu-dhabi-gp"
        }
      ]
    : [official]
}

export const SEAT_VIEWS: readonly SeatView[] = [
  {
    stem: "spa-gold-8",
    circuitSlug: SPA,
    standSlug: "gold-8-la-source-turn-1",
    label: "Gold 8",
    caption: "Where Gold 8 (La Source / Turn 1) sits and what you'll see",
    alt: "Diagram of the Spa-Francorchamps track near La Source. A copper dashed circle marks Gold 8, about 60 metres before the hairpin on the start straight. A wide shaded arc opens east over the start straight and the La Source hairpin. Sun markers at 15:00 and 16:30 sit to the south-south-west.",
    sources: spaSource("gold-8-source-start")
  },
  {
    stem: "spa-silver-3",
    circuitSlug: SPA,
    standSlug: "silver-3-pouhon",
    label: "Silver 3",
    caption: "Where Silver 3 (Pouhon) sits and what you'll see",
    alt: "Diagram of the Spa-Francorchamps track at Pouhon. A copper dashed circle marks Silver 3 on the outside of the double-left. A shaded arc opens south over the corner. Sun markers at 15:00 and 16:30 sit to the south-south-west.",
    sources: spaSource("silver-3")
  },
  {
    stem: "spa-combes-1-4",
    circuitSlug: SPA,
    standSlug: "combes-1-4",
    label: "Combes (1-4)",
    caption: "Where Combes (1-4) sits and what you'll see",
    alt: "Diagram of the Spa-Francorchamps track at Les Combes. A copper dashed circle marks the four Combes grandstands on the outside of the corner. A shaded arc opens west over the corner and the end of the Kemmel straight. Sun markers at 15:00 and 16:30 sit to the south-south-west.",
    sources: spaSource("combes-grandstands-1")
  },
  {
    stem: "yas-main",
    circuitSlug: YAS,
    standSlug: "main-grandstand-start-finish-pits-podium",
    label: "Main Grandstand",
    caption: "Where Main Grandstand (start/finish) sits and what you'll see",
    alt: "Diagram of Yas Marina Circuit at the start/finish straight. The Main Grandstand building outline sits north of the straight. A shaded arc opens south over the straight and the pit lane. A sun marker at 17:00 sits to the west-south-west.",
    sources: yasSources("main-grandstand-4day")
  },
  {
    stem: "yas-west",
    circuitSlug: YAS,
    standSlug: "west-grandstand-turn-6",
    label: "West Grandstand",
    caption: "Where West Grandstand (Turn 6) sits and what you'll see",
    alt: "Diagram of Yas Marina Circuit on its west side. The West Grandstand building outline sits at the Turn 6-7 chicane. A shaded arc opens east over the chicane and the end of the back straight. A sun marker at 17:00 sits to the west-south-west, behind the stand.",
    sources: yasSources("west-grandstand-4day")
  },
  {
    stem: "yas-north",
    circuitSlug: YAS,
    standSlug: "north-grandstand-turn-5-hairpin",
    label: "North Grandstand",
    caption: "Where North Grandstand (Turn 5 hairpin) sits and what you'll see",
    alt: "Diagram of Yas Marina Circuit at its north end. The North Grandstand building outline curves round the outside of the Turn 5 hairpin. A shaded arc opens south over the hairpin and the start of the back straight. A sun marker at 17:00 sits to the west-south-west.",
    sources: yasSources("north-grandstand-4day")
  },
  {
    stem: "yas-south",
    circuitSlug: YAS,
    standSlug: "south-grandstand-turn-9",
    label: "South Grandstand",
    caption: "Where South Grandstand (Turn 9) sits and what you'll see",
    alt: "Diagram of Yas Marina Circuit at its south end. The South Grandstand building outline sits near the Turn 9 hairpin. A shaded arc opens north-east over the straight and the hairpin. A sun marker at 17:00 sits to the west-south-west.",
    sources: yasSources("south-grandstand-4day")
  },
  {
    stem: "yas-marina",
    circuitSlug: YAS,
    standSlug: "marina-grandstand-turns-8-9-marina-section",
    label: "Marina Grandstand",
    caption: "Where Marina Grandstand (Turns 8-9) sits and what you'll see",
    alt: "Diagram of Yas Marina Circuit along the marina. The Marina Grandstand building outline sits beside the long straight towards the Turn 9 hairpin. A shaded arc opens north-east over the straight. A sun marker at 17:00 sits to the west-south-west.",
    sources: yasSources("marina-grandstand-4day", false)
  },
  {
    stem: "yas-hill",
    circuitSlug: YAS,
    standSlug: "abu-dhabi-hill-general-admission",
    label: "Abu Dhabi Hill",
    caption: "Where Abu Dhabi Hill sits and what you'll see",
    alt: "Diagram of Yas Marina Circuit infield. A copper dashed circle marks the approximate area of Abu Dhabi Hill, inside the track beside the back straight. A shaded arc opens west-north-west over the straight. A sun marker at 17:00 sits to the west-south-west.",
    sources: yasSources("abudhabi-hill-4day", false),
    correction:
      "The official ticket page does list giant screens and open-air, unreserved seating for the hill, which the text inside this drawing says are not stated."
  }
]

export function seatViewSrc(
  view: Pick<SeatView, "stem">,
  size: SeatViewSize,
  theme: SeatViewTheme,
  format: "svg" | "webp"
): string {
  return `/images/seat-views/${view.stem}-${size}-${theme}.${format}`
}

export function seatViewsForCircuit(circuitSlug: string): SeatView[] {
  return SEAT_VIEWS.filter(view => view.circuitSlug === circuitSlug)
}

export function seatViewForStand(
  circuitSlug: string,
  standSlug: string
): SeatView | null {
  return (
    SEAT_VIEWS.find(
      view => view.circuitSlug === circuitSlug && view.standSlug === standSlug
    ) ?? null
  )
}
