import type {
  RaceTicketOtherPrice,
  TicketCoverage
} from "@/data/race-ticket-status/types"
import type { CircuitHubPhoto } from "@/lib/circuit-hub-data"

/**
 * IndyCar venue guide data. A venue carries two halves: `racePage`, for the
 * race page of its 2027 race, and `circuitGuide`, for the IndyCar block on its
 * circuit page. Every field is optional or nullable: a missing value is not
 * shown, and no field holds placeholder text. Where a fact names its page,
 * the page travels with it.
 */

export type IndyCarVenueStatus = "built" | "pending"

/** A link inside running text. A site path opens in the same tab. */
export interface IndyCarLink {
  text: string
  url: string
}

/** A source link, with the day it was checked, `yyyy-MM-dd`. */
export interface IndyCarSourceLink extends IndyCarLink {
  checkedOn: string
}

/** One run of running text: plain text, or a link. */
export type IndyCarSegment = string | IndyCarLink

/** Running text: one string, or its text and links in order. */
export type IndyCarText = string | IndyCarSegment[]

/** Text with a bold lead-in, as written "**Lead:** text". */
export interface IndyCarLedText {
  /** The lead-in with its own punctuation, for example "Contact:". */
  lead: string
  text: IndyCarText
}

/** A paragraph: a string, text with links, or text with a bold lead-in. */
export type IndyCarParagraph = string | IndyCarSegment[] | IndyCarLedText

/** One row of an at-a-glance table. */
export interface IndyCarFactRow {
  label: string
  /** The fact, as plain text or with its links. */
  text: IndyCarText
  /** True for a value of a sentence or more. It takes the full row. */
  wide?: boolean
  /** The official page the fact was read from, when it names one. */
  sourceUrl?: string | null
}

export interface IndyCarAtAGlance {
  rows: IndyCarFactRow[]
  /** A line under the rows, such as the link to the ticket page. */
  note?: IndyCarText | null
}

/**
 * A list item: a sentence, text with its links, or a term with its text, as
 * in "Layout: oval".
 */
export type IndyCarListItem = string | IndyCarSegment[] | IndyCarLedText

export interface IndyCarScheduleItem {
  /** Local clock time as published, for example "10:30 AM". */
  time?: string | null
  text: string
}

export interface IndyCarScheduleDay {
  /** `yyyy-MM-dd`, the first day. Orders the cards and keys them. */
  date: string
  /** The dates as the venue writes them, for example "May 18–20". */
  dateText?: string | null
  label?: string | null
  items: IndyCarScheduleItem[]
}

/** One grandstand with its price for each sales window. */
export interface IndyCarStandCard {
  name: string
  /** One line per window: the window and the price as published. */
  prices: { label: string; text: string }[]
  /** Cover and seat facts as the venue states them. */
  facts: string[]
}

/** A table with an optional header row. The first cell of a row is its label. */
export interface IndyCarTable {
  columns?: string[] | null
  rows: string[][]
}

export interface IndyCarFanTip {
  /** The bold lead-in with its own punctuation, for example "Arrive early.". */
  lead?: string | null
  text: string
  sourceLabel: string
  sourceUrl: string
  /** `yyyy-MM-dd`, when the tip was last checked. */
  dated?: string | null
}

/** One source of a fan report, as written: "Fan report · May 2025". */
export interface IndyCarFanReport {
  label: string
  links: IndyCarLink[]
}

/** One fan-report card: what fans said, and the reports behind it. */
export interface IndyCarFanCard {
  title: string
  text: string
  reports: IndyCarFanReport[]
}

/**
 * Fan reports on one race. Opinions, framed as such by `intro`. Without
 * cards, `intro` is the whole block: reports are still being collected.
 */
export interface IndyCarFanBlock {
  intro: string
  cards: IndyCarFanCard[]
  /** Where the reports come from, as plain text or with its links. */
  footer?: IndyCarText
}

/**
 * One piece of a section. Each key is one shape, so a section lists its
 * parts in reading order.
 */
