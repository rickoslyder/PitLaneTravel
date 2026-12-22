import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))
vi.mock("next/cache", () => ({
  unstable_cache: (fn: (...args: never[]) => unknown) => fn
}))
vi.mock("next/image", () => ({
  default: (props: { alt?: string }) =>
    createElement("img", { alt: props.alt ?? "" })
}))
vi.mock("@/lib/analytics/capture", () => ({
  captureAnalyticsEvent: () => ({ status: "ok" })
}))
vi.mock("@clerk/nextjs", () => ({
  SignedIn: (props: { children?: unknown }) =>
    createElement("div", {}, props.children as never),
  SignedOut: (props: { children?: unknown }) =>
    createElement("div", {}, props.children as never),
  SignInButton: (props: { children?: unknown }) =>
    createElement("div", {}, props.children as never),
  SignUpButton: (props: { children?: unknown }) =>
    createElement("div", {}, props.children as never),
  UserButton: () => null
}))
vi.mock("@/components/utilities/theme-switcher", () => ({
  ThemeSwitcher: () => null
}))

const { availability } = vi.hoisted(() => ({
  availability: vi.fn()
}))
vi.mock("@/lib/packages-availability", () => ({
  getPackagesAvailability: (...args: unknown[]) => availability(...args)
}))

import { HeroContent } from "@/components/home/hero"
import { HomeFaq } from "@/components/home/home-faq"
import { TrustPanel } from "@/components/home/trust-panel"
import Header from "@/components/header"
import { SiteFooter } from "@/components/site-footer"
import HelpPage from "@/app/(marketing)/help/page"

function html(element: ReturnType<typeof createElement>): string {
  return renderToStaticMarkup(element)
}

describe("switched copy rendering", () => {
  const home = (packagesLive: boolean) =>
    [
      html(createElement(HeroContent, { headline: "Monaco.", nextRace: null })),
      html(createElement(TrustPanel, { packagesLive })),
      html(createElement(HomeFaq, { packagesLive }))
    ].join("\n")

  it("renders None copy without the live package phrases", () => {
    const markup = home(false)

    expect(markup).toContain("Compare races")
    expect(markup).toContain("Find your race")
    expect(markup).toContain("PitLane Travel doesn&#x27;t sell tickets")
    expect(markup).toContain("How do I sort flights and a hotel?")
    expect(markup).not.toContain("VIP hospitality")
    expect(markup).not.toContain("Race packages")
    expect(markup).not.toContain('href="/packages"')
  })

  it("does not claim tickets are only sold elsewhere once packages are live", () => {
    const markup = home(true)

    expect(markup).not.toContain("doesn&#x27;t sell tickets")
    expect(markup).toContain("Who you pay for tickets")
  })

  it("keeps Packages out of the top nav and lists it in the footer only when live", () => {
    expect(html(createElement(Header))).not.toContain('href="/packages"')
    const hidden = html(createElement(SiteFooter, { packagesLive: false }))
    const shown = html(createElement(SiteFooter, { packagesLive: true }))
    expect(hidden).not.toContain('href="/packages"')
    expect(shown).toContain('href="/packages"')
  })

  it("titles the footer columns with h2 so they follow any page h1 in order", () => {
    const footer = html(createElement(SiteFooter, { packagesLive: false }))
    expect(footer).not.toMatch(/<h[3-6][\s>]/)
    for (const title of [
      "About PitLane Travel",
      "Championships",
      "Explore",
      "Support",
      "Legal"
    ]) {
      expect(footer).toMatch(new RegExp(`<h2[^>]*>${title}</h2>`))
    }
  })

  describe("help page", () => {
    beforeEach(() => {
      availability.mockReset()
    })

    it("renders both switch states from getPackagesAvailability", async () => {
      availability.mockResolvedValue({ siteWide: false, byRace: () => false })
      const none = html(await HelpPage())
      expect(none).toContain("Tickets, seats and travel, answered.")
      expect(none).not.toContain("Packages and VIP")

      availability.mockResolvedValue({ siteWide: true, byRace: () => true })
      const live = html(await HelpPage())
      expect(live).toContain("Packages and VIP")
      expect(live).toContain('href="/packages"')
    })
  })
})
