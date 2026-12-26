import { describe, expect, it, vi } from "vitest"
import { createTypedCapture } from "./capture"

function recordingCapture(granted: boolean) {
  const sendGTMEvent = vi.fn(() => true)
  const capturePostHog = vi.fn(() => true)
  const capture = createTypedCapture({
    isGranted: () => granted,
    sendGTMEvent,
    capturePostHog
  })
  return { capture, sendGTMEvent, capturePostHog }
}

describe("typed analytics capture", () => {
  it("does not emit or queue when consent is denied or undecided", () => {
    const denied = recordingCapture(false)
    const first = denied.capture({
      event: "page viewed",
      pathname: "/"
    })
    expect(first).toEqual({ status: "consent-denied" })
    expect(denied.sendGTMEvent).not.toHaveBeenCalled()
    expect(denied.capturePostHog).not.toHaveBeenCalled()

    const later = recordingCapture(true)
    expect(later.sendGTMEvent).not.toHaveBeenCalled()
    expect(later.capturePostHog).not.toHaveBeenCalled()
  })

  it("dispatches granted page viewed and hero events to exact PostHog and GTM translations once each", () => {
    const { capture, sendGTMEvent, capturePostHog } = recordingCapture(true)

    expect(
      capture({ event: "page viewed", pathname: "/races/monaco?utm=1#hash" })
    ).toEqual({ status: "emitted" })
    expect(
      capture({
        event: "hero calendar CTA clicked",
        email: "nope@example.com"
      } as unknown as Parameters<typeof capture>[0])
    ).toEqual({ status: "emitted" })

    expect(capturePostHog).toHaveBeenCalledTimes(2)
    expect(capturePostHog).toHaveBeenNthCalledWith(1, "$pageview", {
      route: "/races/:slug",
      page_type: "race",
      schema_version: 1
    })
    expect(capturePostHog).toHaveBeenNthCalledWith(
      2,
      "hero calendar CTA clicked",
      {
        schema_version: 1
      }
    )

    expect(sendGTMEvent).toHaveBeenCalledTimes(2)
    expect(sendGTMEvent).toHaveBeenNthCalledWith(1, {
      event: "page_view",
      route: "/races/:slug",
      page_type: "race",
      schema_version: 1
    })
    expect(sendGTMEvent).toHaveBeenNthCalledWith(2, {
      event: "hero_calendar_cta_clicked",
      schema_version: 1
    })

    const serialized = JSON.stringify([
      capturePostHog.mock.calls,
      sendGTMEvent.mock.calls
    ])
    expect(serialized).not.toContain("monaco")
    expect(serialized).not.toContain("utm=1")
    expect(serialized).not.toContain("nope@example.com")
    expect(serialized).not.toContain("email")
  })

  it("rejects unknown events without vendor calls or leaked payloads", () => {
    const { capture, sendGTMEvent, capturePostHog } = recordingCapture(true)
    const result = capture({
      event: "$pageview",
      pathname: "/trips/secret-id",
      email: "leak@example.com"
    } as unknown as Parameters<typeof capture>[0])

    expect(result).toEqual({ status: "invalid-event" })
    expect(sendGTMEvent).not.toHaveBeenCalled()
    expect(capturePostHog).not.toHaveBeenCalled()
    expect(JSON.stringify(result)).not.toContain("leak@example.com")
    expect(JSON.stringify(result)).not.toContain("secret-id")
    expect(JSON.stringify(result)).not.toContain("$pageview")
  })

  it("returns vendor-failure when either vendor throws or returns false and does not retry", () => {
    const sendGTMEvent = vi.fn(() => true)
    const capturePostHog = vi.fn(() => {
      throw new Error("posthog down: leak@example.com")
    })
    const capture = createTypedCapture({
      isGranted: () => true,
      sendGTMEvent,
      capturePostHog
    })

    const thrown = capture({ event: "page viewed", pathname: "/" })
    expect(thrown).toEqual({ status: "vendor-failure" })
    expect(capturePostHog).toHaveBeenCalledTimes(1)
    expect(sendGTMEvent).toHaveBeenCalledTimes(1)
    expect(JSON.stringify(thrown)).not.toContain("leak@example.com")
    expect(JSON.stringify(thrown)).not.toContain("posthog down")

    const gtmFalse = createTypedCapture({
      isGranted: () => true,
      sendGTMEvent: vi.fn(() => false),
      capturePostHog: vi.fn(() => true)
    })
    expect(gtmFalse({ event: "hero calendar CTA clicked" })).toEqual({
      status: "vendor-failure"
    })

    const bothThrow = createTypedCapture({
      isGranted: () => true,
      sendGTMEvent: vi.fn(() => {
        throw new Error("gtm: passenger@example.com")
      }),
      capturePostHog: vi.fn(() => {
        throw new Error("ph")
      })
    })
    const complete = bothThrow({ event: "page viewed", pathname: "/races" })
    expect(complete).toEqual({ status: "vendor-failure" })
    expect(JSON.stringify(complete)).not.toContain("passenger@example.com")
  })

  it("translates every migrated product event to exact PostHog and GTM payloads", () => {
    const { capture, sendGTMEvent, capturePostHog } = recordingCapture(true)
    const cases = [
      {
        input: { event: "hero calendar CTA clicked" as const },
        posthogEvent: "hero calendar CTA clicked",
        gtmEvent: "hero_calendar_cta_clicked"
      },
      {
        input: { event: "hero compare CTA clicked" as const },
        posthogEvent: "hero compare CTA clicked",
        gtmEvent: "hero_compare_cta_clicked"
      },
      {
        input: { event: "race viewed" as const },
        posthogEvent: "race viewed",
        gtmEvent: "race_viewed"
      },
      {
        input: { event: "trip created" as const },
        posthogEvent: "trip created",
        gtmEvent: "trip_created"
      },
      {
        input: { event: "trip viewed" as const },
        posthogEvent: "trip viewed",
        gtmEvent: "trip_viewed"
      },
      {
        input: { event: "flight offer selected" as const },
        posthogEvent: "flight offer selected",
        gtmEvent: "flight_offer_selected"
      },
      {
        input: { event: "flight checkout begun" as const },
        posthogEvent: "flight checkout begun",
        gtmEvent: "flight_checkout_begun"
      },
      {
        input: { event: "flight payment info submitted" as const },
        posthogEvent: "flight payment info submitted",
        gtmEvent: "flight_payment_info_submitted"
      },
      {
        input: { event: "flight purchase completed" as const },
        posthogEvent: "flight purchase completed",
        gtmEvent: "flight_purchase_completed"
      }
    ]

    for (const [index, testCase] of cases.entries()) {
      expect(capture(testCase.input)).toEqual({ status: "emitted" })
      expect(capturePostHog).toHaveBeenNthCalledWith(
        index + 1,
        testCase.posthogEvent,
        { schema_version: 1 }
      )
      expect(sendGTMEvent).toHaveBeenNthCalledWith(index + 1, {
        event: testCase.gtmEvent,
        schema_version: 1
      })
    }
  })
})

