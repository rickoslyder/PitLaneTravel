import type {
  CircuitSeatingMapConfig,
  SeatingArt,
  SeatingPin
} from "@/data/circuit-seating-maps/types"

/**
 * Madring seating schematic.
 *
 * Drawn from OpenStreetMap relation 18813472 and way 1552567031 (ODbL).
 * Pins are the numbered circle centres on the artwork, in key order.
 * Monumental 12A and 12B mark the entry half of the drawn banked corner and
 * 12C the exit half, split at its northernmost point.
 *
 * Silver 6, 7 & 8 (no official 2027 map location) and Pelouse (general
 * admission) are listed on the artwork and in the note, and have no pin.
 *
 * Slugs are the stored `grandstands.slug` values, which do not all equal
 * `slugify` of the current heading.
 */

const DESKTOP: SeatingArt = {
  svg: "/images/maps/madring-seating-desktop.svg",
  png: "/images/maps/madring-seating-desktop.png",
  webp: "/images/maps/madring-seating-desktop.webp",
  width: 1600,
  height: 1200
}

const MOBILE: SeatingArt = {
  svg: "/images/maps/madring-seating-mobile.svg",
  png: "/images/maps/madring-seating-mobile.png",
  webp: "/images/maps/madring-seating-mobile.webp",
  width: 900,
  height: 2240
}

function pin(
  slug: string,
  grandstandName: string,
  label: string,
  detail: string,
  desktop: SeatingPin["desktop"],
  mobile: SeatingPin["mobile"],
  mobileHit?: SeatingPin["mobileHit"]
): SeatingPin {
  return { slug, grandstandName, label, detail, desktop, mobile, mobileHit }
}

export const madringSeatingMap: CircuitSeatingMapConfig = {
  circuitSlug: "madring",
  alt: "Schematic map of the Madring circuit with approximate, numbered positions for Straight 1A, 1B and 1C; Straight 3; Turn 4A; Turn 10; Monumental 12A and 12B; Monumental 12C; Straight 13A; and Straight 14A, Turn 14B and Turn 15. Silver 6, 7 & 8 and Pelouse are listed on the map but not placed.",
  loading: "eager",
  art: { mobile: MOBILE, desktop: DESKTOP },
  markers: "artwork",
  credit: "openstreetmap",
  note: "Schematic map. Stand positions are approximate, and the official venue map is not published yet. Silver 6, 7 & 8 is confirmed but not placed: there is no official 2027 map location. Pelouse (general admission) is not placed. Map data © OpenStreetMap contributors, ODbL.",
  expandLabel: "Expand seating map",
  title: "Madring seating map",
  dialogDescription: "Full seating map with its key.",
  keyTitle: "Grandstands marked on the map",
  pins: [
    pin(
      "straight-1a-1b-1c-main-straight-zone-a-gold",
      "Straight 1A, 1B and 1C — main straight (Zone A, Gold)",
      "Straight 1A, 1B and 1C",
      "Zone A, main straight",
      { x: 615.5, y: 1087 },
      { x: 542.5, y: 973.9 }
    ),
    pin(
      "straight-3-zone-c",
      "Straight 3 (Zone C)",
      "Straight 3",
      "Zone C, after Turn 3",
      { x: 245.5, y: 919.3 },
      { x: 214.8, y: 825.3 }
    ),
    pin(
      "turn-4a-turns-4-and-5",
      "Turn 4A — Turns 4 and 5",
      "Turn 4A",
      "Turns 4 and 5",
      { x: 223, y: 671.3 },
      { x: 194.2, y: 606.6 }
    ),
    pin(
      "turn-10-las-carcavas-zone-e",
      "Turn 10 — Las Cárcavas (Zone E)",
      "Turn 10",
      "Zone E, uphill towards Las Cárcavas",
      { x: 201.7, y: 471.4 },
      { x: 176.9, y: 430.5 }
    ),
    pin(
      "monumental-12a-12b-la-monumental",
      "Monumental 12A and 12B — La Monumental",
      "Monumental 12A and 12B",
      "Entrance and outside of the banking",
      { x: 224.1, y: 174.7 },
      { x: 198.2, y: 171.8 }
    ),
    pin(
      "monumental-12c-exit-of-la-monumental",
      "Monumental 12C — exit of La Monumental",
      "Monumental 12C",
      "Exit of La Monumental",
      { x: 388.6, y: 178.8 },
      { x: 350.7, y: 176.1 }
    ),
    pin(
      "straight-13a-zone-e",
      "Straight 13A (Zone E)",
      "Straight 13A",
      "Zone E, braking into Turn 13",
      { x: 353.3, y: 395.5 },
      { x: 321, y: 373.6 },
      { offsetX: -3, offsetY: -7.5 }
    ),
    pin(
      "straight-14a-turn-14b-turn-15-valdebebas-s-curves",
      "Straight 14A, Turn 14B and Turn 15 — Valdebebas S-curves",
      "Straight 14A, Turn 14B and Turn 15",
      "Valdebebas S-curves",
      { x: 392.8, y: 508.3 },
      { x: 356.7, y: 466 },
      { offsetX: 3, offsetY: 7.5 }
    )
  ]
}
