/**
 * Server-rendered ticket state for a race page.
 * Dates use the site's month-first calendar format ("March 19, 2027").
 */

import { seriesTicketSale } from "@/data/series-ticket-on-sale"
import { officialTicketOffer } from "@/config/official-ticket-sellers"
import { formatIsoCalendarDay } from "@/lib/race-datetime"
import { plainOfficialTicketHref } from "@/components/races/tickets/ticket-availability"
import { TICKETS_NOT_LISTED_NOTE } from "@/components/races/tickets/ticket-presentation"
import { ticketKeyFact } from "@/lib/race-key-facts"
import { nascarWeekendBySlug } from "@/lib/nascar/weekends"

export const TICKETS_NOT_ON_SALE = "Tickets not on sale yet"

const SERIES_WITH_SALE_COPY = new Set([
  "indycar",
  "wec",
  "motogp",
  "formula-e",
  "nascar"
])

export type RaceTicketNotice = {
  /** "seller" names who sells the tickets without claiming a status. */
  kind: "on_sale" | "not_on_sale" | "seller"
  /** Full sentence, for the hero and for plain text. */
  message: string
  /** Text before a seller link that sits inside the sentence. */
  lead: string | null
  href: string | null
  linkLabel: string | null
}

export type RaceTicketState =
  | { kind: "tiers" }
  | { kind: "catalogue" }
  | { kind: "unlisted"; message: string }
  | RaceTicketNotice

function safeHref(url: string | null | undefined): string | null {
  return plainOfficialTicketHref(url)
}

function onSaleNotice(
  sellerName: string,
  sellerUrl: string,
  onSaleDate: string | null
): RaceTicketNotice {
  const href = safeHref(sellerUrl)
  const dateLabel = onSaleDate ? formatIsoCalendarDay(onSaleDate) : ""
  if (dateLabel) {
    return {
      kind: "on_sale",
      lead: `On sale from ${dateLabel} at `,
      linkLabel: sellerName,
      href,
      message: `On sale from ${dateLabel} at ${sellerName}`
    }
  }
  return {
    kind: "on_sale",
    lead: "On sale at ",
    linkLabel: sellerName,
    href,
    message: `On sale at ${sellerName}`
  }
}

/**
 * A NASCAR weekend whose ticket status we have not read: name the venue that
 * sells the tickets and link its ticket page from the official track feed.
 * No status is claimed.
 */
function nascarSellerNotice(
  slug: string | null | undefined
): RaceTicketNotice | null {
  const venue = nascarWeekendBySlug(slug)?.venue
  if (!venue) return null
  const href = safeHref(venue.track.ticketsUrl ?? venue.track.siteUrl)
  return {
    kind: "seller",
    lead: "Tickets are sold by ",
    linkLabel: href ? venue.track.name : null,
    href,
    message: `Tickets are sold by ${venue.track.name}`
  }
}

function notOnSaleNotice(
  sellerName: string | null,
  sellerUrl: string | null
): RaceTicketNotice {
  const href = safeHref(sellerUrl)
  return {
    kind: "not_on_sale",
    lead: null,
    linkLabel: href ? sellerName || "Official ticket page" : null,
    href,
    message: TICKETS_NOT_ON_SALE
  }
}

export function raceTicketState(input: {
  hasListings: boolean
  slug?: string | null
  seriesSlug?: string | null
  season?: number | null
}): RaceTicketState {
  if (input.hasListings) return { kind: "tiers" }

  const guide = seriesTicketSale(input.slug)
  if (guide?.status === "on_sale" && guide.sellerName) {
    return onSaleNotice(guide.sellerName, guide.sellerUrl, guide.onSaleDate)
  }
  if (guide?.status === "not_on_sale") {
    return notOnSaleNotice(guide.sellerName, guide.sellerUrl)
  }

  // A checked official status for this race beats the series-wide fallback.
  if (ticketKeyFact(input.slug)) return { kind: "catalogue" }

  const series = input.seriesSlug?.trim().toLowerCase() ?? ""
  if (series === "nascar") {
    return (
      nascarSellerNotice(input.slug) ?? {
        kind: "unlisted",
        message: TICKETS_NOT_LISTED_NOTE
      }
    )
  }
  if (SERIES_WITH_SALE_COPY.has(series)) {
    const offer = officialTicketOffer({
      seriesSlug: series,
      season: input.season
    })
    return notOnSaleNotice(offer?.label ?? null, offer?.href ?? null)
  }

  return { kind: "unlisted", message: TICKETS_NOT_LISTED_NOTE }
}

/**
 * Hero and card sentence for IndyCar, WEC, MotoGP, Formula E and NASCAR when the page
 * would otherwise say tickets are not listed. Other series keep the existing
 * note.
 */
export function seriesTicketNotice(input: {
  slug?: string | null
  seriesSlug?: string | null
  season?: number | null
}): RaceTicketNotice | null {
  const series = input.seriesSlug?.trim().toLowerCase()
  if (!series || !SERIES_WITH_SALE_COPY.has(series)) return null
  const state = raceTicketState({ hasListings: false, ...input })
  return state.kind === "on_sale" ||
    state.kind === "not_on_sale" ||
    state.kind === "seller"
    ? state
    : null
}
