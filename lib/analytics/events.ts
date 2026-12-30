export const ANALYTICS_SCHEMA_VERSION = 1 as const

export type AnalyticsSchemaVersion = typeof ANALYTICS_SCHEMA_VERSION

export const DOMAIN_EVENT_NAMES = [
  "page viewed",
  "hero calendar CTA clicked",
  "hero compare CTA clicked",
  "race viewed",
  "trip created",
  "trip viewed",
  "flight offer selected",
  "flight checkout begun",
  "flight payment info submitted",
  "flight purchase completed",
  "affiliate link clicked",
  "ticket link clicked",
  "outbound link clicked",
  "newsletter signup submitted",
  "newsletter signup confirmed",
  "waitlist joined",
  "race filter changed",
  "race compared",
  "sign up completed",
  "login completed"
] as const

export type DomainEventName = (typeof DOMAIN_EVENT_NAMES)[number]

/** Events that carry no caller properties at all. */
export const NAME_ONLY_EVENT_NAMES = [
  "hero calendar CTA clicked",
  "hero compare CTA clicked",
  "flight offer selected",
  "flight checkout begun",
  "flight payment info submitted",
  "flight purchase completed"
] as const

export type NameOnlyEventName = (typeof NAME_ONLY_EVENT_NAMES)[number]

/** Events that accept the allowlisted shared properties below. */
export type ContextEventName = Exclude<
  DomainEventName,
  "page viewed" | NameOnlyEventName
>

export const ROUTE_GROUPS = [
  "/",
  "/races",
  "/races/compare",
  "/races/map",
  "/races/:slug",
  "/series/:slug",
  "/guides",
  "/guides/:slug",
  "/guides/:slug/:subpage",
  "/circuits",
  "/circuits/grandstands",
  "/circuits/:slug",
  "/circuits/:slug/grandstands",
  "/hotels",
  "/transport",
  "/flights",
  "/packages",
  "/plan",
  "/newsletter",
  "/login",
  "/signup",
  "/trips",
  "/trips/:id",
  "other"
] as const

export type RouteGroup = (typeof ROUTE_GROUPS)[number]

// ---------------------------------------------------------------------------
// Allowlisted shared properties. Closed enums where the value set is ours;
// slug-shaped tokens where the value is a public content identifier. Nothing
// here can carry free text, an email, a name, or a user/trip identifier.
// ---------------------------------------------------------------------------

export const ANALYTICS_PARTNERS = [
  "airalo",
  "omio",
  "f1_store",
  "campspot",
  "rvshare",
  "booking_com",
  "p1_travel",
  "impact",
  "awin",
  "official"
] as const
export type AnalyticsPartner = (typeof ANALYTICS_PARTNERS)[number]

export const ANALYTICS_LINK_TYPES = [
  "affiliate",
  "official",
  "external",
  "internal"
] as const
export type AnalyticsLinkType = (typeof ANALYTICS_LINK_TYPES)[number]

export const ANALYTICS_PLACEMENTS = [
  "guide_body",
  "race_tickets_tab",
  "race_companion",
  "race_page",
  "travel_hub",
  "camping",
  "circuit_page",
  "newsletter_page",
  "inline_form",
  "nav",
  "footer",
  "other"
] as const
export type AnalyticsPlacement = (typeof ANALYTICS_PLACEMENTS)[number]

export const ANALYTICS_PAGE_TYPES = [
  "home",
  "races_index",
  "race",
  "series",
  "compare",
  "map",
  "guides_index",
  "guide",
  "guide_subpage",
  "circuits_index",
  "circuit",
  "grandstands",
  "travel_hub",
  "plan",
  "trips_index",
  "trip",
  "newsletter",
  "auth",
  "packages",
  "other"
] as const
export type AnalyticsPageType = (typeof ANALYTICS_PAGE_TYPES)[number]

export const ANALYTICS_FILTER_TYPES = ["series", "timing"] as const
export type AnalyticsFilterType = (typeof ANALYTICS_FILTER_TYPES)[number]

export const ANALYTICS_AUTH_METHODS = ["email", "oauth"] as const
export type AnalyticsAuthMethod = (typeof ANALYTICS_AUTH_METHODS)[number]

