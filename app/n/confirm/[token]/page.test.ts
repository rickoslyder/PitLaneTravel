import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const { notFoundMock, inspectConfirmTokenMock, executeConfirmMock } =
  vi.hoisted(() => {
    const notFoundErr = Object.assign(new Error("NEXT_NOT_FOUND"), {
      digest: "NEXT_NOT_FOUND"
    })
    return {
      notFoundMock: vi.fn(() => {
        throw notFoundErr
      }),
      inspectConfirmTokenMock: vi.fn(),
      executeConfirmMock: vi.fn()
    }
  })

vi.mock("next/navigation", () => ({
  notFound: notFoundMock
}))

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string
    children: React.ReactNode
  }) => React.createElement("a", { href, ...rest }, children)
}))

vi.mock("@/app/global-styles", () => ({}))

vi.mock("@/components/public-shell", () => ({
  PublicShell: ({ children }: { children: React.ReactNode }) =>
    React.createElement("div", { "data-shell": "public" }, children)
}))

vi.mock("@/lib/newsletter/confirm", async importOriginal => {
  const actual =
    await importOriginal<typeof import("@/lib/newsletter/confirm")>()
  return {
    ...actual,
    inspectConfirmToken: inspectConfirmTokenMock,
    executeNewsletterConfirmation: executeConfirmMock
  }
})

import { metadata as layoutMetadata } from "@/app/n/layout"
import { leaksInText } from "@/lib/public-content-hygiene"
import { SITEMAP_STATIC_PATHS } from "@/lib/sitemap-routes"
import {
  ConfirmSubscriptionCard,
  ConfirmSubscriptionCardView
} from "./_components/confirm-subscription-card"
import NewsletterConfirmPage, { dynamic, metadata } from "./page"

const ORIGINAL_FLAG = process.env.NEWSLETTER_SIGNUP_ENABLED

beforeEach(() => {
  delete process.env.NEWSLETTER_SIGNUP_ENABLED
  notFoundMock.mockClear()
  inspectConfirmTokenMock.mockReset()
  executeConfirmMock.mockReset()
})

afterEach(() => {
  if (ORIGINAL_FLAG === undefined) {
    delete process.env.NEWSLETTER_SIGNUP_ENABLED
  } else {
    process.env.NEWSLETTER_SIGNUP_ENABLED = ORIGINAL_FLAG
  }
})

describe("app/n/confirm/[token]/page metadata and routing rules", () => {
  it("sets noindex, nofollow, no canonical and stays excluded from the sitemap", () => {
    expect(dynamic).toBe("force-dynamic")
    expect(metadata.robots).toEqual({ index: false, follow: false })
    expect(metadata.alternates).toEqual({ canonical: null })
    expect(layoutMetadata.robots).toEqual({ index: false, follow: false })
    expect(layoutMetadata.alternates).toEqual({ canonical: null })
    expect(
      SITEMAP_STATIC_PATHS.some(pathname => pathname.startsWith("/n/"))
    ).toBe(false)
  })
})

