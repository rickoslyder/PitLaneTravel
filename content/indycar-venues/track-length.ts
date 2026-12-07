import { KM_PER_MILE } from "@/lib/format-distance"

/**
 * A track length that IndyCar publishes in miles, in the site's distance
 * format: kilometres first, miles in brackets, "miles" spelled out. A
 * published length is exact, so neither figure is rounded.
 */
export function publishedTrackLength(miles: number): string {
  const km = miles * KM_PER_MILE
  return `${km.toFixed(3)} km (${miles.toFixed(3)} miles)`
}
