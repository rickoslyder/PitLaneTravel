import { usReaderMarkup } from "@/lib/units/reader-markup"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import {
  getBuiltIndyCarVenue,
  type IndyCarVenue
} from "@/content/indycar-venues"
import { INDYCAR_2027_TRACKER } from "@/data/guides/indycar-2027-ticket-tracker"
import { trackMapForSlug } from "@/data/track-maps"
import {
  INDYCAR_VENUE_PHOTOS,
  indyCarPhotoCreditLine
} from "@/data/indycar-venue-photos"
import { RaceHero } from "@/components/races/hero/RaceHero"
import type { RaceWithDetails } from "@/types/race"
import { indyCarHeroModel } from "./indycar-hero-model"
import { IndyCarCircuitBlock } from "./indycar-circuit-block"
import { IndyCarPriceSteps, indyCarPriceWindows } from "./indycar-price-cards"
import { IndyCarRaceTemplate } from "./indycar-race-summary"
import { indyCarZoneSummary } from "./indycar-seating"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

/**
 * Batch A on the venue template: St. Petersburg, Phoenix, Arlington, Barber
 * and Long Beach. Each has cleared hero, overview and getting-there
 * photographs, St. Petersburg a where-to-sit one too, and no drawn map yet.
 * Each page states its race start from INDYCAR's schedule. Practice and
 * qualifying times are not published for 2027, so these pages show the
 * template's pending states beside their finished ones.
 */

const SLUGS = [
  "streets-of-st-petersburg",
  "phoenix-raceway",
  "streets-of-arlington",
  "barber-motorsports-park",
  "streets-of-long-beach"
] as const
const STREET = [
  "streets-of-st-petersburg",
  "streets-of-arlington",
  "streets-of-long-beach"
]

const page = (venue: IndyCarVenue, raceSlug?: string) =>
  usReaderMarkup(
    renderToStaticMarkup(
      createElement(IndyCarRaceTemplate, { venue, raceSlug })
    )
  )
