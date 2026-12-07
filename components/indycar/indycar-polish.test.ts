import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import GuidePage from "@/app/(marketing)/guides/[slug]/page"
import { RaceKeyFacts } from "@/components/races/race-key-facts"
import { TravelTab } from "@/components/races/tabs/TravelTab"
import { INDYCAR_VENUES, getBuiltIndyCarVenue } from "@/content/indycar-venues"
import { circuitPhotoSrc, findCircuitPhoto } from "@/data/circuit-photos"
import { INDYCAR_2027_TRACKER } from "@/data/guides/indycar-2027-ticket-tracker"
import { INDYCAR_VENUE_PHOTOS } from "@/data/indycar-venue-photos"
import { RACE_TICKET_STATUS } from "@/data/race-ticket-status"
import { airportsForCircuit, displayDistanceKm } from "@/lib/airport-transfer"
import { IMAGE_CREDIT_PHOTOS } from "@/lib/image-credits"
import { loadRacePageContent } from "@/lib/load-race-page-content"
import { buildRaceInfoFill } from "@/lib/race-info-fill"
import type { RaceWithDetails } from "@/types/race"
import { IndyCarCircuitBlock } from "./indycar-circuit-block"
import { indyCarKeyFactsDates } from "./indycar-hero-model"
import { IndyCarRaceSummary } from "./indycar-race-summary"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  notFound: () => {
    throw new Error("not found")
  }
}))
vi.mock("@/components/races/travel/FlightSearch", () => ({
  FlightSearch: () => null
}))

const FIRST_TIMER = "indianapolis-500-2027-first-timer-guide"
const TRACKER = "indycar-2027-ticket-on-sale-dates"
const INDY_500 = "111th-running-of-the-indianapolis-500-2027-indycar-2027"
const IMS_SLUG = "indianapolis-motor-speedway"
const MONTHS =
  "January|February|March|April|May|June|July|August|September|October|November|December"
// Not part of an elapsed race time such as 2:11:42.
const TWENTY_FOUR_HOUR = /(?<!\d:)\b([01]\d|2[0-3]):[0-5]\d\b(?!\s?[AP]M)/g
const DAY_FIRST = new RegExp(`\\b\\d{1,2}(–\\d{1,2})? (${MONTHS})\\b`, "g")
// This source asks to be credited with its publication date, which is day first.
const SOURCE_DATED_CREDIT =
  /Photo:\s*Government of Catalonia\s*,\s*31 August 2023\s*,\s*via\s*Wikimedia Commons/g

const visibleText = (html: string) =>
  html
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")

const guideHtml = async (slug: string) =>
  renderToStaticMarkup(await GuidePage({ params: Promise.resolve({ slug }) }))

function raceRow(circuitName: string, slug: string): RaceWithDetails {
  return {
    id: "race",
    name: "Race",
    slug,
    season: 2027,
    date: "2027-05-30T16:00:00.000Z",
    weekend_start: "2027-05-28T00:00:00.000Z",
    weekend_end: "2027-05-30T00:00:00.000Z",
    status: "upcoming",
    series: { slug: "indycar", name: "IndyCar" },
    supporting_series: [],
    circuit: {
      id: "circuit",
      name: circuitName,
      locations: [],
      transport_info: []
    }
  } as unknown as RaceWithDetails
}

/** Every IndyCar page text this repository writes. */
async function indyCarTexts(): Promise<Array<[string, string]>> {
  const texts: Array<[string, string]> = []
  for (const slug of [FIRST_TIMER, TRACKER]) {
    texts.push([slug, visibleText(await guideHtml(slug))])
  }
  texts.push(["tracker data", JSON.stringify(INDYCAR_2027_TRACKER)])
  for (const venue of INDYCAR_VENUES) {
    const travel = path.join(
      process.cwd(),
      "content/circuit-hubs",
      `${venue.slug}.json`
    )
    if (existsSync(travel)) {
      texts.push([`${venue.slug} travel`, readFileSync(travel, "utf8")])
    }
    if (venue.status !== "built") continue
    const race = renderToStaticMarkup(
      createElement(IndyCarRaceSummary, {
        seriesSlug: "indycar",
        season: 2027,
        circuitHubPath: `/circuits/${venue.slug}`,
        raceName: venue.eventName ?? venue.name,
        raceSlug: INDY_500
      })
    )
    const circuit = renderToStaticMarkup(
      createElement(IndyCarCircuitBlock, { venue })
    )
    expect(race.length).toBeGreaterThan(1000)
    texts.push([`${venue.slug} race`, visibleText(race)])
    texts.push([`${venue.slug} circuit`, visibleText(circuit)])
    texts.push([`${venue.slug} data`, JSON.stringify(venue)])
  }
  return texts
}

describe("US times and month-first dates on IndyCar pages", () => {
  it("writes no 24-hour clock time and no day-first date", async () => {
    for (const [name, text] of await indyCarTexts()) {
      expect(text.match(TWENTY_FOUR_HOUR), name).toBeNull()
      expect(
        text.replace(SOURCE_DATED_CREDIT, "").match(DAY_FIRST),
        name
      ).toBeNull()
    }
  })

  it("keeps the 2026 race-day timeline times in the first-timer guide", async () => {
    const html = await guideHtml(FIRST_TIMER)
    for (const time of ["6:00 AM", "10:00 AM", "12:30 PM"]) {
      expect(html).toContain(`<span class="icg-time">${time}<span`)
    }
  })
})

