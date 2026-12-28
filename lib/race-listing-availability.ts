/**
 * The calendar's Availability facet. It asks the same ticket model the race
 * page renders (checked official status plus stored ticket rows), so a race
 * cannot be "On sale" on its page and missing from "Available" here.
 */

import type { TicketListingState } from "@/components/races/tickets/ticket-availability"
import { ticketCheckedListingApplies } from "@/components/races/tickets/ticket-presentation"
import { officialTicketOffer } from "@/config/official-ticket-sellers"
import { officialTicketStatusEntry } from "@/lib/public-ticket-status"
import { checkedListingStatus } from "@/lib/race-key-facts"
import { buildRaceTickets } from "@/lib/race-tickets-view-model"
import { ticketChip, type TicketChipStatus } from "@/lib/race-tile"

export type ListingAvailability = "available" | "sold_out" | "pending"

export type ListingTicketRow = {
  availability: string
  resellerUrl: string
}

/** Statuses that mean a general sale has not opened. */
const PENDING_CHIPS: readonly TicketChipStatus[] = [
  "waitlist",
  "coming_soon",
  "register_interest",
  "renewals_or_presale_only"
]

/** Null when the race is over or its ticket status is not known. */
export function listingAvailability(input: {
  race: {
    slug?: string | null
    name: string
    date: string
    status?: string | null
    weekend_start?: string | null
    weekend_end?: string | null
    season?: number | null
    series?: { slug?: string | null } | null
  }
  rows?: readonly ListingTicketRow[]
  listingState?: TicketListingState
  finished: boolean
}): ListingAvailability | null {
  const { race, finished } = input
  if (finished || race.status === "cancelled") return null

  // The Tickets section drops rows a newer check replaces; do the same.
  const checkedListing = checkedListingStatus(race.slug)
  const rows = (input.rows ?? []).filter(
    row =>
      !checkedListing ||
      !ticketCheckedListingApplies({
        availability: row.availability,
        resellerUrl: row.resellerUrl,
        checkedSellerUrl: checkedListing.sellerUrl,
        checkedStatus: checkedListing.status,
        replacesStoredListing: checkedListing.replacesStoredListing,
        raceDate: race.date
      })
  )
  const offer = officialTicketOffer({
    seriesSlug: race.series?.slug,
    season: race.season
  })
  const { status } = buildRaceTickets({
    race,
    rows: rows.map((row, index) => ({ id: index, title: "", ...row })),
    checked: officialTicketStatusEntry(race.slug) ?? null,
    storeOffer: offer ? { href: offer.href, label: offer.label } : null
  })
  if (status === "buy_now") return "available"
  if (status === "sold_out") return "sold_out"
  if (status === "waitlist" || status === "not_on_sale") return "pending"

  // No checked status or rows: fall back to what the card chip says.
  const chip = ticketChip({
    slug: race.slug,
    listingState: input.listingState
  })?.status
  if (chip === "on_sale") return "available"
  if (chip === "sold_out") return "sold_out"
  return chip && PENDING_CHIPS.includes(chip) ? "pending" : null
}
