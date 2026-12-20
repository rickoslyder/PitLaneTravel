import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { NascarSeriesHub } from "@/components/nascar/nascar-series-hub"
import { RACE_GUIDE_SECTION_IDS } from "@/components/races/guide/race-guide-sections"
import { RaceInfoTab, raceInfoParts } from "@/components/races/tabs/RaceInfoTab"
import {
  NascarWeekendGuide,
  type NascarGuidePart
} from "@/components/nascar/nascar-weekend-guide"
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
import {
  nascarRaceFactsFor,
  nascarTravelContentFor
} from "@/lib/nascar/info-content"
import { nascarRepoRace } from "@/lib/nascar/repo-race"
import { nascarWeekendBySlug, nascarWeekends } from "@/lib/nascar/weekends"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

const NASHVILLE = nascarWeekendBySlug("cracker-barrel-400-nascar-2027")!
const DAYTONA = nascarWeekends().find(w => w.displayName === "Daytona 500")!
const BANNED = /coming soon|\bTBC\b|to be confirmed|\bbot\b|agent|\/workspace/i

const PARTS: readonly NascarGuidePart[] = [
  "glance",
  "weekend",
  "tickets",
  "seats",
  "travel",
  "track",
  "sources"
]

/** Every block of the guide, as the race page spreads them over its sections. */
function html(weekend: typeof NASHVILLE) {
  return PARTS.map(part =>
    renderToStaticMarkup(
      createElement(NascarWeekendGuide, { weekendSlug: weekend.slug, part })
    )
  ).join("")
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
    // Only NASCAR heroes open the credit line; IndyCar heroes keep the pill.
    for (const weekend of nascarWeekends()) {
      expect(nascarHeroModel(weekend).openCredit).toBe(true)
    }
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
    expect(out).toContain('id="nascar-tickets"')
    expect(out).toContain('id="nascar-travel"')
    expect(out).toContain("Checked December 15, 2026")
    expect(out).toContain("Not announced yet (checked December 15, 2026)")
    expect(out).toContain("6:00 PM Central Time")
    expect(out).toContain("BNA")
  })

  it("fills the Daytona travel blocks from the stored venue facts", () => {
    const out = html(DAYTONA)
    expect(out).toContain("data-airport-cards")
    expect(out).toContain("Daytona Beach International")
    expect(out).toContain("About 8 minutes by car")
    expect(out).toContain("data-tailgate-cards")
    expect(out).toContain("1801 W International Speedway Blvd")
    expect(out).toContain("Speedweeks camping")
    // One line for the start times, not one per card.
    expect(out.match(/Start times:/g)).toHaveLength(1)
  })

  it("renders a weekend with no venue guide without inventing anything", () => {
    const out = html(DAYTONA)
    expect(out).toContain(
      "Prices and on-sale dates are not listed here yet. Check Daytona International Speedway"
    )
    expect(out).not.toMatch(/Not on sale yet/)
    expect(out).toContain("Not announced yet (checked December 15, 2026)")
    expect(out).not.toContain("data-price-by-date")
    expect(out).not.toContain("data-area-picker")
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
      const rel = /rel="([^"]*)"/.exec(link)?.[1] ?? ""
      expect(rel).toContain("noopener")
      expect(rel).toContain("noreferrer")
      if (link.includes("awin1.com")) {
        expect(rel).toContain("sponsored")
        expect(rel).toContain("nofollow")
      }
    }
  })
})

