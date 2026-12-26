import { describe, expect, it } from "vitest"
import {
  ANALYTICS_SCHEMA_VERSION,
  ROUTE_GROUPS,
  classifyRoute,
  pageContextFromPathname,
  sanitizeAnalyticsEvent
} from "./events"

describe("typed analytics event sanitizer", () => {
  it("injects schema_version 1 and ignores caller overrides on known events", () => {
    const page = sanitizeAnalyticsEvent({
      event: "page viewed",
      pathname: "/races",
      schema_version: 99
    })
    const hero = sanitizeAnalyticsEvent({
      event: "hero calendar CTA clicked",
      schema_version: 0
    })

    expect(page).toEqual({
      ok: true,
      event: "page viewed",
      properties: {
        route: "/races",
        page_type: "races_index",
        schema_version: ANALYTICS_SCHEMA_VERSION
      }
    })
    expect(hero).toEqual({
      ok: true,
      event: "hero calendar CTA clicked",
      properties: { schema_version: ANALYTICS_SCHEMA_VERSION }
    })
    expect(ANALYTICS_SCHEMA_VERSION).toBe(1)
    expect(page.ok && page.properties.schema_version).toBe(1)
    expect(hero.ok && hero.properties.schema_version).toBe(1)
  })

  it("rejects unknown event names without echoing rejected values", () => {
    const result = sanitizeAnalyticsEvent({
      event: "purchase completed",
      email: "leak@example.com"
    })

    expect(result).toEqual({ ok: false, reason: "invalid-event" })
    expect(JSON.stringify(result)).not.toMatch(/purchase completed/)
    expect(JSON.stringify(result)).not.toMatch(/leak@example.com/)
    expect(JSON.stringify(result)).not.toMatch(/email/)
  })

  it("classifies known routes and collapses dynamic, query, hash, and unknown paths", () => {
    const cases: Array<[string, string]> = [
      ["/", "/"],
      ["/races", "/races"],
      ["/races/", "/races"],
      ["/races/monaco", "/races/:slug"],
      ["/races/monaco-gp?ref=hero#tickets", "/races/:slug"],
      ["/series/f1", "/series/:slug"],
      ["/trips", "/trips"],
      ["/trips/550e8400-e29b-41d4-a716-446655440000", "/trips/:id"],
      ["/flights", "/flights"],
      ["/packages", "/packages"],
      ["/races/compare", "/races/compare"],
      ["/races/map", "/races/map"],
      ["/guides", "/guides"],
      ["/guides/f1-race-trip-cost-2027", "/guides/:slug"],
      ["/guides/f1-race-trip-cost-2027?utm=1#faq", "/guides/:slug"],
      [
        "/guides/monaco-grand-prix-travel-guide/where-to-stay",
        "/guides/:slug/:subpage"
      ],
      ["/circuits", "/circuits"],
      ["/circuits/grandstands", "/circuits/grandstands"],
      ["/circuits/hungaroring", "/circuits/:slug"],
      ["/circuits/hungaroring/grandstands", "/circuits/:slug/grandstands"],
      ["/hotels", "/hotels"],
      ["/transport", "/transport"],
      ["/plan", "/plan"],
      ["/newsletter", "/newsletter"],
      ["/login", "/login"],
      ["/login/factor-one", "/login"],
      ["/signup", "/signup"],
      ["/admin/users", "other"],
      ["/not-a-real-page", "other"]
    ]

    for (const [pathname, route] of cases) {
      const result = sanitizeAnalyticsEvent({
        event: "page viewed",
        pathname
      })
      expect(result, pathname).toEqual({
        ok: true,
        event: "page viewed",
        properties: {
          route,
          page_type: expect.any(String),
          schema_version: 1
        }
      })
      expect(JSON.stringify(result)).not.toContain("monaco")
      expect(JSON.stringify(result)).not.toContain("550e8400")
      expect(JSON.stringify(result)).not.toContain("ref=hero")
      expect(JSON.stringify(result)).not.toContain("tickets")
      expect(JSON.stringify(result)).not.toContain("hungaroring")
      expect(JSON.stringify(result)).not.toContain("f1-race-trip-cost")
      expect(JSON.stringify(result)).not.toContain("where-to-stay")
      expect(JSON.stringify(result)).not.toContain("not-a-real-page")
      expect(JSON.stringify(result)).not.toContain("admin/users")
    }
  })

  it("strips unknown keys and recursive PII aliases instead of spreading caller input", () => {
    const result = sanitizeAnalyticsEvent({
      event: "page viewed",
      pathname: "/trips/opaque-trip-id",
      email: "passenger@example.com",
      "e-mail": "alt@example.com",
      email_address: "addr@example.com",
      phone: "+15555550100",
      phone_number: "555",
      mobile: "555",
      first_name: "Ada",
      last_name: "Lovelace",
      full_name: "Ada Lovelace",
      name: "Ada",
      dob: "1815-12-10",
      date_of_birth: "1815-12-10",
      born_on: "1815-12-10",
      address: "1 Example St",
      city: "London",
      postcode: "SW1A 1AA",
      zip: "94102",
      gender: "female",
      title: "Ms",
      passenger: { email: "nested@example.com" },
      passengers: [{ first_name: "Ada" }],
      passenger_data: { notes: "window seat" },
      notes: "window seat",
      note: "note",
      comment: "comment",
      message: "message",
      external_id: "user_123",
      user_id: "user_123",
      clerk_id: "user_123",
      token: "tok_live",
      secret: "shh",
      arbitrary: "free form",
      schema_version: 7
    })

    expect(result).toEqual({
      ok: true,
      event: "page viewed",
      properties: {
        route: "/trips/:id",
        page_type: "trip",
        schema_version: 1
      }
    })
    const serialized = JSON.stringify(result)
    expect(serialized).not.toMatch(
      /passenger@example|Ada|Lovelace|1815|Example St|London|SW1A|94102|female|window seat|user_123|tok_live|opaque-trip-id|free form/i
    )
  })

  it("strips unexpected properties on hero clicks and never copies prototype keys", () => {
    const input = JSON.parse(
      '{"event":"hero calendar CTA clicked","notes":"do not leak","__proto__":{"polluted":true},"constructor":{"prototype":{"hacked":true}}}'
    ) as Record<string, unknown>
    Object.defineProperty(input, "prototype", {
      value: { leaked: true },
      enumerable: true
    })

    const result = sanitizeAnalyticsEvent(input)
    expect(result).toEqual({
      ok: true,
      event: "hero calendar CTA clicked",
      properties: { schema_version: 1 }
    })
    expect(JSON.stringify(result)).not.toMatch(
      /do not leak|polluted|hacked|leaked/
    )
    expect(Object.getPrototypeOf(result.ok ? result.properties : {})).toBe(
      Object.prototype
    )
    expect(
      Object.prototype.hasOwnProperty.call(
        result.ok ? result.properties : {},
        "polluted"
      )
    ).toBe(false)
  })

  it("rejects non-objects, arrays, invalid pathnames, and overlong values without leaking them", () => {
    const overlong = `/${"a".repeat(3000)}`
    const cases: unknown[] = [
      null,
      undefined,
      "page viewed",
      ["page viewed"],
      () => undefined,
      { event: "page viewed", pathname: { email: "obj@example.com" } },
      { event: "page viewed", pathname: ["/races"] },
      { event: "page viewed", pathname: 12 },
      { event: "page viewed", pathname: Number.POSITIVE_INFINITY },
      { event: "page viewed" },
      { event: "page viewed", pathname: overlong }
    ]

    for (const input of cases) {
      const result = sanitizeAnalyticsEvent(input)
      expect(result, JSON.stringify(input)).toEqual({
        ok: false,
        reason: "invalid-event"
      })
      const serialized = JSON.stringify(result)
      expect(serialized).not.toContain("obj@example.com")
      expect(serialized).not.toContain(overlong)
      expect(serialized).not.toContain("page viewed")
    }
  })

  it("strips extra function and symbol keys on known events rather than rejecting them", () => {
    const input: Record<string, unknown> = {
      event: "hero calendar CTA clicked",
      notes: () => "nope"
    }
    const symbolKey = Symbol("secret")
    Object.defineProperty(input, symbolKey, {
      value: "symbol-leak",
      enumerable: true
    })

    const result = sanitizeAnalyticsEvent(input)
    expect(result).toEqual({
      ok: true,
      event: "hero calendar CTA clicked",
      properties: { schema_version: 1 }
    })
    expect(JSON.stringify(result)).not.toContain("nope")
    expect(JSON.stringify(result)).not.toContain("symbol-leak")
  })

  it("accepts every name-only product event and injects schema_version 1", () => {
    const nameOnly = [
      "hero calendar CTA clicked",
      "hero compare CTA clicked",
      "flight offer selected",
      "flight checkout begun",
      "flight payment info submitted",
      "flight purchase completed"
    ] as const

    for (const event of nameOnly) {
      const result = sanitizeAnalyticsEvent({
        event,
        email: "leak@example.com",
        notes: "window seat",
        schema_version: 99
      })
      expect(result, event).toEqual({
        ok: true,
        event,
        properties: { schema_version: 1 }
      })
      expect(JSON.stringify(result)).not.toMatch(/leak@example.com|window seat/)
    }
  })
})

