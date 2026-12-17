/**
 * How the public tickets tab describes links to someone else's shop.
 * Pit Lane does not sell tickets and does not track another seller's stock.
 */

import { sellerRedirectUrl } from "@/lib/ticket-go"
import { affiliatePartnerFromUrl } from "@/lib/ticket-affiliate"
import type { RaceTicketStatus } from "@/data/race-ticket-status"

export const TICKET_BUY_LABEL = "Buy from official seller"

/** Race-page button that scrolls to the tickets tab. PitLane does not book the race. */
export const RACE_TICKETS_CTA = "Find tickets"

/** Quiet or primary trip button. Sentence case, one place for a copy follow-up. */
export const PLAN_YOUR_TRIP_LABEL = "Plan your trip"

/** Shown under the hero and card buttons, and in the tickets-tab empty state. */
export const TICKETS_NOT_LISTED_NOTE =
  "Tickets aren't listed yet. Check back closer to race weekend."

export function findTicketsAccessibleName(raceName: string): string {
  return `Find tickets for ${raceName}`
}

export function planYourTripAccessibleName(raceName: string): string {
  return `Plan your trip to ${raceName}`
}

/** Explicit ticket.availability value. Missing rows are not this state. */
export const NOT_ON_SALE_AVAILABILITY = "not_on_sale"

/** Secondary link when a not_on_sale row stores a waitlist URL. */
export const NOT_ON_SALE_WAITLIST_LABEL = "Join official waitlist"

/** Secondary link when a not_on_sale row stores the seller's ticket page. */
export const NOT_ON_SALE_TICKET_PAGE_LABEL = "Official ticket page"

const WAITLIST_URL = /wait-?list|waiting-?list/i

export function ticketSectionIntro(
  raceName: string,
  includesAffiliate = false
): string {
  if (includesAffiliate) {
    return `Tickets for ${raceName}. Some links open the series, promoter or circuit. Others open a ticket seller. PitLane Travel does not sell tickets.`
  }
  return `Official tickets for ${raceName}. You buy directly from the series, promoter or circuit. PitLane Travel does not sell tickets.`
}

export function ticketAvailabilityLabel(availability: string): string {
  switch (availability) {
    case "available":
      return "Available"
    case "limited":
      return "Limited"
    case "sold_out":
      return "Sold out"
    case "not_on_sale":
      return "Not on sale yet"
    default:
      return availability
        .split("_")
        .filter(Boolean)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")
  }
}

/** True when the stored race instant falls before 00:00Z of `now`'s UTC day. */
export function raceDateIsBeforeToday(
  raceDate: string | Date,
  now: Date
): boolean {
  const instant = new Date(raceDate).getTime()
  if (Number.isNaN(instant)) return false
  const startOfTodayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  )
  return instant < startOfTodayUtc
}

/**
 * Buy links stay up for available and limited stock on a race that has not
 * passed. A past race date and an explicit not_on_sale row have no buy button.
 * not_on_sale can still show the official seller link below.
 */
export function ticketShowsBuyButton(
  availability: string,
  raceDate?: string | Date | null,
  now: Date = new Date()
): boolean {
  if (availability === NOT_ON_SALE_AVAILABILITY) return false
  if (raceDate && raceDateIsBeforeToday(raceDate, now)) return false
  return availability === "available" || availability === "limited"
}

/** Waitlist signup is only for states we might restock ourselves. */
export function ticketShowsWaitlist(
  availability: string,
  raceDate?: string | Date | null,
  now: Date = new Date()
): boolean {
  if (raceDate && raceDateIsBeforeToday(raceDate, now)) return false
  return (
    !ticketShowsBuyButton(availability, raceDate, now) &&
    availability !== "sold_out" &&
    availability !== NOT_ON_SALE_AVAILABILITY
  )
}

/**
 * Label for the secondary official link on a not_on_sale card.
 * A stored waitlist URL says so. Every other seller page stays a ticket page.
 */
export function notOnSaleOfficialLinkLabel(
  resellerUrl: string | null | undefined
): string {
  if (resellerUrl && WAITLIST_URL.test(resellerUrl)) {
    return NOT_ON_SALE_WAITLIST_LABEL
  }
  return NOT_ON_SALE_TICKET_PAGE_LABEL
}

/**
 * Secondary outbound link for an explicit not_on_sale row that still stores
 * a usable seller URL. Empty and non-http(s) URLs stay hidden. This is the
 * seller's page, not Pit Lane's waitlist form.
 */
