import { KM_PER_MILE, withMiles } from "@/lib/format-distance"

/**
 * A track length that IndyCar publishes in miles, in the site's distance
 * format: kilometres first to three decimals, then miles in brackets as
 * lib/format-distance rounds them.
 */
export function publishedTrackLength(miles: number): string {
  return withMiles(`${(miles * KM_PER_MILE).toFixed(3)} km`)
}