/** Properties shared by every link-click event. */
export type LinkClickProperties = {
  partner?: AnalyticsPartner
  link_type?: AnalyticsLinkType
  destination_host?: string
  placement?: AnalyticsPlacement
  page_type?: AnalyticsPageType
  race_slug?: string
  series?: string
  circuit_slug?: string
  guide_slug?: string
}

export type TicketLinkClickProperties = LinkClickProperties & {
  ticket_type?: string
}

export type RaceContextProperties = {
  race_slug?: string
  series?: string
}

export type RaceViewedProperties = RaceContextProperties & {
  circuit_slug?: string
  season?: number
}

export type NewsletterSignupProperties = {
  placement?: AnalyticsPlacement
  page_type?: AnalyticsPageType
  guide_slug?: string
}

export type WaitlistJoinedProperties = RaceContextProperties & {
  page_type?: AnalyticsPageType
}

export type RaceFilterChangedProperties = {
  filter_type?: AnalyticsFilterType
  filter_value?: string
}

export type RaceComparedProperties = RaceContextProperties & {
  compare_count?: number
}

export type AuthCompletedProperties = {
  method?: AnalyticsAuthMethod
}

export type PageViewedInput = {
  event: "page viewed"
  pathname: string
}

export type NameOnlyEventInput = {
  event: NameOnlyEventName
}

export type ContextEventInput =
  | ({ event: "affiliate link clicked" } & LinkClickProperties)
  | ({ event: "outbound link clicked" } & LinkClickProperties)
  | ({ event: "ticket link clicked" } & TicketLinkClickProperties)
  | ({ event: "race viewed" } & RaceViewedProperties)
  | ({ event: "trip created" } & RaceContextProperties)
  | ({ event: "trip viewed" } & RaceContextProperties)
  | ({ event: "newsletter signup submitted" } & NewsletterSignupProperties)
  | ({ event: "newsletter signup confirmed" } & NewsletterSignupProperties)
  | ({ event: "waitlist joined" } & WaitlistJoinedProperties)
  | ({ event: "race filter changed" } & RaceFilterChangedProperties)
  | ({ event: "race compared" } & RaceComparedProperties)
  | ({ event: "sign up completed" } & AuthCompletedProperties)
  | ({ event: "login completed" } & AuthCompletedProperties)

export type AnalyticsEventInput =
  | PageViewedInput
  | NameOnlyEventInput
  | ContextEventInput

export type PageViewedProperties = {
  route: RouteGroup
  page_type: AnalyticsPageType
  schema_version: AnalyticsSchemaVersion
}

export type SanitizedEventProperties = {
  schema_version: AnalyticsSchemaVersion
} & Partial<Record<AllowlistedPropertyKey, string | number>>

export type SanitizeSuccess =
  | {
      ok: true
      event: "page viewed"
      properties: PageViewedProperties
    }
  | {
      ok: true
      event: NameOnlyEventName | ContextEventName
      properties: SanitizedEventProperties
    }

export type SanitizeFailure = {
  ok: false
  reason: "invalid-event"
}

export type SanitizeResult = SanitizeSuccess | SanitizeFailure

const MAX_PATHNAME_LENGTH = 2048

// Slug-shaped token: lowercase ascii, digits, hyphen/underscore. No "@", no
// spaces, no dots, so an email address or a sentence can never pass.
const TOKEN_RE = /^[a-z0-9][a-z0-9_-]{0,99}$/
// Bare lowercase hostname (no scheme, port, path, query or userinfo).
const HOST_RE =
  /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/

const NAME_ONLY_EVENTS = new Set<string>(NAME_ONLY_EVENT_NAMES)

type PropertySanitizer = (value: unknown) => string | number | undefined

function enumSanitizer<T extends string>(
  allowed: readonly T[]
): PropertySanitizer {
  const set = new Set<string>(allowed)
  return value =>
    typeof value === "string" && set.has(value) ? value : undefined
}

function tokenSanitizer(value: unknown): string | undefined {
  return typeof value === "string" && TOKEN_RE.test(value) ? value : undefined
}

function hostSanitizer(value: unknown): string | undefined {
  return typeof value === "string" && HOST_RE.test(value) ? value : undefined
}

function integerSanitizer(min: number, max: number): PropertySanitizer {
  return value =>
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
      ? value
      : undefined
}