describe("allowlisted shared properties", () => {
  const leakyInput = {
    email: "leak@example.com",
    notes: "window seat",
    first_name: "Ada",
    user_id: "user_123",
    url: "https://evil.example/path?token=secret",
    schema_version: 99
  }

  it("keeps only the allowlisted link-click properties and strips everything else", () => {
    const result = sanitizeAnalyticsEvent({
      event: "affiliate link clicked",
      partner: "airalo",
      link_type: "affiliate",
      destination_host: "airalo.pxf.io",
      placement: "guide_body",
      page_type: "guide",
      race_slug: "monaco-grand-prix-f1-2026",
      series: "f1",
      circuit_slug: "circuit-de-monaco",
      guide_slug: "f1-race-trip-cost-2027",
      ticket_type: "grandstand",
      ...leakyInput
    })

    expect(result).toEqual({
      ok: true,
      event: "affiliate link clicked",
      properties: {
        partner: "airalo",
        link_type: "affiliate",
        destination_host: "airalo.pxf.io",
        placement: "guide_body",
        page_type: "guide",
        race_slug: "monaco-grand-prix-f1-2026",
        series: "f1",
        circuit_slug: "circuit-de-monaco",
        guide_slug: "f1-race-trip-cost-2027",
        schema_version: 1
      }
    })
    expect(JSON.stringify(result)).not.toMatch(
      /leak@example|window seat|Ada|user_123|evil\.example|secret|ticket_type/
    )
  })

  it("accepts ticket_type only on ticket link clicks", () => {
    const ticket = sanitizeAnalyticsEvent({
      event: "ticket link clicked",
      partner: "p1_travel",
      link_type: "affiliate",
      placement: "race_tickets_tab",
      race_slug: "abu-dhabi-grand-prix-f1-2026",
      series: "f1",
      ticket_type: "grandstand"
    })
    expect(ticket).toEqual({
      ok: true,
      event: "ticket link clicked",
      properties: {
        partner: "p1_travel",
        link_type: "affiliate",
        placement: "race_tickets_tab",
        race_slug: "abu-dhabi-grand-prix-f1-2026",
        series: "f1",
        ticket_type: "grandstand",
        schema_version: 1
      }
    })

    for (const event of ["outbound link clicked", "affiliate link clicked"]) {
      const other = sanitizeAnalyticsEvent({ event, ticket_type: "grandstand" })
      expect(other, event).toEqual({
        ok: true,
        event,
        properties: { schema_version: 1 }
      })
    }
  })

  it("drops invalid values instead of forwarding them", () => {
    const result = sanitizeAnalyticsEvent({
      event: "outbound link clicked",
      partner: "not-a-partner",
      link_type: "somewhere",
      destination_host: "https://example.com/path?email=a@b.c",
      placement: "inside the footer",
      page_type: "<script>",
      race_slug: "Has Spaces And Caps",
      series: "a@b.co",
      circuit_slug: { email: "x@y.z" },
      guide_slug: ["f1"],
      schema_version: 5
    })

    expect(result).toEqual({
      ok: true,
      event: "outbound link clicked",
      properties: { schema_version: 1 }
    })
    expect(JSON.stringify(result)).not.toMatch(/@|script|spaces|somewhere/i)
  })

  it("rejects hosts with a scheme, port, path, userinfo, or uppercase", () => {
    const hosts = [
      "https://airalo.pxf.io",
      "airalo.pxf.io:8080",
      "airalo.pxf.io/x",
      "user@airalo.pxf.io",
      "AIRALO.pxf.io",
      "localhost",
      "",
      `${"a".repeat(260)}.com`
    ]
    for (const destination_host of hosts) {
      const result = sanitizeAnalyticsEvent({
        event: "outbound link clicked",
        destination_host
      })
      expect(result, destination_host).toEqual({
        ok: true,
        event: "outbound link clicked",
        properties: { schema_version: 1 }
      })
    }
  })

  it("enriches race viewed, trip created and trip viewed with race context only", () => {
    const race = sanitizeAnalyticsEvent({
      event: "race viewed",
      race_slug: "monaco-grand-prix-f1-2026",
      series: "f1",
      circuit_slug: "circuit-de-monaco",
      season: 2026,
      ...leakyInput
    })
    expect(race).toEqual({
      ok: true,
      event: "race viewed",
      properties: {
        race_slug: "monaco-grand-prix-f1-2026",
        series: "f1",
        circuit_slug: "circuit-de-monaco",
        season: 2026,
        schema_version: 1
      }
    })

    for (const event of ["trip created", "trip viewed"]) {
      const trip = sanitizeAnalyticsEvent({
        event,
        race_slug: "monaco-grand-prix-f1-2026",
        series: "f1",
        circuit_slug: "circuit-de-monaco",
        trip_id: "550e8400-e29b-41d4-a716-446655440000",
        ...leakyInput
      })
      expect(trip, event).toEqual({
        ok: true,
        event,
        properties: {
          race_slug: "monaco-grand-prix-f1-2026",
          series: "f1",
          schema_version: 1
        }
      })
      expect(JSON.stringify(trip)).not.toMatch(/550e8400|trip_id|leak@/)
    }
  })

  it("validates numeric properties as bounded integers", () => {
    const bad = sanitizeAnalyticsEvent({
      event: "race viewed",
      season: "2026",
      race_slug: "x"
    })
    expect(bad).toEqual({
      ok: true,
      event: "race viewed",
      properties: { race_slug: "x", schema_version: 1 }
    })
    for (const season of [1.5, Number.NaN, 1800, 3000, Infinity, -1]) {
      const result = sanitizeAnalyticsEvent({ event: "race viewed", season })
      expect(result, String(season)).toEqual({
        ok: true,
        event: "race viewed",
        properties: { schema_version: 1 }
      })
    }
    const compared = sanitizeAnalyticsEvent({
      event: "race compared",
      race_slug: "monaco-grand-prix-f1-2026",
      series: "f1",
      compare_count: 3
    })
    expect(compared).toEqual({
      ok: true,
      event: "race compared",
      properties: {
        race_slug: "monaco-grand-prix-f1-2026",
        series: "f1",
        compare_count: 3,
        schema_version: 1
      }
    })
    expect(
      sanitizeAnalyticsEvent({ event: "race compared", compare_count: 500 })
    ).toEqual({
      ok: true,
      event: "race compared",
      properties: { schema_version: 1 }
    })
  })

  it("sanitizes the funnel events with their own property sets", () => {
    expect(
      sanitizeAnalyticsEvent({
        event: "newsletter signup submitted",
        placement: "inline_form",
        page_type: "guide",
        guide_slug: "f1-race-trip-cost-2027",
        email: "leak@example.com",
        race_slug: "monaco-grand-prix-f1-2026"
      })
    ).toEqual({
      ok: true,
      event: "newsletter signup submitted",
      properties: {
        placement: "inline_form",
        page_type: "guide",
        guide_slug: "f1-race-trip-cost-2027",
        schema_version: 1
      }
    })
    expect(
      sanitizeAnalyticsEvent({
        event: "newsletter signup confirmed",
        placement: "newsletter_page",
        page_type: "newsletter"
      })
    ).toEqual({
      ok: true,
      event: "newsletter signup confirmed",
      properties: {
        placement: "newsletter_page",
        page_type: "newsletter",
        schema_version: 1
      }
    })
    expect(
      sanitizeAnalyticsEvent({
        event: "waitlist joined",
        race_slug: "monaco-grand-prix-f1-2026",
        series: "f1",
        page_type: "race",
        email: "leak@example.com",
        phone: "+15555550100"
      })
    ).toEqual({
      ok: true,
      event: "waitlist joined",
      properties: {
        race_slug: "monaco-grand-prix-f1-2026",
        series: "f1",
        page_type: "race",
        schema_version: 1
      }
    })
    expect(
      sanitizeAnalyticsEvent({
        event: "race filter changed",
        filter_type: "series",
        filter_value: "indycar",
        search: "monaco"
      })
    ).toEqual({
      ok: true,
      event: "race filter changed",
      properties: {
        filter_type: "series",
        filter_value: "indycar",
        schema_version: 1
      }
    })
    for (const event of ["sign up completed", "login completed"]) {
      expect(
        sanitizeAnalyticsEvent({
          event,
          method: "oauth",
          email: "leak@example.com",
          user_id: "user_123"
        })
      ).toEqual({
        ok: true,
        event,
        properties: { method: "oauth", schema_version: 1 }
      })
      expect(
        sanitizeAnalyticsEvent({ event, method: "ada@example.com" })
      ).toEqual({ ok: true, event, properties: { schema_version: 1 } })
    }
  })

  it("ignores inherited and prototype keys on context events", () => {
    const input = Object.create({ race_slug: "inherited" }) as Record<
      string,
      unknown
    >
    expect(sanitizeAnalyticsEvent(input)).toEqual({
      ok: false,
      reason: "invalid-event"
    })
    const plain = JSON.parse(
      '{"event":"race viewed","__proto__":{"race_slug":"polluted"},"constructor":{"prototype":{"series":"hacked"}}}'
    ) as Record<string, unknown>
    const result = sanitizeAnalyticsEvent(plain)
    expect(result).toEqual({
      ok: true,
      event: "race viewed",
      properties: { schema_version: 1 }
    })
    expect(JSON.stringify(result)).not.toMatch(/polluted|hacked|inherited/)
  })

  it("rejects events outside the schema, including near-miss names", () => {
    for (const event of [
      "affiliate_link_clicked",
      "Affiliate link clicked",
      "link clicked",
      "purchase",
      "$pageview",
      "$opt_in"
    ]) {
      expect(
        sanitizeAnalyticsEvent({ event, partner: "airalo" }),
        event
      ).toEqual({
        ok: false,
        reason: "invalid-event"
      })
    }
  })
})

