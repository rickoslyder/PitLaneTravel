/**
 * The home page's upcoming-races shelf: which races each series tab shows, and
 * the small serialisable card each one becomes. Built on the server, so the
 * client only switches between ready lists.
 */

import { ticketCardChipLabel } from "@/components/races/tickets/ticket-presentation"
import {
  HOME_SERIES_ORDER,
  homeSeriesSlugs,
  seriesBadgeLabel
} from "@/lib/home-page-copy"
import {
  officialTicketStatusEntry,
  publicTicketListingState
} from "@/lib/public-ticket-status"
import { formatRaceWeekendLabel } from "@/lib/race-datetime"
import {
  raceCardImage,
  raceCardPhotoKind,
  type RaceImageCredit
} from "@/lib/race-series-image"
import { TICKET_TILE_LABELS, ticketChip } from "@/lib/race-tile"
import type { TicketChipStatus } from "@/lib/race-tile"
import type { RaceWithCircuitAndSeries } from "@/types/database"

export const HOME_SHELF_SIZE = 6

export type StatusTone = "green" | "amber" | "grey" | null

export type HomeTicketStatus = {
  state: TicketChipStatus
  chipLabel: string
  tone: StatusTone
} | null

export type HomeRaceCard = {
  id: string
  href: string
  name: string
  series: { slug: string; label: string }
  circuit: string
  location: string
  dateLabel: string
  status: HomeTicketStatus
  media:
    | {
        kind: "photo"
        src: string
        alt: string
        credit: RaceImageCredit | null
      }
    | { kind: "plate" }
}

export type HomeShelfTab = {
  /** "all" or a series slug. */
  slug: string
  label: string
  caption: string
  cards: HomeRaceCard[]
}

export type HomeShelf = {
  lead: string
  tabs: HomeShelfTab[]
}

const TONES: Partial<Record<TicketChipStatus, StatusTone>> = {
  on_sale: "green",
  waitlist: "amber",
  register_interest: "amber",
  renewals_or_presale_only: "amber",
  sold_out: "grey"
}

function statusLabel(status: TicketChipStatus, slug?: string | null): string {
  const chipLabel = officialTicketStatusEntry(slug)?.chipLabel
  if (chipLabel) return chipLabel
  if (status === "on_sale") return ticketCardChipLabel({ status })
  if (status === "sold_out") return "Sold out"
  if (status === "coming_soon") return TICKET_TILE_LABELS.coming_soon
  if (status === "listed" || status === "not_listed") return ""
  return TICKET_TILE_LABELS[status]
}

/**
 * The same status the calendar shows. Races that only have stored ticket rows,
 * or nothing at all, carry no chip.
 */
export function homeTicketStatus(
  race: { slug?: string | null },
  hasListings: boolean
): HomeTicketStatus {
  const chip = ticketChip({
    slug: race.slug,
    listingState: publicTicketListingState({ hasListings, slug: race.slug })
  })
  if (!chip || chip.status === "listed" || chip.status === "not_listed") {
    return null
  }
  return {
    state: chip.status,
    chipLabel: statusLabel(chip.status, race.slug),
    tone: TONES[chip.status] ?? null
  }
}

function raceTime(race: { date: string }): number {
  const time = new Date(race.date).getTime()
  return Number.isFinite(time) ? time : Number.POSITIVE_INFINITY
}

function byDate(a: { date: string }, b: { date: string }): number {
  return raceTime(a) - raceTime(b)
}

/** A venue photograph the shelf may show, or null. Maps and action shots stay off it. */
function venuePhoto(race: RaceWithCircuitAndSeries) {
  const image = raceCardImage(race)
  if (!image.src || raceCardPhotoKind(image.src) !== "venue") return null
  return { src: image.src, alt: image.alt, credit: image.credit }
}

function toCard(
  race: RaceWithCircuitAndSeries,
  ticketed: ReadonlySet<string>
): HomeRaceCard {
  const slug = race.series?.slug ?? "f1"
  const photo = venuePhoto(race)
  return {
    id: race.id,
    href: `/races/${race.slug || race.id}`,
    name: race.name,
    series: { slug, label: seriesBadgeLabel(slug) },
    circuit: race.circuit?.name ?? "",
    location: [race.circuit?.location, race.country].filter(Boolean).join(", "),
    dateLabel: formatRaceWeekendLabel(race),
    status: homeTicketStatus(race, ticketed.has(race.id)),
    media: photo ? { kind: "photo", ...photo } : { kind: "plate" }
  }
}

/**
 * One race per series, in date order. Each series prefers its earliest race
 * with a venue photo, and no photo appears twice on the shelf.
 */
export function selectAllShelfRaces(
  races: readonly RaceWithCircuitAndSeries[],
  seriesSlugs: readonly string[] = HOME_SERIES_ORDER
): RaceWithCircuitAndSeries[] {
  const used = new Set<string>()
  const picks: RaceWithCircuitAndSeries[] = []
  for (const slug of seriesSlugs) {
    const queue = races
      .filter(race => race.series?.slug === slug)
      .map(race => ({ race, photo: venuePhoto(race)?.src ?? null }))
      .sort(
        (a, b) => Number(!a.photo) - Number(!b.photo) || byDate(a.race, b.race)
      )
    const pick = queue.find(entry => !entry.photo || !used.has(entry.photo))
    if (!pick) continue
    if (pick.photo) used.add(pick.photo)
    picks.push(pick.race)
  }
  return picks.sort(byDate)
}

function plural(count: number, noun: string): string {
  return count === 1 ? noun : `${noun}s`
}

function shelfLead(races: readonly RaceWithCircuitAndSeries[]): string {
  const years = new Set(races.map(race => new Date(race.date).getUTCFullYear()))
  const count = races.length
  const when =
    years.size === 1
      ? `${count} ${plural(count, "race")} in ${[...years][0]}`
      : `${count} upcoming ${plural(count, "race")}`
  return `${when}. Pick a series.`
}

export function buildHomeShelf(
  races: readonly RaceWithCircuitAndSeries[],
  ticketedRaceIds: readonly string[] | null = null
): HomeShelf {
  const ticketed = new Set(ticketedRaceIds ?? [])
  const card = (race: RaceWithCircuitAndSeries) => toCard(race, ticketed)
  const slugs = homeSeriesSlugs().filter(slug =>
    races.some(race => race.series?.slug === slug)
  )
  const all = selectAllShelfRaces(races, slugs)

  return {
    lead: shelfLead(races),
    tabs: [
      {
        slug: "all",
        label: "All",
        caption: `${all.length} of ${races.length} ${plural(races.length, "race")}, one per series`,
        cards: all.map(card)
      },
      ...slugs.map(slug => {
        const inSeries = races
          .filter(race => race.series?.slug === slug)
          .sort(byDate)
        const shown = inSeries.slice(0, HOME_SHELF_SIZE)
        const label = seriesBadgeLabel(slug)
        return {
          slug,
          label,
          caption: `${shown.length} of ${inSeries.length} ${label} ${plural(inSeries.length, "race")}`,
          cards: shown.map(card)
        }
      })
    ]
  }
}
