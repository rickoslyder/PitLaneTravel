/**
 * One distance format for the site: miles first, kilometres in brackets.
 *
 * - Tiles, rows and tables (short): "18 miles (29 km)".
 * - Sentences (long): "about 17 miles (27 km)", "about 0.3 miles (0.5 km)".
 *
 * Kilometres keep the figure as given, so an official number is never
 * rounded. Miles are a conversion: whole miles from 5 miles up, and below
 * that one decimal place (half-up rounding), never snapped to a half mile and
 * never floored at 0.5. An official figure that is already in miles (the
 * Indianapolis 500 is "500 miles") is written as given, with the kilometres
 * after it, never the other way round.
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

/** Kilometres as given, without trailing zeros or floating-point noise. */
export function kmText(km: number): string {
  return trimNumber(km, 6)
}

/** Always spelt out: "1 mile", "18 miles". */
export function milesUnit(miles: number): string {
  return miles === 1 ? "mile" : "miles"
}

/** "18 miles", or "about 0.3 miles" when a small sentence figure is rough. */
function milesLabel(
  km: number,
  style: DistanceUnitStyle,
  approximate: boolean
): string {
  const miles = kmToMiles(km)
  const unit = milesUnit(miles)
  if (style === "short") return `${miles} ${unit}`
  // A small conversion is rough, so say so, unless the figure already does.
  const about = miles < 5 && !approximate ? "about " : ""
  return `${about}${miles} ${unit}`
}

export interface FormatDistanceOptions {
  /** Map-measured figures read "about N km". Official figures stay bare. */
  approximate?: boolean
  /**
   * "short" (default) for tiles, rows and tables; "long" for sentences, which
   * also says "about" before a rough conversion under 5 miles.
   */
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
  return `${prefix}${miles} (${kmText(km)} km)`
}

const KM_FIGURE =
  /(about\s+)?(\d+(?:\.\d+)?)(?:\s*([\u2013-])\s*(\d+(?:\.\d+)?))?\s?km\b(?!\/h)(?!\s*\()/gi

/** Kilometres first with miles in brackets, the old order: "29 km (18 mi)". */
const KM_FIRST =
  /(about\s+)?(\d+(?:\.\d+)?(?:[\u2013-]\d+(?:\.\d+)?)?)\s?km\s?\((?:about\s+)?(\d+(?:\.\d+)?(?:[\u2013-]\d+(?:\.\d+)?)?)([ -])(miles?|mi)\b\)/gi

/** Text just before a km figure that is itself the conversion of a miles figure. */
const AFTER_MILES = /\b(?:mi|miles?)\s*\(\s*(?:about\s+)?$/i

/** A miles figure written with the abbreviation "mi". */
const MI_UNIT = /(\d+(?:\.\d+)?)\s*mi\b/gi

/**
 * Spell out a miles figure that still uses "mi", e.g. "18 mi" → "18 miles",
 * "1 mi" → "1 mile". The figure itself is kept as written. Use this, rather
 * than withMiles, for published copy that should only lose the abbreviation.
 */
export function spellOutMiles(text: string): string {
  return text.replace(MI_UNIT, (_match, value: string) => {
    const unit = Number(value) === 1 ? "mile" : "miles"
    return `${value} ${unit}`
  })
}

/**
 * Puts miles first in text that is already worded for display. "about 15–20 km"
 * becomes "about 9–12 miles (15–20 km)", and km-first copy such as
 * "29 km (18 mi)" is turned round to "18 miles (29 km)". A figure that already
 * leads with miles, and speeds ("km/h"), are left alone, so running text
 * through twice changes nothing. Race names such as "Qatar 1812 km" are not
 * distances, so only pass distance text in.
 */
export function withMiles(
  text: string,
  style: DistanceUnitStyle = "short"
): string {
  const flipped = text.replace(
    KM_FIRST,
    (_match, about, km: string, miles: string, sep: string, unit: string) => {
      const word =
        sep === "-" ? "mile" : milesUnit(Number(miles.split(/[\u2013-]/).pop()))
      const spelled = /^mi/i.test(unit) ? word : unit
      return `${about ?? ""}${miles}${sep}${spelled} (${km} km)`
    }
  )
  return spellOutMiles(
    flipped.replace(KM_FIGURE, (match, about, first, dash, second, offset) => {
      // Miles-first copy ("about 14 miles (23 km)") is already converted.
      const before = flipped.slice(0, offset as number)
      if (AFTER_MILES.test(before)) return match
      const lead = about ?? ""
      const a = Number(first)
      if (!Number.isFinite(a) || a <= 0) return match
      if (second == null) {
        const label = milesLabel(a, style, Boolean(about))
        // "about" belongs once, in front of the miles.
        const clean = label.replace(/^about\s+/, "")
        const rough = lead || label !== clean ? "about " : ""
        return `${rough}${clean} (${first} km)`
      }
      const b = Number(second)
      if (!Number.isFinite(b) || b <= 0) return match
      const sep = "\u2013"
      return `${lead}${kmToMiles(a)}${sep}${kmToMiles(b)} ${milesUnit(kmToMiles(b))} (${first}${sep}${second} km)`
    })
  )
}
