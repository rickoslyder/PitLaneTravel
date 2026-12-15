/**
 * NASCAR Cup Series weekend data. Everything here comes from the series'
 * public schedule and track feeds, or from a venue's own pages, and carries
 * the address it was read from and the day it was checked (`yyyy-MM-dd`).
 * A field without a published value is null, and the page then says
 * "Not announced yet (checked <date>)" or leaves the card out.
 */

import type { CircuitType } from "@/data/indycar-circuit-types"
import type { DatedSource } from "@/lib/dated-check"

export type NascarSeriesKey = "cup" | "oreilly" | "truck"

/** One race of the official 2027 schedule feed. */
export interface NascarFeedEvent {
  feedId: number
  series: NascarSeriesKey
  /** Race day, `yyyy-MM-dd`. The feed gives no start time. */
  date: string
  name: string
  trackId: number
  laps: number | null
  /** Scheduled distance in miles. */
  miles: number | null
  broadcaster: string | null
  /** False for the Clash, the Duels and the All-Star Race. */
  points: boolean
}

/** One venue of the official track feed. */
export interface NascarFeedTrack {
  id: number
  name: string
  /** The feed's own class: Superspeedway, Intermediate, Short Track, ... */
  feedType: string
  surface: string | null
  lengthMiles: number | null
  /** Banking in degrees, as the feed writes it. */
  banking: string | null
  turns: number | null
  city: string
  state: string
  yearBuilt: number | null
  ticketsUrl: string | null
  siteUrl: string | null
}

/** A venue pin: the centre of the venue's ZIP code or city (US Census Bureau). */
export interface NascarVenueLocation {
  trackId: number
  latitude: number
  longitude: number
  basis: "zip" | "city"
}

export interface NascarWeekendSession {
  event: NascarFeedEvent
  /** Weekday of the race day, for example "Friday". */
  weekday: string
  /** "Not announced yet (checked ...)" is added by the card, not stored. */
  startTime: string | null
}

/** One Cup race with the Truck and O'Reilly races of its weekend. */
export interface NascarWeekend {
  /** Slug of the race page: `{event}-nascar-2027`. */
  slug: string
  /** The Cup race, or the non-points event the weekend is built around. */
  cup: NascarFeedEvent
  /** Name shown on the page. */
  displayName: string
  /** 1 to 36 for points races, 37 and up for non-points events. */
  round: number
  venue: NascarVenue
  /** Truck, then O'Reilly, at the same venue in the three days before. */
  support: NascarFeedEvent[]
  /** The Duels, which are run on the Thursday of Daytona 500 week. */
  duels: NascarFeedEvent[]
  /** First day of the weekend, `yyyy-MM-dd`. */
  start: string
  /** Last day of the weekend, `yyyy-MM-dd`. */
  end: string
}

export interface NascarVenue {
  trackId: number
  /** Circuit page slug: the slugified circuit name. */
  slug: string
  /** True when the site already has a circuit page at `/circuits/{slug}`. */
  hasCircuitPage: boolean
  /** Short name for chips and map labels, for example "Daytona". */
  shortName: string
  track: NascarFeedTrack
  circuitType: CircuitType
  location: NascarVenueLocation | null
  /** IANA zone of the venue, for turning a local start time into UK time. */
  timeZone: string
}

export type NascarAvailability =
  | "on_sale"
  | "limited"
  | "sold_out"
  | "waitlist"
  | "not_on_sale"

/** One camping, parking or seating area, placed on the oval. */
export interface NascarArea {
  id: string
  name: string
  /** Position id from the venue's `positions`. */
  positionId: string
  kind: "camping" | "seating" | "parking"
  availability: NascarAvailability
  /** Facts as the venue lists them, for example "Surface: Gravel". */
  facts: string[]
  /** Why the status is not plain, for example "Front row sold out". */
  availabilityNote?: string | null
  /** What the venue says it includes. */
  includes?: string | null
  /** The venue's own words on the view. Never our rating. */
  viewText?: string | null
  /** View rating from a published source, 1 to 5. Omitted when none exists. */
  viewRating?: number | null
  /** Price tier from a published price list, 1 (lowest) to 4. */
  priceTier?: number | null
  /** Price as the seller writes it. Null while none is published. */
  priceText?: string | null
}

export interface NascarPosition {
  id: string
  label: string
  /** Where on the track, for example "Inside Turn 1". */
  note?: string | null
}

/** Rows of the price-by-date table: one ticket day per row. */
export interface NascarPriceTable {
  /** Column headings after the day, for example "Adult ticket". */
  columns: string[]
  rows: {
    label: string
    /** Race day or days as written, for example "Sunday, June 6". */
    dateText: string
    /** One cell per column. Null is "Not announced yet". */
    cells: (string | null)[]
    status: NascarAvailability
  }[]
  /** A line under the table, such as where the full prices are listed. */
  note: string | null
  source: DatedSource
}

export interface NascarAirport {
  code: string
  name: string
  /** Distance to the track in kilometres, as the source gives it. */
  distanceKm: number | null
  /** Drive time as a source writes it. Null while none is published. */
  driveTimeText: string | null
  note: string | null
  source: DatedSource | null
}

export interface NascarTailgateCard {
  title: string
  body: string
  facts: string[]
}

/** What a venue's own pages say about one weekend, read on `checkedOn`. */
export interface NascarVenueGuide {
  /** Feed id of the Cup race this guide is for. */
  cupFeedId: number
  startTimes: {
    cup: string | null
    oreilly: string | null
    truck: string | null
  }
  startTimeSource: DatedSource
  /** Race names as the venue's own pages write them, where they differ from the feed. */
  raceNames?: Partial<Record<NascarSeriesKey, string>>
  ticketsOnSale: boolean | null
  ticketSource: DatedSource
  priceTable: NascarPriceTable | null
  campingSource: DatedSource | null
  /** One line on when camping opens and closes, as the venue writes it. */
  campingNote: string | null
  positions: NascarPosition[]
  areas: NascarArea[]
  airports: NascarAirport[]
  tailgating: NascarTailgateCard[]
  /** Source of the airport and drive cards. */
  gettingThereSource: DatedSource | null
}
