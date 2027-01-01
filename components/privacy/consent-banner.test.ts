import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { ConsentBannerView } from "./consent-banner"

function render(props: Parameters<typeof ConsentBannerView>[0]) {
  return renderToStaticMarkup(createElement(ConsentBannerView, props))
}

const noop = () => {}

describe("consent banner markup", () => {
  it("shows undecided analytics copy and equal Accept analytics / Reject non-essential actions", () => {
    const html = render({
      status: "undecided",
      settingsOpen: false,
      onAccept: noop,
      onReject: noop,
      onWithdraw: noop,
      onOpenSettings: noop,
      onCloseSettings: noop
    })

    expect(html).toMatch(
      /<p[^>]*id="analytics-consent-heading"[^>]*>Usage analytics<\/p>/
    )
    expect(html).not.toMatch(/<h2[^>]*>Usage analytics/)
    expect(html).toMatch(/nonessential usage analytics/)
    expect(html).toMatch(/PostHog/)
    expect(html).toMatch(/Google/)
    expect(html).toMatch(/Microsoft Clarity/)
    expect(html).toMatch(/Vercel Speed Insights/)
    expect(html).toMatch(/Meta/)
    expect(html).not.toMatch(/anonymous/i)
    expect(html).not.toMatch(/anonymized/i)
    expect(html).not.toMatch(/cookieless/i)
    expect(html).not.toMatch(/no identifiers/i)
    expect(html).toMatch(/<button[^>]*>Accept analytics<\/button>/)
    expect(html).toMatch(/<button[^>]*>Reject non-essential<\/button>/)
    expect(html).not.toMatch(/Withdraw analytics consent/)
    expect(html).not.toMatch(/>Privacy settings</)
    expect(html).not.toMatch(/personalization/)
    expect(html).not.toMatch(/advertising/)

    const accept = html.match(/<button([^>]*)>Accept analytics<\/button>/)?.[1]
    const reject = html.match(
      /<button([^>]*)>Reject non-essential<\/button>/
    )?.[1]
    expect(accept).toBeTruthy()
    expect(reject).toBeTruthy()
    expect(accept).toBe(reject)
    const classes = /class="([^"]*)"/.exec(accept!)![1]!.split(" ")
    expect(classes).toEqual(
      expect.arrayContaining([
        "border-foreground",
        "bg-background",
        "text-foreground"
      ])
    )
    expect(classes).not.toContain("bg-brand")
  })

  it("keeps a persistent Privacy settings control after a decision", () => {
    const granted = render({
      status: "granted",
      settingsOpen: false,
      onAccept: noop,
      onReject: noop,
      onWithdraw: noop,
      onOpenSettings: noop,
      onCloseSettings: noop
    })
    expect(granted).toMatch(/<button[^>]*>Privacy settings<\/button>/)
    expect(granted).not.toMatch(/>Accept analytics</)
    expect(granted).not.toMatch(/>Reject non-essential</)

    const denied = render({
      status: "denied",
      settingsOpen: false,
      onAccept: noop,
      onReject: noop,
      onWithdraw: noop,
      onOpenSettings: noop,
      onCloseSettings: noop
    })
    expect(denied).toMatch(/<button[^>]*>Privacy settings<\/button>/)
  })

  it("lets a granted user withdraw and a denied user accept from reopened settings", () => {
    const withdraw = render({
      status: "granted",
      settingsOpen: true,
      onAccept: noop,
      onReject: noop,
      onWithdraw: noop,
      onOpenSettings: noop,
      onCloseSettings: noop
    })
    expect(withdraw).toMatch(
      /<button[^>]*>Withdraw analytics consent<\/button>/
    )
    expect(withdraw).toMatch(/<button[^>]*>Privacy settings<\/button>/)
    expect(withdraw).toMatch(/nonessential usage analytics/)
    expect(withdraw).toMatch(/PostHog/)
    expect(withdraw).toMatch(/Google/)
    expect(withdraw).toMatch(/Microsoft Clarity/)
    expect(withdraw).toMatch(/Vercel Speed Insights/)
    expect(withdraw).toMatch(/Meta/)
    expect(withdraw).not.toMatch(/anonymous/i)
    expect(withdraw).not.toMatch(/anonymized/i)
    expect(withdraw).not.toMatch(/cookieless/i)
    expect(withdraw).not.toMatch(/no identifiers/i)

    const accept = render({
      status: "denied",
      settingsOpen: true,
      onAccept: noop,
      onReject: noop,
      onWithdraw: noop,
      onOpenSettings: noop,
      onCloseSettings: noop
    })
    expect(accept).toMatch(/<button[^>]*>Accept analytics<\/button>/)
    expect(accept).not.toMatch(/Withdraw analytics consent/)
  })

  it("renders the first-visit banner when invalid storage has already failed closed to undecided", () => {
    const html = render({
      status: "undecided",
      settingsOpen: false,
      onAccept: noop,
      onReject: noop,
      onWithdraw: noop,
      onOpenSettings: noop,
      onCloseSettings: noop
    })
    expect(html).toMatch(/>Accept analytics</)
    expect(html).toMatch(/>Reject non-essential</)
  })

  it("pins a labelled slim bar to the viewport bottom", () => {
    const html = render({
      status: "undecided",
      settingsOpen: false,
      onAccept: noop,
      onReject: noop,
      onWithdraw: noop,
      onOpenSettings: noop,
      onCloseSettings: noop
    })

    expect(html).toMatch(/role="region"/)
    expect(html).toMatch(/aria-labelledby="analytics-consent-heading"/)
    expect(html).toMatch(/data-analytics-consent-bar=""/)
    expect(html).toMatch(/safe-area-inset-bottom/)

    const outer = html.match(
      /class="([^"]*\bfixed\b[^"]*\binset-x-0\b[^"]*\bbottom-0\b[^"]*)"/
    )?.[1]
    expect(outer, "outer consent shell class").toBeTruthy()
    expect(outer).toMatch(/\bz-\[60\]/)
    expect(outer).toMatch(/\bbg-background\b/)
    expect(outer).toMatch(/\btext-foreground\b/)
    expect(outer).toMatch(/\bborder-brand\b/)
    expect(outer).toMatch(/sm:left-auto/)
    expect(outer).toMatch(/sm:w-\[min\(32rem,calc\(100%-1rem\)\)\]/)
    expect(html).toMatch(/@media \(min-width: 768px\)/)
    expect(html).toMatch(/left: 0\.75rem/)
    expect(html).toMatch(/width: 360px/)
    expect(html).toMatch(/scroll-padding-bottom: var\(--consent-height/)
    expect(html).toMatch(/padding-bottom: var\(--consent-height/)
    expect(html).toMatch(/max-width: calc\(100% - 1\.5rem\)/)
    expect(html).toMatch(/data-analytics-consent-actions/)
    expect(outer).not.toMatch(/\bpb-(1[6-9]|[2-9]\d)\b/)
    expect(outer).not.toMatch(/overflow(?:-x|-y)?-hidden/)
    expect(html).toMatch(/\bborder-foreground\b/)
    expect(html).not.toMatch(/\bbg-brand\b/)
    expect(html).not.toMatch(/bg-white/)
    expect(html).not.toMatch(/zinc-/)
  })

  it("paints the compact grid and 44px mobile controls before hydration", () => {
    const html = render({
      status: "undecided",
      settingsOpen: false,
      onAccept: noop,
      onReject: noop,
      onWithdraw: noop,
      onOpenSettings: noop,
      onCloseSettings: noop
    })

    expect(html).toContain('data-analytics-consent-privacy=""')
    expect(html).toContain('data-analytics-consent-layout=""')
    expect(html).toContain(
      "[data-analytics-consent-bar] [data-analytics-consent-layout]"
    )
    expect(html).toContain(
      "grid-template-columns: auto minmax(0, 1fr) minmax(0, 1fr) auto"
    )
    expect(html).toContain(
      "padding: 0 0.25rem max(0.125rem, env(safe-area-inset-bottom))"
    )
    expect(html).toContain("min-width: 2.75rem")
    expect(html).toContain("min-height: 2.75rem")
    expect(html).toContain("column-gap: 0.5rem")
    const mobile = html.slice(
      html.indexOf("@media (max-width: 767px)"),
      html.indexOf("@media (min-width: 768px)")
    )
    expect(mobile).toContain("padding-inline: 0.5rem")
    expect(mobile).toContain("white-space: normal")
    expect(mobile).toContain("overflow-wrap: anywhere")
    expect(html).toContain(
      "padding: 0.25rem 0.625rem max(0.25rem, env(safe-area-inset-bottom))"
    )
    expect(html).toContain("row-gap: 0.125rem")
    expect(html).not.toContain("gap-2.5")
    expect(html).not.toContain("pt-3")
  })
})