describe("NASCAR Campspot camping links", () => {
  it("shows one Campspot link, Ad tag and disclosure on every camping weekend", () => {
    for (const weekend of nascarWeekends()) {
      const out = html(weekend)
      const blocks = out.match(/data-campspot-camping=""/g) ?? []
      const links = out.match(/<a [^>]*data-campspot-link[^>]*>/g) ?? []
      const disclosures = out.match(/aria-label="Affiliate disclosure"/g) ?? []
      if (weekend.venue.circuitType === "street") {
        expect(blocks, weekend.slug).toHaveLength(0)
        expect(links, weekend.slug).toHaveLength(0)
        expect(disclosures, weekend.slug).toHaveLength(0)
        continue
      }
      expect(blocks, weekend.slug).toHaveLength(1)
      expect(links, weekend.slug).toHaveLength(1)
      expect(disclosures, weekend.slug).toHaveLength(1)
      const link = links[0]
      expect(link).toContain(
        'href="https://www.awin1.com/cread.php?awinmid=22326&amp;awinaffid=1809002"'
      )
      expect(link).toContain('target="_blank"')
      expect(link).toContain('rel="sponsored nofollow noopener noreferrer"')
      expect(out).toContain("data-affiliate-ad")
      expect(out).toContain("Links to Campspot are affiliate links.")
    }
  })

  it("puts the block in the camping section when areas are mapped, else the travel section", () => {
    const nashvilleSeats = renderToStaticMarkup(
      createElement(NascarWeekendGuide, {
        weekendSlug: NASHVILLE.slug,
        part: "seats"
      })
    )
    expect(nashvilleSeats).toContain("data-campspot-camping")
    expect(nashvilleSeats).toContain("data-affiliate-ad")
    expect(nashvilleSeats).toContain('id="nascar-camping"')
    const nashvilleTravel = renderToStaticMarkup(
      createElement(NascarWeekendGuide, {
        weekendSlug: NASHVILLE.slug,
        part: "travel"
      })
    )
    expect(nashvilleTravel).not.toContain("data-campspot-camping")

    const daytonaSeats = renderToStaticMarkup(
      createElement(NascarWeekendGuide, {
        weekendSlug: DAYTONA.slug,
        part: "seats"
      })
    )
    expect(daytonaSeats).not.toContain("data-campspot-camping")
    const daytonaTravel = renderToStaticMarkup(
      createElement(NascarWeekendGuide, {
        weekendSlug: DAYTONA.slug,
        part: "travel"
      })
    )
    expect(daytonaTravel).toContain("data-campspot-camping")
    expect(daytonaTravel).toContain('id="nascar-tailgating"')
    expect(daytonaTravel).toContain("Speedweeks camping")
  })

  it("names ticket affiliate partners in the same single disclosure", () => {
    const out = renderToStaticMarkup(
      createElement(NascarWeekendGuide, {
        weekendSlug: NASHVILLE.slug,
        part: "seats",
        affiliatePartners: ["P1 Travel"]
      })
    )
    expect(out).toContain(
      "Links to Campspot and P1 Travel are affiliate links."
    )
    expect(out.match(/aria-label="Affiliate disclosure"/g)).toHaveLength(1)
  })

  it("skips a street course with no on-site camping", () => {
    const street = nascarWeekends().find(
      weekend => weekend.venue.circuitType === "street"
    )!
    expect(street.venue.slug).toBe("san-diego-street-course")
    expect(html(street)).not.toContain("data-campspot-camping")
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

  it("gives each of the 27 map pins a 24 pixel link to its venue card", () => {
    const out = renderToStaticMarkup(
      createElement(NascarSeriesHub, { racePaths: {} })
    )
    const pins = out.match(/<a [^>]*data-venue="[^"]+"[^>]*>/g) ?? []
    expect(pins).toHaveLength(27)
    for (const pin of pins) {
      expect(pin).toMatch(/href="#venue-[a-z0-9-]+"/)
      expect(pin).toContain("size-6")
    }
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

describe("NASCAR race page info tab", () => {
  const render = (slug: string) => {
    const weekend = nascarWeekendBySlug(slug)!
    const html = renderToStaticMarkup(
      createElement(RaceInfoTab as never, {
        race: nascarRepoRace(slug),
        travelContent: nascarTravelContentFor(weekend),
        raceFacts: nascarRaceFactsFor(weekend)
      })
    )
    return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")
  }

  it("fills Getting there, Where to stay and the circuit from stored facts", () => {
    const text = render("daytona-500-nascar-2027")
    expect(text).toContain("Daytona Beach International")
    expect(text).toContain("Orlando International")
    expect(text).toContain("Official hotel and travel partners")
    expect(text).toContain("Speedweeks camping")
    expect(text).toContain("200 laps")
    expect(text).toContain("race weekend section above")
    expect(text).not.toContain("Session times are not listed yet")
    // No filler "City" row, and no repeat of the dates and circuit cards.
    expect(text).not.toMatch(/\bCity\b/)
  })

  it("says Not announced yet, with the check date, where lodging is unpublished", () => {
    const darlington = nascarWeekends().find(w =>
      /darlington/i.test(w.venue.slug)
    )!
    const text = render(darlington.slug)
    expect(text).toContain("Official hotel partners")
    expect(text).toContain("Not announced yet (checked December 15, 2026)")
  })
})

describe("NASCAR race page inside the shared layout", () => {
  it("leaves the shared section ids to the shared sections", () => {
    for (const weekend of nascarWeekends()) {
      const out = html(weekend)
      for (const id of RACE_GUIDE_SECTION_IDS) {
        expect(out).not.toContain(` id="${id}"`)
        expect(out).not.toContain(` id="${id}-heading"`)
      }
    }
  })

  it("names no best base from a lodging page title", () => {
    for (const weekend of nascarWeekends()) {
      const parts = raceInfoParts({
        race: nascarRepoRace(weekend.slug) as never,
        travelContent: nascarTravelContentFor(weekend),
        raceFacts: nascarRaceFactsFor(weekend)
      })
      expect(parts.planBase).toBeNull()
    }
  })
})

describe("NASCAR race facts distance", () => {
  it("states no race distance while the feed holds its one-lap placeholder", () => {
    const allStar = nascarWeekendBySlug(
      "nascar-cup-series-all-star-race-nascar-2027"
    )!
    expect(nascarRaceFactsFor(allStar).circuit.laps).toBeNull()
    expect(nascarRaceFactsFor(DAYTONA).circuit.laps).toBe(200)
  })
})
