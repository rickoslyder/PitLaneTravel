import { describe, expect, it } from "vitest"
import {
  affiliatePartnerForUrl,
  buildLinkClickEvent,
  toAnalyticsToken
} from "./link-classifier"
import { sanitizeAnalyticsEvent } from "./events"

const ORIGIN = "https://www.pitlanetravel.com"

function click(
  href: string,
  pathname: string,
  extra: Partial<Parameters<typeof buildLinkClickEvent>[0]> = {}
) {
  return buildLinkClickEvent({ href, origin: ORIGIN, pathname, ...extra })
}

describe("affiliatePartnerForUrl", () => {
  const cases: Array<[string, string | null]> = [
    ["https://airalo.pxf.io/abc", "airalo"],
    ["https://omio.sjv.io/xyz", "omio"],
    ["https://f1.pxf.io/5kEv72", "f1_store"],
    ["https://someone-else.pxf.io/q", "impact"],
    [
      "https://p1travel.prf.hn/click/camref:1/destination:https%3A%2F%2Fx",
      "p1_travel"
    ],
    ["https://www.p1travel.com/monaco", "p1_travel"],
    [
      "https://www.awin1.com/cread.php?awinmid=22326&awinaffid=1809002",
      "campspot"
    ],
    ["https://www.awin1.com/cread.php?awinmid=999&awinaffid=1", "awin"],
    [
      "https://www.booking.com/searchresults.html?ss=Monza&aid=123",
      "booking_com"
    ],
    [
      "https://www.kqzyfj.com/click-101965125-15734916?url=https%3A%2F%2Frvshare.com%2Frv-rental%2Fdaytona-beach%2Ffl",
      "rvshare"
    ],
    ["https://kqzyfj.com/click-101965125-15734916", "rvshare"],
    // Other CJ links and look-alike hosts are not this partner.
    ["https://www.kqzyfj.com/click-101965125-15734917", null],
    ["https://www.kqzyfj.com/click-101965126-15734916", null],
    ["https://www.kqzyfj.com/click-101965125-157349160", null],
    ["https://www.kqzyfj.com/click-101965125-15734916/extra", null],
    ["https://www.anrdoezrs.net/click-101965125-15734916", null],
    ["https://evilkqzyfj.com/click-101965125-15734916", null],
    ["https://kqzyfj.com.evil.example/click-101965125-15734916", null],
    ["https://sub.kqzyfj.com/click-101965125-15734916", null],
    ["https://rvshare.com/rv-rental/daytona-beach/fl", null],
    // Not affiliate: no aid, no tracked host.
    ["https://www.booking.com/content/terms.html", null],
    ["https://www.campspot.com/search", null],
    ["https://evilcampspot.com/x", null],
    ["https://campspot.com.evil.example/x", null],
    ["https://www.formula1.com/en/racing/2026", null],
    ["https://tickets.formula1.com/en", null]
  ]
  for (const [href, expected] of cases) {
    it(`${href} -> ${expected}`, () => {
      expect(affiliatePartnerForUrl(new URL(href))).toBe(expected)
    })
  }
})

describe("buildLinkClickEvent: affiliate links", () => {
  it("classifies an Airalo guide link with guide context and guide_body placement", () => {
    const event = click(
      "https://airalo.pxf.io/abc",
      "/guides/f1-race-trip-cost-2027",
      { attributes: { placement: "guide_body" } }
    )
    expect(event).toEqual({
      event: "affiliate link clicked",
      partner: "airalo",
      link_type: "affiliate",
      destination_host: "airalo.pxf.io",
      placement: "guide_body",
      page_type: "guide",
      race_slug: undefined,
      series: undefined,
      circuit_slug: undefined,
      guide_slug: "f1-race-trip-cost-2027"
    })
  })

  it("classifies Omio on a travel hub with the default travel_hub placement", () => {
    const event = click("https://omio.sjv.io/q", "/transport")
    expect(event).toMatchObject({
      event: "affiliate link clicked",
      partner: "omio",
      placement: "travel_hub",
      page_type: "travel_hub"
    })
  })

  it("classifies F1 Store, Campspot via Awin and Booking.com with an affiliate id", () => {
    expect(
      click(
        "https://f1.pxf.io/5kEv72",
        "/guides/abu-dhabi-grand-prix-travel-guide"
      )
    ).toMatchObject({ event: "affiliate link clicked", partner: "f1_store" })
    expect(
      click(
        "https://www.awin1.com/cread.php?awinmid=22326&awinaffid=1809002&ued=https%3A%2F%2Fcampspot.com%2Fx",
        "/races/kansas-nascar-cup-2027",
        { attributes: { placement: "camping" } }
      )
    ).toMatchObject({
      event: "affiliate link clicked",
      partner: "campspot",
      placement: "camping",
      race_slug: "kansas-nascar-cup-2027"
    })
    expect(
      click(
        "https://www.booking.com/searchresults.html?ss=Monza&aid=1",
        "/hotels"
      )
    ).toMatchObject({ event: "affiliate link clicked", partner: "booking_com" })
  })

  it("does not call a plain Booking.com terms link an affiliate click", () => {
    expect(
      click(
        "https://www.booking.com/content/terms.html",
        "/guides/where-to-stay-f1-race-weekend"
      )
    ).toMatchObject({ event: "outbound link clicked", link_type: "external" })
  })

  it("never puts the click URL's path or query into the event", () => {
    const event = click(
      "https://airalo.pxf.io/secret-path?email=leak@example.com&token=abc",
      "/guides/x"
    )
    const sanitized = sanitizeAnalyticsEvent(event)
    expect(sanitized.ok).toBe(true)
    const serialized = JSON.stringify(sanitized)
    expect(serialized).not.toMatch(/secret-path|leak@example|token|abc/)
  })
})