describe("Indianapolis 500 race page blocks agree", () => {
  const row = raceRow("Indianapolis Motor Speedway", INDY_500)

  it("dates the key facts from the venue guide", () => {
    const html = renderToStaticMarkup(
      createElement(RaceKeyFacts, {
        race: row,
        dates: indyCarKeyFactsDates(row)
      })
    )
    expect(visibleText(html)).toContain(
      "Race day Sunday, May 30, 2027. Month of May: May 18–30, 2027."
    )
    expect(html).toContain("checked December 7, 2026")
  })

  it("dates each built venue's ticket status with the guide's check", () => {
    for (const [venue, slug] of [
      [IMS_SLUG, INDY_500],
      [
        "circuit-de-barcelona-catalunya",
        "grand-prix-of-barcelona-2027-indycar-2027"
      ]
    ]) {
      expect(
        JSON.stringify(getBuiltIndyCarVenue(venue)!.racePage!.sources)
      ).toContain(`"checkedOn":"${RACE_TICKET_STATUS[slug].checkedOn}"`)
    }
  })

  it("reads the two shuttle lots as two places", () => {
    const fill = buildRaceInfoFill(row, loadRacePageContent(row))
    expect(JSON.stringify(fill)).toContain(
      "run from two car parks: Indianapolis International Airport (1904 S High School Road) and downtown (402 Kentucky Avenue)."
    )
  })

  it("labels the lowest race-day price as race day", () => {
    const tiles = (slug: string) =>
      getBuiltIndyCarVenue(slug)!.template!.tiles.map(tile => tile.label)
    expect(tiles(IMS_SLUG)).toContain("Race day from")
    expect(tiles(IMS_SLUG)).not.toContain("Tickets from")
    expect(tiles("circuit-de-barcelona-catalunya")).toContain("Tickets from")
  })
})

describe("airport distances", () => {
  const stored = (airportCode: string, km: string) =>
    ({
      id: airportCode,
      type: "airport",
      name: `${airportCode} Airport`,
      airportCode,
      distanceFromCircuit: km
    }) as never

  it("quotes one Barcelona figure whatever the stored row says", () => {
    const [airport] = airportsForCircuit({
      id: "bcn",
      name: "Circuit de Barcelona-Catalunya",
      locations: [stored("BCN", "44.00")]
    })
    expect(displayDistanceKm(airport.distanceFromCircuit)).toBe(
      "44.9 km (28 miles)"
    )
    const row = raceRow("Circuit de Barcelona-Catalunya", "barcelona")
    const travel = loadRacePageContent(row).travelContent!
    expect(travel.keyFacts.nearestAirports[0].distance).toBe(
      "about 44.9 km (28 miles)"
    )
  })

  it("renders a Formula 1 race page airport line in miles", () => {
    const race = raceRow("Bahrain International Circuit", "bahrain")
    race.circuit!.locations = [stored("BAH", "32.00")]
    const text = visibleText(
      renderToStaticMarkup(createElement(TravelTab, { race }))
    ).replace(/\s+/g, " ")
    expect(text).toContain("BAH Airport (BAH)")
    expect(text).toContain("32 km (20 miles)")
  })
})

describe("Indianapolis photographs", () => {
  it("heads the first-timer guide with the race page's photographs", async () => {
    const html = await guideHtml(FIRST_TIMER)
    const set = INDYCAR_VENUE_PHOTOS[IMS_SLUG]
    for (const photo of [set.hero!, set["hero-mobile"]!]) {
      expect(html).toContain(`src="${photo.src}"`)
      expect(html).toContain(`alt="${photo.alt}"`)
      expect(visibleText(html)).toContain(photo.caption)
      const credit = IMAGE_CREDIT_PHOTOS.find(
        entry => entry.commonsUrl === photo.commonsUrl
      )!
      expect(credit.usedOn.map(use => use.href)).toContain(
        `/guides/${FIRST_TIMER}`
      )
    }
    expect(html).not.toContain("Race photo coming soon.")
    expect(html).not.toContain("<aside")
  })

  it("registers the circuit page hero and overview with their files", () => {
    for (const [slot, author] of [
      ["photo-hero", "Michael Barera"],
      ["photo-overview", "Kimaz2412"],
      ["photo-overview-mobile", "Michael Barera"]
    ] as const) {
      const photo = findCircuitPhoto(IMS_SLUG, slot)!
      expect(photo.author).toBe(author)
      for (const { width } of photo.sizes) {
        const file = path.join(
          process.cwd(),
          "public",
          circuitPhotoSrc(photo, width)
        )
        expect(existsSync(file), file).toBe(true)
      }
      expect(
        IMAGE_CREDIT_PHOTOS.find(
          entry => entry.commonsUrl === photo.sourcePageUrl
        )?.usedOn.map(use => use.href)
      ).toContain(`/circuits/${IMS_SLUG}`)
    }
  })
})

describe("IndyCar sections on a circuit page", () => {
  it("names each after the IndyCar block, so no two landmarks match", () => {
    const html = renderToStaticMarkup(
      createElement(IndyCarCircuitBlock, {
        venue: getBuiltIndyCarVenue(IMS_SLUG)
      })
    )
    const names = [
      ...html.matchAll(/<section[^>]*aria-labelledby="([^"]+)"/g)
    ].map(match => match[1])
    expect(names.length).toBeGreaterThan(5)
    expect(names[0]).toBe("indycar-block-heading")
    for (const name of names.slice(1)) {
      expect(name).toMatch(/^indycar-block-heading indycar-\S+-heading$/)
    }
  })
})
