import { createElement, type ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { INDYCAR_VENUES } from "@/content/indycar-venues"
import { circuitHubPath } from "@/lib/circuit-hubs"
import { IndyCarCircuitBlock } from "./indycar-circuit-block"
import { IndyCarRaceSummary } from "./indycar-race-summary"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

/**
 * Every photograph place on a built IndyCar circuit and race page is filled,
 * and each cleared photograph is in the markup that shows it.
 */

const render = (element: ReactElement) => renderToStaticMarkup(element)

/** One race page per race at the venue, keyed by circuit hub slug. */
const RACE_SLUGS: Readonly<Record<string, readonly string[]>> = {
  "streets-of-st-petersburg": ["grand-prix-of-st-petersburg-2027-indycar-2027"],
  "phoenix-raceway": ["indycar-at-phoenix-2027-indycar-2027"],
  "streets-of-arlington": ["grand-prix-of-arlington-2027-indycar-2027"],
  "barber-motorsports-park": ["indy-grand-prix-at-barber-2027-indycar-2027"],
  "streets-of-long-beach": ["grand-prix-of-long-beach-2027-indycar-2027"],
  "kansas-speedway": ["indycar-at-kansas-speedway-2027-indycar-2027"],
  "indianapolis-motor-speedway-road-course": [
    "sonsio-grand-prix-2027-indycar-2027"
  ],
  "indianapolis-motor-speedway": [
    "111th-running-of-the-indianapolis-500-2027-indycar-2027"
  ],
  "streets-of-detroit": ["detroit-grand-prix-2027-indycar-2027"],
  "world-wide-technology-raceway-gateway": [
    "indy-at-world-wide-technology-raceway-2027-indycar-2027"
  ],
  "road-america": ["grand-prix-at-road-america-2027-indycar-2027"],
  "mid-ohio-sports-car-course": ["indy-at-mid-ohio-2027-indycar-2027"],
  "circuit-de-barcelona-catalunya": [
    "grand-prix-of-barcelona-2027-indycar-2027"
  ],
  "portland-international-raceway": [
    "grand-prix-of-portland-2027-indycar-2027"
  ],
  "streets-of-markham": ["indy-at-markham-2027-indycar-2027"],
  "milwaukee-mile": [
    "milwaukee-mile-race-1-2027-indycar-2027",
    "milwaukee-mile-race-2-2027-indycar-2027"
  ],
  "weathertech-raceway-laguna-seca": [
    "grand-prix-of-monterey-2027-indycar-2027"
  ]
}

const built = INDYCAR_VENUES.filter(venue => venue.status === "built")

/** The circuit name as the stored race row spells it. */
const STORED_NAMES: Readonly<Record<string, string>> = {
  "world-wide-technology-raceway-gateway":
    "World Wide Technology Raceway (Gateway)"
}

const circuitOutput = (slug: string) => {
  const venue = built.find(item => item.slug === slug)!
  return render(createElement(IndyCarCircuitBlock, { venue }))
}

const raceOutput = (slug: string, raceSlug: string) => {
  const venue = built.find(item => item.slug === slug)!
  return render(
    createElement(IndyCarRaceSummary, {
      seriesSlug: "indycar",
      season: 2027,
      circuitHubPath: circuitHubPath(STORED_NAMES[slug] ?? venue.name),
      raceSlug
    })
  )
}

/** Every cleared photograph, as (venue, slot, src). */
const CLEARED: ReadonlyArray<
  readonly [slug: string, slot: string, src: string]
> = [
  [
    "barber-motorsports-park",
    "getting-there",
    "/images/circuits/barber-motorsports-park/barber-motorsports-park-entrance-2020-hero-1800.webp"
  ],
  [
    "circuit-de-barcelona-catalunya",
    "getting-there",
    "/images/circuits/circuit-de-barcelona-catalunya/montmelo-circuit-aerial-car-parks-2023-hero-1800.webp"
  ],
  [
    "indianapolis-motor-speedway-road-course",
    "getting-there",
    "/images/circuits/indianapolis-motor-speedway-road-course/ims-entrance-arch-2011-hero-1800.webp"
  ],
  [
    "kansas-speedway",
    "getting-there",
    "/images/circuits/kansas-speedway/kansas-speedway-aerial-parking-2018-hero-1800.webp"
  ],
  [
    "mid-ohio-sports-car-course",
    "getting-there",
    "/images/circuits/mid-ohio-sports-car-course/mid-ohio-turn-8-autumn-2019-hero-1800.webp"
  ],
  [
    "milwaukee-mile",
    "getting-there",
    "/images/circuits/milwaukee-mile/wisconsin-state-fair-park-main-entrance-2015-hero-1800.webp"
  ],
  [
    "phoenix-raceway",
    "getting-there",
    "/images/circuits/phoenix-raceway/phoenix-raceway-fans-walking-to-grandstand-2020-hero-1800.webp"
  ],
  [
    "portland-international-raceway",
    "getting-there",
    "/images/circuits/portland-international-raceway/portland-max-delta-park-station-2009-hero-1800.webp"
  ],
  [
    "road-america",
    "getting-there",
    "/images/circuits/road-america/road-america-hillside-viewing-area-2023-hero-1800.webp"
  ],
  [
    "streets-of-arlington",
    "getting-there",
    "/images/circuits/streets-of-arlington/dfw-airport-skylink-terminal-d-2024-hero-1800.webp"
  ],
  [
    "streets-of-detroit",
    "getting-there",
    "/images/circuits/streets-of-detroit/detroit-people-mover-renaissance-center-2025-hero-1800.webp"
  ],
  [
    "streets-of-long-beach",
    "getting-there",
    "/images/circuits/streets-of-long-beach/long-beach-downtown-station-2023-hero-1800.webp"
  ],
  [
    "streets-of-markham",
    "getting-there",
    "/images/circuits/streets-of-markham/markham-unionville-go-station-2026-hero-1800.webp"
  ],
  [
    "streets-of-st-petersburg",
    "getting-there",
    "/images/circuits/streets-of-st-petersburg/st-pete-clearwater-airport-entrance-2023-hero-1800.webp"
  ],
  [
    "weathertech-raceway-laguna-seca",
    "getting-there",
    "/images/circuits/weathertech-raceway-laguna-seca/laguna-seca-parking-and-paddock-bridge-2011-hero-1800.webp"
  ],
  [
    "world-wide-technology-raceway-gateway",
    "getting-there",
    "/images/circuits/world-wide-technology-raceway-gateway/stl-lambert-terminal-1-2023-hero-1800.webp"
  ],
  [
    "indianapolis-motor-speedway",
    "overview",
    "/images/circuits/indianapolis-motor-speedway/ims-carb-day-front-stretch-2010-hero-1800.webp"
  ],
  [
    "mid-ohio-sports-car-course",
    "overview",
    "/images/circuits/mid-ohio-sports-car-course/mid-ohio-start-finish-tower-2014-hero-1800.webp"
  ],
  [
    "portland-international-raceway",
    "overview",
    "/images/circuits/portland-international-raceway/portland-indycar-test-ferrucci-2018-hero-1800.webp"
  ],
  [
    "streets-of-st-petersburg",
    "overview",
    "/images/circuits/streets-of-st-petersburg/st-petersburg-turn-10-marina-2012-hero-1800.webp"
  ],
  [
    "indianapolis-motor-speedway",
    "where-to-sit",
    "/images/circuits/indianapolis-motor-speedway/ims-race-day-fans-2011-hero-1800.webp"
  ],
  [
    "streets-of-st-petersburg",
    "where-to-sit",
    "/images/circuits/streets-of-st-petersburg/st-pete-crowd-to-seats-2011.webp"
  ],
  [
    "portland-international-raceway",
    "where-to-sit",
    "/images/circuits/portland-international-raceway/portland-indycar-munoz-2018-hero-1800.webp"
  ],
  [
    "mid-ohio-sports-car-course",
    "where-to-sit",
    "/images/circuits/mid-ohio-sports-car-course/mid-ohio-esses-spectator-bank-2014-hero-1800.webp"
  ]
]

describe.each(built.map(venue => [venue.slug, venue] as const))(
  "%s has no empty photo place",
  (slug, venue) => {
    const races = RACE_SLUGS[slug] ?? []

    it("fills the circuit block", () => {
      const html = circuitOutput(slug)
      expect(html).toContain(`IndyCar at ${venue.name}`)
      expect(html).not.toContain("Photo coming soon")
    })

    it("fills every race page", () => {
      expect(races.length).toBeGreaterThan(0)
      for (const raceSlug of races) {
        const html = raceOutput(slug, raceSlug)
        expect(html, raceSlug).toContain("data-indycar-race-summary=")
        expect(html, raceSlug).not.toContain("Photo coming soon")
      }
    })
  }
)

describe("the Barcelona getting-there credit", () => {
  it("names the source, its legal notice and the date", () => {
    const html = circuitOutput("circuit-de-barcelona-catalunya")
    const from = html.indexOf('data-indycar-place="getting-there"')
    const place = html.slice(from, html.indexOf("<section", from))
    const start = place.indexOf("<p>", place.indexOf("photo-attribution-panel"))
    const credit = place
      .slice(start, place.indexOf("</p>", start))
      .replace(/<[^>]+>/g, "")
      .replace(/&#x27;/g, "'")
      .replace(/&amp;/g, "&")
      .trim()
    expect(credit).toBe(
      "Photo: Government of Catalonia, Generalitat de Catalunya legal notice, August 31, 2023, via Wikimedia Commons"
    )
  })
})

describe("the cleared photographs are on the page", () => {
  it.each(CLEARED)("%s %s shows %s", (slug, slot, src) => {
    const races = (RACE_SLUGS[slug] ?? []).map(raceSlug =>
      raceOutput(slug, raceSlug)
    )
    const html = [circuitOutput(slug), ...races].join("")
    expect(html, slot).toContain(`src="${src}"`)
  })
})
