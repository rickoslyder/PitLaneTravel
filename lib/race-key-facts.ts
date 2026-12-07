import { type RaceTicketStatus } from "@/data/race-ticket-status"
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
  coming_soon: "Sign up for alerts (not on general sale yet)",
  register_interest: "Register interest (not on general sale yet)",
  renewals_or_presale_only:
    "Renewals or presale only (not on general sale yet)",
  sold_out: "Sold out at the official seller"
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

  return {
    label: TICKET_LABELS[entry.status],
    checkedOnLabel: checkedOnLabel(entry.checkedOn),
    sellerUrl,
    sellerName: entry.sellerName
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
