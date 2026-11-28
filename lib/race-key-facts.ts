import { format, parseISO } from "date-fns"
import {
  RACE_TICKET_STATUS,
  type RaceTicketStatus
} from "@/data/race-ticket-status"
import { raceHasFinished } from "@/lib/finished-race"
import { formatRaceCalendarDate } from "@/lib/race-datetime"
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
  coming_soon: "Coming soon (sign up for alerts)",
  register_interest: "Register interest (not on general sale yet)"
}

/** `2026-11-28` becomes "28 November 2026". */
function checkedOnLabel(checkedOn: string): string {
  const parsed = parseISO(checkedOn)
  if (Number.isNaN(parsed.getTime())) return checkedOn
  return `checked ${format(parsed, "d MMMM yyyy")}`
}

function raceDates(race: RaceWithDetails): string {
  const timeZoneId = race.circuit?.timezone_id
  if (race.weekend_start && race.weekend_end) {
    const start = formatRaceCalendarDate(
      race.weekend_start,
      { month: "short", day: "numeric" },
      timeZoneId
    )
    const end = formatRaceCalendarDate(race.weekend_end, undefined, timeZoneId)
    return start && end ? `${start} - ${end}` : start || end
  }
  return formatRaceCalendarDate(race.date, undefined, timeZoneId)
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

export function raceKeyFacts(race: RaceWithDetails, now: Date): RaceKeyFacts {
  const finished = raceHasFinished(race, now)
  const entry = race.slug ? RACE_TICKET_STATUS[race.slug] : undefined

  return {
    dates: raceDates(race),
    circuit: race.circuit?.name ?? null,
    location: distinctLocation(race.circuit?.name, race.circuit?.location),
    ticket:
      finished || !entry
        ? null
        : {
            label: TICKET_LABELS[entry.status],
            checkedOnLabel: checkedOnLabel(entry.checkedOn),
            sellerUrl: entry.sellerUrl,
            sellerName: entry.sellerName
          },
    finished
  }
}
