import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { NascarSeriesHub } from "@/components/nascar/nascar-series-hub"
import { NascarWeekendGuide } from "@/components/nascar/nascar-weekend-guide"
import {
  campingStatus,
  cupStartInUkTime,
  formatDayRange,
  marqueeTrips,
  nascarGuideFor,
  nascarHeroModel,
  seasonTimeline,
  weekendSessionCards
} from "@/lib/nascar/model"
import { nascarWeekendBySlug, nascarWeekends } from "@/lib/nascar/weekends"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

const NASHVILLE = nascarWeekendBySlug("cracker-barrel-400-nascar-2027")!
const DAYTONA = nascarWeekends().find(w => w.displayName === "Daytona 500")!
const BANNED = /coming soon|\bTBC\b|to be confirmed|\bbot\b|agent|\/workspace/i

function html(weekend: typeof NASHVILLE) {
  return renderToStaticMarkup(
    createElement(NascarWeekendGuide, { weekendSlug: weekend.slug })
  )
}

describe("NASCAR model", () => {
  it("writes day ranges month first with an en dash", () => {
    expect(formatDayRange("2027-06-04", "2027-06-06")).toBe("June 4–6, 2027")
    expect(formatDayRange("2027-05-28", "2027-06-02")).toBe(
      "May 28–June 2, 2027"
    )
  })

  it("shows Truck, O'Reilly and Cup for the Nashville weekend with the Cup start", () => {
    const guide = nascarGuideFor(NASHVILLE)
    const cards = weekendSessionCards(NASHVILLE, guide)
    expect(cards.map(c => c.seriesLabel)).toEqual([
      "Truck Series",
      "O'Reilly Series",
      "Cup Series"
    ])
    expect(cards.find(c => c.featured)?.startTime).toBe("6:00 PM Central Time")
    expect(
      cards.find(c => c.seriesLabel === "Truck Series")?.startTime
    ).toBeNull()
  })

  it("converts the Nashville Cup start to UK time after midnight", () => {
    const uk = cupStartInUkTime(NASHVILLE, nascarGuideFor(NASHVILLE))
    expect(uk?.uk).toBe("00:00 BST, Monday, June 7 (after midnight)")
  })

  it("keeps a venue with no guide honest: no start time, no camping chip", () => {
    expect(nascarGuideFor(DAYTONA)).toBeNull()
    expect(campingStatus(null)).toBeNull()
    expect(cupStartInUkTime(DAYTONA, null)).toBeNull()
  })

  it("builds a hero with the venue photograph", () => {
    const hero = nascarHeroModel(NASHVILLE)
    expect(hero.photo?.alt).toMatch(/Nashville Superspeedway/)
    expect(hero.photo?.licence).toBe("CC BY-SA 2.0")
    expect(hero.eyebrow).toBe("NASCAR Cup Series · Round 14 of 36")
    expect(hero.dateText).toBe("June 4–6, 2027")
  })

  it("links the timeline and the marquee trips only to pages that exist", () => {
    const none = seasonTimeline(nascarWeekends(), () => null)
    expect(none.flatMap(m => m.events).every(e => e.href === null)).toBe(true)
    expect(marqueeTrips(() => null).every(t => t.href === null)).toBe(true)
    const only = seasonTimeline(nascarWeekends(), w =>
      w.slug === NASHVILLE.slug ? `/races/${w.slug}` : null
    )
    expect(only.flatMap(m => m.events).filter(e => e.href)).toHaveLength(1)
  })

  it("covers the marquee trips the brief names", () => {
    const ids = marqueeTrips(() => null).map(t => t.id)
    expect(ids).toEqual(
      expect.arrayContaining([
        "daytona-500",
        "coca-cola-600",
        "nashville",
        "two-series",
        "street-race",
        "championship"
      ])
    )
  })
})

describe("NASCAR race page", () => {
  it("renders the Nashville weekend with each required block", () => {
    const out = html(NASHVILLE)
    expect(out).toContain("data-weekend-sessions")
    expect(out).toContain("data-price-by-date")
    expect(out).toContain("data-camping-status")
    expect(out).toContain("data-area-picker")
    expect(out).toContain("data-airport-cards")
    expect(out).toContain("data-tailgate-cards")
    expect(out).toContain("data-international-strip")
    expect(out).toContain('id="indycar-race-tickets"')
    expect(out).toContain('id="indycar-race-getting-there"')
    expect(out).toContain("Checked December 15, 2026")
    expect(out).toContain("Not announced yet (checked December 15, 2026)")
    expect(out).toContain("6:00 PM Central Time")
    expect(out).toContain("BNA")
  })

  it("renders a weekend with no venue guide without inventing anything", () => {
    const out = html(DAYTONA)
    expect(out).toContain("sells the tickets for this weekend")
    expect(out).not.toMatch(/Not on sale yet/)
    expect(out).toContain("Not announced yet (checked December 15, 2026)")
    expect(out).not.toContain("data-price-by-date")
    expect(out).not.toContain("data-area-picker")
    expect(out).not.toContain("data-tailgate-cards")
  })

  it("uses no placeholder phrases or day-first dates on any weekend", () => {
    for (const weekend of nascarWeekends()) {
      const out = html(weekend)
      expect(out).not.toMatch(BANNED)
      expect(out).not.toMatch(
        /\b\d{1,2} (January|February|March|April|May|June|July|August|September|October|November|December)\b/
      )
      expect(out).not.toContain(" & ")
    }
  })

  it("opens every outside link in a new tab with a safe rel", () => {
    const out = html(NASHVILLE)
    const links = out.match(/<a [^>]*href="https?:[^>]*>/g) ?? []
    expect(links.length).toBeGreaterThan(5)
    for (const link of links) {
      expect(link).toContain('rel="noopener noreferrer"')
    }
  })
})

describe("NASCAR series hub", () => {
  it("renders the season, the trips and every venue card", () => {
    const out = renderToStaticMarkup(
      createElement(NascarSeriesHub, { racePaths: {} })
    )
    expect(out).toContain("data-marquee-trips")
    expect(out).toContain("data-season-timeline")
    expect(out).toContain('id="venue-daytona-international-speedway"')
    expect((out.match(/id="venue-/g) ?? []).length).toBe(27)
    expect(out).not.toContain('href="/races/')
    expect(out).not.toMatch(BANNED)
  })

  it("links a race only when its page is passed in", () => {
    const out = renderToStaticMarkup(
      createElement(NascarSeriesHub, {
        racePaths: { [NASHVILLE.slug]: `/races/${NASHVILLE.slug}` }
      })
    )
    expect(out).toContain(`href="/races/${NASHVILLE.slug}"`)
  })
})
