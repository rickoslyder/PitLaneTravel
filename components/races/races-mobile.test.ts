import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { RaceCalendarControls } from "@/components/races/race-calendar-controls"
import {
  ListingCardView,
  raceListingListStyles,
  type ListingCardModel
} from "@/components/races/race-listing-card-view"
import { SkipLink } from "@/components/skip-link"
import { SeriesBadge } from "@/components/series/series-badge"
import { racesCriticalCss } from "@/lib/races-critical-css"
import {
  racesBreadcrumbTapTarget,
  racesFirstCardClearOfBar
} from "@/lib/races-critical-css-build"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/races"
}))

const root = process.cwd()
const read = (file: string) => readFileSync(path.join(root, file), "utf8")

function model(overrides: Partial<ListingCardModel> = {}): ListingCardModel {
  return {
    id: "race-1",
    timing: "upcoming",
    seriesSlug: "f1",
    seriesLabel: "F1",
    seriesColor: "#e10600",
    name: "Monaco Grand Prix 2027",
    circuitName: "Circuit de Monaco",
    country: "Monaco",
    location: "Monte Carlo",
    month: "June",
    dateIso: "2027-06-06",
    dateLabel: "June 4–6, 2027",
    href: "/races/monaco-grand-prix-2027-f1-2027",
    slug: "monaco-grand-prix-2027-f1-2027",
    season: 2027,
    cancelled: false,
    cancellationReason: null,
    listingState: "listed",
    image: null,
    photoCredit: null,
    fallbackTitle: "Monaco Grand Prix 2027",
    fallbackSeries: "F1",
    fallbackCountry: "Monaco",
    ...overrides
  }
}

const card = (overrides?: Partial<ListingCardModel>) =>
  renderToStaticMarkup(
    createElement(ListingCardView, { model: model(overrides) })
  )

function classesOf(html: string): string[] {
  return [...html.matchAll(/class="([^"]*)"/g)].map(match => match[1])
}

describe("/races card actions", () => {
  it.each([
    ["listed", "Find tickets"],
    ["empty", "Plan your trip"],
    [undefined, "View Details"]
  ] as const)("keeps %s cards off the filled brand button", (state, label) => {
    const html = card({ listingState: state })
    expect(html).toContain(label)
    for (const classes of classesOf(html)) {
      expect(classes.split(/\s+/)).not.toContain("bg-brand")
    }
    expect(html).not.toMatch(/bg-(destructive|cta)\b/)
  })

  it("outlines both actions of a ticketed card at 44px and keeps names and links", () => {
    const html = card()
    const links = [...html.matchAll(/<a [^>]*race-listing-cta[^>]*>/g)].map(
      match => match[0]
    )
    expect(links).toHaveLength(2)
    for (const link of links) {
      expect(link).toContain("border-input")
      expect(link).toContain("min-h-11")
    }
    expect(html).toContain(
      'href="/races/monaco-grand-prix-2027-f1-2027?tab=tickets"'
    )
    expect(html).toContain(
      'href="/races/monaco-grand-prix-2027-f1-2027?tab=travel"'
    )
    expect(html).toContain(
      'aria-label="Find tickets for Monaco Grand Prix 2027"'
    )
    expect(html).toContain(
      'aria-label="Plan your trip to Monaco Grand Prix 2027"'
    )
  })

  it("keeps an outlined cancelled card quiet too", () => {
    const html = card({ listingState: undefined, cancelled: true })
    expect(html).toContain("View Details")
    expect(html).not.toContain("bg-brand")
  })

  it("shows the series as a neutral chip without the series colour", () => {
    const html = card()
    expect(html).toContain('data-series-badge="neutral"')
    expect(html).toContain(">F1<")
    expect(html).not.toMatch(/#e10600/i)
    expect(html).not.toMatch(/style="[^"]*background-color/)
  })

  it("keeps the default series badge coloured for other pages", () => {
    const html = renderToStaticMarkup(
      createElement(SeriesBadge, { label: "F1", accentColor: "#e10600" })
    )
    expect(html).toContain("background-color:#e10600")
    expect(html).not.toContain("data-series-badge")
  })
})

