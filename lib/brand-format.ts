/**
 * Travel-hub helpers on top of the shared brand formatters: distances as km
 * with miles, and weekend dates like "March 19–21, 2027".
 */
import { withMiles, type DistanceUnitStyle } from "@/lib/format-distance"
import { formatIsoCalendarDay, formatRaceDateRange } from "@/lib/race-datetime"

export function formatTravelDistance(
  displayKm: string,
  style: DistanceUnitStyle = "short"
): string {
  return withMiles(displayKm, style)
}

/** Map tags use a middle dot, not brackets: "29 km · 18 mi". */
export function formatTravelMapDistance(displayKm: string): string {
  return withMiles(displayKm, "short").replace(/\s*\(([^)]+ mi)\)/g, " · $1")
}

export function formatTravelDateRange(label: string): string {
  const iso = label.match(/\d{4}-\d{2}-\d{2}/g)
  if (iso?.length === 2) return formatRaceDateRange(iso[0], iso[1])
  if (iso?.length === 1) return formatIsoCalendarDay(iso[0])
  return label
}
