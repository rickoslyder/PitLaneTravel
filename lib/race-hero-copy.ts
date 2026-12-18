/**
 * Words for the race hero: the standfirst, the meta line and the days count.
 * Pure, so the lengths and wording rules can be unit tested.
 */

import { formatDisplayDates } from "@/lib/brand-format"
import { plainInline } from "@/lib/inline-markdown"

export const STANDFIRST_MAX = 110
export const STANDFIRST_MOBILE_MAX = 90

/** Stock phrases a standfirst must not lean on. */
const STOCK_PHRASES =
  /\b(unforgettable|ultimate|thrill(?:s|ing)?|experience the|best seats in the house|adrenaline)\b/i

export interface Standfirst {
  text: string
  /** Short enough for the two-line deck under the 375 photo. */
  fitsMobile: boolean
}

/**
 * The first sentence of some real copy, when it is short enough. Null when
 * there is nothing true and short to say: the hero shows no standfirst then.
 */
export function heroStandfirst(
  source: string | null | undefined
): Standfirst | null {
  // Dates read month first, whatever order the stored copy wrote them in.
  const clean = source
    ? formatDisplayDates(source).replace(/\s+/g, " ").trim()
    : ""
  if (!clean) return null
  const first = /^(.+?[.!?])(?:\s|$)/.exec(clean)?.[1] ?? clean
  const text = first.trim()
  // Lengths and wording rules are judged on what the reader sees.
  const plain = plainInline(text)
  if (plain.length < 20 || plain.length > STANDFIRST_MAX) return null
  if (STOCK_PHRASES.test(plain)) return null
  return { text, fitsMobile: plain.length <= STANDFIRST_MOBILE_MAX }
}

/**
 * The venue line of the hero. The circuit is always named; the place is added
 * only when the circuit name does not already carry it.
 */
export function heroPlaceLines(input: {
  circuitName?: string | null
  location?: string | null
  country?: string | null
}): { short: string; long: string } {
  const circuit = input.circuitName?.trim() ?? ""
  const location = input.location?.trim() ?? ""
  const country = input.country?.trim() ?? ""
  const carries = (place: string) =>
    place !== "" && circuit.toLowerCase().includes(place.toLowerCase())
  if (!circuit) {
    const place = [location, country].filter(Boolean).join(", ")
    return { short: place, long: place }
  }
  const short =
    location && !carries(location) ? `${circuit}, ${location}` : circuit
  const tail = [location, country].filter(
    (part, index, all) =>
      part !== "" &&
      !carries(part) &&
      all.findIndex(other => other === part) === index
  )
  return { short, long: [circuit, ...tail].join(", ") }
}

/** Whole days from `now` to the race day, never below zero. */
export function daysToRaceDay(raceDate: Date, now: Date): number {
  const diff = raceDate.getTime() - now.getTime()
  return diff <= 0 ? 0 : Math.ceil(diff / 86_400_000)
}

/** "164 days to race day" and its 375 form "164 days to go". */
export function daysLines(days: number): { long: string; short: string } {
  if (days === 0) {
    return { long: "race day is today", short: "race day is today" }
  }
  const unit = days === 1 ? "day" : "days"
  return {
    long: `${days} ${unit} to race day`,
    short: `${days} ${unit} to go`
  }
}
