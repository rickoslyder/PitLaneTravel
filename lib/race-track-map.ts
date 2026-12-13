/**
 * Which track diagram a race page shows.
 *
 * The stored circuit diagrams for shared venues are Formula 1 graphics, with
 * Formula 1 overtaking-zone labels drawn into the image. Only a Formula 1 page
 * uses one, and only while a stored URL is passed. Race and trip pages pass
 * none, so a Formula 1 page falls back to the licensed outline in
 * data/track-maps.ts, like every other series. A page whose series is unknown
 * stays without a diagram when none is stored.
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
  const map = trackMapForSlug(
    input.circuitName ? slugify(input.circuitName) : null
  )
  if (series === "f1") {
    if (src) return { kind: "stored", src }
    return map ? { kind: "licensed", map } : null
  }
  if (!series && !src) return null
  if (map) return { kind: "licensed", map }
  return src && !isFormula1Diagram(src) ? { kind: "stored", src } : null
}
