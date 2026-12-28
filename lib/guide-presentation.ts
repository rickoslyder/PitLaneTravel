/**
 * Optional, per-guide visual data for the shared guide template.
 *
 * Everything here restates the guide's own copy as short labels, numbers and
 * cards. Nothing is added that the guide does not already say. A guide with no
 * entry still gets the wide layout, the contents list and styled tables.
 *
 * Blocks are placed straight after an H2 heading, keyed by that heading's
 * anchor id. Each block is shown in addition to the section's text, never in
 * place of it.
 *
 * `hero` fills the hero image slot in the title block: one venue's credited
 * photograph, or a grid of venue cards. Guides without a `hero` here draw
 * their own (see resolveGuideHero), and a test holds every guide to one.
 */

import type { CircuitPhotoSlot } from "@/data/circuit-photos"
import type { IndyCarPhotoSlot } from "@/data/indycar-venue-photos"
import { leMans2027FirstTimerPresentation } from "@/data/guides/24-hours-of-le-mans-2027-first-timer-guide-presentation"
import { motogpWecFormulaETicketSalesPresentation } from "@/data/guides/2027-ticket-on-sale-dates-motogp-wec-formula-e-presentation"
import { f1HospitalityVsGrandstand2027Presentation } from "@/data/guides/f1-hospitality-vs-grandstand-2027-presentation"
import { indycarPhoenix2027PlannerPresentation } from "@/data/guides/indycar-phoenix-2027-planner-presentation"
import { longBeachGp2027Presentation } from "@/data/guides/long-beach-grand-prix-2027-tickets-travel-guide-presentation"
import { indycarRaceTripCost2027Presentation } from "@/data/guides/indycar-race-trip-cost-2027-presentation"
import { indycar2027TicketOnSalePresentation } from "@/data/guides/indycar-2027-ticket-on-sale-dates-presentation"
import { f1RaceTripCost2027Presentation } from "@/data/guides/f1-race-trip-cost-2027-presentation"
import { f1TicketsAfterYouBuyPresentation } from "@/data/guides/f1-tickets-after-you-buy-refunds-transfers-resale-presentation"
import { f1WhichDayToGoPresentation } from "@/data/guides/f1-which-day-to-go-presentation"
import { midOhio2027PlannerPresentation } from "@/data/guides/honda-indy-200-mid-ohio-2027-planner-presentation"
import { monacoGp2027Presentation } from "@/data/guides/monaco-grand-prix-2027-tickets-travel-guide-presentation"
import { motogp2027FirstTimerPresentation } from "@/data/guides/motogp-2027-first-timer-guide-presentation"
import { sachsenring2027Presentation } from "@/data/guides/motogp-sachsenring-2027-tickets-travel-guide-presentation"
import { spa2027TicketsPlannerPresentation } from "@/data/guides/6-hours-of-spa-2027-tickets-planner-presentation"
import { whereToStayF1RaceWeekendPresentation } from "@/data/guides/where-to-stay-f1-race-weekend-presentation"
import { abuDhabiGrandPrix2027Presentation } from "@/data/guides/abu-dhabi-grand-prix-travel-guide-presentation"
import { kansasSpeedway2027WeekendPresentation } from "@/data/guides/kansas-speedway-2027-indycar-nascar-weekend-guide-presentation"
import { barberIndycar2027Presentation } from "@/data/guides/barber-indycar-2027-tickets-travel-planner-presentation"
import { detroitGp2027Presentation } from "@/data/guides/detroit-grand-prix-2027-tickets-travel-guide-presentation"
import { britishMotogpSilverstone2027Presentation } from "@/data/guides/british-motogp-silverstone-2027-tickets-travel-guide-presentation"
import type { WhereToStayPhotoId } from "@/data/guides/where-to-stay-f1-race-weekend-photos"

/** One at-a-glance fact. Each `sources` string must appear in the guide's copy. */
export type GuideFact = {
  label: string
  value: string
  note?: string
  sources: readonly string[]
}

/**
 * A licensed photograph the site already holds and credits. It is looked up
 * in the circuit photographs first, then the IndyCar venue photographs, then
 * the race cards, so a guide never shows an image without its credit.
 */
export type GuidePhotoRef = {
  /** The circuit hub the venue's photographs are filed under. */
  circuitSlug?: string
  /** A circuit hub slot. Left out, the hub's hero photograph is used. */
  slot?: CircuitPhotoSlot
  /** An IndyCar venue slot, for a venue whose photographs are filed there. */
  indycarSlot?: IndyCarPhotoSlot
  /** A race whose card photograph stands in when the hub has none. */
  raceSlug?: string
  /** Uses the race card's photograph even when the hub has one. */
  raceCard?: boolean
  /** A photograph filed for one guide, by its id in that guide's list. */
  guidePhoto?: WhereToStayPhotoId
  /** Describes the photograph, unless the site's entry already does. */
  alt: string
}

export type GuideRow = { label: string; value: string }

/** One venue card in a multi-venue hero. */
export type GuideHeroVenue = {
  photo: GuidePhotoRef
  /** A short series or category label above the venue name. */
  eyebrow?: string
  /** The venue's name. */
  title: string
  /** A status chip, such as "On sale". */
  badge?: string
  rows: readonly GuideRow[]
  /** Where the card links, such as the circuit guide. */
  href?: string
  /** A line under the rows: where the photograph was taken. */
  note?: string
}

/** The hero image slot. */
export type GuideHero =
  /** One venue: its credited photograph beside the title. */
  | { kind: "venue"; photo: GuidePhotoRef; caption?: string }
  /** Several venues: a grid of cards, each with its credited photograph. */
  | {
      kind: "venues"
      title: string
      venues: readonly GuideHeroVenue[]
      caption?: string
    }