describe("typed analytics capture: link, funnel and enriched events", () => {
  it("sends one identical property bag to PostHog and GTM for an affiliate click", () => {
    const { capture, sendGTMEvent, capturePostHog } = recordingCapture(true)

    expect(
      capture({
        event: "affiliate link clicked",
        partner: "airalo",
        link_type: "affiliate",
        destination_host: "airalo.pxf.io",
        placement: "guide_body",
        page_type: "guide",
        guide_slug: "f1-race-trip-cost-2027",
        email: "leak@example.com"
      } as unknown as Parameters<typeof capture>[0])
    ).toEqual({ status: "emitted" })

    const properties = {
      partner: "airalo",
      link_type: "affiliate",
      destination_host: "airalo.pxf.io",
      placement: "guide_body",
      page_type: "guide",
      guide_slug: "f1-race-trip-cost-2027",
      schema_version: 1
    }
    expect(capturePostHog).toHaveBeenCalledTimes(1)
    expect(capturePostHog).toHaveBeenCalledWith(
      "affiliate link clicked",
      properties
    )
    expect(sendGTMEvent).toHaveBeenCalledTimes(1)
    expect(sendGTMEvent).toHaveBeenCalledWith({
      event: "affiliate_link_clicked",
      ...properties
    })
    expect(
      JSON.stringify([capturePostHog.mock.calls, sendGTMEvent.mock.calls])
    ).not.toContain("leak@example.com")
  })

  it("maps every new event to its PostHog name and snake_case GA4 name", () => {
    const { capture, sendGTMEvent, capturePostHog } = recordingCapture(true)
    const cases = [
      ["affiliate link clicked", "affiliate_link_clicked"],
      ["ticket link clicked", "ticket_link_clicked"],
      ["outbound link clicked", "outbound_link_clicked"],
      ["newsletter signup submitted", "newsletter_signup_submitted"],
      ["newsletter signup confirmed", "newsletter_signup_confirmed"],
      ["waitlist joined", "waitlist_joined"],
      ["race filter changed", "race_filter_changed"],
      ["race compared", "race_compared"],
      ["sign up completed", "sign_up_completed"],
      ["login completed", "login_completed"]
    ] as const

    for (const [index, [posthogEvent, gtmEvent]] of cases.entries()) {
      expect(capture({ event: posthogEvent })).toEqual({ status: "emitted" })
      expect(capturePostHog).toHaveBeenNthCalledWith(index + 1, posthogEvent, {
        schema_version: 1
      })
      expect(sendGTMEvent).toHaveBeenNthCalledWith(index + 1, {
        event: gtmEvent,
        schema_version: 1
      })
    }
  })

  it("adds race context to race viewed, trip created and trip viewed on both vendors", () => {
    const { capture, sendGTMEvent, capturePostHog } = recordingCapture(true)
    const context = {
      race_slug: "monaco-grand-prix-f1-2026",
      series: "f1"
    }

    capture({
      event: "race viewed",
      ...context,
      circuit_slug: "circuit-de-monaco",
      season: 2026
    })
    capture({ event: "trip created", ...context })
    capture({ event: "trip viewed", ...context })

    expect(capturePostHog).toHaveBeenNthCalledWith(1, "race viewed", {
      ...context,
      circuit_slug: "circuit-de-monaco",
      season: 2026,
      schema_version: 1
    })
    expect(capturePostHog).toHaveBeenNthCalledWith(2, "trip created", {
      ...context,
      schema_version: 1
    })
    expect(sendGTMEvent).toHaveBeenNthCalledWith(3, {
      event: "trip_viewed",
      ...context,
      schema_version: 1
    })
  })

  it("keeps consent gating intact for every new event: no vendor call, no queue", () => {
    const denied = recordingCapture(false)
    const inputs = [
      { event: "affiliate link clicked", partner: "airalo" },
      { event: "ticket link clicked", partner: "official" },
      { event: "outbound link clicked", destination_host: "formula1.com" },
      { event: "newsletter signup submitted" },
      { event: "newsletter signup confirmed" },
      { event: "waitlist joined", race_slug: "x" },
      {
        event: "race filter changed",
        filter_type: "series",
        filter_value: "f1"
      },
      { event: "race compared", compare_count: 2 },
      { event: "sign up completed", method: "oauth" },
      { event: "login completed", method: "email" },
      { event: "race viewed", race_slug: "x" }
    ] as const

    for (const input of inputs) {
      expect(
        denied.capture(
          input as unknown as Parameters<typeof denied.capture>[0]
        ),
        input.event
      ).toEqual({ status: "consent-denied" })
    }
    expect(denied.sendGTMEvent).not.toHaveBeenCalled()
    expect(denied.capturePostHog).not.toHaveBeenCalled()

    // Granting later does not replay anything.
    const later = recordingCapture(true)
    expect(later.sendGTMEvent).not.toHaveBeenCalled()
    expect(later.capturePostHog).not.toHaveBeenCalled()
  })
})
