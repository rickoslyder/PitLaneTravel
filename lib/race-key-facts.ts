import {
  type RaceTicketPrices,
  type RaceTicketStatus
} from "@/data/race-ticket-status"
import {
  officialSellerHref,
  officialTicketStatusEntry
} from "@/lib/public-ticket-status"
import { raceHasFinished } from "@/lib/finished-race"
import {
  formatIsoCalendarDay,
  formatRaceWeekendLabel
} from "@/lib/race-datetime"
import type { RaceWithDetails } from "@/types/race"

export interface RaceKeyFactsTicket {
  label: string
  checkedOnLabel: string
  sellerUrl: string
  sellerName: string
  prices?: RaceTicketPrices
  onSaleSourceUrl?: string
  /** Status of the checked entry when it can override stored rows. */
  status?: RaceTicketStatus
  /** True when the checked entry replaces stored ticket rows. */
  replacesStoredListing?: boolean
  /** The entry's short chip wording, where the catalogue sets one. */
  chipLabel?: string
  singleDayOnSaleDate?: string
  singleDayOnSaleSourceUrl?: string
}

export interface RaceKeyFacts {
  dates: string
  circuit: string | null
  location: string | null
  ticket: RaceKeyFactsTicket | null
  finished: boolean
}

const TICKET_LABELS: Record<RaceTicketStatus, string> = {
  on_sale: "On sale",
  waitlist: "Waitlist open (not on general sale yet)",
  coming_soon: "Not on sale yet (sign up for alerts)",
  register_interest: "Register interest (not on general sale yet)",
  renewals_or_presale_only:
    "Renewals or presale only (not on general sale yet)",
  sold_out: "Sold out at the official seller"
}

/**
 * The checked status that outranks stored ticket rows, or null when the rows
 * stand. A waitlist entry never replaces stored rows; a flagged entry or an
 * on-sale/sold-out check can.
 */
export function checkedListingStatus(
  slug: string | null | undefined
): RaceKeyFactsTicket | null {
  const entry = officialTicketStatusEntry(slug)
  if (!entry || entry.status === "waitlist") return null
  const eligible =
    entry.replacesStoredListing ||
    entry.status === "on_sale" ||
    entry.status === "sold_out"
  if (!eligible) return null
  const fact = ticketKeyFact(slug)
  if (!fact) return null
  return {
    ...fact,
    status: entry.status,
    replacesStoredListing: Boolean(entry.replacesStoredListing)
  }
}

/** `2026-11-28` becomes "checked November 28, 2026". */
function checkedOnLabel(checkedOn: string): string {
  return `checked ${formatIsoCalendarDay(checkedOn)}`
}

/** Weekend range, or the race date when no weekend is stored. */
export function raceDatesLabel(race: {
  date: string
  weekend_start?: string | null
  weekend_end?: string | null
  circuit?: { timezone_id?: string | null } | null
}): string {
  return formatRaceWeekendLabel(race)
}

function distinctLocation(
  name: string | null | undefined,
  location: string | null | undefined
): string | null {
  const trimmed = location?.trim()
  if (!trimmed) return null
  if (name && trimmed.toLowerCase() === name.trim().toLowerCase()) return null
  return trimmed
}

/** The dated ticket fact shared by race pages and circuit hubs. */
export function ticketKeyFact(
  slug: string | null | undefined
): RaceKeyFactsTicket | null {
  const entry = officialTicketStatusEntry(slug)
  const sellerUrl = officialSellerHref(entry)
  if (!entry || !sellerUrl) return null

  const since =
    entry.status === "on_sale" && entry.onSaleDate
      ? ` since ${formatIsoCalendarDay(entry.onSaleDate)}`
      : ""

  return {
    label: `${entry.label ?? TICKET_LABELS[entry.status]}${since}`,
    checkedOnLabel: checkedOnLabel(entry.checkedOn),
    sellerUrl,
    sellerName: entry.sellerName,
    ...(entry.prices ? { prices: entry.prices } : {}),
    ...(entry.onSaleSourceUrl
      ? { onSaleSourceUrl: entry.onSaleSourceUrl }
      : {}),
    ...(entry.chipLabel ? { chipLabel: entry.chipLabel } : {}),
    ...(entry.singleDayOnSaleDate
      ? { singleDayOnSaleDate: entry.singleDayOnSaleDate }
      : {}),
    ...(entry.singleDayOnSaleSourceUrl
      ? { singleDayOnSaleSourceUrl: entry.singleDayOnSaleSourceUrl }
      : {})
  }
}

export function raceKeyFacts(race: RaceWithDetails, now: Date): RaceKeyFacts {
  const finished = raceHasFinished(race, now)

  return {
    dates: raceDatesLabel(race),
    circuit: race.circuit?.name ?? null,
    location: distinctLocation(race.circuit?.name, race.circuit?.location),
    ticket: finished ? null : ticketKeyFact(race.slug),
    finished
  }
}
