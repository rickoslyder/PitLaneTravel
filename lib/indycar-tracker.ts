/** Display rules for the 2027 IndyCar on-sale tracker. Pure, so testable. */

import {
  INDYCAR_TICKET_STATUSES,
  type IndycarTicketCurrency,
  type IndycarTicketStatus,
  type IndycarTrackerRow
} from "@/data/guides/indycar-2027-ticket-tracker"
import { formatCalendarDayRange } from "@/lib/race-datetime"

export const INDYCAR_STATUS_LABELS: Record<IndycarTicketStatus, string> = {
  on_sale: "On sale",
  renewals_or_presale_only: "Applications only",
  coming_soon: "Not on sale yet",
  not_on_sale_yet: "Not on sale yet",
  sold_out: "Sold out"
}

export const PRICE_NOT_LISTED = "Not listed yet"

const SYMBOLS: Record<IndycarTicketCurrency, string> = {
  USD: "$",
  EUR: "€",
  CAD: "C$"
}

export function formatTrackerMoney(
  value: number,
  currency: IndycarTicketCurrency
): string {
  return value === 0
    ? "Free"
    : `${SYMBOLS[currency]}${value.toLocaleString("en-US")}`
}

export type TrackerPriceCell =
  | { kind: "price"; amount: string; code: IndycarTicketCurrency | null }
  | { kind: "sold_out"; amount: string | null; code: string | null }
  | { kind: "blank"; label: string; note: string | null }

/** A price that is not published is never filled in with a guess. */
export function trackerPriceCell(
  row: Pick<
    IndycarTrackerRow,
    "status" | "lowestPrice" | "lowestPriceFrom" | "currency" | "priceBlankNote"
  >
): TrackerPriceCell {
  const value = row.lowestPrice
  const amount =
    value === null
      ? null
      : `${row.lowestPriceFrom ? "From " : ""}${formatTrackerMoney(value, row.currency)}`
  const code = value === null || value === 0 ? null : row.currency
  if (row.status === "sold_out") return { kind: "sold_out", amount, code }
  if (amount === null) {
    return {
      kind: "blank",
      label: PRICE_NOT_LISTED,
      note: row.priceBlankNote ?? null
    }
  }
  return { kind: "price", amount, code }
}

/** The race-day line, shown when it differs from the lowest price. */
export function trackerRaceDayLine(row: IndycarTrackerRow): string | null {
  if (row.status === "sold_out") return null
  if (row.lowestRaceDayPrice === null) {
    // A wholly blank row already says so in its price cell.
    if (row.lowestPrice === null) return null
    const note = row.raceDayBlankNote ? `. ${row.raceDayBlankNote}` : ""
    return `Race day: ${PRICE_NOT_LISTED}${note}`
  }
  if (row.lowestRaceDayPrice === row.lowestPrice) return null
  const from = row.lowestRaceDayPriceFrom ? "from " : ""
  return `Race day: ${from}${formatTrackerMoney(row.lowestRaceDayPrice, row.currency)}`
}

function calendarDay(iso: string) {
  const [year, month, day] = iso.split("-").map(Number)
  return { year, month, day }
}

function utc(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`)
}

const part = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format(
    utc(iso)
  )

/** "March 5–7, 2027". */
export function trackerDateRange(row: { start: string; end: string }): string {
  return formatCalendarDayRange(calendarDay(row.start), calendarDay(row.end))
}

/** "Sunday, March 7". */
export function trackerRaceDay(iso: string): string {
  return part(iso, { weekday: "long", month: "long", day: "numeric" })
}

/** The short card eyebrow: "Mar 5–7", "Jul 30–Aug 1". */
export function trackerShortDates(row: { start: string; end: string }): string {
  const month = (iso: string) => part(iso, { month: "short" })
  const day = (iso: string) => part(iso, { day: "numeric" })
  const first = `${month(row.start)} ${day(row.start)}`
  if (row.start === row.end) return first
  return month(row.start) === month(row.end)
    ? `${first}–${day(row.end)}`
    : `${first}–${month(row.end)} ${day(row.end)}`
}

export type TrackerSortKey = "date" | "name" | "status" | "price"
export type TrackerSortDirection = "ascending" | "descending"

const STATUS_ORDER: Record<IndycarTicketStatus, number> = {
  on_sale: 0,
  renewals_or_presale_only: 1,
  coming_soon: 2,
  not_on_sale_yet: 3,
  sold_out: 4
}

function compareBy(
  key: TrackerSortKey,
  a: IndycarTrackerRow,
  b: IndycarTrackerRow
): number {
  if (key === "name") return a.name.localeCompare(b.name, "en")
  if (key === "status") return STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
  if (key === "price") return (a.lowestPrice ?? 0) - (b.lowestPrice ?? 0)
  return a.raceDay.localeCompare(b.raceDay)
}

/**
 * Price sorts by face value, with no currency conversion. Rows with no price
 * stay at the end in both directions. Ties keep season order.
 */
export function sortTrackerRows(
  rows: readonly IndycarTrackerRow[],
  key: TrackerSortKey,
  direction: TrackerSortDirection = "ascending"
): IndycarTrackerRow[] {
  const sign = direction === "ascending" ? 1 : -1
  return [...rows].sort((a, b) => {
    if (key === "price") {
      const blankA = a.lowestPrice === null
      const blankB = b.lowestPrice === null
      if (blankA !== blankB) return blankA ? 1 : -1
    }
    return sign * compareBy(key, a, b) || a.round - b.round
  })
}

/** Statuses that have at least one race, in display order, with counts. */
export function trackerStatusCounts(
  rows: readonly IndycarTrackerRow[]
): Array<{ status: IndycarTicketStatus; count: number }> {
  return INDYCAR_TICKET_STATUSES.map(status => ({
    status,
    count: rows.filter(row => row.status === status).length
  })).filter(entry => entry.count > 0)
}

/** Where a race day sits between March 1 and September 30, 2027, in percent. */
export function seasonPosition(raceDay: string): number {
  const start = utc("2027-03-01").getTime()
  const end = utc("2027-09-30").getTime()
  const at = (utc(raceDay).getTime() - start) / (end - start)
  return Math.round(Math.min(1, Math.max(0, at)) * 10000) / 100
}