export type IndyCarBlock =
  | { paragraphs: IndyCarParagraph[] }
  | { list: { items: IndyCarListItem[]; title?: string } }
  | { table: IndyCarTable }
  | { days: IndyCarScheduleDay[] }
  | { stands: IndyCarStandCard[] }
  | { tips: IndyCarFanTip[] }

export interface IndyCarContentSection {
  /** Kebab-case stem of the heading anchor. Unique within its page half. */
  key: string
  /** The heading as written for the page. */
  title: string
  blocks: IndyCarBlock[]
  /** The page the section comes from, when it is one page. */
  sourceUrl?: string | null
}

export interface IndyCarFaqItem {
  question: string
  /** The answer, with its links. */
  answer: IndyCarText
}

export interface IndyCarSourceItem {
  /** The publisher, before the colon. */
  publisher: string
  /** What follows the colon, with its links. */
  text: Array<string | IndyCarSourceLink>
}

export interface IndyCarSources {
  intro: string
  items: IndyCarSourceItem[]
  /** Closing lines that are not sources, such as where distances come from. */
  notes?: string[] | null
}

/** The race page of the 2027 race at a venue. */
export interface IndyCarRacePage {
  /** The race as the page titles it. */
  title: string
  /** Ticket state in one line. The page adds the "Status" label. */
  statusText: string
  summary: IndyCarContentSection
  atAGlance: IndyCarAtAGlance
  schedule: IndyCarContentSection
  tickets: IndyCarContentSection
  whereToSit: IndyCarContentSection
  whatToBring: IndyCarContentSection
  raceDayTips: IndyCarContentSection
  fansSay: IndyCarFanSection
  lastRace: IndyCarContentSection
  faq: IndyCarFaqItem[]
  sources: IndyCarSources
}

/** A "What fans say" section: its heading around a fan block. */
export interface IndyCarFanSection extends IndyCarFanBlock {
  key: string
  title: string
}

/** The IndyCar block on the venue's circuit page. */
export interface IndyCarCircuitGuide {
  atAGlance: IndyCarAtAGlance
  trackFacts: IndyCarContentSection
  gettingThere: IndyCarContentSection
  gettingAround: IndyCarContentSection
  whereToStay: IndyCarContentSection
  whereToSit: IndyCarContentSection
  /** Fan reports on another race at the venue, when there are any. */
  fansSay?: IndyCarFanSection | null
  faq: IndyCarFaqItem[]
  sources: IndyCarSources
}

/**
 * Layout data for the race page template. Everything here is file-based; none
 * of it is a database column. Words that appear in the guide are read from
 * the guide, so the two cannot drift apart.
 */

export type IndyCarCurrency = "USD" | "EUR" | "CAD"

/** How sure we are of where a stand sits. Unmapped stands get no zone. */
export type IndyCarPositionConfidence = "official" | "approximate" | "unmapped"

export type IndyCarStandStatus = "on_sale" | "sold_out"

/** Why a price cell is empty. */
export type IndyCarPriceBlankReason = "checkout_only" | "not_on_sale"

export interface IndyCarLowestPrice {
  /** Face value, or null when none is published. */
  amount: number | null
  currency: IndyCarCurrency
  blankReason: IndyCarPriceBlankReason | null
}

/** A time of day, as written, and whether it can still change. */
export interface IndyCarTimeFact {
  text: string
  provisional: boolean
}

export interface IndyCarRaceData {
  /** Currency of every price of this race. */
  currency: IndyCarCurrency
  laps: number | null
  /** Race distance in kilometres. */
  distanceKm: number | null
  startTime: IndyCarTimeFact | null
  /** True while the published schedule can still change. */
  scheduleProvisional: boolean
  lowestPrice: IndyCarLowestPrice
}

export type IndyCarIcon =
  | "bike"
  | "bus"
  | "calendar"
  | "camping"
  | "car"
  | "flag"
  | "gauge"
  | "parking"
  | "plane"
  | "rideshare"
  | "ticket"
  | "train"
  | "users"