describe("route groups and page context", () => {
  it("no longer buckets guides, circuits, grandstands, compare, map, hubs, plan or newsletter into other", () => {
    const former = [
      "/guides/f1-race-trip-cost-2027",
      "/guides/some-race/tickets",
      "/circuits/yas-marina-circuit",
      "/circuits/yas-marina-circuit/grandstands",
      "/races/compare",
      "/races/map",
      "/hotels",
      "/transport",
      "/plan",
      "/newsletter",
      "/login",
      "/signup"
    ]
    for (const pathname of former) {
      expect(classifyRoute(pathname), pathname).not.toBe("other")
    }
    expect(ROUTE_GROUPS).toContain("/circuits/:slug/grandstands")
    expect(ROUTE_GROUPS).toContain("/guides/:slug/:subpage")
  })

  it("returns public slugs for content routes and nothing for trips or unknown paths", () => {
    expect(pageContextFromPathname("/races/monaco-grand-prix-f1-2026")).toEqual(
      {
        page_type: "race",
        race_slug: "monaco-grand-prix-f1-2026"
      }
    )
    expect(
      pageContextFromPathname("/guides/f1-race-trip-cost-2027?x=1")
    ).toEqual({
      page_type: "guide",
      guide_slug: "f1-race-trip-cost-2027"
    })
    expect(
      pageContextFromPathname("/guides/monaco-travel-guide/where-to-stay")
    ).toEqual({ page_type: "guide_subpage", guide_slug: "monaco-travel-guide" })
    expect(
      pageContextFromPathname("/circuits/hungaroring/grandstands")
    ).toEqual({
      page_type: "grandstands",
      circuit_slug: "hungaroring"
    })
    expect(pageContextFromPathname("/series/indycar")).toEqual({
      page_type: "series",
      series: "indycar"
    })
    expect(pageContextFromPathname("/hotels")).toEqual({
      page_type: "travel_hub"
    })
    expect(
      pageContextFromPathname("/trips/550e8400-e29b-41d4-a716-446655440000")
    ).toEqual({ page_type: "trip" })
    expect(pageContextFromPathname("/admin/users")).toEqual({
      page_type: "other"
    })
  })
})
