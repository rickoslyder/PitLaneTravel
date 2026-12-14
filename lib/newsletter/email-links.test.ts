import { describe, expect, it } from "vitest"
import {
  EMAIL_UTM_MEDIUM,
  EMAIL_UTM_SOURCE,
  buildEmailLink,
  buildUtmCampaign,
  formatUtcIsoDate,
  isNewsletterTokenUrl,
  isPitLaneTravelUrl,
  type EmailLinkKind
} from "./email-links"

describe("formatUtcIsoDate", () => {
  it("formats a Date using its UTC calendar day", () => {
    expect(formatUtcIsoDate(new Date("2027-03-11T15:00:00Z"))).toBe(
      "2027-03-11"
    )
    expect(formatUtcIsoDate(new Date("2027-03-11T23:30:00-05:00"))).toBe(
      "2027-03-12"
    )
  })

  it("rejects invalid dates", () => {
    expect(() => formatUtcIsoDate(new Date("not-a-date"))).toThrow(RangeError)
  })
})

describe("buildUtmCampaign", () => {
  it("builds weekly and alert campaign names from UTC send date", () => {
    const sendDate = new Date("2027-03-11T15:00:00Z")
    expect(buildUtmCampaign("weekly", sendDate)).toBe("weekly-2027-03-11")
    expect(buildUtmCampaign("alert", sendDate)).toBe("alert-2027-03-11")
  })

  it("rejects unsupported campaign kinds such as monthly", () => {
    const sendDate = new Date("2027-03-11T15:00:00Z")
    expect(() =>
      buildUtmCampaign("monthly" as unknown as EmailLinkKind, sendDate)
    ).toThrow(RangeError)
  })
})

describe("isPitLaneTravelUrl and isNewsletterTokenUrl", () => {
  it("recognises relative and absolute PitLane Travel URLs", () => {
    expect(isPitLaneTravelUrl("/races/belgian-grand-prix-2027-f1-2027")).toBe(
      true
    )
    expect(
      isPitLaneTravelUrl("https://www.pitlanetravel.com/circuits/silverstone")
    ).toBe(true)
    expect(isPitLaneTravelUrl("https://pitlanetravel.com/privacy")).toBe(true)
    expect(isPitLaneTravelUrl("https://www.formula1.com/en/racing/2027")).toBe(
      false
    )
  })

  it("identifies confirm, preferences and unsubscribe token routes", () => {
    expect(isNewsletterTokenUrl("/n/confirm/tok-123")).toBe(true)
    expect(isNewsletterTokenUrl("/n/preferences/tok-123")).toBe(true)
    expect(isNewsletterTokenUrl("/n/unsubscribe/tok-123")).toBe(true)
    expect(
      isNewsletterTokenUrl("https://www.pitlanetravel.com/n/u/tok-123")
    ).toBe(true)
    expect(
      isNewsletterTokenUrl(
        "https://www.pitlanetravel.com/newsletter/preferences/tok-123"
      )
    ).toBe(true)
    expect(
      isNewsletterTokenUrl("https://www.pitlanetravel.com/newsletter")
    ).toBe(false)
    expect(
      isNewsletterTokenUrl(
        "https://www.pitlanetravel.com/races/belgian-grand-prix-2027-f1-2027"
      )
    ).toBe(false)
  })
})