/** One at-a-glance tile. A null value is a gap, shown as a pending tile. */
export interface IndyCarTile {
  icon: IndyCarIcon
  label: string
  value: string | null
  meta?: string | null
  state?: "pending" | "warn"
  /** The official page that has, or will have, this fact. */
  link?: { text: string; url: string } | null
}

export interface IndyCarPriceCard {
  title: string
  price: number | null
  blankReason?: IndyCarPriceBlankReason | null
  /** The day or days this price covers. */
  covers: TicketCoverage
  /** Cheaper prices quoted in this card's text that are not race-day entry. */
  mentions?: readonly RaceTicketOtherPrice[]
  /** True when the price is the cheapest of several. */
  from?: boolean
  /** What the price buys, such as "three days". */
  unit?: string | null
  summary?: string | null
  includes: { included: boolean; text: string }[]
  foot?: string | null
  /** A link to another section of the same page. */
  footLink?: { text: string; sectionKey: string } | null
  featured?: boolean
}

export interface IndyCarZone {
  /** Matches `data-zone` on the venue's zone map. */
  id: string
  label: string
  note?: string | null
}

export interface IndyCarStandPrice {
  /** The sales window, as written. */
  label: string
  text: string
  low: number | null
  high: number | null
}

export interface IndyCarStandRow {
  name: string
  zoneId: string | null
  positionConfidence: IndyCarPositionConfidence
  status: IndyCarStandStatus
  prices: IndyCarStandPrice[]
  cover: string | null
}

export interface IndyCarSeating {
  /** "zone" filters a stand table; "view" only highlights the map. */
  pick: "zone" | "view"
  zones: IndyCarZone[]
  stands: IndyCarStandRow[]
  mapNote: string
  callout?: string | null
  /** Heading of the stand table. Default: "Race Day reserved seats". */
  tableTitle?: string | null
  /** The line under the stand prices. Default: the face-value note. */
  priceNote?: string | null
}

export interface IndyCarMapPin {
  title: string
  text: string
}

export interface IndyCarAirport {
  code: string
  name: string
  distanceKm: number | null
  notes: string[]
}

export interface IndyCarStayArea {
  name: string
  distanceKm: number | null
  note?: string | null
}

export interface IndyCarTravelMode {
  id: string
  icon: IndyCarIcon
  title: string
  intro?: string | null
  items: IndyCarListItem[]
  sourceUrl?: string | null
}

export interface IndyCarTemplate {
  race: IndyCarRaceData
  /** The date chip of the hero. */
  heroDateText: string
  /**
   * The "Dates" line of the race page's key facts, when the stored race
   * weekend says less than the guide does.
   */
  keyFactsDates?: string | null
  /** The place chip of the hero. */
  placeText: string
  tiles: IndyCarTile[]
  /** At-a-glance rows the tiles already say; the rest are listed below. */
  tileRowLabels: string[]
  trackCaption: string | null
  priceCards: IndyCarPriceCard[]
  /** The button to the official seller. */
  sellerCta: string
  seating: IndyCarSeating | null
  mapKey: IndyCarMapPin[]
  airports: IndyCarAirport[]
  stayAreas: IndyCarStayArea[]
  travelModes: IndyCarTravelMode[]
  /** Lines under the travel cards. */
  travelNotes: IndyCarParagraph[]
}

export interface IndyCarWeekend {
  /** First and last day of the event, `yyyy-MM-dd`. */
  start: string
  end: string
}

export interface IndyCarVenue {
  /** Circuit hub slug, as in `content/circuit-hubs/`. */
  slug: string
  /** Circuit name for the picker and headings. */
  name: string
  status: IndyCarVenueStatus
  /** The race title as its page shows it. */
  eventName?: string | null
  weekend?: IndyCarWeekend | null
  /** Race day or days, `yyyy-MM-dd`. Two entries for a doubleheader. */
  raceDays?: string[] | null
  /** Filled for a built venue. */
  racePage?: IndyCarRacePage | null
  circuitGuide?: IndyCarCircuitGuide | null
  /** Race page layout data. Without it the template shows its pending states. */
  template?: IndyCarTemplate | null
  /** Empty until a person has cleared each image. */
  photos?: CircuitHubPhoto[] | null
}
