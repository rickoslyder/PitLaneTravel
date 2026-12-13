/**
 * Pure helpers for the ticket-status chip shared by race tiles, race cards and
 * race pages.
 */

import { officialTicketStatusEntry } from "@/lib/public-ticket-status"
import { seriesTicketSale } from "@/data/series-ticket-on-sale"
import type { RaceTicketStatus } from "@/data/race-ticket-status"

export const TICKET_TILE_LABELS: Record<RaceTicketStatus, string> = {
  on_sale: "Tickets on sale",
  waitlist: "Waitlist open",
  coming_soon: "Tickets not on sale yet",
  register_interest: "Register interest",
  renewals_or_presale_only: "Renewals or presale only",
  sold_out: "Tickets sold out"
}

export const TICKETS_LISTED_TILE_LABEL = "Tickets listed"
export const TICKETS_NOT_LISTED_TILE_LABEL = "Tickets not listed yet"

/** An official status, or what the ticket rows alone say. */
export type TicketChipStatus = RaceTicketStatus | "listed" | "not_listed"

export type TicketChip = { status: TicketChipStatus; label: string }

export type TicketChipOptions = {
  slug?: string | null
  listingState?: "listed" | "empty" | "unknown"
  finished?: boolean
  cancelled?: boolean
}

function official(status: RaceTicketStatus, slug?: string | null): TicketChip {
  const custom = officialTicketStatusEntry(slug)?.chipLabel
  return { status, label: custom ?? TICKET_TILE_LABELS[status] }
}

/**
 * The ticket chip for a race. Finished and cancelled races have none. An
 * official "on sale" or "sold out" wins; otherwise ticket rows win over the
 * official-status catalogue, as on the card buttons.
 */
export function ticketChip(options: TicketChipOptions): TicketChip | null {
  if (options.finished || options.cancelled) return null
  const entry = officialTicketStatusEntry(options.slug)
  if (entry?.status === "on_sale" || entry?.status === "sold_out") {
    return official(entry.status, options.slug)
  }
  if (options.listingState === "listed") {
    return { status: "listed", label: TICKETS_LISTED_TILE_LABEL }
  }
  if (entry) return official(entry.status, options.slug)
  if (options.listingState === "empty") {
    // The series on-sale guide, so the chip agrees with the line under it.
    const sale = seriesTicketSale(options.slug)
    if (sale) {
      const open =
        sale.status === "on_sale" &&
        (!sale.onSaleDate ||
          sale.onSaleDate <= new Date().toISOString().slice(0, 10))
      return official(open ? "on_sale" : "coming_soon")
    }
    return { status: "not_listed", label: TICKETS_NOT_LISTED_TILE_LABEL }
  }
  return null
}

export function ticketTileLabel(options: TicketChipOptions): string | null {
  return ticketChip(options)?.label ?? null
}
