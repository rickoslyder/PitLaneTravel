/**
 * One distance format for the site: kilometres first, miles in brackets.
 * "29 km (18 mi)", "about 44 km (27 mi)", "81.8 km (51 mi)", "5 km (3.1 mi)".
 *
 * Kilometres keep the figure as given (an official number is never rounded).
 * Miles are a conversion, so they are rounded: whole miles from 10 mi up,
 * one decimal below that.
 */

export const KM_PER_MILE = 1.609344

function trimNumber(value: number, decimals: number): string {
  const factor = 10 ** decimals
  const rounded = Math.round(value * factor) / factor
  return String(rounded)
}

/** Miles for a kilometre figure, as display text without the unit. */
export function kmToMilesText(km: number): string {
  const miles = km / KM_PER_MILE
  if (miles >= 10) return trimNumber(miles, 0)
  const text = trimNumber(miles, 1)
  return text === "0" ? "0.1" : text
}

/** Kilometres as given, up to two decimals, without trailing zeros. */
export function kmText(km: number): string {
  return trimNumber(km, 2)
}

export interface FormatDistanceOptions {
  /** Map-measured figures read "about N km". Official figures stay bare. */
  approximate?: boolean
}

export function formatDistanceKm(
  km: number,
  options: FormatDistanceOptions = {}
): string | null {
  if (!Number.isFinite(km) || km <= 0) return null
  const prefix = options.approximate ? "about " : ""
  return `${prefix}${kmText(km)} km (${kmToMilesText(km)} mi)`
}

const KM_FIGURE =
  /(\d+(?:\.\d+)?)(?:\s*([\u2013-])\s*(\d+(?:\.\d+)?))?\s?km\b(?!\/h)(?!\s*\()/gi

/**
 * Adds miles after every "N km" or "N–M km" in a phrase that is already
 * worded for display, e.g. "about 15–20 km" becomes "about 15–20 km (9–12 mi)".
 * A figure that already carries miles in brackets is left alone, as are
 * speeds ("km/h").
 */
export function withMiles(text: string): string {
  return text.replace(KM_FIGURE, (match, first, dash, second) => {
    const a = Number(first)
    if (!Number.isFinite(a) || a <= 0) return match
    if (second == null) {
      return `${first} km (${kmToMilesText(a)} mi)`
    }
    const b = Number(second)
    if (!Number.isFinite(b) || b <= 0) return match
    const sep = dash === "-" ? "\u2013" : dash
    return `${first}${sep}${second} km (${kmToMilesText(a)}${sep}${kmToMilesText(b)} mi)`
  })
}
