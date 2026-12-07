import type { CircuitHubPhoto } from "@/lib/circuit-hub-data"

/**
 * IndyCar venue guide data. Every field is optional or nullable: a missing
 * value is not shown, and no field ever holds placeholder text. A fact that
 * is shown carries the page it came from.
 */

export type IndyCarVenueStatus = "built" | "pending"

export type IndyCarTrackType = "oval" | "road course" | "street circuit"

export type IndyCarCover = "covered" | "uncovered" | "partly covered"

/** A value with the official page it was read from. */
export interface IndyCarSourced<T> {
  value: T
  sourceUrl: string
}

export interface IndyCarWeekend {
  /** First and last day of the event weekend, `yyyy-MM-dd`. */
  start: string
  end: string
}

export interface IndyCarAtAGlance {
  trackType?: IndyCarSourced<IndyCarTrackType> | null
  /** Lap length in kilometres, as published. Shown with miles. */
  lengthKm?: IndyCarSourced<number> | null
  turns?: IndyCarSourced<number> | null
  laps?: IndyCarSourced<number> | null
  /** Scheduled race distance in kilometres. Shown with miles. */
  raceDistanceKm?: IndyCarSourced<number> | null
  /** Year or short phrase, for example "1911". */
  firstIndyCarRace?: IndyCarSourced<string> | null
  capacityNote?: IndyCarSourced<string> | null
  ticketsFromText?: IndyCarSourced<string> | null
  kidsPolicyText?: IndyCarSourced<string> | null
}

export interface IndyCarWatchCard {
  name: string
  view?: string | null
  cover?: IndyCarCover | null
  sun?: string | null
  priceBandText?: string | null
  bestFor?: string | null
  sourceUrl: string
}

export interface IndyCarScheduleItem {
  /** Local clock time as published, for example "10:30 a.m.". */
  time?: string | null
  text: string
}

export interface IndyCarScheduleDay {
  /** `yyyy-MM-dd`. */
  date: string
  label?: string | null
  items: IndyCarScheduleItem[]
}

export interface IndyCarWeekendSchedule {
  days?: IndyCarScheduleDay[] | null
  /** For example "Session times not yet published". */
  scheduleStatusText?: string | null
  sourceUrl?: string | null
}

export interface IndyCarWhatToBring {
  allowed?: string[] | null
  notAllowed?: string[] | null
  bagRule?: string | null
  sourceUrl: string
}

export interface IndyCarGettingThereHighlight {
  title: string
  text: string
  sourceUrl?: string | null
}

export interface IndyCarFanTip {
  text: string
  sourceLabel: string
  sourceUrl: string
  /** `yyyy-MM-dd`, when the tip was written or last checked. */
  dated?: string | null
}

export interface IndyCarFaqItem {
  question: string
  answer: string
}

export interface IndyCarSource {
  label: string
  url: string
  /** `yyyy-MM-dd`. */
  checkedOn: string
}

export interface IndyCarVenue {
  /** Circuit hub slug, as in `content/circuit-hubs/`. */
  slug: string
  /** Circuit name for the picker and headings. */
  name: string
  status: IndyCarVenueStatus
  /** Official event name. */
  eventName?: string | null
  weekend?: IndyCarWeekend | null
  /** Race day or days, `yyyy-MM-dd`. Two entries for a doubleheader. */
  raceDays?: string[] | null
  atAGlance?: IndyCarAtAGlance | null
  whereToWatch?: IndyCarWatchCard[] | null
  weekendSchedule?: IndyCarWeekendSchedule | null
  whatToBring?: IndyCarWhatToBring | null
  gettingThereHighlights?: IndyCarGettingThereHighlight[] | null
  fanTips?: IndyCarFanTip[] | null
  faq?: IndyCarFaqItem[] | null
  sources?: IndyCarSource[] | null
  /** Empty until a person has cleared each image. */
  photos?: CircuitHubPhoto[] | null
}
