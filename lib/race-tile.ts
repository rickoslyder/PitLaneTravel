/**
 * Pure helpers for the designed race tile shown when a race has no photo.
 */

import { officialTicketStatusEntry } from "@/lib/public-ticket-status"
import type { RaceTicketStatus } from "@/data/race-ticket-status"

export const TICKET_TILE_LABELS: Record<RaceTicketStatus, string> = {
  on_sale: "Tickets on sale",
  waitlist: "Waitlist open",
  coming_soon: "Tickets coming soon",
  register_interest: "Register interest"
}

export const TICKETS_LISTED_TILE_LABEL = "Tickets listed"
export const TICKETS_NOT_LISTED_TILE_LABEL = "Tickets not listed yet"

/**
 * The ticket chip for a tile. Finished and cancelled races have none.
 * Ticket rows win over the official-status catalogue, as on the card buttons.
 */
export function ticketTileLabel(options: {
  slug?: string | null
  listingState?: "listed" | "empty" | "unknown"
  finished?: boolean
  cancelled?: boolean
}): string | null {
  if (options.finished || options.cancelled) return null
  const entry = officialTicketStatusEntry(options.slug)
  if (entry?.status === "on_sale") return TICKET_TILE_LABELS.on_sale
  if (options.listingState === "listed") return TICKETS_LISTED_TILE_LABEL
  if (entry) return TICKET_TILE_LABELS[entry.status]
  if (options.listingState === "empty") return TICKETS_NOT_LISTED_TILE_LABEL
  return null
}
