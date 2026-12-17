import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

import {
  NEWSLETTER_CONSENT_TEXT,
  NEWSLETTER_HONEYPOT_FIELD,
  NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
  NEWSLETTER_SIGNUP_DISABLED_RESPONSE
} from "@/lib/newsletter/signup"
import { CIRCUIT_TOPIC_CATALOG } from "@/lib/newsletter/circuit-catalog"
import { formatPublicCopyLeak, leaksInText } from "@/lib/public-content-hygiene"
import { NewsletterLandingSignup } from "./newsletter-landing-signup"
import {
  NEWSLETTER_FORM_CONSENT_TEXT,
  NEWSLETTER_FORM_HONEYPOT_FIELD,
  NEWSLETTER_SUCCESS_HEADING,
  SignupForm,
  validateSignupFormClient
} from "./signup-form"

function extractAttributeValues(html: string, attr: string): string[] {
  const regex = new RegExp(`\\b${attr}="([^"]+)"`, "g")
  const values: string[] = []
  let match: RegExpExecArray | null
  while ((match = regex.exec(html)) !== null) {
    values.push(match[1])
  }
  return values
}

function assertUniqueIdsAndLabelledInputs(html: string) {
  const ids = extractAttributeValues(html, "id")
  expect(new Set(ids).size, "duplicate element id attributes").toBe(ids.length)

  const labelTargets = new Set(extractAttributeValues(html, "for"))
  const inputTagRe = /<input\b([^>]*)\/?>/g
  let match: RegExpExecArray | null
  while ((match = inputTagRe.exec(html)) !== null) {
    const attrs = match[1]
    if (/\btype="hidden"/.test(attrs)) continue
    const idMatch = /\bid="([^"]+)"/.exec(attrs)
    expect(idMatch, `non-hidden input missing id: ${attrs}`).not.toBeNull()
    expect(
      labelTargets.has(idMatch![1]),
      `input #${idMatch![1]} has no matching <label for>`
    ).toBe(true)
  }
}

describe("SignupForm constants and client validation", () => {
  it("matches the exact consent wording and honeypot field stored by the signup action", () => {
    expect(NEWSLETTER_FORM_CONSENT_TEXT).toBe(NEWSLETTER_CONSENT_TEXT)
    expect(NEWSLETTER_FORM_HONEYPOT_FIELD).toBe(NEWSLETTER_HONEYPOT_FIELD)
  })

  it("validates email, frequency and explicit consent on the client", () => {
    expect(
      validateSignupFormClient({
        email: "",
        consent: false,
        frequencyWeekly: false,
        frequencyInstant: false
      })
    ).toEqual({
      email: "Please enter a valid email address.",
      frequency: "Please choose at least one email frequency.",
      consent: "Please confirm you want to receive PitLane Travel race updates."
    })

    expect(
      validateSignupFormClient({
        email: "not-an-email",
        consent: true,
        frequencyWeekly: true,
        frequencyInstant: false
      })
    ).toEqual({
      email: "Please enter a valid email address."
    })

    expect(
      validateSignupFormClient({
        email: "reader@example.test",
        consent: true,
        frequencyWeekly: false,
        frequencyInstant: true
      })
    ).toEqual({})
  })
})

