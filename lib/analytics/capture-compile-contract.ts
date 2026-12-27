import { captureAnalyticsEvent, createTypedCapture } from "./capture"
import type { AnalyticsEventInput } from "./events"

// Compile-time proof that the public capture API is a finite discriminated
// union. These @ts-expect-error lines must remain unused-directive-free:
// invalid names and fields have to be type errors, not runtime-only rejects.

const validPage: AnalyticsEventInput = {
  event: "page viewed",
  pathname: "/"
}
const validHeroCalendar: AnalyticsEventInput = {
  event: "hero calendar CTA clicked"
}
const validHeroCompare: AnalyticsEventInput = {
  event: "hero compare CTA clicked"
}
const validRace: AnalyticsEventInput = { event: "race viewed" }
const validTripCreated: AnalyticsEventInput = { event: "trip created" }
const validTripViewed: AnalyticsEventInput = { event: "trip viewed" }
const validOffer: AnalyticsEventInput = { event: "flight offer selected" }
const validCheckout: AnalyticsEventInput = { event: "flight checkout begun" }
const validPayment: AnalyticsEventInput = {
  event: "flight payment info submitted"
}
const validPurchase: AnalyticsEventInput = {
  event: "flight purchase completed"
}

const validAffiliate: AnalyticsEventInput = {
  event: "affiliate link clicked",
  partner: "airalo",
  link_type: "affiliate",
  destination_host: "airalo.pxf.io",
  placement: "guide_body",
  page_type: "guide",
  guide_slug: "f1-race-trip-cost-2027"
}
const validTicketLink: AnalyticsEventInput = {
  event: "ticket link clicked",
  partner: "official",
  link_type: "official",
  placement: "race_tickets_tab",
  race_slug: "monaco-grand-prix-f1-2026",
  series: "f1",
  ticket_type: "grandstand"
}
const validOutbound: AnalyticsEventInput = {
  event: "outbound link clicked",
  link_type: "external",
  destination_host: "formula1.com"
}
const validNewsletterSubmitted: AnalyticsEventInput = {
  event: "newsletter signup submitted",
  placement: "inline_form",
  page_type: "guide",
  guide_slug: "f1-race-trip-cost-2027"
}
const validNewsletterConfirmed: AnalyticsEventInput = {
  event: "newsletter signup confirmed"
}
const validWaitlist: AnalyticsEventInput = {
  event: "waitlist joined",
  race_slug: "monaco-grand-prix-f1-2026",
  series: "f1"
}
const validFilter: AnalyticsEventInput = {
  event: "race filter changed",
  filter_type: "series",
  filter_value: "f1"
}
const validCompared: AnalyticsEventInput = {
  event: "race compared",
  race_slug: "monaco-grand-prix-f1-2026",
  series: "f1",
  compare_count: 2
}
const validSignUp: AnalyticsEventInput = {
  event: "sign up completed",
  method: "oauth"
}
const validLogin: AnalyticsEventInput = {
  event: "login completed",
  method: "email"
}
const validEnrichedRace: AnalyticsEventInput = {
  event: "race viewed",
  race_slug: "monaco-grand-prix-f1-2026",
  series: "f1",
  circuit_slug: "circuit-de-monaco",
  season: 2026
}

export const VALID_TYPED_CAPTURE_INPUTS: AnalyticsEventInput[] = [
  validPage,
  validHeroCalendar,
  validHeroCompare,
  validRace,
  validTripCreated,
  validTripViewed,
  validOffer,
  validCheckout,
  validPayment,
  validPurchase,
  validAffiliate,
  validTicketLink,
  validOutbound,
  validNewsletterSubmitted,
  validNewsletterConfirmed,
  validWaitlist,
  validFilter,
  validCompared,
  validSignUp,
  validLogin,
  validEnrichedRace
]

export function exerciseTypedCaptureApi(): void {
  for (const input of VALID_TYPED_CAPTURE_INPUTS) {
    captureAnalyticsEvent(input)
  }

  const capture = createTypedCapture({
    isGranted: () => false,
    sendGTMEvent: () => false,
    capturePostHog: () => false
  })
  capture({ event: "trip created" })

  // @ts-expect-error invalid event name is not assignable
  captureAnalyticsEvent({ event: "purchase completed" })

  // @ts-expect-error unknown free-form property is not assignable
  captureAnalyticsEvent({ event: "trip created", email: "a@b.c" })

  // @ts-expect-error notes are not an allowlisted field
  captureAnalyticsEvent({ event: "race viewed", notes: "window seat" })

  // @ts-expect-error schema_version is not caller-overridable
  captureAnalyticsEvent({ event: "trip viewed", schema_version: 2 })

  // @ts-expect-error page viewed requires pathname
  captureAnalyticsEvent({ event: "page viewed" })

  // @ts-expect-error raw IDs are not allowlisted
  captureAnalyticsEvent({ event: "flight offer selected", offerId: "off_123" })

  captureAnalyticsEvent({
    event: "flight payment info submitted",
    // @ts-expect-error passenger data is not an allowlisted field
    passenger: { email: "a@b.c" }
  })

  captureAnalyticsEvent({
    event: "affiliate link clicked",
    // @ts-expect-error partner is a closed enum
    partner: "some-shop"
  })

  captureAnalyticsEvent({
    event: "outbound link clicked",
    // @ts-expect-error ticket_type is only valid on ticket link clicked
    ticket_type: "grandstand"
  })

  captureAnalyticsEvent({
    event: "outbound link clicked",
    // @ts-expect-error a raw URL is not an allowlisted field
    url: "https://example.com/?a=1"
  })

  captureAnalyticsEvent({
    event: "newsletter signup submitted",
    // @ts-expect-error email is never allowlisted on newsletter events
    email: "a@b.c"
  })

  captureAnalyticsEvent({
    event: "hero calendar CTA clicked",
    // @ts-expect-error hero clicks stay name-only
    placement: "nav"
  })

  // @ts-expect-error trip ids are not allowlisted
  captureAnalyticsEvent({ event: "trip viewed", trip_id: "550e8400" })

  // @ts-expect-error auth method is a closed enum, not free text
  captureAnalyticsEvent({ event: "login completed", method: "a@b.c" })
}