const PROPERTY_SANITIZERS = {
  partner: enumSanitizer(ANALYTICS_PARTNERS),
  link_type: enumSanitizer(ANALYTICS_LINK_TYPES),
  destination_host: hostSanitizer,
  placement: enumSanitizer(ANALYTICS_PLACEMENTS),
  page_type: enumSanitizer(ANALYTICS_PAGE_TYPES),
  race_slug: tokenSanitizer,
  series: tokenSanitizer,
  circuit_slug: tokenSanitizer,
  guide_slug: tokenSanitizer,
  ticket_type: tokenSanitizer,
  season: integerSanitizer(1950, 2100),
  filter_type: enumSanitizer(ANALYTICS_FILTER_TYPES),
  filter_value: tokenSanitizer,
  compare_count: integerSanitizer(0, 50),
  method: enumSanitizer(ANALYTICS_AUTH_METHODS)
} as const satisfies Record<string, PropertySanitizer>

export type AllowlistedPropertyKey = keyof typeof PROPERTY_SANITIZERS

const LINK_CLICK_KEYS = [
  "partner",
  "link_type",
  "destination_host",
  "placement",
  "page_type",
  "race_slug",
  "series",
  "circuit_slug",
  "guide_slug"
] as const satisfies readonly AllowlistedPropertyKey[]

const EVENT_PROPERTY_KEYS: Record<
  ContextEventName,
  readonly AllowlistedPropertyKey[]
> = {
  "affiliate link clicked": LINK_CLICK_KEYS,
  "outbound link clicked": LINK_CLICK_KEYS,
  "ticket link clicked": [...LINK_CLICK_KEYS, "ticket_type"],
  "race viewed": ["race_slug", "series", "circuit_slug", "season"],
  "trip created": ["race_slug", "series"],
  "trip viewed": ["race_slug", "series"],
  "newsletter signup submitted": ["placement", "page_type", "guide_slug"],
  "newsletter signup confirmed": ["placement", "page_type", "guide_slug"],
  "waitlist joined": ["race_slug", "series", "page_type"],
  "race filter changed": ["filter_type", "filter_value"],
  "race compared": ["race_slug", "series", "compare_count"],
  "sign up completed": ["method"],
  "login completed": ["method"]
}

const CONTEXT_EVENTS = new Set<string>(Object.keys(EVENT_PROPERTY_KEYS))

// Privacy boundary:
// - unknown event names are rejected
// - unknown keys on a known event are stripped (output is built from allowlisted fields)
// - an allowlisted field with an invalid value is dropped, never forwarded
// Never spread caller input. schema_version is injected and not caller-overridable.

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false
  }
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

