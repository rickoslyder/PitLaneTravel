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
 */

import type { CircuitPhotoSlot } from "@/data/circuit-photos"
import { daytona5002027Presentation } from "@/data/guides/daytona-500-2027-planner-presentation"
import { f1RaceTripCost2027Presentation } from "@/data/guides/f1-race-trip-cost-2027-presentation"
import { f1WhichDayToGoPresentation } from "@/data/guides/f1-which-day-to-go-presentation"

/** One at-a-glance fact. Each `sources` string must appear in the guide's copy. */
export type GuideFact = {
  label: string
  value: string
  note?: string
  sources: readonly string[]
}

/** A licensed photograph already on the site's photograph credits page. */
export type GuidePhotoRef = {
  circuitSlug: string
  slot: CircuitPhotoSlot
  alt: string
}

export type GuideRow = { label: string; value: string }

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
  /** Shorter text for the tab button when a guide shows a whole week. */
  tab?: string
  summary: string
  sees: readonly GuideRow[]
  prices: readonly GuideRow[]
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

export type GuideBlock =
  | { type: "callout"; tone: "answer" | "note"; title: string; text: string }
  | {
      type: "cards"
      title?: string
      columns?: 2 | 3
      cards: readonly GuideCard[]
    }
  | {
      type: "days"
      title: string
      /** The heading of the ticket column. Defaults to the single-day price. */
      ticketLabel?: string
      days: readonly GuideDay[]
    }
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

export type GuidePresentation = {
  facts?: readonly GuideFact[]
  /** H2 anchor id -> blocks shown straight after that heading. */
  afterHeading?: Readonly<Record<string, readonly GuideBlock[]>>
}

const PRESENTATIONS: Readonly<Record<string, GuidePresentation>> = {
  "daytona-500-2027-planner": daytona5002027Presentation,
  "f1-which-day-to-go": f1WhichDayToGoPresentation,
  "f1-race-trip-cost-2027": f1RaceTripCost2027Presentation
}

export function getGuidePresentation(slug: string): GuidePresentation | null {
  return Object.prototype.hasOwnProperty.call(PRESENTATIONS, slug)
    ? PRESENTATIONS[slug]
    : null
}

/** Every slug that has presentation data. */
export function guidePresentationSlugs(): string[] {
  return Object.keys(PRESENTATIONS)
}