describe("buildEmailLink", () => {
  const sendDate = new Date("2027-03-11T15:00:00Z")

  it("appends UTM parameters to site-relative and absolute PitLane Travel links", () => {
    const result = buildEmailLink("/races/belgian-grand-prix-2027-f1-2027", {
      kind: "weekly",
      sendDate,
      content: "item-1"
    })
    const parsed = new URL(result)
    expect(parsed.origin).toBe("https://www.pitlanetravel.com")
    expect(parsed.pathname).toBe("/races/belgian-grand-prix-2027-f1-2027")
    expect(parsed.searchParams.get("utm_source")).toBe(EMAIL_UTM_SOURCE)
    expect(parsed.searchParams.get("utm_medium")).toBe(EMAIL_UTM_MEDIUM)
    expect(parsed.searchParams.get("utm_campaign")).toBe("weekly-2027-03-11")
    expect(parsed.searchParams.get("utm_content")).toBe("item-1")
  })

  it("omits utm_content when content is not supplied", () => {
    const result = buildEmailLink("https://www.pitlanetravel.com/privacy", {
      kind: "alert",
      sendDate
    })
    const parsed = new URL(result)
    expect(parsed.searchParams.get("utm_campaign")).toBe("alert-2027-03-11")
    expect(parsed.searchParams.has("utm_content")).toBe(false)
  })

  it("preserves existing query parameters and hash fragments", () => {
    const result = buildEmailLink(
      "https://www.pitlanetravel.com/circuits/circuit-de-spa-francorchamps?tab=transport&section=rail#shuttles",
      {
        kind: "weekly",
        sendDate,
        content: "item-2"
      }
    )
    const parsed = new URL(result)
    expect(parsed.searchParams.get("tab")).toBe("transport")
    expect(parsed.searchParams.get("section")).toBe("rail")
    expect(parsed.searchParams.get("utm_source")).toBe("newsletter")
    expect(parsed.searchParams.get("utm_medium")).toBe("email")
    expect(parsed.searchParams.get("utm_campaign")).toBe("weekly-2027-03-11")
    expect(parsed.searchParams.get("utm_content")).toBe("item-2")
    expect(parsed.hash).toBe("#shuttles")
  })

  it("never adds tracking parameters to confirm, preferences or unsubscribe token links", () => {
    const tokenUrls = [
      "https://www.pitlanetravel.com/n/confirm/fake-confirm-token",
      "https://www.pitlanetravel.com/n/preferences/fake-pref-token",
      "https://www.pitlanetravel.com/n/unsubscribe/fake-unsub-token",
      "https://www.pitlanetravel.com/n/u/fake-unsub-token",
      "/n/preferences/fake-pref-token"
    ]
    for (const tokenUrl of tokenUrls) {
      const result = buildEmailLink(tokenUrl, {
        kind: "weekly",
        sendDate,
        content: "cta-preferences"
      })
      const parsed = new URL(result)
      expect(parsed.searchParams.has("utm_source")).toBe(false)
      expect(parsed.searchParams.has("utm_medium")).toBe(false)
      expect(parsed.searchParams.has("utm_campaign")).toBe(false)
      expect(parsed.searchParams.has("utm_content")).toBe(false)
    }
  })

  it("strips any pre-existing UTM parameters from token links while keeping other params", () => {
    const result = buildEmailLink(
      "https://www.pitlanetravel.com/n/preferences/fake-pref-token?utm_source=old&section=series",
      {
        kind: "weekly",
        sendDate
      }
    )
    const parsed = new URL(result)
    expect(parsed.searchParams.has("utm_source")).toBe(false)
    expect(parsed.searchParams.get("section")).toBe("series")
  })

  it("leaves external official source links completely untouched", () => {
    const external =
      "https://www.formula1.com/en/racing/2027/belgium?ref=calendar"
    expect(
      buildEmailLink(external, {
        kind: "weekly",
        sendDate,
        content: "item-1"
      })
    ).toBe(external)
  })

  it("leaves mailto links untouched", () => {
    const mailto = "mailto:unsubscribe@notifications.pitlanetravel.com"
    expect(buildEmailLink(mailto, { kind: "weekly", sendDate })).toBe(mailto)
  })

  it("rejects emails, UUID subscriber ids and random tokens in utm_content", () => {
    const badContents = [
      "reader@example.test",
      "550e8400-e29b-41d4-a716-446655440000",
      "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6",
      "tok1234567890abcdefghijk",
      "Item_1",
      "has spaces",
      ""
    ]
    for (const content of badContents) {
      expect(
        () =>
          buildEmailLink("/privacy", {
            kind: "weekly",
            sendDate,
            content
          }),
        content
      ).toThrow()
    }
  })

  it("rejects subscriber ids, emails or tokens passed on options or indexable URLs", () => {
    expect(() =>
      buildEmailLink("/privacy", {
        kind: "weekly",
        sendDate,
        subscriberId: "550e8400-e29b-41d4-a716-446655440000"
      } as unknown as Parameters<typeof buildEmailLink>[1])
    ).toThrow()

    expect(() =>
      buildEmailLink("/races/belgian-grand-prix-2027-f1-2027?token=secret", {
        kind: "weekly",
        sendDate
      })
    ).toThrow()

    expect(() =>
      buildEmailLink(
        "/races/belgian-grand-prix-2027-f1-2027?email=fan@example.test",
        {
          kind: "weekly",
          sendDate
        }
      )
    ).toThrow()

    expect(() =>
      buildEmailLink(
        "/races/belgian-grand-prix-2027-f1-2027?ref=550e8400-e29b-41d4-a716-446655440000",
        {
          kind: "weekly",
          sendDate
        }
      )
    ).toThrow()
  })

  it("rejects unsafe protocols and malformed URLs", () => {
    expect(() =>
      buildEmailLink("javascript:alert(1)", { kind: "weekly", sendDate })
    ).toThrow()
    expect(() =>
      buildEmailLink("//evil.example.test/phish", { kind: "weekly", sendDate })
    ).toThrow()
    expect(() => buildEmailLink("", { kind: "weekly", sendDate })).toThrow()
  })
})