function trimPathname(pathname: string): string {
  const withoutQueryHash = pathname.split(/[?#]/, 1)[0] ?? ""
  return withoutQueryHash.length > 1 && withoutQueryHash.endsWith("/")
    ? withoutQueryHash.slice(0, -1)
    : withoutQueryHash
}

const EXACT_ROUTES: Record<string, RouteGroup> = {
  "/": "/",
  "/races": "/races",
  "/races/compare": "/races/compare",
  "/races/map": "/races/map",
  "/guides": "/guides",
  "/circuits": "/circuits",
  "/circuits/grandstands": "/circuits/grandstands",
  "/hotels": "/hotels",
  "/transport": "/transport",
  "/flights": "/flights",
  "/packages": "/packages",
  "/plan": "/plan",
  "/newsletter": "/newsletter",
  "/login": "/login",
  "/signup": "/signup",
  "/trips": "/trips"
}

export function classifyRoute(pathname: string): RouteGroup {
  const trimmed = trimPathname(pathname)

  const exact = Object.hasOwn(EXACT_ROUTES, trimmed)
    ? EXACT_ROUTES[trimmed]
    : undefined
  if (exact) return exact

  // Clerk serves its multi-step flows under /login/* and /signup/*.
  if (trimmed.startsWith("/login/")) return "/login"
  if (trimmed.startsWith("/signup/")) return "/signup"

  if (/^\/races\/[^/]+$/.test(trimmed)) return "/races/:slug"
  if (/^\/series\/[^/]+$/.test(trimmed)) return "/series/:slug"
  if (/^\/trips\/[^/]+$/.test(trimmed)) return "/trips/:id"
  if (/^\/guides\/[^/]+$/.test(trimmed)) return "/guides/:slug"
  if (/^\/guides\/[^/]+\/[^/]+$/.test(trimmed)) return "/guides/:slug/:subpage"
  if (/^\/circuits\/[^/]+$/.test(trimmed)) return "/circuits/:slug"
  if (/^\/circuits\/[^/]+\/grandstands$/.test(trimmed)) {
    return "/circuits/:slug/grandstands"
  }

  return "other"
}

const PAGE_TYPE_BY_ROUTE: Record<RouteGroup, AnalyticsPageType> = {
  "/": "home",
  "/races": "races_index",
  "/races/compare": "compare",
  "/races/map": "map",
  "/races/:slug": "race",
  "/series/:slug": "series",
  "/guides": "guides_index",
  "/guides/:slug": "guide",
  "/guides/:slug/:subpage": "guide_subpage",
  "/circuits": "circuits_index",
  "/circuits/grandstands": "grandstands",
  "/circuits/:slug": "circuit",
  "/circuits/:slug/grandstands": "grandstands",
  "/hotels": "travel_hub",
  "/transport": "travel_hub",
  "/flights": "travel_hub",
  "/packages": "packages",
  "/plan": "plan",
  "/newsletter": "newsletter",
  "/login": "auth",
  "/signup": "auth",
  "/trips": "trips_index",
  "/trips/:id": "trip",
  other: "other"
}

export function pageTypeForRoute(route: RouteGroup): AnalyticsPageType {
  return PAGE_TYPE_BY_ROUTE[route]
}

export type PageContext = {
  page_type: AnalyticsPageType
  race_slug?: string
  series?: string
  circuit_slug?: string
  guide_slug?: string
}

/**
 * Public-content context for a pathname. Slugs are only extracted for races,
 * series, guides and circuits (public identifiers). Trip ids and every
 * unrecognised path yield a page type and nothing else.
 */
export function pageContextFromPathname(pathname: string): PageContext {
  const trimmed = trimPathname(pathname)
  const route = classifyRoute(trimmed)
  const segments = trimmed.split("/").filter(Boolean)
  const context: PageContext = { page_type: pageTypeForRoute(route) }
  const slug = segments[1]

  switch (route) {
    case "/races/:slug":
      if (slug) context.race_slug = slug
      break
    case "/series/:slug":
      if (slug) context.series = slug
      break
    case "/guides/:slug":
    case "/guides/:slug/:subpage":
      if (slug) context.guide_slug = slug
      break
    case "/circuits/:slug":
    case "/circuits/:slug/grandstands":
      if (slug) context.circuit_slug = slug
      break
    default:
      break
  }
  return context
}

export function sanitizeAnalyticsEvent(input: unknown): SanitizeResult {
  if (!isPlainObject(input)) {
    return { ok: false, reason: "invalid-event" }
  }

  const event = Object.hasOwn(input, "event") ? input.event : undefined

  if (event === "page viewed") {
    const pathname = Object.hasOwn(input, "pathname")
      ? input.pathname
      : undefined
    if (typeof pathname !== "string" || pathname.length === 0) {
      return { ok: false, reason: "invalid-event" }
    }
    if (pathname.length > MAX_PATHNAME_LENGTH) {
      return { ok: false, reason: "invalid-event" }
    }
    const route = classifyRoute(pathname)
    return {
      ok: true,
      event: "page viewed",
      properties: {
        route,
        page_type: pageTypeForRoute(route),
        schema_version: ANALYTICS_SCHEMA_VERSION
      }
    }
  }

  if (typeof event === "string" && NAME_ONLY_EVENTS.has(event)) {
    return {
      ok: true,
      event: event as NameOnlyEventName,
      properties: {
        schema_version: ANALYTICS_SCHEMA_VERSION
      }
    }
  }

  if (typeof event === "string" && CONTEXT_EVENTS.has(event)) {
    const name = event as ContextEventName
    const properties: SanitizedEventProperties = {
      schema_version: ANALYTICS_SCHEMA_VERSION
    }
    for (const key of EVENT_PROPERTY_KEYS[name]) {
      if (!Object.hasOwn(input, key)) continue
      const clean = PROPERTY_SANITIZERS[key](input[key])
      if (clean !== undefined) {
        properties[key] = clean
      }
    }
    return { ok: true, event: name, properties }
  }

  return { ok: false, reason: "invalid-event" }
}
