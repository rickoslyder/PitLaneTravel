export type RaceTicketStatus =
  | "on_sale"
  | "waitlist"
  | "coming_soon"
  | "register_interest"
  /** Only existing holders or a presale can buy. */
  | "renewals_or_presale_only"
  | "sold_out"

export interface RaceTicketPriceLine {
  label: string
  price: string
}

/** Entry prices as listed by the seller on the date in `checkedOn`. */
export interface RaceTicketPrices {
  headline: string
  lines: readonly RaceTicketPriceLine[]
  note: string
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
  prices?: RaceTicketPrices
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
