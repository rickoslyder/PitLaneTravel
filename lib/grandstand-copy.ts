/**
 * Public labels for grandstand cards. Stored notes often already start with
 * "Best" or "Best for", and sun/price values are stored as short codes.
 */

import { ROOF_COVER_LABEL, type RoofStatus } from "@/lib/grandstand-flags"

const STARTS_WITH_BEST = /^best\b/i

const SUN_EXPOSURE_LABEL: Record<string, string> = {
  shaded: "Shaded",
  "shaded sun": "Shaded",
  full: "Full sun",
  "full sun": "Full sun",
  morning: "Morning sun",
  "morning sun": "Morning sun",
  afternoon: "Afternoon sun",
  "afternoon sun": "Afternoon sun"
}

const PRICE_TIER_LABEL: Record<string, string> = {
  budget: "Budget",
  mid: "Mid-range",
  premium: "Premium"
}

export const GRANDSTAND_PRICE_LEGEND =
  "Budget, Mid-range and Premium compare grandstands at the same circuit. They are relative bands, not ticket prices."

export const GRANDSTAND_VIEW_LEGEND =
  "View is a score out of 5 for the view from that stand."

/** Heading over the single column of stand sections. */
export const GRANDSTAND_SECTIONS_HEADING = "Stand by stand"

/**
 * Label on the grandstand card. The note beside it is already a complete
 * phrase ("Best views of …", "Best overall — …", "Best for first-timers — …"),
 * so the label cannot also be "Best for". The comparison filter and its
 * column keep that name.
 */
export const GRANDSTAND_CARD_BEST_FOR_LABEL = "Highlight"

/** How the comparison table should be read. No check date: none is stored. */
export const GRANDSTAND_METHOD_NOTE = `${GRANDSTAND_PRICE_LEGEND} ${GRANDSTAND_VIEW_LEGEND}`

function sentenceRemainder(remainder: string): string {
  const [first = "", ...rest] = remainder.split(" ")
  const word =
    first === first.toUpperCase()
      ? first.toLowerCase()
      : first.charAt(0).toLowerCase() + first.slice(1)
  return [word, ...rest].join(" ")
}

/**
 * Notes that already start with "Best" are a complete label ("Best overall",
 * "Best for first-timers"). Leave them, with the opening capitalised.
 * Other notes get a single "Best for " prefix.
 */
export function formatBestFor(value: string | null | undefined): string {
  const trimmed = (value ?? "").trim().replace(/\s+/g, " ")
  if (!trimmed) return ""
  if (STARTS_WITH_BEST.test(trimmed)) {
    return trimmed.replace(/^best(\s+for)?/i, (_match, forPart?: string) =>
      forPart ? "Best for" : "Best"
    )
  }
  return `Best for ${sentenceRemainder(trimmed)}`
}

/** Readable sun label. "shaded" stays "Shaded"; "full" becomes "Full sun". */
export function formatSunExposure(value: string | null | undefined): string {
  const key = (value ?? "").trim().toLowerCase().replace(/\s+/g, " ")
  if (!key) return ""
  return SUN_EXPOSURE_LABEL[key] ?? key.charAt(0).toUpperCase() + key.slice(1)
}

/** One cover line, so "Covered" and "Full sun" read as a pair. */
export function formatCoverSun(
  covered: boolean | RoofStatus,
  sunExposure: string | null | undefined
): string {
  const roof = typeof covered === "boolean" ? (covered ? "yes" : "no") : covered
  const cover = ROOF_COVER_LABEL[roof]
  const sun = formatSunExposure(sunExposure)
  return sun ? `${cover}, ${sun}` : cover
}

/** Numeric view score. Empty when the stand has no rating. */
export function formatViewRating(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value) || value <= 0) return ""
  return `${Math.round(value)}/5`
}

/**
 * Relative price band. Stored rows have no typical price, and the currency
 * column is a default rather than the circuit's currency, so this never
 * prints a symbol or an amount.
 */
export function formatPriceTier(value: string | null | undefined): string {
  const key = (value ?? "").trim().toLowerCase()
  if (!key) return ""
  return PRICE_TIER_LABEL[key] ?? key.charAt(0).toUpperCase() + key.slice(1)
}

export function grandstandComparedPhrase(count: number): string {
  return count === 1 ? "grandstand compared" : "grandstands compared"
}