describe("/races inline targets", () => {
  it("makes seller and locator-credit links at least 44px on this page only", () => {
    expect(raceListingListStyles).toContain(
      "[data-races-listing] [data-ticket-note] a{display:inline-flex;align-items:center;min-width:44px;min-height:44px}"
    )
    expect(raceListingListStyles).toContain(
      "[data-races-listing] .race-map-credit a{display:inline-flex;align-items:center;min-width:44px;min-height:44px}"
    )
    expect(raceListingListStyles).toContain(
      "[data-races-listing] .race-map-credit{padding-block:0}"
    )
  })

  it("makes the skip and photograph-credit links 44px targets", () => {
    const skip = renderToStaticMarkup(createElement(SkipLink))
    expect(skip).toContain("size-11")
    expect(skip).toContain("sr-only")
    expect(skip).toContain("focus:not-sr-only")

    const page = read("components/races/RacesPage.tsx")
    expect(page).toMatch(
      /href="\/image-credits"[\s\S]*?className="[^"]*min-h-11 min-w-11[^"]*"/
    )
  })
})

describe("/races filter controls", () => {
  const series = [
    { slug: "f1", shortName: "F1" },
    { slug: "motogp", shortName: "MotoGP" }
  ] as unknown as Parameters<typeof RaceCalendarControls>[0]["series"]
  const html = renderToStaticMarkup(
    createElement(
      RaceCalendarControls,
      {
        series,
        upcomingCount: 0,
        pastCount: 0,
        pastCards: []
      } as unknown as Parameters<typeof RaceCalendarControls>[0],
      null
    )
  )

  it("labels the series group and marks every series chip pressed or not", () => {
    const group = html.match(
      /<div[^>]*data-races-series-filters[^>]*>([\s\S]*?)<\/div>/
    )
    expect(group).not.toBeNull()
    expect(group![0]).toContain('role="group"')
    expect(group![0]).toContain('aria-label="Race series"')
    const buttons = [...group![1].matchAll(/<button[^>]*>[^<]*<\/button>/g)]
    expect(buttons).toHaveLength(3)
    for (const [button] of buttons) expect(button).toContain("aria-pressed=")
    expect(group![1]).toMatch(
      /aria-pressed="true"[^>]*class="[^"]*bg-primary[^"]*"[^>]*>All Series/
    )
    expect(group![1]).toMatch(/aria-pressed="false"[^>]*>F1</)
  })

  it("makes every chip, field and icon button at least 44px", () => {
    const chips = [
      ...html.matchAll(/<button[^>]*aria-pressed[^>]*class="([^"]*)"/g)
    ].filter(([, classes]) => classes.includes("rounded-full"))
    // Upcoming, Past, All Series, F1, MotoGP.
    expect(chips).toHaveLength(5)
    for (const [, classes] of chips) {
      expect(classes).toContain("min-h-11")
      expect(classes).toContain("min-w-11")
      expect(classes).not.toMatch(/(^|\s)py-1\.5/)
      // From 640px the chip keeps its old 36px height.
      expect(classes).toContain("sm:min-h-0")
    }
    expect(html).toMatch(/<input[^>]*class="[^"]*\bh-11\b/)
    expect(html).not.toMatch(/<input[^>]*class="[^"]*(?<![:\w-])h-10\b/)
    expect(html).toMatch(/<input[^>]*class="[^"]*\bsm:h-10\b/)
    for (const label of ["Filter races", "Grid view", "List view"]) {
      const button = html.match(
        new RegExp(`<button[^>]*aria-label="${label}"[^>]*>`)
      )
      expect(button, label).not.toBeNull()
      expect(button![0]).toMatch(/\bsize-11\b/)
      expect(button![0]).not.toMatch(/(?<![:\w-])size-10\b/)
      expect(button![0]).toMatch(/\bsm:size-10\b/)
    }
  })
})

