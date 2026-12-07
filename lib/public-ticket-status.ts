/**
 * Shared ticket-status view for race heroes, cards and Key facts.
 * A race is treated as having a ticket source when it has ticket or
 * package rows, or an official seller link. Every surface reads this
 * helper so the hero and Key facts cannot disagree.
 */

import {
  RACE_TICKET_STATUS,
  type RaceTicketStatusEntry
} from "@/data/race-ticket-status"

export function officialTicketStatusEntry(
  slug?: string | null
): RaceTicketStatusEntry | undefined {
  return slug ? RACE_TICKET_STATUS[slug] : undefined
}

/** Official seller href, or null when the stored URL is missing or unsafe. */
export function officialSellerHref(
  entry?: RaceTicketStatusEntry | null
): string | null {
  if (!entry?.sellerUrl) return null
  const trimmed = entry.sellerUrl.trim()
  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    return null
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null
  if (parsed.pathname.includes("/api/redirect")) return null
  return parsed.toString()
}

/**
 * True when ticket or package rows exist, or the official-status
 * catalogue has a usable seller link for this race.
 */
export function raceHasTicketSource(options: {
  hasListings: boolean
  slug?: string | null
}): boolean {
  if (options.hasListings) return true
  return officialSellerHref(officialTicketStatusEntry(options.slug)) !== null
}

/**
 * The "Tickets aren't listed yet" note is only for races with no rows
 * and no official seller link.
 */
export function showTicketsNotListedNote(options: {
  hasListings: boolean
  slug?: string | null
  finished?: boolean
}): boolean {
  if (options.finished) return false
  return !raceHasTicketSource(options)
}

/**
 * Hero and card CTAs: Find tickets when rows exist, or when official
 * tickets are on sale at a usable seller link. Other known statuses
 * (waitlist, register interest, not on sale yet) keep the empty CTA
 * without the "aren't listed" note.
 */
export function publicTicketListingState(options: {
  hasListings: boolean
  slug?: string | null
}): "listed" | "empty" {
  if (options.hasListings) return "listed"
  const entry = officialTicketStatusEntry(options.slug)
  if (entry?.status === "on_sale" && officialSellerHref(entry)) {
    return "listed"
  }
  return "empty"
}
