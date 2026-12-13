import { existsSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { indianapolis5002027FirstTimerFaq } from "@/data/guides/indianapolis-500-2027-first-timer-guide-faq"
import { INDY_500_FIRST_TIMER_FAN_REPORTS } from "@/data/guides/indianapolis-500-2027-first-timer-guide-fan-reports"
import { indycarRaceTripCost2027Faq } from "@/data/guides/indycar-race-trip-cost-2027-faq"
import { indycar2027TicketOnSaleFaq } from "@/data/guides/indycar-2027-ticket-on-sale-dates-faq"
import { getGuide, raceLinkLabel } from "./guides"
import { guideSlugForRace } from "./race-guide-links"

describe("race page guide links", () => {
  it("links only the 2026 Abu Dhabi race page to the evergreen guide", () => {
    expect(guideSlugForRace("abu-dhabi-grand-prix-2026-f1-2026")).toBe(
      "abu-dhabi-grand-prix-travel-guide"
    )
    expect(guideSlugForRace("abu-dhabi-grand-prix-2025")).toBeNull()
    expect(guideSlugForRace("british-grand-prix-2026-f1-2026")).toBeNull()
    expect(guideSlugForRace(null)).toBeNull()
    expect(guideSlugForRace(undefined)).toBeNull()
  })

  it("links Yas Marina races from 2026 on, whatever the season or slug", () => {
    const race = (season: number, slug?: string) => ({
      slug: slug ?? `abu-dhabi-grand-prix-${season}-f1-${season}`,
      circuitName: "Yas Marina Circuit",
      season
    })

    expect(guideSlugForRace(race(2026))).toBe(
      "abu-dhabi-grand-prix-travel-guide"
    )
    expect(guideSlugForRace(race(2027))).toBe(
      "abu-dhabi-grand-prix-travel-guide"
    )
    expect(guideSlugForRace(race(2025))).toBeNull()
    expect(
      guideSlugForRace({
        slug: "abu-dhabi-grand-prix-2026-f1-2026",
        circuitName: "Yas Marina Circuit",
        season: null
      })
    ).toBe("abu-dhabi-grand-prix-travel-guide")
    expect(
      guideSlugForRace({
        slug: "british-grand-prix-2026-f1-2026",
        circuitName: "Silverstone Circuit",
        season: 2027
      })
    ).toBeNull()
    expect(guideSlugForRace({ circuitName: "Yas Marina Circuit" })).toBeNull()
  })
})

describe("Abu Dhabi guide", () => {
  it("publishes 2027-first copy and links the 2027 race pages", () => {
    const guide = getGuide("abu-dhabi-grand-prix-travel-guide")
    expect(guide).not.toBeNull()
    expect(guide!.title).toBe(
      "Abu Dhabi Grand Prix 2027: dates, tickets and getting there"
    )
    expect(guide!.headline).toBe(
      "Abu Dhabi Grand Prix travel guide: dates, where to stay and getting to Yas Marina"
    )
    expect(guide!.description).toBe(
      "Plan the Abu Dhabi Grand Prix yourself: the 2027 dates, Yas Island vs downtown vs Dubai, getting to Yas Marina, and how 2026 tickets were priced. Includes the 2026 result."
    )
    expect(guide!.body).toContain(
      "The 2027 Abu Dhabi Grand Prix is on December 10–12, 2027, at Yas Marina Circuit, and it will be Abu Dhabi's first Sprint weekend"
    )
    expect(guide!.body).toContain(
      "Some links on this page are affiliate links."
    )
    expect(guide!.body).toContain("https://airalo.pxf.io/PzEM6e")
    expect(guide!.body).toContain("https://f1.pxf.io/5kEv72")
    expect(guide!.body).not.toContain("omio.sjv.io")
    expect(guide!.body).toContain("](/races/abu-dhabi-grand-prix-2026-f1-2026)")
    expect(guide!.body).toContain("](/races/qatar-grand-prix-2027-f1-2027)")
    expect(guide!.body).toContain("](/races/las-vegas-grand-prix-2027-f1-2027)")
    expect(guide!.body).not.toContain("abu-dhabi-grand-prix-2025")
    expect(guide!.body).not.toContain("/workspace/")
    expect(guide!.body).not.toContain("editor_flags")
    expect(guide!.body).not.toContain("pitlanetravel.com")
    expect(guide!.body).not.toContain("/guides/buying-f1-tickets-safely")
    expect(guide!.body).toContain(
      "https://www.formula1.com/en/racing/2026/united-arab-emirates"
    )
    expect(guide!.body).toContain("## Doing Qatar too")
    expect(guide!.body).toContain("Khaleej Times")
    expect(guide!.body).toContain("AED 20")
    expect(guide!.body).toContain("paid parking")
    expect(guide!.body).not.toContain("StubHub")
    expect(guide!.body).not.toMatch(/\[40\]/)
    const sources = guide!.body.slice(guide!.body.indexOf("## Sources"))
    expect(sources).not.toMatch(/^2\. /m)
    expect(sources).not.toMatch(/^30\. /m)
    expect(sources).not.toMatch(/^40\. /m)
    expect(guide!.body).toContain(
      "Fan tips are based on fan reports in r/GrandPrixTravel"
    )
    expect(guide!.body).toContain("## Sources")
    expect(guide!.body).not.toContain("## Date verification")
    expect(guide!.body).not.toMatch(/\bHOLD\b/)
    expect(guide!.body).not.toMatch(/\bTODO\b/)
    expect(guide!.body).not.toContain("P1 Travel")
    expect(guide!.body).not.toContain("<!--")
    expect(guide!.body).not.toContain("Abu Dhabi Grand Prix 2027: Dates")
    expect(guide!.relatedRaces).toEqual([
      "abu-dhabi-grand-prix-2027-f1-2027",
      "qatar-grand-prix-2026-f1-2026",
      "abu-dhabi-grand-prix-2026-f1-2026",
      "las-vegas-grand-prix-2026-f1-2026"
    ])
    expect(guide!.relatedRaces.some(slug => slug.includes("2025"))).toBe(false)
  })
})

describe("guideSlugForRace series guard", () => {
  it("does not link the F1 guide from another series at the same circuit", () => {
    expect(
      guideSlugForRace({
        slug: "abu-dhabi-other-2027",
        circuitName: "Yas Marina Circuit",
        season: 2027,
        seriesSlug: "formula-e"
      })
    ).toBeNull()
    expect(
      guideSlugForRace({
        slug: "abu-dhabi-grand-prix-2027-f1-2027",
        circuitName: "Yas Marina Circuit",
        season: 2027,
        seriesSlug: "f1"
      })
    ).toBe("abu-dhabi-grand-prix-travel-guide")
  })
})

describe("IndyCar 2027 guides", () => {
  const FIRST_TIMER = "indianapolis-500-2027-first-timer-guide"
  const ON_SALE = "indycar-2027-ticket-on-sale-dates"
  const TRIP_COST = "indycar-race-trip-cost-2027"
  const INDYCAR_GUIDE_SLUGS = [FIRST_TIMER, ON_SALE, TRIP_COST]
  const INDYCAR_2027_RACE_PAGES = [
    "grand-prix-of-st-petersburg-2027-indycar-2027",
    "indycar-at-phoenix-2027-indycar-2027",
    "grand-prix-of-arlington-2027-indycar-2027",
    "indy-grand-prix-at-barber-2027-indycar-2027",
    "grand-prix-of-long-beach-2027-indycar-2027",
    "indycar-at-kansas-speedway-2027-indycar-2027",
    "sonsio-grand-prix-2027-indycar-2027",
    "111th-running-of-the-indianapolis-500-2027-indycar-2027",
    "detroit-grand-prix-2027-indycar-2027",
    "indy-at-world-wide-technology-raceway-2027-indycar-2027",
    "grand-prix-at-road-america-2027-indycar-2027",
    "indy-at-mid-ohio-2027-indycar-2027",
    "grand-prix-of-barcelona-2027-indycar-2027",
    "grand-prix-of-portland-2027-indycar-2027",
    "indy-at-markham-2027-indycar-2027",
    "milwaukee-mile-race-1-2027-indycar-2027",
    "milwaukee-mile-race-2-2027-indycar-2027",
    "grand-prix-of-monterey-2027-indycar-2027"
  ] as const
  const PRIVATE_NAMES = [
    "Scout",
    "Grawk",
    "Writer",
    "Studio",
    "Grok",
    "T3",
    "audit",
    "/workspace",
    "earmarked",
    "agent"
  ]

  function internalLinks(body: string, prefix: string): string[] {
    return [
      ...body.matchAll(new RegExp(`\\]\\((${prefix}[^)\\s]+)\\)`, "g"))
    ].map(match => match[1])
  }

  it("links every race to its 2027 race page and never to a 2026 page", () => {
    for (const slug of INDYCAR_GUIDE_SLUGS) {
      const guide = getGuide(slug)
      expect(guide).not.toBeNull()
      const raceLinks = internalLinks(guide!.body, "/races/")
      expect(raceLinks.length).toBeGreaterThan(0)
      for (const href of raceLinks) {
        expect(href).toMatch(/^\/races\/[a-z0-9-]+-2027-indycar-2027$/)
      }
      expect(guide!.body).not.toMatch(/\]\(\/races\/[^)\s]*2026/)
      for (const raceSlug of guide!.relatedRaces) {
        expect(raceSlug).toMatch(/-2027-indycar-2027$/)
      }
    }

    const tracker = getGuide(ON_SALE)!
    const racePages = new Set(internalLinks(tracker.body, "/races/"))
    expect([...racePages].sort()).toEqual(
      INDYCAR_2027_RACE_PAGES.map(slug => `/races/${slug}`).sort()
    )
    expect(
      INDYCAR_2027_RACE_PAGES.map(slug => raceLinkLabel(slug)).every(
        label => label.length > 0
      )
    ).toBe(true)
    expect(getGuide(FIRST_TIMER)!.relatedRaces).toEqual([
      "111th-running-of-the-indianapolis-500-2027-indycar-2027",
      "sonsio-grand-prix-2027-indycar-2027"
    ])
  })

  it("links only circuit pages that exist in the repository", () => {
    const circuits = new Set<string>()
    for (const slug of INDYCAR_GUIDE_SLUGS) {
      const guide = getGuide(slug)
      expect(guide).not.toBeNull()
      const circuitLinks = internalLinks(guide!.body, "/circuits/")
      for (const href of circuitLinks) {
        expect(href).toMatch(/^\/circuits\/[a-z0-9-]+$/)
        expect(href).not.toContain("/grandstands")
        circuits.add(href.slice("/circuits/".length))
      }
    }
    expect(circuits.size).toBe(17)
    for (const circuitSlug of circuits) {
      expect(
        existsSync(
          path.join(
            process.cwd(),
            "content",
            "circuit-hubs",
            `${circuitSlug}.json`
          )
        ),
        circuitSlug
      ).toBe(true)
    }
  })

  it("keeps the organiser links exactly as written, including bot-protected pages", () => {
    const tracker = getGuide(ON_SALE)!.body
    const firstTimer = getGuide(FIRST_TIMER)!.body
    const organiserLinks = [
      "https://www.phoenixraceway.com/events/spring-cup-race/",
      "https://www.kansasspeedway.com/events/cup-spring/",
      "https://roadamerica.tixonlinenow.com/indycar/",
      "https://gpstpete.com/buy-tickets/ticket-options",
      "https://wwtraceway.com/",
      "https://indycarbarcelona.circuitcat.com/en/home/",
      "https://www.hondaindy.com/tickets/"
    ]
    for (const href of organiserLinks) {
      expect(tracker).toContain(`](${href})`)
    }
    expect(
      tracker.match(
        /\]\(https:\/\/wistatefair\.com\/wsfp\/indycar-landing-page\)/g
      )
    ).toHaveLength(3)
    expect(tracker).not.toContain("indycar-landing-page/)")
    expect(firstTimer).toContain(
      "](https://www.indianapolismotorspeedway.com/events/indy500/buy-tickets/tickets-race-day)"
    )
    expect(firstTimer).toContain("](https://www.visitindy.com)")
    for (const item of INDY_500_FIRST_TIMER_FAN_REPORTS.items) {
      for (const report of item.reports) {
        for (const source of report.sources) {
          expect(source.href).toMatch(/^https:\/\//)
        }
      }
    }
    // The only affiliate link allowed on these guides is Airalo, with the
    // standard disclosure line above it.
    const AIRALO = "https://airalo.pxf.io/PzEM6e"
    const DISCLOSURE =
      "Some links on this page are affiliate links. If you book or buy through them, PitLane Travel may earn a commission at no extra cost to you. It never changes what we recommend."
    for (const body of [tracker, firstTimer]) {
      const stripped = body.replaceAll(DISCLOSURE, "").replaceAll(AIRALO, "")
      expect(body).not.toContain("/go/")
      expect(body).not.toContain("/api/redirect/")
      expect(stripped).not.toMatch(
        /pxf\.io|sjv\.io|prf\.hn|stubhub|ticketmaster\.com|seatgeek|viagogo/
      )
      expect(stripped).not.toContain("affiliate")
      expect(body.indexOf(DISCLOSURE)).toBeGreaterThan(-1)
      expect(body.indexOf(DISCLOSURE)).toBeLessThan(body.indexOf(AIRALO))
    }
  })

  it("names no internal tool, working note or 2026 race page", () => {
    const texts = [
      getGuide(FIRST_TIMER)!.body,
      getGuide(ON_SALE)!.body,
      getGuide(TRIP_COST)!.body,
      JSON.stringify(indianapolis5002027FirstTimerFaq),
      JSON.stringify(indycar2027TicketOnSaleFaq),
      JSON.stringify(indycarRaceTripCost2027Faq),
      JSON.stringify(INDY_500_FIRST_TIMER_FAN_REPORTS)
    ]
    for (const text of texts) {
      const lowered = text.toLowerCase()
      for (const needle of PRIVATE_NAMES) {
        expect(lowered, needle).not.toContain(needle.toLowerCase())
      }
    }
  })

  it("registers every 2027 IndyCar race page on the trip-cost guide", () => {
    const guide = getGuide(TRIP_COST)!
    expect(guide.relatedRaces).toEqual(INDYCAR_2027_RACE_PAGES)
    const raceLinks = internalLinks(guide.body, "/races/")
    // No 2026 page, and no redirect or short-link helper.
    expect(guide.body).not.toMatch(
      /2026-indycar-2026|2026\.html|\/go\/|\/api\/redirect\//
    )
    expect(raceLinks.length).toBeGreaterThan(0)
  })

  it("keeps internal wording and 2026 links out of the trip-cost guide", () => {
    const forbidden = [
      "Scout",
      "Grawk",
      "Writer",
      "Studio",
      "Grok",
      "T3",
      "AD13",
      "/workspace",
      "coming soon",
      "earmarked",
      "agent"
    ]
    const texts = [
      getGuide(TRIP_COST)!.body,
      JSON.stringify(indycarRaceTripCost2027Faq)
    ]
    for (const text of texts) {
      const lowered = text.toLowerCase()
      for (const needle of forbidden) {
        expect(lowered, needle).not.toContain(needle.toLowerCase())
      }
      expect(text).not.toMatch(/\]\(\/races\/[^)\s]*2026/)
    }
  })
})
