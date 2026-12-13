/**
 * Which track diagram a race page shows.
 *
 * The stored circuit diagrams for shared venues are Formula 1 graphics, with
 * Formula 1 overtaking-zone labels drawn into the image. Only Formula 1 pages
 * use them. Every other series gets the licensed outline in data/track-maps.ts,
 * whether or not a diagram is stored. A Formula 1 page, or a page whose series
 * is unknown, stays without a diagram when none is stored.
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
  const series = input.seriesSlug?.trim().toLowerCase()
  if (series === "f1") return src ? { kind: "stored", src } : null
  if (!series && !src) return null
  const map = trackMapForSlug(
    input.circuitName ? slugify(input.circuitName) : null
  )
  if (map) return { kind: "licensed", map }
  return src && !isFormula1Diagram(src) ? { kind: "stored", src } : null
}