const visible = (html: string) =>
  html
    .replace(/<svg[\s\S]*?<\/svg>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim()

const venues = SLUGS.map(slug => getBuiltIndyCarVenue(slug)!)
const slugOf = (venue: IndyCarVenue) =>
  INDYCAR_2027_TRACKER.find(row => row.circuitSlug === venue.slug)!.raceSlug
const pages = venues.map(venue => page(venue, slugOf(venue)))
const photos = (venue: IndyCarVenue) => INDYCAR_VENUE_PHOTOS[venue.slug]!

describe("batch A venue race pages", () => {
  it("are built on the template, with every part and the anchor nav", () => {
    for (const [index, venue] of venues.entries()) {
      const html = pages[index]
      expect(venue.template, venue.slug).not.toBeNull()
      const nav = html.slice(html.indexOf("data-indycar-secnav"))
      const links = [
        ...nav.slice(0, nav.indexOf("</nav>")).matchAll(/href="#([a-z-]+)"/g)
      ].map(match => match[1])
      // "What it's like" follows At a glance when the venue has the content.
      if (links.includes("experience")) expect(links[1]).toBe("experience")
      expect(
        links.filter(id => id !== "experience"),
        venue.slug
      ).toEqual(["glance", "tickets", "seats", "weekend", "travel", "tips"])
      expect(html.match(/data-indycar-part=/g), venue.slug).toHaveLength(7)
      expect(html.match(/data-tile-state=/g), venue.slug).toHaveLength(8)
      const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(match => match[1])
      expect(
        ids.filter((id, i) => ids.indexOf(id) !== i),
        venue.slug
      ).toEqual([])
    }
  })

  it("show eight tiles and say what is still a gap or can still change", () => {
    for (const [index, venue] of venues.entries()) {
      const html = pages[index]
      const text = visible(html)
      expect(
        html.match(/data-tile-state="pending"/g)!.length,
        venue.slug
      ).toBeGreaterThan(0)
      expect(text, venue.slug).toContain("Not announced yet")
      expect(text, venue.slug).toContain("Provisional schedule")
      expect(text, venue.slug).toContain(
        "2027 session times: not published yet."
      )
      const raceStart = venue.template!.tiles.find(
        tile => tile.label === "Race day"
      )!.meta!
      expect(raceStart, venue.slug).toMatch(/^Race start: \d{1,2}:\d{2} [AP]M/)
      expect(text, venue.slug).toContain(raceStart)
      expect(text, venue.slug).toContain("Checked December 7, 2026")
      expect(text, venue.slug).toContain("Tickets on sale")
      // The race's official name is on the page, below the tiles.
      const official = venue.racePage!.atAGlance.rows.find(
        row => row.label === "Official name"
      )!.text
      expect(text, venue.slug).toContain(official)
    }
  })

  it("shows the cleared photographs in every place", () => {
    for (const [index, venue] of venues.entries()) {
      const html = pages[index]
      const set = photos(venue)
      const travel = html.slice(
        html.indexOf('id="travel"'),
        html.indexOf('id="tips"')
      )
      expect(travel, venue.slug).toContain(`src="${set["getting-there"]!.src}"`)
      expect(travel, venue.slug).toContain("data-indycar-photo=")
      const seated = set["where-to-sit"] ?? set.overview
      expect(html, venue.slug).toContain(`src="${seated!.src}"`)
      expect(visible(html), venue.slug).not.toMatch(
        /coming soon\.|photo coming soon|being drawn/i
      )
      // No batch A map is drawn: the venue's outline, or its series card,
      // fills each place.
      const places = venue.template!.seating ? 3 : 2
      const art = trackMapForSlug(venue.slug) ? "outline" : "card"
      expect(
        html.match(new RegExp(`data-indycar-art="${art}"`, "g")),
        venue.slug
      ).toHaveLength(places)
      expect(html.includes("OpenStreetMap contributors"), venue.slug).toBe(
        art === "outline"
      )
      // Each photograph on the page is credited under its caption.
      const credits = html.slice(html.indexOf('data-indycar-credits=""'))
      for (const photo of new Set(Object.values(set))) {
        expect(visible(credits), `${venue.slug}: ${photo.caption}`).toContain(
          photo.caption
        )
        // A credit links its three parts, so the links' edges are closed up.
        expect(
          visible(credits).replace(/\s+([,.])/g, "$1"),
          venue.slug
        ).toContain(indyCarPhotoCreditLine(photo))
      }
    }
  })

  it("say roads close at the three street circuits, and not at the others", () => {
    for (const [index, venue] of venues.entries()) {
      expect(
        pages[index].includes("data-indycar-street-note"),
        venue.slug
      ).toBe(STREET.includes(venue.slug as (typeof STREET)[number]))
    }
    expect(visible(pages[0])).toContain("the race runs on public roads")
  })

  it("give every table a caption and scoped headers", () => {
    for (const [index, venue] of venues.entries()) {
      const tables = pages[index].match(/<table[\s\S]*?<\/table>/g) ?? []
      for (const table of tables) {
        expect(table, venue.slug).toContain("<caption")
        expect(table, venue.slug).toContain('scope="col"')
        expect(table, venue.slug).toContain('scope="row"')
      }
      expect(pages[index], venue.slug).not.toContain(
        "overflow-x-auto rounded-lg border"
      )
    }
  })

  it("carry no stray value, redirect link or placeholder wording", () => {
    for (const [index, venue] of venues.entries()) {
      const html = pages[index]
      const text = visible(html)
      expect(text, venue.slug).not.toMatch(/\bundefined\b|\bNaN\b|\[object/)
      expect(html, venue.slug).not.toMatch(/\/go\/|\/api\/redirect\//)
      expect(text, venue.slug).not.toMatch(
        /\b(?:TBD|TODO|placeholder)\b|class="mock/
      )
      expect(text, venue.slug).not.toMatch(/\d\s?mi\b/)
    }
  })
})

describe("batch A tickets and stands", () => {
  it("prices St. Petersburg from general admission and holds the single-day price", () => {
    const text = visible(pages[0])
    expect(text).toContain("US$95")
    expect(text).toContain("US$55")
    expect(text).toContain("Three-day grandstand ticket")
    expect(text).toContain("Single-day ticket No price yet")
    expect(text).not.toContain("Shown at checkout only")
  })

  it("names the Phoenix race once in words and keeps its Saturday price open", () => {
    const text = visible(pages[1])
    expect(text).toContain("Würth 250")
    expect(text).toContain("US$89")
    expect(text).toContain("A holiday offer until January 4, 2027.")
    expect(text).toContain("Saturday ticket No price yet")
    expect(text).toContain(
      "Nearest airport Phoenix Sky Harbor International Airport (PHX)"
    )
    expect(text).not.toContain("Nearest airport Not listed yet")
    expect(text).not.toContain("/fanguide/")
    expect(pages[1]).not.toContain("data-indycar-seating")
  })

  it("shows Barber as on sale with the price inside the store", () => {
    const html = pages[3]
    const text = visible(html)
    expect(text.match(/Shown at checkout only/g)).toHaveLength(2)
    expect(text).toContain("free general admission on Friday")
    expect(text).not.toMatch(/US\$\d/)
    expect(html).not.toContain("data-indycar-seating")
    expect(html).not.toContain("data-indycar-street-note")
  })

  it("names both Dallas airports on Arlington's airport tile and card", () => {
    const html = pages[2]
    const text = visible(html)
    expect(text).toContain(
      "Nearest airport Dallas Fort Worth International Airport (DFW) Dallas Love Field (DAL) is another option."
    )
    expect(text).not.toContain("Nearest airport Not listed yet")
    expect(html.match(/data-tile-state="pending"/g)).toHaveLength(1)
    expect(text).toContain(
      "Airports Dallas Fort Worth International Airport (DFW) About 13 miles (20.9 km) About 23 minutes by road. Hire a car, or take a taxi or rideshare."
    )
    expect(text).toContain(
      "Dallas Love Field (DAL) About 22 miles (34.7 km) About 33 minutes by road. Hire a car, or take a taxi or rideshare."
    )
  })

  it("lists the stands the organiser places, each in its zone", () => {
    const counts: Record<string, number> = {
      "streets-of-st-petersburg": 7,
      "streets-of-arlington": 10,
      "streets-of-long-beach": 14
    }
    for (const [slug, count] of Object.entries(counts)) {
      const index = SLUGS.indexOf(slug as (typeof SLUGS)[number])
      const html = pages[index]
      expect(
        html.match(/data-stand-zone="[a-z0-9-]+" data-position="official"/g),
        slug
      ).toHaveLength(count)
      expect(html, slug).not.toContain('data-position="unmapped"')
      expect(html, slug).not.toContain('data-position="approximate"')
      expect(visible(html), slug).not.toContain("Position not mapped yet")
      // One chip per stand, plus the ticket status chip of the Tickets part.
      expect(html.match(/data-ticket-status="on_sale"/g), slug).toHaveLength(
        count + 1
      )
    }
  })

  it("writes a stand's single price once, never as a range of itself", () => {
    const arlington = venues[2]
    const seating = arlington.template!.seating!
    expect(indyCarPriceWindows(seating.stands)).toEqual([
      { label: "Three-day weekend", low: 190, high: 190 }
    ])
    expect(indyCarZoneSummary(seating.stands, "USD")).toBe(
      "10 stands · from US$190"
    )
    const text = visible(pages[2])
    expect(text).toContain("Reserved seats All stands")
    expect(text).toContain("Three-day weekend: US$190. From the stands")
    expect(text).not.toContain("US$190 to US$190")
  })

  it("prices the Long Beach stands by ticket, with fees included", () => {
    const longBeach = venues[4]
    const seating = longBeach.template!.seating!
    expect(indyCarPriceWindows(seating.stands)).toEqual([
      { label: "Adult", low: 129, high: 232 }
    ])
    const html = pages[4]
    const text = visible(html)
    expect(text).toContain("Reserved seats All stands")
    expect(text).toContain("Price, Adult")
    expect(text).toContain(
      "Adult: US$129 to US$232. From the stands still on sale on December 7, 2026. All prices include fees."
    )
    // Its prices include fees, so the face-value line is not said.
    expect(text).not.toContain("at face value before fees")
    expect(text).not.toContain("by sales window")
    expect(text).toContain("Three days: US$232 adult, US$184 junior")
    expect(text).toContain("Saturday: US$129 adult")
  })

  it("keeps the stand cards of St. Pete without inventing a stand price", () => {
    const stPete = venues[0]
    const seating = stPete.template!.seating!
    expect(indyCarPriceWindows(seating.stands)).toEqual([])
    expect(visible(pages[0])).toContain("Grandstands All stands")
    expect(visible(pages[0])).toContain("5 stands · no price yet")
    expect(seating.stands.every(stand => stand.prices.length === 0)).toBe(true)
  })
})

describe("a single priced window", () => {
  it("reads as one price, and several windows still compare", () => {
    const one = renderToStaticMarkup(
      createElement(IndyCarPriceSteps, {
        stands: venues[2].template!.seating!.stands,
        currency: "USD",
        note: "Checked."
      })
    )
    expect(visible(one)).toBe("Three-day weekend: US$190. Checked.")
    const several = renderToStaticMarkup(
      createElement(IndyCarPriceSteps, {
        stands: venues[4].template!.seating!.stands,
        currency: "USD",
        note: "Checked."
      })
    )
    expect(visible(several)).toBe("Adult: US$129 to US$232. Checked.")
  })
})

describe("batch A hero and circuit block", () => {
  const row = (venue: IndyCarVenue) =>
    ({
      id: venue.slug,
      name: venue.racePage!.title,
      slug: slugOf(venue),
      date: `${venue.raceDays![0]}T16:00:00.000Z`,
      season: 2027,
      round: INDYCAR_2027_TRACKER.find(item => item.circuitSlug === venue.slug)!
        .round,
      country: "United States",
      status: "upcoming",
      series: { short_name: "IndyCar", slug: "indycar", name: "IndyCar" },
      circuit: { name: venue.name, location: "" }
    }) as unknown as RaceWithDetails

  it("gives each race the venue hero, with its round, its type and its photograph", () => {
    const types: Record<string, string | null> = {
      "streets-of-st-petersburg": "street",
      "phoenix-raceway": "oval",
      "streets-of-arlington": "street",
      "barber-motorsports-park": "road",
      "streets-of-long-beach": "street"
    }
    for (const venue of venues) {
      const hero = indyCarHeroModel(row(venue))
      const template = venue.template!
      const set = photos(venue)
      expect(hero, venue.slug).toMatchObject({
        title: venue.racePage!.title,
        eyebrow: `IndyCar · Round ${row(venue).round} of 18`,
        lead: venue.racePage!.statusText,
        dateText: template.heroDateText,
        placeText: template.placeText,
        circuitType: types[venue.slug],
        photo: set.hero,
        mobilePhoto: set["hero-mobile"]
      })
      const html = renderToStaticMarkup(
        createElement(RaceHero, {
          race: row(venue),
          onTabChange: () => undefined,
          ticketListings: "listed",
          venue: hero
        })
      )
      expect(html.match(/<h1/g), venue.slug).toHaveLength(1)
      expect(html, venue.slug).toContain(set.hero!.src)
      expect(html, venue.slug).toContain(set["hero-mobile"]!.src)
      expect(html, venue.slug).toContain(`alt="${set.hero!.alt}"`)
      expect(visible(html), venue.slug).toContain(set.hero!.caption)
      expect(html, venue.slug).toContain("data-race-venue-credit")
      expect(html, venue.slug).toContain("data-race-ticket-chip")
      expect(html, venue.slug).not.toContain("data-race-hero-fallback")
    }
  })

  it("shows a photograph in every circuit page place", () => {
    for (const venue of venues) {
      const block = renderToStaticMarkup(
        createElement(IndyCarCircuitBlock, { venue })
      )
      expect(block, venue.slug).toContain(`IndyCar at ${venue.name}`)
      const set = photos(venue)
      const cleared = [set.hero!, set.overview!, set["getting-there"]!]
      expect(block.match(/data-indycar-photo=/g), venue.slug).toHaveLength(
        cleared.length
      )
      for (const photo of cleared) {
        expect(block, venue.slug).toContain(photo.src)
      }
      expect(block.match(/data-indycar-art=/g) ?? [], venue.slug).toHaveLength(
        0
      )
      expect(visible(block), venue.slug).not.toMatch(/\bundefined\b|\bNaN\b/)
    }
  })
})
