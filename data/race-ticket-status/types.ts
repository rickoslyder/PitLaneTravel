export type RaceTicketStatus =
  | "on_sale"
  | "waitlist"
  | "coming_soon"
  | "register_interest"
  /** Only existing holders or a presale can buy. */
  | "renewals_or_presale_only"
  | "sold_out"

import type { TicketCoverage } from "@/lib/ticket-coverage"

export type { TicketCoverage } from "@/lib/ticket-coverage"

export interface RaceTicketPriceLine {
  label: string
  price: string
  /** The day or days this price covers, as the seller states them. */
  covers: TicketCoverage
}

/**
 * A price the headline or note quotes below the cheapest race-day line without
 * being a line itself, and why it is not a cheaper way in on race day.
 */
export interface RaceTicketOtherPrice {
  price: string
  reason:
    | "add_on"
    | "concession"
    | "not_race_day"
    | "other_offer"
    | "price_history"
    | "sold_out"
}

/** Entry prices as listed by the seller on the date in `checkedOn`. */
export interface RaceTicketPrices {
  headline: string
  lines: readonly RaceTicketPriceLine[]
  note: string
  otherPrices?: readonly RaceTicketOtherPrice[]
  /** Optional fee wording for this seller on the pass cards and in Cost for two. */
  feeOverride?: "No booking fees on the F1 store."
}

export interface RaceTicketStatusEntry {
  status: RaceTicketStatus
  checkedOn: string
  sellerUrl: string
  sellerName: string
  /** yyyy-MM-dd that sales opened, when an official source gives it. */
  onSaleDate?: string
  /** The official announcement that gives `onSaleDate`. */
  onSaleSourceUrl?: string
  /**
   * yyyy-MM-dd that single-day tickets open, when that differs from the main
   * sale and an official source gives it. Kept apart from `onSaleDate` so a
   * race already on general sale does not read as opening on this date.
   */
  singleDayOnSaleDate?: string
  /** The official announcement that gives `singleDayOnSaleDate`. */
  singleDayOnSaleSourceUrl?: string
  prices?: RaceTicketPrices
  /**
   * The race's calendar dates when it runs over more than one, such as a
   * 24-hour race. Otherwise the race's own date is its race day.
   */
  raceDates?: readonly string[]
  /**
   * This check is newer than the stored ticket rows, so the Tickets tab shows
   * it in place of a row that still says "not on sale".
   */
  replacesStoredListing?: boolean
  /**
   * Wording for this race where the status label doesn't fit, such as a race
   * that takes ticket applications. `label` replaces the Key facts label and
   * `chipLabel` replaces the short chip on the hero, cards and listings.
   */
  label?: string
  chipLabel?: string
}
