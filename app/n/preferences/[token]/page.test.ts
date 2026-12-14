import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const pageMocks = vi.hoisted(() => {
  const notFound = vi.fn(() => {
    throw new Error("NEXT_HTTP_ERROR_FALLBACK;404")
  })
  const loadPreferencesForToken = vi.fn()
  return { notFound, loadPreferencesForToken }
})

vi.mock("next/navigation", () => ({
  notFound: pageMocks.notFound
}))

vi.mock("@/lib/newsletter/preferences", () => ({
  loadPreferencesForToken: pageMocks.loadPreferencesForToken
}))

vi.mock("@/app/n/preferences/[token]/actions", () => ({
  saveNewsletterPreferencesAction: vi.fn(),
  unsubscribeFromPreferencesAction: vi.fn()
}))

import {
  FORBIDDEN_PUBLIC_COPY,
  leaksInText
} from "@/lib/public-content-hygiene"
import type { CircuitOption } from "@/lib/newsletter/preferences-summary"
import { NewsletterPreferencesForm } from "@/components/newsletter/newsletter-preferences-form"
import { NewsletterPreferencesInvalidView } from "@/components/newsletter/newsletter-preferences-invalid"
import NewsletterPreferencesPage, { generateMetadata } from "./page"

const SAMPLE_CIRCUITS: CircuitOption[] = [
  {
    key: "circuit:circuit-de-spa-francorchamps",
    slug: "circuit-de-spa-francorchamps",
    label: "Circuit de Spa-Francorchamps",
    place: "Stavelot, Belgium",
    seriesSlugs: ["f1", "wec"],
    seriesLabels: ["Formula 1", "WEC"]
  },
  {
    key: "circuit:silverstone-circuit",
    slug: "silverstone-circuit",
    label: "Silverstone Circuit",
    place: "Silverstone, United Kingdom",
    seriesSlugs: ["f1", "motogp", "wec"],
    seriesLabels: ["Formula 1", "MotoGP", "WEC"]
  },
  {
    key: "circuit:streets-of-washington-temporary-circuit-around-the-national-mall",
    slug: "streets-of-washington-temporary-circuit-around-the-national-mall",
    label: "Streets of Washington (temporary circuit around the National Mall)",
    place: "Washington, D.C., United States",
    seriesSlugs: ["indycar"],
    seriesLabels: ["IndyCar"]
  }
]

const prevSignupFlag = process.env.NEWSLETTER_SIGNUP_ENABLED

function extractHeadingLevels(html: string): number[] {
  return [...html.matchAll(/<h([1-6])\b/gi)].map(match => Number(match[1]))
}

beforeEach(() => {
  vi.restoreAllMocks()
  pageMocks.notFound.mockClear()
  pageMocks.loadPreferencesForToken.mockReset()
  delete process.env.NEWSLETTER_SIGNUP_ENABLED
})

afterEach(() => {
  if (prevSignupFlag === undefined) {
    delete process.env.NEWSLETTER_SIGNUP_ENABLED
  } else {
    process.env.NEWSLETTER_SIGNUP_ENABLED = prevSignupFlag
  }
})

describe("NewsletterPreferencesPage routing and SEO metadata", () => {
  it("calls notFound when NEWSLETTER_SIGNUP_ENABLED is off", async () => {
    await expect(
      NewsletterPreferencesPage({
        params: Promise.resolve({ token: "any-token" })
      })
    ).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404")
    expect(pageMocks.notFound).toHaveBeenCalledTimes(1)
    expect(pageMocks.loadPreferencesForToken).not.toHaveBeenCalled()
  })

  it("emits noindex/nofollow, clears root canonical, omits monthly and stays out of the sitemap", async () => {
    const metaOff = await generateMetadata()
    expect(metaOff.robots).toEqual({ index: false, follow: false })
    expect(metaOff.alternates).toBeNull()

    process.env.NEWSLETTER_SIGNUP_ENABLED = "true"
    const metaOn = await generateMetadata()
    expect(metaOn.robots).toEqual({ index: false, follow: false })
    expect(metaOn.alternates).toBeNull()
    expect(metaOn.referrer).toBe("no-referrer")
    expect(String(metaOn.title)).toContain("PitLane Travel")
    expect(String(metaOn.title).toLowerCase()).not.toContain("monthly")
    expect(String(metaOn.description ?? "").toLowerCase()).not.toContain(
      "monthly"
    )

    const sitemapSource = readFileSync(
      path.join(process.cwd(), "app/sitemap.ts"),
      "utf8"
    )
    expect(sitemapSource).not.toContain("/n/preferences")
  })

  it("renders the neutral invalid-link view when token verification fails", async () => {
    process.env.NEWSLETTER_SIGNUP_ENABLED = "true"
    pageMocks.loadPreferencesForToken.mockResolvedValueOnce({
      status: "invalid"
    })

    const rawToken = "secret-invalid-token-987654"
    const tree = await NewsletterPreferencesPage({
      params: Promise.resolve({ token: rawToken })
    })
    const html = renderToStaticMarkup(tree)

    expect(html).toContain("This preferences link isn&#x27;t active")
    expect(html).toContain("This link is not valid or is no longer active")
    expect(html).not.toContain(rawToken)
    expect(html.toLowerCase()).not.toContain("monthly")
    expect(html).not.toContain("utm_")
  })

  it("renders the preference form for an active subscriber without leaking the token", async () => {
    process.env.NEWSLETTER_SIGNUP_ENABLED = "true"
    pageMocks.loadPreferencesForToken.mockResolvedValueOnce({
      status: "ready",
      maskedEmail: "r***@example.test",
      frequencyInstant: false,
      frequencyWeekly: true,
      topicKeys: ["series:f1", "circuit:circuit-de-spa-francorchamps"],
      circuits: SAMPLE_CIRCUITS
    })

    const rawToken = "secret-valid-token-abcdef"
    const tree = await NewsletterPreferencesPage({
      params: Promise.resolve({ token: rawToken })
    })
    const html = renderToStaticMarkup(tree)

    expect(html).toContain("Manage your updates")
    expect(html).toContain("r***@example.test")
    expect(html).toContain(
      "You&#x27;ll get updates for any Formula 1 race, plus anything at Circuit de Spa-Francorchamps."
    )
    expect(html).toContain("Unsubscribe from all PitLane Travel emails")
    expect(html).not.toContain(rawToken)
  })
})

