import { describe, expect, it } from "vitest"
import { SITE_ORIGIN } from "@/lib/site-metadata"
import {
  LIST_UNSUBSCRIBE_MAILTO,
  LIST_UNSUBSCRIBE_POST_VALUE,
  buildListUnsubscribeHeaders,
  buildOneClickUnsubscribeUrl,
  buildUnsubscribePageUrl,
  resolveNewsletterSiteOrigin
} from "./list-unsubscribe"

describe("resolveNewsletterSiteOrigin", () => {
  it("falls back to SITE_ORIGIN when no override or preview env is set", () => {
    expect(resolveNewsletterSiteOrigin({ env: {} })).toBe(SITE_ORIGIN)
    expect(
      resolveNewsletterSiteOrigin({
        env: { VERCEL_ENV: "production", VERCEL_URL: "deploy-123.vercel.app" }
      })
    ).toBe(SITE_ORIGIN)
  })

  it("uses VERCEL_URL on Vercel preview deployments", () => {
    expect(
      resolveNewsletterSiteOrigin({
        env: {
          VERCEL_ENV: "preview",
          VERCEL_URL: "pitlanetravel-preview-123.vercel.app"
        }
      })
    ).toBe("https://pitlanetravel-preview-123.vercel.app")
  })

  it("prefers NEXT_PUBLIC_SITE_URL when configured", () => {
    expect(
      resolveNewsletterSiteOrigin({
        env: {
          NEXT_PUBLIC_SITE_URL: "https://preview.example.test/extra/path",
          VERCEL_ENV: "preview",
          VERCEL_URL: "ignored.vercel.app"
        }
      })
    ).toBe("https://preview.example.test")
  })

  it("prefers explicit siteOrigin option and strips path and trailing slash", () => {
    expect(
      resolveNewsletterSiteOrigin({
        siteOrigin: "https://staging.example.test/",
        env: { NEXT_PUBLIC_SITE_URL: "https://other.example.test" }
      })
    ).toBe("https://staging.example.test")
  })

  it("rejects malformed or non-http siteOrigin values", () => {
    expect(() => resolveNewsletterSiteOrigin({ siteOrigin: "" })).toThrow(
      "siteOrigin must not be empty"
    )
    expect(() =>
      resolveNewsletterSiteOrigin({ siteOrigin: "not-a-url" })
    ).toThrow("siteOrigin must be a valid URL")
    expect(() =>
      resolveNewsletterSiteOrigin({ siteOrigin: "javascript:alert(1)" })
    ).toThrow("siteOrigin must use http or https")
  })
})

describe("buildListUnsubscribeHeaders and URL builders", () => {
  const sampleToken = "AbCdEf0123456789_-XyZ_token_value_123456789"

  it("builds exact RFC 8058 List-Unsubscribe and List-Unsubscribe-Post headers", () => {
    const headers = buildListUnsubscribeHeaders(sampleToken, { env: {} })

    expect(headers).toEqual({
      "List-Unsubscribe": `<https://www.pitlanetravel.com/n/u/${sampleToken}>, <mailto:unsubscribe@notifications.pitlanetravel.com?subject=unsubscribe>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click"
    })
    expect(LIST_UNSUBSCRIBE_MAILTO).toBe(
      "mailto:unsubscribe@notifications.pitlanetravel.com?subject=unsubscribe"
    )
    expect(LIST_UNSUBSCRIBE_POST_VALUE).toBe("List-Unsubscribe=One-Click")
  })

  it("uses the preview origin in headers when running in a Vercel preview", () => {
    const headers = buildListUnsubscribeHeaders(sampleToken, {
      env: {
        VERCEL_ENV: "preview",
        VERCEL_URL: "pitlane-git-unsub.vercel.app"
      }
    })

    expect(headers["List-Unsubscribe"]).toBe(
      `<https://pitlane-git-unsub.vercel.app/n/u/${sampleToken}>, <mailto:unsubscribe@notifications.pitlanetravel.com?subject=unsubscribe>`
    )
    expect(headers["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click")
  })

  it("builds matching one-click and web page unsubscribe URLs without UTM parameters", () => {
    const oneClick = buildOneClickUnsubscribeUrl(sampleToken, { env: {} })
    const pageUrl = buildUnsubscribePageUrl(sampleToken, { env: {} })

    expect(oneClick).toBe(`https://www.pitlanetravel.com/n/u/${sampleToken}`)
    expect(pageUrl).toBe(
      `https://www.pitlanetravel.com/n/unsubscribe/${sampleToken}`
    )
    expect(oneClick).not.toContain("utm_")
    expect(pageUrl).not.toContain("utm_")
  })

  it("rejects empty, whitespace, angle-bracket or CRLF tokens to prevent header injection", () => {
    for (const badToken of [
      "",
      "   ",
      "token with spaces",
      "token\r\nX-Injected: 1",
      "token\nnext",
      "token>evil"
    ]) {
      expect(() => buildListUnsubscribeHeaders(badToken, { env: {} })).toThrow()
      expect(() => buildOneClickUnsubscribeUrl(badToken, { env: {} })).toThrow()
      expect(() => buildUnsubscribePageUrl(badToken, { env: {} })).toThrow()
    }
  })

  it("rejects malformed mailto overrides", () => {
    expect(() =>
      buildListUnsubscribeHeaders(sampleToken, {
        env: {},
        mailto: "https://example.test/unsub"
      })
    ).toThrow("List-Unsubscribe mailto value is invalid")
    expect(() =>
      buildListUnsubscribeHeaders(sampleToken, {
        env: {},
        mailto: "mailto:unsub@example.test\r\nBcc: evil@example.test"
      })
    ).toThrow("List-Unsubscribe mailto value is invalid")
  })
})
