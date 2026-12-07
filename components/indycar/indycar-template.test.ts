import { existsSync, readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { RaceHero } from "@/components/races/hero/RaceHero"
import { getBuiltIndyCarVenue } from "@/content/indycar-venues"
import type { IndyCarVenue } from "@/content/indycar-venues/types"
import { INDYCAR_VENUE_MAPS } from "@/data/indycar-venue-maps"
import {
  INDYCAR_OVERVIEW_MOBILE_SRC,
  INDYCAR_VENUE_PHOTOS,
  indyCarPhotoCreditLine
} from "@/data/indycar-venue-photos"
import { IMAGE_CREDIT_PHOTOS } from "@/lib/image-credits"
import { formatDistanceKm } from "@/lib/format-distance"
import type { RaceWithDetails } from "@/types/race"
import { indyCarHeroModel } from "./indycar-hero-model"
import { IndyCarCircuitBlock } from "./indycar-circuit-block"
import { indyCarPriceWindows } from "./indycar-price-cards"
import { IndyCarRaceTemplate } from "./indycar-race-summary"
import { indyCarZoneSummary } from "./indycar-seating"
import { FIXTURE_VENUE } from "./indycar-venue.test-data"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

const IMS = getBuiltIndyCarVenue("indianapolis-motor-speedway")!
const BCN = getBuiltIndyCarVenue("circuit-de-barcelona-catalunya")!
const INDY_SLUG = "111th-running-of-the-indianapolis-500-2027-indycar-2027"
const BCN_SLUG = "grand-prix-of-barcelona-2027-indycar-2027"

const page = (venue: IndyCarVenue, raceSlug?: string) =>
  renderToStaticMarkup(createElement(IndyCarRaceTemplate, { venue, raceSlug }))
const visible = (html: string) =>
  html
    .replace(/<svg[\s\S]*?<\/svg>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")

const indy = page(IMS, INDY_SLUG)
const barcelona = page(BCN, BCN_SLUG)

describe("venue race page layout", () => {
  it("has the anchor nav, marking the first section, and a labelled section per heading", () => {
    for (const html of [indy, barcelona]) {
      const nav = html.slice(html.indexOf("data-indycar-secnav"))
      const links = [
        ...nav.slice(0, nav.indexOf("</nav>")).matchAll(/href="#([a-z-]+)"/g)
      ].map(match => match[1])
      expect(links).toEqual(
        [
          "glance",
          "tickets",
          "where-to-sit",
          "getting-there",
          "weekend",
          "tips",
          "faq"
        ].map(key => `indycar-race-${key}`)
      )
      expect(nav.match(/aria-current="true"/g)).toHaveLength(1)
      for (const id of [...links, "indycar-race-sources"]) {
        expect(html).toContain(
          `<section id="${id}" aria-labelledby="${id}-heading"`
        )
      }
      const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(match => match[1])
      expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
    }
  })

  it("gives every table a caption and scoped headers, and no sideways scroll", () => {
    for (const html of [indy, barcelona]) {
      const tables = html.match(/<table[\s\S]*?<\/table>/g)!
      for (const table of tables) {
        expect(table).toContain("<caption")
        expect(table).toContain('scope="col"')
        expect(table).toContain('scope="row"')
      }
      expect(html).not.toContain("overflow-x-auto rounded-lg border")
    }
  })

  it("writes distances as km then miles, never mi, and dates month first", () => {
    for (const html of [indy, barcelona]) {
      expect(visible(html)).not.toMatch(/\d\s?mi\b/)
      expect(visible(html)).not.toMatch(
        /\b\d{1,2} (?:May|July|March|December) 20\d\d/
      )
    }
    expect(visible(indy)).toContain("About 21.6 km (13 miles)")
  })

  it("keeps FAQ answers in the page with the first one open", () => {
    expect(indy).toContain('data-state="open"')
    for (const item of IMS.racePage!.faq) {
      expect(visible(indy)).toContain(item.question)
    }
    expect(visible(indy)).toContain("Broadcast times haven't been announced")
  })

  it("draws our maps with a text alternative and the OpenStreetMap credit", () => {
    for (const [venue, html] of [
      [IMS, indy],
      [BCN, barcelona]
    ] as const) {
      expect(html).toMatch(/<svg[^>]*role="img" aria-labelledby="[^"]+-title/)
      expect(visible(html)).toContain(
        "OpenStreetMap contributors , ODbL. For location only. Not for navigation."
      )
      for (const size of ["desktop", "mobile"]) {
        for (const theme of ["light", "dark"]) {
          const file = `/maps/indycar/${venue.slug}-getting-there-${size}-${theme}.svg`
          expect(html).toContain(file)
          expect(existsSync(path.join(process.cwd(), "public", file))).toBe(
            true
          )
        }
      }
    }
  })

  it("carries no redirect link and no reviewer note", () => {
    for (const html of [indy, barcelona]) {
      expect(html).not.toMatch(/\/go\/|\/api\/redirect\/|class="mock/i)
    }
  })
})

describe("Indianapolis 500 page", () => {
  const template = IMS.template!
  const seating = template.seating!

  it("holds the race data the database does not", () => {
    expect(template.race).toMatchObject({
      currency: "USD",
      laps: 200,
      distanceKm: 805,
      startTime: null,
      scheduleProvisional: false,
      lowestPrice: { amount: 55, currency: "USD", blankReason: null }
    })
    expect(formatDistanceKm(805, { approximate: true, style: "long" })).toBe(
      "about 805 km (500 miles)"
    )
    expect(visible(indy)).toContain("200 laps, about 805 km (500 miles)")
  })

  it("maps a stand only where its zone is known", () => {
    const zones = new Set(seating.zones.map(zone => zone.id))
    for (const stand of seating.stands) {
      expect(stand.positionConfidence === "unmapped", stand.name).toBe(
        stand.zoneId === null
      )
      if (stand.zoneId) expect(zones.has(stand.zoneId)).toBe(true)
    }
    for (const zone of zones) {
      expect(INDYCAR_VENUE_MAPS[IMS.slug].zonesDesktop.body).toContain(
        `data-zone="${zone}"`
      )
    }
    expect(
      seating.stands.filter(stand => !stand.zoneId).map(stand => stand.name)
    ).toEqual(["South Terrace", "Pit Road Terrace", "Vista decks"])
    expect(visible(indy)).toContain("Position not mapped yet")
  })

  it("lists every sold-out stand the guide names", () => {
    const guide = JSON.stringify(IMS.racePage!.whereToSit)
    const soldOut = seating.stands.filter(stand => stand.status === "sold_out")
    expect(soldOut).toHaveLength(6)
    for (const stand of soldOut) {
      expect(guide.toLowerCase()).toContain(stand.name.toLowerCase())
    }
    expect(indy).toContain('data-ticket-status="sold_out"')
    expect(indy).toContain('data-ticket-status="on_sale"')
  })

  it("sums up each zone in words", () => {
    const summary = (zone: string) =>
      indyCarZoneSummary(
        seating.stands.filter(stand => stand.zoneId === zone),
        "USD"
      )
    expect(summary("front")).toBe("7 stands · from US$123")
    expect(summary("t1")).toBe("2 stands · all sold out")
    expect(summary("back")).toBe("1 stand · from US$86")
  })

  it("charts the sales windows from the stand prices", () => {
    expect(indyCarPriceWindows(seating.stands)).toEqual([
      { label: "Oct 28–Jan 3", low: 86, high: 166 },
      { label: "Jan 4–Feb 28", low: 91, high: 171 },
      { label: "Mar 1–May 30", low: 91, high: 171 }
    ])
    expect(indy).toContain("data-indycar-price-steps")
  })

  it("shows eight tiles, the entrance photo with its year, and a held photo slot", () => {
    expect(indy.match(/data-tile-state=/g)).toHaveLength(8)
    expect(visible(indy)).toContain(
      "A fan entrance at Indianapolis Motor Speedway, with the venue name across the facade (2017)."
    )
    expect(indy).toContain(
      'alt="A fan entrance at Indianapolis Motor Speedway, with the venue name across the facade (2017)."'
    )
    expect(indy).toContain('data-indycar-slot="photo"')
    expect(indy).not.toContain("data-indycar-street-note")
  })

  it("links the official seller from the ticket status row", () => {
    expect(indy).toContain('href="https://www.indianapolismotorspeedway.com/"')
    expect(visible(indy)).toContain("Buy from the Speedway")
    expect(visible(indy)).toContain("Tickets on sale")
  })
})

describe("Barcelona page", () => {
  it("marks the gaps and what is provisional", () => {
    expect(BCN.template!.race).toMatchObject({
      currency: "EUR",
      laps: null,
      distanceKm: null,
      scheduleProvisional: true,
      startTime: { provisional: true }
    })
    expect(barcelona).toContain('data-tile-state="pending"')
    expect(barcelona).toContain('data-tile-state="warn"')
    expect(visible(barcelona)).toContain("Provisional schedule")
    expect(visible(barcelona)).toContain("Not announced yet")
  })

  it("highlights views, with no stand table and no stand in any caption", () => {
    expect(barcelona).not.toContain("data-stand-zone")
    expect(barcelona).toContain('aria-label="Views"')
    expect(barcelona).toContain('aria-pressed="false"')
    const captions = Object.values(INDYCAR_VENUE_PHOTOS[BCN.slug]).flatMap(
      photo => [photo.alt, photo.caption]
    )
    for (const text of captions) {
      expect(text).not.toMatch(/main (?:grand)?stand|El Mirador|Palou|IndyCar/i)
    }
  })

  it("uses the overview photo and holds the getting-there slot", () => {
    expect(barcelona).toContain("indycar-overview-1800.webp")
    expect(barcelona).toContain(INDYCAR_OVERVIEW_MOBILE_SRC[BCN.slug])
    expect(INDYCAR_VENUE_PHOTOS[BCN.slug]["getting-there"]).toBeUndefined()
    const travel = barcelona.slice(
      barcelona.indexOf('id="indycar-race-getting-there"'),
      barcelona.indexOf('id="indycar-race-weekend"')
    )
    expect(travel).toContain('data-indycar-slot="photo"')
    expect(travel).not.toContain("data-indycar-photo=")
  })

  it("adds both photos and the held slot to the circuit page block", () => {
    const block = renderToStaticMarkup(
      createElement(IndyCarCircuitBlock, { venue: BCN })
    )
    expect(block.match(/data-indycar-photo=/g)).toHaveLength(2)
    expect(block).toContain('data-indycar-slot="photo"')
    const speedway = renderToStaticMarkup(
      createElement(IndyCarCircuitBlock, { venue: IMS })
    )
    expect(speedway).not.toContain("<img")
  })
})

describe("missing and empty states", () => {
  it("keeps every section for a venue with no photo, map or template", () => {
    const html = page(FIXTURE_VENUE)
    expect(html.match(/data-indycar-part=/g)).toHaveLength(8)
    expect(html).toContain('data-indycar-slot="map"')
    expect(html).toContain('data-indycar-slot="photo"')
    expect(visible(html)).toContain("Not on PitLane Travel yet")
    expect(visible(html)).toContain("Getting-there map being drawn")
    expect(visible(html)).toContain("2027 session times: not published yet.")
    expect(html).not.toContain("<img")
  })

  it("says roads close at a street circuit", () => {
    const html = page({ ...FIXTURE_VENUE, slug: "streets-of-long-beach" })
    expect(html).toContain("data-indycar-street-note")
    expect(visible(html)).toContain("public roads")
  })
})

describe("venue hero", () => {
  const row = (name: string, slug: string) =>
    ({
      id: slug,
      name,
      slug,
      date: "2027-05-30T16:00:00.000Z",
      season: 2027,
      round: 8,
      country: "United States",
      status: "upcoming",
      series: { short_name: "IndyCar", slug: "indycar", name: "IndyCar" },
      circuit: { name: "Indianapolis Motor Speedway", location: "Speedway" }
    }) as unknown as RaceWithDetails

  it("is built only for the 2027 IndyCar race at a built venue", () => {
    const race = row("Indy 500", INDY_SLUG)
    expect(indyCarHeroModel(race)).toMatchObject({
      title: "Indianapolis 500 2027",
      eyebrow: "IndyCar · Round 8 of 18",
      circuitType: "oval"
    })
    expect(indyCarHeroModel({ ...race, season: 2026 })).toBeNull()
    expect(indyCarHeroModel({ ...race, series: { slug: "f1" } })).toBeNull()
  })

  it("shows one h1, the photographs with their captions and linked credits, and the ticket chip", () => {
    const race = row("Indy 500", INDY_SLUG)
    const html = renderToStaticMarkup(
      createElement(RaceHero, {
        race,
        onTabChange: () => undefined,
        ticketListings: "listed",
        venue: indyCarHeroModel(race)
      })
    )
    expect(html.match(/<h1/g)).toHaveLength(1)
    expect(html).toContain("indianapolis-500-indycar-1800.webp")
    expect(html).toContain("indianapolis-500-indycar-mobile.webp")
    expect(visible(html)).toContain("at the 2017 Indianapolis 500")
    expect(html).toContain("data-race-credit-top")
    expect(html).toContain("data-race-ticket-chip")
    expect(html).toContain("Oval")
    expect(html).not.toContain("data-race-hero-fallback")
  })
})

describe("IndyCar photographs", () => {
  it("credits each file exactly as cleared", () => {
    const lines = Object.values(INDYCAR_VENUE_PHOTOS)
      .flatMap(set => Object.values(set))
      .map(indyCarPhotoCreditLine)
    expect([...new Set(lines)].sort()).toEqual(
      [
        // Indianapolis and Barcelona
        "Photo: Jota Bemba Stratos, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: Michael Barera, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: Susan M Dunn, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: United Autosports, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
        "Photo: Wilnel José Verdú Guerrero, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        // St. Petersburg, Phoenix, Arlington, Barber and Long Beach
        "Photo: John O'Neill, CC BY-SA 3.0 (cropped), via Wikimedia Commons",
        "Photo: NWSPhoenix, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: Marine 69-71, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: BullDawg2021, CC BY 4.0 (cropped), via Wikimedia Commons",
        "Photo: BarberVintageMotorsportsMuseum, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: formulanone, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
        "Photo: sachoben, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
        "Photo: Vision360media, CC BY-SA 4.0 (cropped), via Wikimedia Commons"
      ].sort()
    )
  })

  it("hosts every file here and lists every photograph on the credits page", () => {
    const listed = IMAGE_CREDIT_PHOTOS.map(photo => photo.commonsUrl)
    const photos = Object.values(INDYCAR_VENUE_PHOTOS).flatMap(set =>
      Object.values(set)
    )
    const files = [
      ...Object.values(INDYCAR_OVERVIEW_MOBILE_SRC),
      ...photos.flatMap(photo => [
        photo.src,
        ...(photo.srcSet?.split(", ").map(item => item.split(" ")[0]) ?? [])
      ])
    ]
    for (const file of files) {
      expect(file.startsWith("/images/"), file).toBe(true)
      expect(existsSync(path.join(process.cwd(), "public", file)), file).toBe(
        true
      )
    }
    for (const photo of photos) {
      expect(listed).toContain(photo.commonsUrl)
    }
  })
})

describe("race page bundle", () => {
  /** Every app module the venue template pulls into the browser. */
  function browserModules(entry: string, seen = new Set<string>()) {
    if (seen.has(entry)) return seen
    seen.add(entry)
    const source = readFileSync(path.join(process.cwd(), entry), "utf8")
    const imports = source.matchAll(
      /^(?:import|export)\s+(?!type\b)(?:[^"';]*?\sfrom\s+)?["']((?:@\/|\.)[^"']+)["']/gm
    )
    for (const [, specifier] of imports) {
      if (specifier.endsWith(".css")) continue
      const base = specifier.startsWith("@/")
        ? specifier.slice(2)
        : path.join(path.dirname(entry), specifier)
      const file = [".ts", ".tsx", "/index.ts", "/index.tsx"]
        .map(suffix => `${base}${suffix}`)
        .find(candidate => existsSync(path.join(process.cwd(), candidate)))
      if (file) browserModules(file, seen)
    }
    return seen
  }

  it("imports nothing that needs Node, so the page still builds", () => {
    const modules = [
      ...browserModules("components/indycar/indycar-race-summary.tsx")
    ]
    expect(modules).toContain("components/circuits/travel-cards.tsx")
    expect(modules).not.toContain("lib/circuit-travel-content.ts")
    for (const file of modules) {
      expect(
        readFileSync(path.join(process.cwd(), file), "utf8"),
        file
      ).not.toMatch(/from ["']node:/)
    }
  })
})
