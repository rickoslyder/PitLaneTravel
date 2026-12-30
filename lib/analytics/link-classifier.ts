import { CAMSPOT_AWIN_MERCHANT_ID } from "@/lib/campspot-affiliate"
import { isImpactAffiliateHref } from "@/lib/guide-links"
import { RVSHARE_CJ_CLICK_PATH } from "@/lib/rvshare-affiliate"
import { affiliatePartnerFromUrl } from "@/lib/ticket-affiliate"
import {
  ANALYTICS_PLACEMENTS,
  pageContextFromPathname,
  type AnalyticsEventInput,
  type AnalyticsPageType,
  type AnalyticsPartner,
  type AnalyticsPlacement
} from "./events"

/**
 * Attributes a link or one of its ancestors can carry to add context the URL
 * cannot. All are optional; the values are validated by the event sanitizer.
 */
export type LinkAnalyticsAttributes = {
  /** `ticket` marks a ticket link (including a direct seller URL). */
  event?: string
  /** Partner token for `/go/{id}` hops, whose destination is server-side. */
  partner?: string
  placement?: string
  series?: string
  raceSlug?: string
  ticketType?: string
  /** `official` marks an informational exit to an official site. */
  linkType?: string
}

export type LinkClickContext = {
  href: string
  /** `window.location.origin`: decides which links are internal. */
  origin: string
  /** `window.location.pathname`: supplies page type and public slugs. */
  pathname: string
  attributes?: LinkAnalyticsAttributes
  /** Placement resolved from the DOM (nav, footer) when no attribute is set. */
  domPlacement?: AnalyticsPlacement
}

const TICKET_GO_PATH = /^\/go\/\d+$/

const IMPACT_PARTNER_BY_HOST: Record<string, AnalyticsPartner> = {
  "airalo.pxf.io": "airalo",
  "omio.sjv.io": "omio",
  "f1.pxf.io": "f1_store"
}

function normalizeHost(hostname: string): string {
  return hostname.toLowerCase().replace(/\.$/, "")
}

function isAwinHost(host: string): boolean {
  const bare = host.replace(/^www\./, "")
  return bare === "awin1.com" || bare.endsWith(".awin1.com")
}

/**
 * The affiliate partner behind an external URL, or null when the URL is not a
 * known affiliate link. Reuses the repo's own detectors so there is one
 * definition of "affiliate": Impact hosts (guide-links), Partnerize / P1 Travel
 * (ticket-affiliate), Campspot through Awin (campspot-affiliate), RVshare
 * through its own CJ link (rvshare-affiliate), and Booking.com links that carry
 * an affiliate id.
 */
export function affiliatePartnerForUrl(url: URL): AnalyticsPartner | null {
  const host = normalizeHost(url.hostname)
  const bare = host.replace(/^www\./, "")

  const impactPartner = IMPACT_PARTNER_BY_HOST[bare]
  if (impactPartner) return impactPartner
  if (isImpactAffiliateHref(url.toString())) return "impact"

  if (affiliatePartnerFromUrl(url.toString())) return "p1_travel"

  if (isAwinHost(host)) {
    return url.searchParams.get("awinmid") === CAMSPOT_AWIN_MERCHANT_ID
      ? "campspot"
      : "awin"
  }

  // Other CJ links stay unclassified.
  if (bare === "kqzyfj.com" && url.pathname === RVSHARE_CJ_CLICK_PATH) {
    return "rvshare"
  }

  if (
    (bare === "booking.com" || bare.endsWith(".booking.com")) &&
    url.searchParams.has("aid")
  ) {
    return "booking_com"
  }

  return null
}

/** Lowercase snake token, so a DB label can pass the slug-shaped allowlist. */
export function toAnalyticsToken(
  value: string | undefined
): string | undefined {
  if (!value) return undefined
  const token = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 80)
  return token || undefined
}

function isPlacement(value: string | undefined): value is AnalyticsPlacement {
  return (
    value !== undefined &&
    (ANALYTICS_PLACEMENTS as readonly string[]).includes(value)
  )
}

function defaultPlacement(pageType: AnalyticsPageType): AnalyticsPlacement {
  switch (pageType) {
    case "guide":
    case "guide_subpage":
      return "guide_body"
    case "travel_hub":
      return "travel_hub"
    case "race":
      return "race_page"
    case "circuit":
    case "grandstands":
      return "circuit_page"
    case "newsletter":
      return "newsletter_page"
    default:
      return "other"
  }
}

function parseHttpUrl(href: string, origin: string): URL | null {
  try {
    const url = new URL(href, origin)
    if (url.protocol !== "http:" && url.protocol !== "https:") return null
    return url
  } catch {
    return null
  }
}

/**
 * Turns one clicked link into at most one typed analytics event:
 *
 * - `ticket link clicked`: `/go/{ticketId}` hops and links marked as tickets
 * - `affiliate link clicked`: any other known affiliate destination
 * - `outbound link clicked`: every other external http(s) link
 *
 * Internal links, `mailto:`, `tel:` and unparseable hrefs return null. The
 * result is a typed input for `captureAnalyticsEvent`, which strips unknown
 * keys and applies the consent gate.
 */
export function buildLinkClickEvent(
  context: LinkClickContext
): AnalyticsEventInput | null {
  const url = parseHttpUrl(context.href, context.origin)
  if (!url) return null

  const attributes = context.attributes ?? {}
  const page = pageContextFromPathname(context.pathname)
  const placement = isPlacement(attributes.placement)
    ? attributes.placement
    : (context.domPlacement ?? defaultPlacement(page.page_type))

  let originUrl: URL | null = null
  try {
    originUrl = new URL(context.origin)
  } catch {
    originUrl = null
  }
  const internal = originUrl !== null && url.origin === originUrl.origin

  const base = {
    placement,
    page_type: page.page_type,
    race_slug: attributes.raceSlug ?? page.race_slug,
    series: attributes.series ?? page.series,
    circuit_slug: page.circuit_slug,
    guide_slug: page.guide_slug
  }

  const isTicket =
    attributes.event === "ticket" ||
    (internal && TICKET_GO_PATH.test(url.pathname))

  if (isTicket) {
    const partner =
      attributes.partner === "p1_travel"
        ? "p1_travel"
        : (affiliatePartnerForUrl(url) ?? "official")
    return {
      event: "ticket link clicked",
      ...base,
      partner,
      link_type: partner === "official" ? "official" : "affiliate",
      destination_host: internal ? undefined : normalizeHost(url.hostname),
      ticket_type: toAnalyticsToken(attributes.ticketType)
    }
  }

  if (internal) return null

  const destination_host = normalizeHost(url.hostname)
  const partner = affiliatePartnerForUrl(url)
  if (partner) {
    return {
      event: "affiliate link clicked",
      ...base,
      partner,
      link_type: "affiliate",
      destination_host
    }
  }

  return {
    event: "outbound link clicked",
    ...base,
    link_type: attributes.linkType === "official" ? "official" : "external",
    destination_host
  }
}