describe("SignupForm rendering and accessibility", () => {
  it("renders labelled email, preselected topic chips, all 6 series, weekly/instant frequencies, unticked consent and honeypot", () => {
    const html = renderToStaticMarkup(
      createElement(SignupForm, {
        heading: "Get Circuit de Spa-Francorchamps updates",
        preselected: ["circuit:circuit-de-spa-francorchamps"],
        sourcePath: "/circuits/circuit-de-spa-francorchamps"
      })
    )

    assertUniqueIdsAndLabelledInputs(html)

    expect(html).toContain("Get Circuit de Spa-Francorchamps updates")
    expect(html).toContain('name="email"')
    expect(html).toContain('type="email"')
    expect(html).toContain(
      'name="sourceUrl" value="/circuits/circuit-de-spa-francorchamps"'
    )
    expect(html).toContain(
      'name="topicKeys" value="circuit:circuit-de-spa-francorchamps"'
    )
    expect(html).toContain("Circuit de Spa-Francorchamps")

    for (const seriesLabel of [
      "Formula 1",
      "MotoGP",
      "Formula E",
      "IndyCar",
      "WEC",
      "NASCAR"
    ]) {
      expect(html).toContain(seriesLabel)
    }

    expect(html).toContain("Weekly digest")
    expect(html).toContain("Instant alerts")
    expect(html).toContain('name="frequencyWeekly" value="true"')
    expect(html).toContain('name="frequencyInstant" value="false"')
    expect(html).not.toMatch(/monthly/i)

    expect(html).toContain(NEWSLETTER_CONSENT_TEXT)
    const consentInput = /<input[^>]*name="consent"[^>]*>/.exec(html)?.[0]
    expect(consentInput).toBeTruthy()
    expect(consentInput).not.toContain("checked")

    const honeypotInput = /<input[^>]*name="website"[^>]*>/.exec(html)?.[0]
    expect(honeypotInput).toBeTruthy()
    expect(honeypotInput).toContain('tabindex="-1"')
    expect(honeypotInput).toMatch(/autocomplete="off"/i)
    expect(html).toContain('aria-hidden="true"')

    expect(html).toContain("<fieldset")
    expect(html).toContain("<legend")
    expect(html).toContain("min-h-[44px]")
    expect(html).toContain('href="/privacy"')
    expect(html).not.toContain("/updates")
    expect(html).not.toContain("/newsletter/issues")
    expect(leaksInText("signup-form.html", html)).toEqual([])
  })

  it("renders the neutral success state when confirmation is triggered", () => {
    const html = renderToStaticMarkup(
      createElement(SignupForm, {
        heading: "Get Formula 1 updates",
        preselected: ["series:f1"],
        sourcePath: "/guides/f1-which-day-to-go",
        initialResult: {
          success: true,
          message: NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE,
          validating: false
        }
      })
    )

    expect(html).toContain('role="status"')
    expect(html).toContain('aria-live="polite"')
    expect(html).toContain(NEWSLETTER_SUCCESS_HEADING)
    expect(html).toContain(NEWSLETTER_NEUTRAL_CONFIRMATION_MESSAGE)
    expect(html).not.toContain("<form")
    expect(html).not.toMatch(/monthly/i)
  })

  it("renders accessible field errors and form-level error alerts", () => {
    const fieldErrorHtml = renderToStaticMarkup(
      createElement(SignupForm, {
        heading: "Get Formula 1 updates",
        preselected: ["series:f1"],
        sourcePath: "/series/f1",
        initialResult: {
          success: false,
          message: "Please enter a valid email address.",
          validating: false,
          fieldErrors: {
            email: "Please enter a valid email address.",
            consent:
              "Please confirm you want to receive PitLane Travel race updates.",
            frequency: "Please choose at least one email frequency."
          }
        }
      })
    )

    assertUniqueIdsAndLabelledInputs(fieldErrorHtml)
    expect(fieldErrorHtml).toContain('aria-invalid="true"')
    expect(fieldErrorHtml).toContain('role="alert"')
    expect(fieldErrorHtml).toContain("Please enter a valid email address.")
    expect(fieldErrorHtml).toContain(
      "Please confirm you want to receive PitLane Travel race updates."
    )
    expect(fieldErrorHtml).toContain(
      "Please choose at least one email frequency."
    )

    const bannerErrorHtml = renderToStaticMarkup(
      createElement(SignupForm, {
        heading: "Get Formula 1 updates",
        preselected: ["series:f1"],
        sourcePath: "/series/f1",
        initialResult: NEWSLETTER_SIGNUP_DISABLED_RESPONSE
      })
    )

    expect(bannerErrorHtml).toContain('role="alert"')
    expect(bannerErrorHtml).toContain("Newsletter signup is not available yet.")
  })

  it("renders NewsletterLandingSignup with series, circuit chooser, change types and synced form", () => {
    const html = renderToStaticMarkup(
      createElement(NewsletterLandingSignup, {
        circuits: CIRCUIT_TOPIC_CATALOG.map(({ slug, name, series }) => ({
          slug,
          name,
          series
        })),
        initialSelected: ["series:f1", "circuit:circuit-de-spa-francorchamps"]
      })
    )

    assertUniqueIdsAndLabelledInputs(html)
    expect(html).toContain("1. Follow series")
    expect(html).toContain("2. Follow specific circuits")
    expect(html).toContain("3. Narrow by change type (optional)")
    expect(html).toContain("Start your updates")
    expect(html).toContain("Circuit de Spa-Francorchamps")
    expect(html).toContain("Silverstone Circuit")
    expect(html).toContain("All (93)")
    expect(html).toContain('name="sourceUrl" value="/newsletter"')
    expect(html).toContain('name="topicKeys" value="series:f1"')
    expect(html).toContain(
      'name="topicKeys" value="circuit:circuit-de-spa-francorchamps"'
    )
    expect(html).not.toMatch(/monthly/i)
    expect(html).not.toContain("/updates")
    expect(html).not.toContain("/newsletter/issues")
    expect(leaksInText("newsletter-landing-signup.html", html)).toEqual([])
  })

  it("has zero public-copy leaks in component source files", () => {
    for (const relPath of [
      "components/newsletter/signup-form.tsx",
      "components/newsletter/newsletter-landing-signup.tsx"
    ]) {
      const source = readFileSync(path.join(process.cwd(), relPath), "utf8")
      const leaks = leaksInText(relPath, source)
      expect(leaks.map(formatPublicCopyLeak).join("\n"), relPath).toBe("")
      expect(source).not.toMatch(/monthly/i)
    }
  })
})
