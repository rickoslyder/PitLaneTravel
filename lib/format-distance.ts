/**
 * One distance format for the site: kilometres first, miles in brackets.
 *
 * - Tiles, rows and tables (short): "29 km (18 mi)", "about 44 km (27 mi)".
 * - Sentences (long): "about 29 km (18 miles)", "500 m (about 0.3 miles)".
 *
 * Kilometres keep the figure as given, so an official number is never
 * rounded. Miles are a conversion: whole miles from 5 miles up, and below
 * that one decimal place.
 */

export const KM_PER_MILE = 1.609344

export type DistanceUnitStyle = "short" | "long"

function trimNumber(value: number, decimals: number): string {
  const factor = 10 ** decimals
  return String(Math.round(value * factor) / factor)
}

/** Rounded miles for a kilometre figure. */
export function kmToMiles(km: number): number {
  const miles = km / KM_PER_MILE
  if (miles >= 5) return Math.round(miles)
  return Math.round(miles * 10) / 10
}

/** Miles for a kilometre figure, as display text without the unit. */
export function kmToMilesText(km: number): string {
  return String(kmToMiles(km))
}

/** Kilometres as given, up to two decimals, without trailing zeros. */
export function kmText(km: number): string {
  return trimNumber(km, 2)
}

function milesLabel(
  km: number,
  style: DistanceUnitStyle,
  approximate: boolean
): string {
  const miles = kmToMiles(km)
  if (style === "short") return `${miles} mi`
  const unit = miles === 1 ? "mile" : "miles"
  // A small conversion is rough, so say so, unless the km already does.
  const about = miles < 5 && !approximate ? "about " : ""
  return `${about}${miles} ${unit}`
}

export interface FormatDistanceOptions {
  /** Map-measured figures read "about N km". Official figures stay bare. */
  approximate?: boolean
  /** "short" (default) for tiles, rows and tables; "long" for sentences. */
  style?: DistanceUnitStyle
}

export function formatDistanceKm(
  km: number,
  options: FormatDistanceOptions = {}
): string | null {
  if (!Number.isFinite(km) || km <= 0) return null
  const approximate = Boolean(options.approximate)
  const prefix = approximate ? "about " : ""
  const miles = milesLabel(km, options.style ?? "short", approximate)
  return `${prefix}${kmText(km)} km (${miles})`
}

export function formatDistanceMetres(
  metres: number,
  options: FormatDistanceOptions = {}
): string | null {
  if (!Number.isFinite(metres) || metres <= 0) return null
  const approximate = Boolean(options.approximate)
  const prefix = approximate ? "about " : ""
  const miles = milesLabel(metres / 1000, options.style ?? "short", approximate)
  return `${prefix}${trimNumber(metres, 2)} m (${miles})`
}

const KM_FIGURE =
  /(about\s+)?(\d+(?:\.\d+)?)(?:\s*([\u2013-])\s*(\d+(?:\.\d+)?))?\s?km\b(?!\/h)(?!\s*\()/gi

/**
 * Adds miles after every "N km" or "N–M km" in text that is already worded
 * for display, e.g. "about 15–20 km" becomes "about 15–20 km (9–12 mi)".
 * A figure that already carries miles in brackets is left alone, as is a km
 * figure that is the bracketed conversion of miles-first copy, and speeds
 * ("km/h"). Running text through twice changes nothing. Race names such as "Qatar 1812 km" are not distances, so
 * only pass distance text in.
 */
/** Text just before a km figure that is itself the conversion of a miles figure. */
const AFTER_MILES = /\b(?:mi|miles?)\s*\(\s*(?:about\s+)?$/i

export function withMiles(
  text: string,
  style: DistanceUnitStyle = "short"
): string {
  return text.replace(
    KM_FIGURE,
    (match, about, first, dash, second, offset) => {
      // Miles-first copy ("about 14 miles (23 km)") is already converted.
      const before = text.slice(0, offset as number)
      if (AFTER_MILES.test(before)) return match
      const lead = about ?? ""
      const a = Number(first)
      if (!Number.isFinite(a) || a <= 0) return match
      if (second == null) {
        return `${lead}${first} km (${milesLabel(a, style, Boolean(about))})`
      }
      const b = Number(second)
      if (!Number.isFinite(b) || b <= 0) return match
      const sep = "\u2013"
      const unit =
        style === "short" ? "mi" : kmToMiles(b) === 1 ? "mile" : "miles"
      return `${lead}${first}${sep}${second} km (${kmToMiles(a)}${sep}${kmToMiles(b)} ${unit})`
    }
  )
}