export function ticketShowsOfficialSellerLink(
  availability: string,
  resellerUrl: string | null | undefined,
  raceDate?: string | Date | null,
  now: Date = new Date()
): boolean {
  if (availability !== NOT_ON_SALE_AVAILABILITY) return false
  if (raceDate && raceDateIsBeforeToday(raceDate, now)) return false
  return sellerRedirectUrl(resellerUrl) !== null
}

const TRACKING_HOST = /(^|\.)prf\.hn$|(^|\.)partnerize\.com$/i

function bareHost(url: URL): string {
  return url.hostname.replace(/^www\./, "")
}

function httpUrl(value: string | null | undefined): URL | null {
  if (!value) return null
  let decoded = value
  try {
    decoded = decodeURIComponent(value)
    if (decoded.includes("%")) decoded = decodeURIComponent(decoded)
  } catch {
    decoded = value
  }
  try {
    const url = new URL(decoded)
    if (url.protocol !== "http:" && url.protocol !== "https:") return null
    return url
  } catch {
    return null
  }
}

/** Partnerize click URLs store the merchant in a `destination:` path segment. */
function partnerizeDestination(page: URL): URL | null {
  const fromQuery = httpUrl(page.searchParams.get("destination"))
  if (fromQuery) return fromQuery

  const marker = "destination:"
  const index = page.pathname.toLowerCase().indexOf(marker)
  if (index === -1) return null
  const raw = page.pathname.slice(index + marker.length).split("/")[0]
  return httpUrl(raw)
}

export function resellerHost(url: string): string | null {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return null
  }

  const destination = partnerizeDestination(parsed)
  if (destination) return bareHost(destination)

  const host = bareHost(parsed)
  if (host === "p1travel.prf.hn") return "p1travel.com"
  if (TRACKING_HOST.test(host)) return null
  return host
}

export function ticketSellerHost(
  url: string | null | undefined
): string | null {
  if (!url) return null
  const host = resellerHost(url.trim())
  if (host) return host.toLowerCase()
  try {
    const parsed = new URL(url.trim())
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null
    return bareHost(parsed).toLowerCase()
  } catch {
    return null
  }
}

const F1_STORE_HOSTS = new Set([
  "ticketing.formula1.com",
  "tickets.formula1.com"
])
const MOTOGP_STORE_HOST = "tickets.motogp.com"
const FORMULA_E_HOST = "fiaformulae.com"

function seriesStoreCopy(host: string): { label: string; note: string } | null {
  if (F1_STORE_HOSTS.has(host)) {
    return {
      label: "Buy from the official F1® Ticket Store",
      note: "Official series ticket store. Not an affiliate link; PitLane Travel earns nothing from this purchase."
    }
  }
  if (host === MOTOGP_STORE_HOST) {
    return {
      label: "Buy from the official MotoGP™ Ticket Store",
      note: "Official series ticket store. Not an affiliate link; PitLane Travel earns nothing from this purchase."
    }
  }
  if (host === FORMULA_E_HOST || host.endsWith(`.${FORMULA_E_HOST}`)) {
    return {
      label: "Find tickets on Formula E's official tickets page",
      note: "Formula E sells each race through a local official ticketing partner (for example Ticketmaster or webook); you'll be passed on from fiaformulae.com. Not an affiliate link."
    }
  }
  return null
}

function sellerNameLabel(sellerName: string | null | undefined): string {
  const name = sellerName?.trim()
  if (!name) return "Buy from the official promoter or organiser ticket page"
  if (/^official\b/i.test(name)) {
    return `Buy from the ${name.charAt(0).toLowerCase()}${name.slice(1)}`
  }
  return `Buy from ${name}`
}

/** Label and disclosure for a link, derived from the destination seller. */
export function ticketSellerLinkCopy(input: {
  href: string
  sellerName?: string | null
}): { label: string; note: string } {
  const url = input.href.trim()
  const affiliate = affiliatePartnerFromUrl(url)
  if (affiliate) {
    return {
      label: `Buy from ${affiliate}`,
      note: "Affiliate link. PitLane Travel may earn a commission from this purchase."
    }
  }
  const host = ticketSellerHost(url)
  const series = host ? seriesStoreCopy(host) : null
  if (series) return series
  return {
    label: sellerNameLabel(input.sellerName),
    note: "Official ticket page. Not an affiliate link; PitLane Travel earns nothing from this purchase."
  }
}