export type GuideCard = {
  title: string
  eyebrow?: string
  badge?: string
  photo?: GuidePhotoRef
  rows: readonly GuideRow[]
  note?: string
}

export type GuideDay = {
  id: string
  label: string
  summary: string
  sees: readonly GuideRow[]
  /** Left out where the guide gives no price for the day. */
  prices?: readonly GuideRow[]
  /** The heading of the price column. */
  pricesLabel?: string
  note?: string
}

export type GuideBar = {
  label: string
  value: number
  display: string
  emphasis?: boolean
}

export type GuideBarGroup = {
  title: string
  note?: string
  bars: readonly GuideBar[]
}

export type GuideStackLine = {
  label: string
  value: number
  display: string
}

export type GuideStackExample = {
  title: string
  lines: readonly GuideStackLine[]
  totalLabel: string
  totalDisplay: string
  note?: string
}

/** One dated stop on a timeline. */
export type GuideStop = {
  /** When, as the guide writes it. */
  when: string
  /** What happens. */
  what: string
  /** A second line, such as a time or a price. */
  detail?: string
  /** Draws the stop in the brand colour: the race, the deadline. */
  highlight?: boolean
}

export type GuideStep = { title: string; text: string }

/** One column of a checklist. */
export type GuideCheckGroup = {
  heading: string
  tone: "yes" | "no" | "note"
  items: readonly string[]
}

export type GuideBlock =
  | { type: "callout"; tone: "answer" | "note"; title: string; text: string }
  | {
      type: "cards"
      title?: string
      columns?: 2 | 3
      cards: readonly GuideCard[]
    }
  | { type: "days"; title: string; days: readonly GuideDay[] }
  | {
      type: "bars"
      title: string
      caption?: string
      groups: readonly GuideBarGroup[]
    }
  | {
      type: "stack"
      title: string
      caption?: string
      examples: readonly GuideStackExample[]
    }
  | {
      type: "timeline"
      title: string
      caption?: string
      stops: readonly GuideStop[]
    }
  | {
      type: "steps"
      title?: string
      caption?: string
      steps: readonly GuideStep[]
    }
  | { type: "checklist"; title: string; groups: readonly GuideCheckGroup[] }

export type GuidePresentation = {
  hero?: GuideHero
  facts?: readonly GuideFact[]
  /** H2 anchor id -> blocks shown straight after that heading. */
  afterHeading?: Readonly<Record<string, readonly GuideBlock[]>>
}

const PRESENTATIONS: Readonly<Record<string, GuidePresentation>> = {
  "2027-ticket-on-sale-dates-motogp-wec-formula-e":
    motogpWecFormulaETicketSalesPresentation,
  "24-hours-of-le-mans-2027-first-timer-guide":
    leMans2027FirstTimerPresentation,
  "6-hours-of-spa-2027-tickets-planner": spa2027TicketsPlannerPresentation,
  "f1-hospitality-vs-grandstand-2027":
    f1HospitalityVsGrandstand2027Presentation,
  "f1-race-trip-cost-2027": f1RaceTripCost2027Presentation,
  "indycar-2027-ticket-on-sale-dates": indycar2027TicketOnSalePresentation,
  "indycar-phoenix-2027-planner": indycarPhoenix2027PlannerPresentation,
  "long-beach-grand-prix-2027-tickets-travel-guide":
    longBeachGp2027Presentation,
  "indycar-race-trip-cost-2027": indycarRaceTripCost2027Presentation,
  "f1-tickets-after-you-buy-refunds-transfers-resale":
    f1TicketsAfterYouBuyPresentation,
  "f1-which-day-to-go": f1WhichDayToGoPresentation,
  "honda-indy-200-mid-ohio-2027-planner": midOhio2027PlannerPresentation,
  "monaco-grand-prix-2027-tickets-travel-guide": monacoGp2027Presentation,
  "motogp-2027-first-timer-guide": motogp2027FirstTimerPresentation,
  "motogp-sachsenring-2027-tickets-travel-guide": sachsenring2027Presentation,
  "where-to-stay-f1-race-weekend": whereToStayF1RaceWeekendPresentation,
  "abu-dhabi-grand-prix-travel-guide": abuDhabiGrandPrix2027Presentation,
  "kansas-speedway-2027-indycar-nascar-weekend-guide":
    kansasSpeedway2027WeekendPresentation,
  "barber-indycar-2027-tickets-travel-planner": barberIndycar2027Presentation,
  "detroit-grand-prix-2027-tickets-travel-guide":
    detroitGp2027Presentation,
  "british-motogp-silverstone-2027-tickets-travel-guide":
    britishMotogpSilverstone2027Presentation
}

export function getGuidePresentation(slug: string): GuidePresentation | null {
  return Object.prototype.hasOwnProperty.call(PRESENTATIONS, slug)
    ? PRESENTATIONS[slug]
    : null
}

/** Every photograph a presentation shows: its hero's and its cards'. */
export function guidePhotoRefs(
  presentation: GuidePresentation
): GuidePhotoRef[] {
  const refs: GuidePhotoRef[] = []
  const { hero } = presentation
  if (hero?.kind === "venue") refs.push(hero.photo)
  if (hero?.kind === "venues") {
    refs.push(...hero.venues.map(venue => venue.photo))
  }
  for (const blocks of Object.values(presentation.afterHeading ?? {})) {
    for (const block of blocks) {
      if (block.type !== "cards") continue
      for (const card of block.cards) {
        if (card.photo) refs.push(card.photo)
      }
    }
  }
  return refs
}

/** Every slug that has presentation data. */
export function guidePresentationSlugs(): string[] {
  return Object.keys(PRESENTATIONS)
}