describe("NewsletterConfirmPage GET behavior", () => {
  it("returns notFound() without inspecting or consuming tokens when NEWSLETTER_SIGNUP_ENABLED is off", async () => {
    await expect(
      NewsletterConfirmPage({
        params: Promise.resolve({ token: "sample-token" })
      })
    ).rejects.toThrow("NEXT_NOT_FOUND")

    expect(notFoundMock).toHaveBeenCalledTimes(1)
    expect(inspectConfirmTokenMock).not.toHaveBeenCalled()
    expect(executeConfirmMock).not.toHaveBeenCalled()
  })

  it("shows a single Confirm my subscription button on GET without consuming the token", async () => {
    process.env.NEWSLETTER_SIGNUP_ENABLED = "true"
    inspectConfirmTokenMock.mockResolvedValueOnce("ready")

    const element = await NewsletterConfirmPage({
      params: Promise.resolve({ token: "raw-valid-token-123" })
    })
    const html = renderToStaticMarkup(element)

    expect(inspectConfirmTokenMock).toHaveBeenCalledTimes(1)
    expect(inspectConfirmTokenMock).toHaveBeenCalledWith("raw-valid-token-123")
    expect(executeConfirmMock).not.toHaveBeenCalled()

    expect(html).toContain("Confirm your subscription")
    expect(html).toContain('method="post"')
    expect(html).toContain('type="submit"')
    expect(html).toContain("Confirm my subscription")
    expect(html).not.toContain("utm_")
    expect(html.toLowerCase()).not.toContain("monthly")
    expect(leaksInText("app/n/confirm/[token]/page.tsx", html)).toEqual([])
  })

  it("renders clear plain messages without the confirm button for reused, expired and unknown tokens", async () => {
    process.env.NEWSLETTER_SIGNUP_ENABLED = "true"

    const cases = [
      {
        state: "used" as const,
        expectedHeading: "This link has already been used"
      },
      {
        state: "expired" as const,
        expectedHeading: "This confirmation link has expired"
      },
      {
        state: "unknown" as const,
        expectedHeading: "This confirmation link isn&#x27;t valid"
      }
    ]

    for (const testCase of cases) {
      inspectConfirmTokenMock.mockResolvedValueOnce(testCase.state)
      const element = await NewsletterConfirmPage({
        params: Promise.resolve({ token: "some-token" })
      })
      const html = renderToStaticMarkup(element)

      expect(html).toContain(testCase.expectedHeading)
      expect(html).toContain("no changes were made")
      expect(html).not.toContain("Confirm my subscription")
      expect(html).not.toContain("/updates")
      expect(html).not.toContain("/newsletter/issues")
      expect(html.toLowerCase()).not.toContain("monthly")
      expect(leaksInText("app/n/confirm/[token]/page.tsx", html)).toEqual([])
    }

    expect(executeConfirmMock).not.toHaveBeenCalled()
  })

  it("renders ConfirmSubscriptionCard states cleanly without internal strings or tracking params", () => {
    for (const initialState of [
      "ready",
      "used",
      "expired",
      "unknown",
      "unavailable"
    ] as const) {
      const html = renderToStaticMarkup(
        React.createElement(ConfirmSubscriptionCard, {
          token: "sample-token",
          initialState
        })
      )
      expect(html).not.toContain("utm_")
      expect(html).not.toContain("Pit Lane Travel")
      expect(leaksInText("app/n/confirm/[token]/page.tsx", html)).toEqual([])
    }

    const confirmedHtml = renderToStaticMarkup(
      React.createElement(ConfirmSubscriptionCardView, {
        token: "sample-token",
        state: {
          status: "confirmed",
          preferencesUrl: "/n/preferences/fresh-prefs-token-123",
          topicLabels: ["Formula 1", "Circuit de Spa-Francorchamps"],
          frequencyInstant: true,
          frequencyWeekly: true
        }
      })
    )
    expect(confirmedHtml).toContain("You&#x27;re subscribed")
    expect(confirmedHtml).toContain("Formula 1")
    expect(confirmedHtml).toContain("Circuit de Spa-Francorchamps")
    expect(confirmedHtml).toContain(
      "Instant alerts and weekly digest (Thursdays)"
    )
    expect(confirmedHtml).toContain(
      'href="/n/preferences/fresh-prefs-token-123"'
    )
    expect(confirmedHtml).toContain("Manage preferences")
    expect(confirmedHtml).not.toContain("utm_")
    expect(confirmedHtml.toLowerCase()).not.toContain("monthly")
    expect(confirmedHtml).not.toContain("/updates")
    expect(confirmedHtml).not.toContain("/newsletter/issues")
    expect(
      leaksInText("app/n/confirm/[token]/page.tsx", confirmedHtml)
    ).toEqual([])
  })
})