function checkedSellerWording(
  url: string,
  sellerName: string | null | undefined
): { title: string; subtitleSeller: string } {
  const host = ticketSellerHost(url)
  if (host && F1_STORE_HOSTS.has(host)) {
    return {
      title: "Tickets (official F1 ticket store)",
      subtitleSeller: "official F1 ticket store"
    }
  }
  if (host === MOTOGP_STORE_HOST) {
    return {
      title: "Tickets (official MotoGP ticket store)",
      subtitleSeller: "official MotoGP ticket store"
    }
  }
  if (host === FORMULA_E_HOST || host?.endsWith(`.${FORMULA_E_HOST}`)) {
    return {
      title: "Tickets (official Formula E ticket page)",
      subtitleSeller: "official Formula E ticket page"
    }
  }

  const name = sellerName?.trim().toLowerCase() ?? ""
  const isTicketSeller =
    /ticketmaster|eventim|ticket shop|ticket store/i.test(name) &&
    !/grand prix|circuit|speedway|autódromo|raceway|motorsport park/i.test(name)
  const suffix =
    /(tickets? (?:page|site|store|shop|office)|ticket office)/i.exec(name)?.[0]
  return {
    title: isTicketSeller
      ? "Tickets (official ticket seller)"
      : "Tickets (official organiser)",
    subtitleSeller: `official ${suffix?.toLowerCase() ?? "ticket page"}`
  }
}

function storedEventName(title: string): string {
  const event = title.split(/\s+[-\u2013\u2014]\s+/)[0]?.trim() || title.trim()
  return (
    event
      .replace(/^(Formula 1|F1|MotoGP|Formula E|IndyCar|WEC)\s+/i, "")
      .trim() || event
  )
}

/** Card heading naming the checked seller when it differs from the stored row. */
export function checkedTicketCardHeading(input: {
  seatingDetails?: string | null
  title: string
  checkedSellerUrl: string
  checkedSellerName?: string | null
}): { title: string; subtitle: string } {
  const seller = checkedSellerWording(
    input.checkedSellerUrl,
    input.checkedSellerName
  )
  return {
    title: seller.title,
    subtitle: `${storedEventName(input.title)} - ${seller.subtitleSeller}`
  }
}

export function ticketCardChipLabel(checked: {
  status?: RaceTicketStatus | string | null
  chipLabel?: string | null
}): string {
  const wording = checked.chipLabel?.trim()
  if (wording) return wording
  const status = checked.status ?? "on_sale"
  if (status === "on_sale") return "On sale"
  return ticketAvailabilityLabel(String(status))
}

/** Caption under a ticket link, matching whether its destination is an affiliate. */
export function ticketLinkCaption(
  url: string,
  affiliatePartner?: string | null
): string {
  const partner =
    affiliatePartner === undefined
      ? affiliatePartnerFromUrl(url)
      : affiliatePartner
  const host = ticketSellerHost(url)
  const base = host
    ? `Opens ${host}`
    : partner
      ? `Opens ${partner}`
      : "Opens the official seller's site"
  return partner
    ? `${base}. Affiliate link.`
    : `${base}. Not an affiliate link.`
}

/**
 * A flagged or sold-out checked status applies to stored rows. An unflagged
 * on-sale check only replaces an available row from another seller.
 * Waitlist entries and stored not-on-sale waitlist links keep their waitlist.
 */
export function ticketCheckedListingApplies(input: {
  availability: string
  resellerUrl: string | null | undefined
  checkedSellerUrl: string | null | undefined
  checkedStatus?: RaceTicketStatus | string | null
  replacesStoredListing?: boolean
  raceDate?: string | Date | null
  now?: Date
}): boolean {
  if (!input.checkedSellerUrl) return false
  if (input.checkedStatus === "waitlist") return false
  if (
    input.raceDate &&
    raceDateIsBeforeToday(input.raceDate, input.now ?? new Date())
  ) {
    return false
  }
  const storedWaitlist =
    input.availability === NOT_ON_SALE_AVAILABILITY &&
    Boolean(input.resellerUrl && WAITLIST_URL.test(input.resellerUrl))
  if (storedWaitlist) return false
  if (input.replacesStoredListing || input.checkedStatus === "sold_out") {
    return true
  }
  if (input.availability === NOT_ON_SALE_AVAILABILITY) return false
  if (input.availability !== "available" && input.availability !== "limited") {
    return false
  }
  const storedHost = ticketSellerHost(input.resellerUrl)
  const checkedHost = ticketSellerHost(input.checkedSellerUrl)
  return checkedHost !== null && storedHost !== checkedHost
}
