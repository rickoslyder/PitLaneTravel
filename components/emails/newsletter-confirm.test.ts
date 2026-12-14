import { describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

import {
  NEWSLETTER_POSTAL_ADDRESS,
  NEWSLETTER_POSTAL_ADDRESS_LINES
} from "@/config/newsletter"
import { ALL_TOPICS_LABEL } from "@/lib/newsletter/topic-keys"
import { buildConfirmUrl, buildUnsubscribeUrl } from "@/lib/newsletter/urls"
import { leaksInText } from "@/lib/public-content-hygiene"
import {
  NEWSLETTER_CONFIRM_REASON,
  NEWSLETTER_CONFIRM_SUBJECT,
  NEWSLETTER_PRIVACY_URL,
  renderNewsletterConfirmEmail,
  renderNewsletterConfirmText
} from "./newsletter-confirm"

const SAMPLE_CONFIRM_TOKEN = "confirm-token-example-1234567890"
const SAMPLE_UNSUB_TOKEN = "unsub-token-example-0987654321"
const CONFIRM_URL = buildConfirmUrl(SAMPLE_CONFIRM_TOKEN)
const UNSUB_URL = buildUnsubscribeUrl(SAMPLE_UNSUB_TOKEN)

describe("NewsletterConfirmEmail template", () => {
  it("renders HTML and plain text with subject, plain-word topics, single confirm link, reason, sender and configured postal address", async () => {
    const rendered = await renderNewsletterConfirmEmail({
      confirmUrl: CONFIRM_URL,
      unsubscribeUrl: UNSUB_URL,
      topicLabels: [
        "Formula 1",
        "Circuit de Spa-Francorchamps",
        "Tickets on sale"
      ],
      postalAddress: NEWSLETTER_POSTAL_ADDRESS,
      frequencyInstant: false,
      frequencyWeekly: true
    })

    expect(rendered.subject).toBe("Confirm your PitLane Travel subscription")
    expect(rendered.subject).toBe(NEWSLETTER_CONFIRM_SUBJECT)

    expect(rendered.html).toContain("<html")
    expect(rendered.html).toContain('lang="en"')
    expect(rendered.html).toContain("PitLane Travel")
    expect(rendered.html).toContain("Formula 1")
    expect(rendered.html).toContain("Circuit de Spa-Francorchamps")
    expect(rendered.html).toContain("Tickets on sale")
    expect(rendered.html).toContain("Weekly digest (Thursdays)")
    expect(rendered.html).toContain("Confirm my subscription")
    expect(rendered.html).toContain(NEWSLETTER_CONFIRM_REASON)
    for (const line of NEWSLETTER_POSTAL_ADDRESS_LINES) {
      expect(rendered.html).toContain(line)
    }
    expect(rendered.html).toContain("updates@notifications.pitlanetravel.com")
    expect(rendered.html).toContain(`href="${UNSUB_URL}"`)
    expect(rendered.html).toContain(`href="${NEWSLETTER_PRIVACY_URL}"`)

    const confirmHrefMatches = rendered.html.match(
      new RegExp(
        `href="${CONFIRM_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`,
        "g"
      )
    )
    expect(confirmHrefMatches).toHaveLength(1)

    expect(rendered.text).toContain("PitLane Travel")
    expect(rendered.text).toContain("Formula 1")
    expect(rendered.text).toContain("Circuit de Spa-Francorchamps")
    expect(rendered.text).toContain("Tickets on sale")
    expect(rendered.text).toContain("Weekly digest (Thursdays)")
    expect(rendered.text).toContain(CONFIRM_URL)
    expect(rendered.text).toContain(UNSUB_URL)
    expect(rendered.text).toContain(NEWSLETTER_PRIVACY_URL)
    expect(rendered.text).toContain(NEWSLETTER_CONFIRM_REASON)
    expect(rendered.text).toContain(NEWSLETTER_POSTAL_ADDRESS)
  })

  it("shows All series and circuits when no specific topics are chosen and supports instant alerts", async () => {
    const rendered = await renderNewsletterConfirmEmail({
      confirmUrl: CONFIRM_URL,
      unsubscribeUrl: UNSUB_URL,
      topicLabels: [],
      postalAddress: "123 High Street, London, EC1A 1BB, United Kingdom",
      frequencyInstant: true,
      frequencyWeekly: true
    })

    expect(rendered.html).toContain(ALL_TOPICS_LABEL)
    expect(rendered.html).toContain(
      "Instant alerts and weekly digest (Thursdays)"
    )
    expect(rendered.html).toContain(
      "123 High Street, London, EC1A 1BB, United Kingdom"
    )
    expect(rendered.text).toContain(ALL_TOPICS_LABEL)
    expect(rendered.text).toContain(
      "Instant alerts and weekly digest (Thursdays)"
    )
    expect(rendered.text).toContain(
      "123 High Street, London, EC1A 1BB, United Kingdom"
    )
  })

  it("builds confirm and unsubscribe links without UTM or tracking parameters and includes no tracking pixels", async () => {
    const rendered = await renderNewsletterConfirmEmail({
      confirmUrl: CONFIRM_URL,
      unsubscribeUrl: UNSUB_URL,
      topicLabels: ["MotoGP"],
      postalAddress: NEWSLETTER_POSTAL_ADDRESS
    })

    expect(CONFIRM_URL).toBe(
      `https://www.pitlanetravel.com/n/confirm/${SAMPLE_CONFIRM_TOKEN}`
    )
    expect(UNSUB_URL).toBe(
      `https://www.pitlanetravel.com/n/unsubscribe/${SAMPLE_UNSUB_TOKEN}`
    )
    expect(rendered.html).not.toContain("utm_")
    expect(rendered.text).not.toContain("utm_")
    expect(rendered.html).not.toMatch(/<img[^>]*width=["']?1["']?/i)
  })

  it("supports light and dark mode, accessibility semantics and avoids monthly or phase-2 links", async () => {
    const rendered = await renderNewsletterConfirmEmail({
      confirmUrl: CONFIRM_URL,
      unsubscribeUrl: UNSUB_URL,
      topicLabels: ["IndyCar"],
      postalAddress: NEWSLETTER_POSTAL_ADDRESS
    })

    expect(rendered.html).toContain('name="color-scheme"')
    expect(rendered.html).toContain('name="supported-color-schemes"')
    expect(rendered.html).toContain("prefers-color-scheme: dark")

    const imgs = rendered.html.match(/<img\b[^>]*>/gi) ?? []
    for (const imgTag of imgs) {
      expect(imgTag).toMatch(/\balt="[^"]+"/i)
    }

    const htmlWithoutPostalAddress = rendered.html.replace(
      /Richard Bankole[\s\S]*?San Francisco, CA 94108/,
      ""
    )
    const textWithoutPostalAddress = rendered.text.replace(
      NEWSLETTER_POSTAL_ADDRESS,
      ""
    )
    const combined = `${rendered.subject}\n${htmlWithoutPostalAddress}\n${textWithoutPostalAddress}`
    expect(combined.toLowerCase()).not.toContain("monthly")
    expect(combined).not.toContain("/updates")
    expect(combined).not.toContain("/newsletter/issues")
    expect(combined).not.toContain("Pit Lane Travel")
    expect(combined).not.toContain("Pitlane Travel")
  })

  it("contains zero internal strings under public content hygiene checks", async () => {
    const rendered = await renderNewsletterConfirmEmail({
      confirmUrl: CONFIRM_URL,
      unsubscribeUrl: UNSUB_URL,
      topicLabels: ["Formula E"],
      postalAddress: NEWSLETTER_POSTAL_ADDRESS
    })

    expect(
      leaksInText("components/emails/newsletter-confirm.tsx", rendered.subject)
    ).toEqual([])
    expect(
      leaksInText("components/emails/newsletter-confirm.tsx", rendered.html)
    ).toEqual([])
    expect(
      leaksInText("components/emails/newsletter-confirm.tsx", rendered.text)
    ).toEqual([])

    const syntheticLeak = renderNewsletterConfirmText({
      confirmUrl: CONFIRM_URL,
      unsubscribeUrl: UNSUB_URL,
      topicLabels: [`${"Gr"}${"awk"} test`],
      postalAddress: NEWSLETTER_POSTAL_ADDRESS
    })
    expect(
      leaksInText("components/emails/newsletter-confirm.tsx", syntheticLeak)
        .length
    ).toBeGreaterThan(0)
  })
})
