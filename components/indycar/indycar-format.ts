import { formatIsoCalendarDay } from "@/lib/race-datetime"
import { formatDistanceKm } from "@/lib/format-distance"
import type {
  IndyCarCurrency,
  IndyCarPriceBlankReason,
  IndyCarVenue
} from "@/content/indycar-venues/types"

/** Anchor of the IndyCar block on a circuit page, and the prefix of its sections. */
export const INDYCAR_CIRCUIT_ANCHOR = "indycar"
/** Prefix of the IndyCar section anchors on a race page. */
export const INDYCAR_RACE_ANCHOR = "indycar-race"

/** `prefix-key`, the anchor of one section. */
export function indyCarSectionId(prefix: string, key: string): string {
  return `${prefix}-${key}`
}

/** Link to a venue's IndyCar block, or one of its sections, on its circuit page. */
export function indyCarSectionHref(slug: string, key?: string): string {
  const anchor = key
    ? indyCarSectionId(INDYCAR_CIRCUIT_ANCHOR, key)
    : INDYCAR_CIRCUIT_ANCHOR
  return `/circuits/${slug}#${anchor}`
}

/**
 * The shared grandstand heading names Formula 1. Inside IndyCar content it
 * names the series being shown instead. The shared label is not changed.
 */
export function seriesGrandstandsLabel(series = "IndyCar"): string {
  return `${series} grandstands`
}

/** "May 30, 2027". */
export function indyCarDate(value: string): string {
  return formatIsoCalendarDay(value)
}

/** "IndyCar at Road America". */
export function indyCarBlockHeading(venue: Pick<IndyCarVenue, "name">): string {
  return `IndyCar at ${venue.name}`
}

/** True when a list holds at least one entry worth showing. */
export function hasItems<T>(
  list: readonly T[] | null | undefined
): list is readonly T[] {
  return Boolean(list && list.length > 0)
}

const CURRENCY_MARK: Record<IndyCarCurrency, string> = {
  USD: "US$",
  EUR: "€",
  CAD: "C$"
}

/** "US$55", "€95" or "C$90", as the guides write prices. */
export function indyCarPrice(
  amount: number,
  currency: IndyCarCurrency
): string {
  return `${CURRENCY_MARK[currency]}${amount}`
}

/** What an empty price cell says. */
export function indyCarBlankPrice(
  reason: IndyCarPriceBlankReason | null | undefined
): string {
  return reason === "checkout_only" ? "Shown at checkout only" : "No price yet"
}

/** "About 21.6 km (13 miles)": a road distance read from a map. */
export function indyCarRoadDistance(km: number): string {
  const text = formatDistanceKm(km, { approximate: true, style: "long" })
  return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : ""
}