describe("buildLinkClickEvent: ticket links", () => {
  it("classifies a /go/{id} hop with an affiliate partner from the link attributes", () => {
    const event = click("/go/42", "/races/abu-dhabi-grand-prix-f1-2026", {
      attributes: {
        event: "ticket",
        partner: "p1_travel",
        placement: "race_tickets_tab",
        series: "f1",
        ticketType: "grandstand"
      }
    })
    expect(event).toEqual({
      event: "ticket link clicked",
      partner: "p1_travel",
      link_type: "affiliate",
      destination_host: undefined,
      placement: "race_tickets_tab",
      page_type: "race",
      race_slug: "abu-dhabi-grand-prix-f1-2026",
      series: "f1",
      circuit_slug: undefined,
      guide_slug: undefined,
      ticket_type: "grandstand"
    })
  })

  it("treats a /go/{id} hop without attributes as an official ticket link", () => {
    expect(click("/go/7", "/races/x-f1-2026")).toMatchObject({
      event: "ticket link clicked",
      partner: "official",
      link_type: "official"
    })
  })

  it("classifies a direct checked-listing seller URL marked as a ticket", () => {
    const official = click(
      "https://tickets.formula1.com/en/f1-abu-dhabi",
      "/races/x",
      {
        attributes: {
          event: "ticket",
          partner: "official",
          ticketType: "General Admission"
        }
      }
    )
    expect(official).toMatchObject({
      event: "ticket link clicked",
      partner: "official",
      link_type: "official",
      destination_host: "tickets.formula1.com",
      ticket_type: "general_admission"
    })
    const affiliate = click(
      "https://p1travel.prf.hn/click/camref:1",
      "/races/x",
      {
        attributes: { event: "ticket", partner: "p1_travel" }
      }
    )
    expect(affiliate).toMatchObject({
      event: "ticket link clicked",
      partner: "p1_travel",
      link_type: "affiliate"
    })
  })

  it("does not mistake other internal paths for tickets", () => {
    expect(click("/go/abc", "/races/x")).toBeNull()
    expect(click("/go/42/extra", "/races/x")).toBeNull()
    expect(click("/races/monaco", "/")).toBeNull()
  })
})

describe("buildLinkClickEvent: outbound links", () => {
  it("classifies other external links as outbound, official only when marked", () => {
    expect(
      click("https://www.formula1.com/en/racing", "/circuits/monza")
    ).toEqual({
      event: "outbound link clicked",
      link_type: "external",
      destination_host: "www.formula1.com",
      placement: "circuit_page",
      page_type: "circuit",
      race_slug: undefined,
      series: undefined,
      circuit_slug: "monza",
      guide_slug: undefined
    })
    expect(
      click("https://www.monzanet.it/", "/circuits/monza", {
        attributes: { linkType: "official" }
      })
    ).toMatchObject({ event: "outbound link clicked", link_type: "official" })
  })

  it("prefers an explicit placement attribute, then the DOM placement, then the page default", () => {
    expect(
      click("https://example.org/", "/guides/x", {
        attributes: { placement: "race_companion" },
        domPlacement: "footer"
      })
    ).toMatchObject({ placement: "race_companion" })
    expect(
      click("https://example.org/", "/guides/x", { domPlacement: "footer" })
    ).toMatchObject({ placement: "footer" })
    expect(click("https://example.org/", "/guides/x")).toMatchObject({
      placement: "guide_body"
    })
    expect(
      click("https://example.org/", "/guides/x", {
        attributes: { placement: "not-a-placement" }
      })
    ).toMatchObject({ placement: "guide_body" })
  })

  it("ignores internal links, mailto, tel, javascript, fragments and bad hrefs", () => {
    for (const href of [
      "/races",
      "#faq",
      "https://www.pitlanetravel.com/guides/x",
      "mailto:hello@example.com",
      "tel:+15555550100",
      "javascript:alert(1)",
      "http://[bad"
    ]) {
      expect(click(href, "/guides/x"), href).toBeNull()
    }
  })

  it("keeps trip ids and unknown paths out of the page context", () => {
    const event = click(
      "https://example.org/",
      "/trips/550e8400-e29b-41d4-a716-446655440000"
    )
    expect(event).toMatchObject({ page_type: "trip" })
    expect(JSON.stringify(event)).not.toContain("550e8400")
  })
})

describe("toAnalyticsToken", () => {
  it("lowercases and snake-cases a label, and drops empty values", () => {
    expect(toAnalyticsToken("General Admission")).toBe("general_admission")
    expect(toAnalyticsToken(" Grandstand (Day 3) ")).toBe("grandstand_day_3")
    expect(toAnalyticsToken("")).toBeUndefined()
    expect(toAnalyticsToken(undefined)).toBeUndefined()
    expect(toAnalyticsToken("!!!")).toBeUndefined()
  })
})
