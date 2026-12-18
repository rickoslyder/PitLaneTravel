import {
  RACE_TICKET_STATUS,
  type RaceTicketStatus
} from "@/data/race-ticket-status"

export type TicketStatusSummary = {
  /** Races for the season that have a checked status. */
  total: number
  onSale: number
  /** Waitlist, register interest, or renewals and presale only. */
  limited: number
  /** Not on general sale yet, with no waitlist or sign-up open. */
  notOnSale: number
  soldOut: number
  /** The oldest and newest `checkedOn` among those races, ISO dates. */
  oldestCheck: string
  newestCheck: string
}

const LIMITED: ReadonlySet<RaceTicketStatus> = new Set([
  "waitlist",
  "register_interest",
  "renewals_or_presale_only"
])

/**
 * Counts the checked ticket statuses for one season from the same data the
 * race pages read, so the numbers on a hub page match the race pages.
 */
export function ticketStatusSummary(season: number): TicketStatusSummary {
  const entries = Object.entries(RACE_TICKET_STATUS).filter(([slug]) =>
    slug.endsWith(`-${season}`)
  )
  const checks = entries.map(([, entry]) => entry.checkedOn).sort()
  return {
    total: entries.length,
    onSale: entries.filter(([, e]) => e.status === "on_sale").length,
    limited: entries.filter(([, e]) => LIMITED.has(e.status)).length,
    notOnSale: entries.filter(([, e]) => e.status === "coming_soon").length,
    soldOut: entries.filter(([, e]) => e.status === "sold_out").length,
    oldestCheck: checks[0] ?? "",
    newestCheck: checks[checks.length - 1] ?? ""
  }
}
