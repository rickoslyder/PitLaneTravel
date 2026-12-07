/**
 * Licensed track maps, keyed by circuit slug.
 */

export type TrackMapSource = "openstreetmap" | "wikimedia-commons"

export type TrackMapUse = {
  href: string
  name: string
}

export type TrackMapRecord = {
  slug: string
  name: string
  src: string
  author: string
  licence: string
  licenceUrl: string
  sourceUrl: string
  /** How this drawing was derived from the source. */
  note: string
  source: TrackMapSource
  /** Public pages that show this drawing. */
  usedOn: readonly TrackMapUse[]
}

export const TRACK_MAPS: readonly TrackMapRecord[] = [
  {
    slug: "circuit-de-spa-francorchamps",
    name: "Circuit de Spa-Francorchamps",
    src: "/images/track-maps/circuit-de-spa-francorchamps.svg",
    author: "OpenStreetMap contributors",
    licence: "ODbL",
    licenceUrl: "https://opendatacommons.org/licenses/odbl/",
    sourceUrl: "https://www.openstreetmap.org/relation/284560",
    note: "Simplified and redrawn from OpenStreetMap geometry.",
    source: "openstreetmap",
    usedOn: [
      {
        href: "/races/totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027",
        name: "the 2027 6 Hours of Spa-Francorchamps page"
      }
    ]
  },
  {
    slug: "tt-circuit-assen",
    name: "TT Circuit Assen",
    src: "/images/track-maps/tt-circuit-assen.svg",
    author: "OpenStreetMap contributors",
    licence: "ODbL",
    licenceUrl: "https://opendatacommons.org/licenses/odbl/",
    sourceUrl: "https://www.openstreetmap.org/#map=16/52.96166667/6.52333333",
    note: "Simplified and redrawn from OpenStreetMap geometry.",
    source: "openstreetmap",
    usedOn: [
      {
        href: "/circuits/tt-circuit-assen",
        name: "the TT Circuit Assen circuit guide"
      }
    ]
  }
]

const BY_SLUG = new Map(TRACK_MAPS.map(map => [map.slug, map]))

export function trackMapForSlug(
  slug: string | null | undefined
): TrackMapRecord | null {
  if (!slug) return null
  return BY_SLUG.get(slug) ?? null
}
