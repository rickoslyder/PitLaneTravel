/**
 * The circuit outline drawn on a race hero that has no photograph. Only the
 * OpenStreetMap drawings on file are used; nothing is drawn for a circuit
 * without one.
 */

import { trackMapForSlug, type TrackMapRecord } from "@/data/track-maps"
import { slugify } from "@/lib/series"

/** Circuits whose race heroes draw no layout line. */
const NO_HERO_OUTLINE: ReadonlySet<string> = new Set(["madring"])

export function raceHeroOutline(
  circuitName: string | null | undefined
): TrackMapRecord | null {
  const slug = circuitName?.trim() ? slugify(circuitName) : null
  if (!slug || NO_HERO_OUTLINE.has(slug)) return null
  const map = trackMapForSlug(slug)
  return map?.source === "openstreetmap" ? map : null
}
