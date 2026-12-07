/**
 * Which track diagram a race page shows.
 *
 * The stored circuit diagrams for shared venues are Formula 1 graphics, with
 * Formula 1 overtaking-zone labels drawn into the image. Only Formula 1 pages
 * use them. Every other series gets the licensed outline in data/track-maps.ts.
 * A page with no stored diagram stays without one.
 */

import { trackMapForSlug, type TrackMapRecord } from "@/data/track-maps"
import { slugify } from "@/lib/series"

export type RaceTrackMap =
  | { kind: "licensed"; map: TrackMapRecord }
  | { kind: "stored"; src: string }

/** A formula1.com graphic, or a copy of one in the circuit_maps bucket. */
export function isFormula1Diagram(url: string): boolean {
  if (/\/circuit_maps\//i.test(url)) return true
  try {
    return /(^|\.)formula1\.com$/i.test(new URL(url).hostname)
  } catch {
    return false
  }
}

export function raceTrackMap(input: {
  seriesSlug: string | null | undefined
  circuitName: string | null | undefined
  storedUrl: string | null | undefined
}): RaceTrackMap | null {
  const src = input.storedUrl?.trim()
  if (!src) return null
  if (input.seriesSlug?.trim().toLowerCase() === "f1") {
    return { kind: "stored", src }
  }
  const map = trackMapForSlug(
    input.circuitName ? slugify(input.circuitName) : null
  )
  if (map) return { kind: "licensed", map }
  return isFormula1Diagram(src) ? null : { kind: "stored", src }
}