describe("accessibility, 390px mobile layout and content hygiene", () => {
  it("produces accessible markup with sequential headings, labelled inputs, pressed toggles and 44px tap targets", () => {
    const html = renderToStaticMarkup(
      createElement(NewsletterPreferencesForm, {
        token: "test-token",
        maskedEmail: "r***@example.test",
        initialFrequencyInstant: true,
        initialFrequencyWeekly: false,
        initialTopicKeys: [
          "series:f1",
          "circuit:circuit-de-spa-francorchamps",
          "circuit:streets-of-washington-temporary-circuit-around-the-national-mall"
        ],
        circuits: SAMPLE_CIRCUITS
      })
    )

    const levels = extractHeadingLevels(html)
    expect(levels.filter(level => level === 1)).toHaveLength(1)
    expect(levels[0]).toBe(1)
    for (let i = 1; i < levels.length; i += 1) {
      expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1)
    }

    expect(html).toContain('for="nl-frequency-weekly"')
    expect(html).toContain('id="nl-frequency-weekly"')
    expect(html).toContain('for="nl-frequency-instant"')
    expect(html).toContain('id="nl-frequency-instant"')
    expect(html).toContain('for="newsletter-circuit-search"')
    expect(html).toContain('id="newsletter-circuit-search"')

    expect(html).toContain("<fieldset")
    expect(html).toContain('aria-pressed="true"')
    expect(html).toContain('aria-pressed="false"')
    expect(html).toContain('aria-live="polite"')
    expect(html).toContain('aria-label="Remove Circuit de Spa-Francorchamps"')
    expect(html).not.toContain('role="button"')

    const buttons = [...html.matchAll(/<button\b[^>]*>/gi)].map(
      match => match[0]
    )
    expect(buttons.length).toBeGreaterThan(10)
    for (const buttonTag of buttons) {
      expect(buttonTag).toMatch(/type="(?:button|submit)"/)
    }

    const svgs = [...html.matchAll(/<svg\b[^>]*>/gi)].map(match => match[0])
    for (const svgTag of svgs) {
      expect(svgTag).toContain('aria-hidden="true"')
    }
  })

  it("uses 390px-safe responsive mobile classes with zero fixed-width overflow traps", () => {
    const html = renderToStaticMarkup(
      createElement(NewsletterPreferencesForm, {
        token: "test-token",
        maskedEmail: "r***@example.test",
        initialFrequencyInstant: false,
        initialFrequencyWeekly: true,
        initialTopicKeys: [
          "circuit:streets-of-washington-temporary-circuit-around-the-national-mall"
        ],
        circuits: SAMPLE_CIRCUITS
      })
    )

    expect(html).toContain("grid-cols-1")
    expect(html).toContain("min-w-0")
    expect(html).toContain("break-words")
    expect(html).toContain("flex-wrap")
    expect(html).toContain("min-h-11")
    expect(html).not.toMatch(/\bw-\[[4-9]\d{2}px\]/)
    expect(html).not.toContain("fixed bottom-")
  })

  it("enforces phase-1 copy rules: no monthly, no phase-2 routes, no UTM params, no internal copy leaks", () => {
    const formHtml = renderToStaticMarkup(
      createElement(NewsletterPreferencesForm, {
        token: "test-token",
        maskedEmail: "r***@example.test",
        initialFrequencyInstant: true,
        initialFrequencyWeekly: true,
        initialTopicKeys: ["series:f1"],
        circuits: SAMPLE_CIRCUITS
      })
    )
    const invalidHtml = renderToStaticMarkup(
      createElement(NewsletterPreferencesInvalidView)
    )

    for (const html of [formHtml, invalidHtml]) {
      expect(html.toLowerCase()).not.toContain("monthly")
      expect(html.toLowerCase()).not.toContain("coming soon")
      expect(html.toLowerCase()).not.toContain("coming later")
      expect(html).not.toContain("/updates")
      expect(html).not.toContain("/newsletter/issues")
      expect(html).not.toContain("utm_")
      expect(html).not.toContain("max_alerts_per_day")
      expect(leaksInText("rendered-preferences.html", html)).toEqual([])
      for (const rule of FORBIDDEN_PUBLIC_COPY) {
        rule.pattern.lastIndex = 0
        expect(rule.pattern.test(html), rule.label).toBe(false)
      }
    }
  })
})
