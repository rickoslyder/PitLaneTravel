/**
 * Hooks for shared brand formatters landing from the brand PR on main:
 * distances as km with miles, and weekend dates like "March 19–21, 2027".
 * Until that merge, these return the current display unchanged.
 */
export function formatTravelDistance(displayKm: string): string {
  return displayKm
}

export function formatTravelDateRange(label: string): string {
  return label
}