describe("/races intro and breadcrumb", () => {
  it("never clamps the intro paragraph", () => {
    const globals = read("app/globals.css")
    for (const [, selector, body] of globals.matchAll(
      /([^{}]*\[data-races-listing-hero\]\s+p)\s*\{([^{}]*)\}/g
    )) {
      expect(selector).toContain("data-analytics-consent-bar")
      expect(body).not.toMatch(/line-clamp|overflow:\s*hidden|-webkit-box/)
    }
    expect(globals).toContain("[data-races-listing-hero] p {")
    expect(racesCriticalCss).not.toMatch(
      /data-races-listing-hero\]\s*p\{[^}]*(line-clamp|overflow:hidden|-webkit-box)/
    )
    expect(racesCriticalCss).toContain("[data-races-listing-hero] p{")
  })

  it("makes the breadcrumb links a 44px target on /races only, in the critical sheet", () => {
    expect(racesBreadcrumbTapTarget).toContain("[data-races-listing]")
    expect(racesCriticalCss).toContain(
      "[data-races-listing] [data-site-breadcrumb] a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px}"
    )
    expect(racesCriticalCss).toContain(
      "[data-races-listing] [data-site-breadcrumb]{padding-top:0;padding-bottom:0}"
    )
    expect(read("components/site-breadcrumb.tsx")).not.toContain("min-h-11")
  })

  it("fits the controls above the first-visit bar by compacting, not by a blank gap", () => {
    const build = read("lib/races-critical-css-build.ts")
    expect(build).not.toContain("racesShortPhoneControlsGap")
    expect(racesCriticalCss).not.toMatch(/margin-bottom:1\d\.5rem/)
    expect(racesCriticalCss).not.toContain("data-races-timing-filters")

    const controls = read("components/races/race-calendar-controls.tsx")
    // Search, filter and the grid and list buttons share one row on a phone.
    expect(controls).toContain(
      'className="flex flex-wrap items-center gap-2 sm:flex-nowrap sm:justify-between sm:gap-4"'
    )
    expect(controls).toContain(
      "mb-2 flex flex-wrap justify-center gap-2 sm:mb-6"
    )
    expect(controls).toContain(
      "mb-3 flex flex-wrap justify-center gap-2 sm:mb-6"
    )
    const search = read("components/races/SearchBar.tsx")
    expect(search).toContain("min-w-[10.5rem] flex-1")
    expect(search).toContain("sm:flex-none")
    expect(search).toContain('aria-label="Search races"')
    expect(search).toContain('placeholder="Search races"')
    expect(read("components/races/ViewSwitcher.tsx")).toContain(
      "gap-1 sm:gap-2"
    )
    expect(read("components/races/RacesPage.tsx")).toContain(
      "p-2 shadow sm:p-6"
    )
    expect(read("components/races/HeroSection.tsx")).toContain("mt-3 sm:mt-6")
    // The compact classes reach the critical sheet, so nothing shifts later.
    for (const rule of [
      ".mb-2{",
      ".mb-3{",
      ".sm\\:mb-6{",
      ".sm\\:flex-nowrap{"
    ]) {
      expect(racesCriticalCss, rule).toContain(rule)
    }
  })

  it("keeps the first card's credit chip clear of the bar while it shows", () => {
    expect(racesFirstCardClearOfBar).toContain("data-analytics-consent-bar")
    expect(racesFirstCardClearOfBar).toContain("max-width: 639px")
    expect(racesCriticalCss).toContain(
      "html:has([data-analytics-consent-bar]) [data-race-view]{padding-top:4.5rem}"
    )
  })

  it("gives the credit button a 44px target around a 24px disc", () => {
    const css = read("styles/photo-attribution.css")
    expect(css).toMatch(
      /\.photo-attribution-button \{[^}]*width: 44px;[^}]*height: 44px;/
    )
    expect(css).toMatch(
      /\.photo-attribution-face \{[^}]*width: 24px;[^}]*height: 24px;/
    )
  })
})
