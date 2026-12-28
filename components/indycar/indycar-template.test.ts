import { usReaderMarkup } from "@/lib/units/reader-markup"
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
  INDYCAR_WHERE_TO_SIT_MOBILE_SRC,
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

const indy = page(IMS, INDY_SLUG)
const barcelona = page(BCN, BCN_SLUG)

describe("venue race page layout", () => {
  it("has the anchor nav, marking the first section, and a labelled section per heading", () => {
    for (const html of [indy, barcelona]) {
      const nav = html.slice(html.indexOf("data-indycar-secnav"))
      const links = [
        ...nav.slice(0, nav.indexOf("</nav>")).matchAll(/href="#([a-z-]+)"/g)
      ].map(match => match[1])
      // "What it's like" follows At a glance when the venue has the content.
      if (links.includes("experience")) expect(links[1]).toBe("experience")
      expect(links.filter(id => id !== "experience")).toEqual([
        "glance",
        "tickets",
        "seats",
        "weekend",
        "travel",
        "tips"
      ])
      expect(nav.match(/aria-current="true"/g)).toHaveLength(1)
      for (const id of [...links, "sources"]) {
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
    expect(visible(indy)).toContain("About 13 miles (21.6 km)")
  })

  it("keeps FAQ answers in the page with the first one open", () => {
    expect(indy).toContain('data-state="open"')
    for (const item of IMS.racePage!.faq) {
      expect(visible(indy)).toContain(item.question)
    }
    expect(visible(indy)).toContain(
      "Coverage begins at 10:00 AM ET with the prerace show"
    )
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
    expect(formatDistanceKm(805, { style: "long" })).toBe("500 miles (805 km)")
    expect(visible(indy)).toContain("200 laps, 500 miles (805 km)")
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

  it("shows eight tiles and the cleared entrance, overview and seating photos", () => {
    expect(indy.match(/data-tile-state=/g)).toHaveLength(8)
    expect(visible(indy)).toContain(
      "A fan entrance at Indianapolis Motor Speedway, with the venue name across the facade (2017)."
    )
    expect(indy).toContain(
      'alt="A fan entrance at Indianapolis Motor Speedway, with the venue name across the facade (2017)."'
    )
    expect(indy).toContain(INDYCAR_VENUE_PHOTOS[IMS.slug]["where-to-sit"]!.src)
    expect(indy).not.toContain("Photo coming soon")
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

  it("uses the overview and getting-there photos", () => {
    expect(barcelona).toContain("indycar-overview-1800.webp")
    expect(barcelona).toContain(INDYCAR_OVERVIEW_MOBILE_SRC[BCN.slug])
    const travel = barcelona.slice(
      barcelona.indexOf('id="travel"'),
      barcelona.indexOf('id="tips"')
    )
    expect(travel).toContain(
      `src="${INDYCAR_VENUE_PHOTOS[BCN.slug]["getting-there"]!.src}"`
    )
    expect(travel).toContain("data-indycar-photo=")
  })

  it("adds all its photos to the circuit page block", () => {
    const block = renderToStaticMarkup(
      createElement(IndyCarCircuitBlock, { venue: BCN })
    )
    expect(block.match(/data-indycar-photo=/g)).toHaveLength(3)
    expect(block).not.toContain('data-indycar-art="card"')
    const speedway = renderToStaticMarkup(
      createElement(IndyCarCircuitBlock, { venue: IMS })
    )
    expect(speedway.match(/data-indycar-photo=/g)).toHaveLength(3)
    expect(speedway).not.toContain('data-indycar-art="card"')
  })
})

describe("missing and empty states", () => {
  it("fills every section for a venue with no photo, map or template", () => {
    const html = page(FIXTURE_VENUE)
    expect(html.match(/data-indycar-part=/g)).toHaveLength(7)
    // The fixture venue has no outline either: the series card stands in.
    expect(html).toContain('data-indycar-art="card"')
    expect(html).toContain("data-race-image-fallback")
    expect(visible(html)).toContain("Not announced yet")
    expect(visible(html)).not.toContain("Not on PitLane Travel yet")
    expect(visible(html)).not.toMatch(/being drawn|coming soon\./i)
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
    expect(html).toContain("data-race-venue-credit")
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
        "Photo: 42-BRT, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: Balaji, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
        "Photo: BarberVintageMotorsportsMuseum, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: Bill Abbott, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
        "Photo: BullDawg2021, CC BY 4.0 (cropped), via Wikimedia Commons",
        "Photo: Canmenwalker, CC BY 4.0 (cropped), via Wikimedia Commons",
        "Photo: Corey Coyle, CC BY 3.0 (cropped), via Wikimedia Commons",
        "Photo: Cullen Steber, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: Dillan Payne, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: Finetooth, CC BY-SA 3.0 (cropped), via Wikimedia Commons",
        "Photo: GRALISTAIR, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: Government of Catalonia, Generalitat de Catalunya legal notice, August 31, 2023, via Wikimedia Commons",
        "Photo: John O'Neill, CC BY-SA 3.0 (cropped), via Wikimedia Commons",
        "Photo: Jota Bemba Stratos, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: Lectrician2, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: Marine 69-71, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: Michael Barera, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: Moki8, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: NWSPhoenix, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: OrdinaryScarlett, CC0, via Wikimedia Commons",
        "Photo: Robert Yorde, CC0, via Wikimedia Commons",
        "Photo: Royal Broil, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
        "Photo: Royalbroil, CC BY-SA 2.5 (cropped), via Wikimedia Commons",
        "Photo: Stl66dmk, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: Susan M Dunn, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: Talladega87, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: Tedder, CC BY 3.0 (cropped), via Wikimedia Commons",
        "Photo: TheWxResearcher, CC0, via Wikimedia Commons",
        "Photo: Todd Fowler, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
        "Photo: United Autosports, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
        "Photo: Valder137, CC BY 2.0 (cropped), via Wikimedia Commons",
        "Photo: Vision360media, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: Wilnel José Verdú Guerrero, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
        "Photo: Zach Catanzareti Photo, CC BY 2.0 (cropped), via Wikimedia Commons",
        "Photo: elisfkc, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
        "Photo: formulanone, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
        "Photo: momentcaptured1, CC BY 2.0 (cropped), via Wikimedia Commons",
        "Photo: redlegsfan21, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
        "Photo: sachoben, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
        "Photo: w_lemay, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
        "Photo: 菅野崇, CC BY-SA 3.0 (cropped), via Wikimedia Commons"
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

describe("Batch C photographs", () => {
  /** Circuit slug, hero file stem, race pages, and the overview file stem, if any. */
  const venues: Array<[string, string, string[], string | null]> = [
    [
      "kansas-speedway",
      "kansas-speedway-front-stretch-2010",
      ["/races/indycar-at-kansas-speedway-2027-indycar-2027"],
      "kansas-speedway-aerial-2021"
    ],
    [
      "world-wide-technology-raceway-gateway",
      "gateway-indycar-salute-2021",
      ["/races/indy-at-world-wide-technology-raceway-2027-indycar-2027"],
      "gateway-spotter-tower-2014"
    ],
    [
      "portland-international-raceway",
      "portland-raceway-entrance-2009",
      ["/races/grand-prix-of-portland-2027-indycar-2027"],
      "portland-indycar-test-ferrucci-2018"
    ],
    [
      "milwaukee-mile",
      "milwaukee-mile-stands-and-track-2024",
      [
        "/races/milwaukee-mile-race-1-2027-indycar-2027",
        "/races/milwaukee-mile-race-2-2027-indycar-2027"
      ],
      "milwaukee-mile-state-fair-park-2023"
    ],
    [
      "weathertech-raceway-laguna-seca",
      "laguna-seca-corkscrew-from-above-2014",
      ["/races/grand-prix-of-monterey-2027-indycar-2027"],
      "laguna-seca-circuit-overview-2014"
    ]
  ]
  /** Caption and alt text, hero then overview, as cleared. */
  const copy: Record<string, string[]> = {
    "kansas-speedway": [
      "The front stretch at Kansas Speedway, 2010.",
      "The front stretch and grandstands at Kansas Speedway during the 2010 IndyCar weekend.",
      "Kansas Speedway from the air, 2021.",
      "Aerial view of Kansas Speedway, with the tri-oval, infield and grandstands (2021)."
    ],
    "world-wide-technology-raceway-gateway": [
      "The 2021 IndyCar race start at World Wide Technology Raceway.",
      "Fans in the grandstand at the start of the 2021 race at World Wide Technology Raceway, with cars on the track at sunset.",
      "A spotter tower and grandstand beside the oval at World Wide Technology Raceway, 2014.",
      "A spotter tower and grandstand beside the oval at World Wide Technology Raceway (2014)."
    ],
    "portland-international-raceway": [
      "The entrance to Portland International Raceway, 2009.",
      "The entrance of Portland International Raceway, with flags and a sign bridge over the road (2009).",
      "An IndyCar leaves pit lane during testing at Portland International Raceway (2018).",
      "Purple IndyCar leaving the pits at Portland International Raceway with grandstand fencing behind."
    ],
    "milwaukee-mile": [
      "Grandstands and the track at the Milwaukee Mile, 2024.",
      "Empty grandstand seats and the track at the Milwaukee Mile during race weekend (2024).",
      "The Milwaukee Mile and the State Fair grounds, 2023.",
      "The Milwaukee Mile infield apron and grandstand at Wisconsin State Fair Park, with fairground rides behind (2023)."
    ],
    "weathertech-raceway-laguna-seca": [
      "The Corkscrew at Laguna Seca, 2014.",
      "The Corkscrew at WeatherTech Raceway Laguna Seca seen from above, with golden hills beyond (2014).",
      "Laguna Seca from the hillside, 2014.",
      "WeatherTech Raceway Laguna Seca and a tower seen from the hillside (2014)."
    ]
  }
  const credits: Record<string, string[]> = {
    "kansas-speedway": [
      "Photo: Balaji, CC BY-SA 2.0 (cropped), via Wikimedia Commons",
      "Photo: Lectrician2, CC BY-SA 4.0 (cropped), via Wikimedia Commons"
    ],
    "world-wide-technology-raceway-gateway": [
      "Photo: Stl66dmk, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
      "Photo: Stl66dmk, CC BY-SA 4.0 (cropped), via Wikimedia Commons"
    ],
    "portland-international-raceway": [
      "Photo: Tedder, CC BY 3.0 (cropped), via Wikimedia Commons",
      "Photo: Talladega87, CC BY-SA 4.0 (cropped), via Wikimedia Commons"
    ],
    "milwaukee-mile": [
      "Photo: Michael Barera, CC BY-SA 4.0 (cropped), via Wikimedia Commons",
      "Photo: Michael Barera, CC BY-SA 4.0 (cropped), via Wikimedia Commons"
    ],
    "weathertech-raceway-laguna-seca": [
      "Photo: 菅野崇, CC BY-SA 3.0 (cropped), via Wikimedia Commons",
      "Photo: 菅野崇, CC BY-SA 3.0 (cropped), via Wikimedia Commons"
    ]
  }
  const publicFile = (file: string) =>
    existsSync(path.join(process.cwd(), "public", file.replace(/^\//, "")))
  /** Visible words, with a link inside a sentence leaving no gap. */
  const plain = (html: string) =>
    visible(html).replace(/\s+/g, " ").replace(/ ,/g, ",")

  it("gives every venue a hero with a phone crop, an overview and a getting-there photo", () => {
    for (const [slug, hero, , overview] of venues) {
      const set = INDYCAR_VENUE_PHOTOS[slug]!
      expect(set.hero?.src, slug).toBe(
        `/images/race-cards/${hero}-hero-1800.webp`
      )
      expect(set.hero?.srcSet, slug).toBe(
        `/images/race-cards/${hero}.webp 1600w, /images/race-cards/${hero}-hero-1800.webp 1800w`
      )
      expect(set.hero, slug).toMatchObject({ width: 1800, height: 1012 })
      expect(set["hero-mobile"]?.src, slug).toBe(
        `/images/race-cards/${hero}-mobile.webp`
      )
      expect(set["hero-mobile"], slug).toMatchObject({
        width: 960,
        height: 1200
      })
      expect(set["hero-mobile"]?.commonsUrl, slug).toBe(set.hero?.commonsUrl)
      expect(set["getting-there"], slug).toBeDefined()
      expect(set.overview?.src, slug).toBe(
        `/images/circuits/${slug}/${overview}-hero-1800.webp`
      )
      expect(set.overview?.srcSet, slug).toBe(
        `/images/circuits/${slug}/${overview}.webp 1600w, /images/circuits/${slug}/${overview}-hero-1800.webp 1800w`
      )
      expect(INDYCAR_OVERVIEW_MOBILE_SRC[slug]).toBe(
        `/images/circuits/${slug}/${overview}-mobile.webp`
      )
    }
  })

  it("uses the cleared caption, alt text and credit for each photograph", () => {
    for (const [slug, , , overview] of venues) {
      const photos = [
        INDYCAR_VENUE_PHOTOS[slug]!.hero!,
        ...(overview ? [INDYCAR_VENUE_PHOTOS[slug]!.overview!] : [])
      ]
      const [caption, alt, overviewCaption, overviewAlt] = copy[slug]
      expect(photos[0].caption).toBe(caption)
      expect(photos[0].alt).toBe(alt)
      expect(INDYCAR_VENUE_PHOTOS[slug]!["hero-mobile"]?.caption).toBe(caption)
      expect(INDYCAR_VENUE_PHOTOS[slug]!["hero-mobile"]?.alt).toBe(alt)
      if (overview) {
        expect(photos[1].caption).toBe(overviewCaption)
        expect(photos[1].alt).toBe(overviewAlt)
      }
      expect(photos.map(indyCarPhotoCreditLine)).toEqual(credits[slug])
      for (const photo of photos) {
        expect(photo.commonsUrl, slug).toMatch(
          /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/
        )
        expect(photo.licenceUrl, slug).toMatch(
          /^https:\/\/creativecommons\.org\/licenses\/by(-sa)?\/[\d.]+\/?$/
        )
      }
    }
  })

  it("shows the year in the caption of every photograph from 2021 or earlier", () => {
    const older: Record<string, string[]> = {
      "kansas-speedway": ["2010", "2021"],
      "world-wide-technology-raceway-gateway": ["2021", "2014"],
      "portland-international-raceway": ["2009", "2018"],
      "weathertech-raceway-laguna-seca": ["2014", "2014"]
    }
    for (const [slug, years] of Object.entries(older)) {
      const photos = [
        INDYCAR_VENUE_PHOTOS[slug]!.hero!,
        INDYCAR_VENUE_PHOTOS[slug]!.overview!
      ].filter(Boolean)
      expect(photos, slug).toHaveLength(years.length)
      photos.forEach((photo, index) =>
        expect(photo.caption, `${slug} ${index}`).toContain(years[index])
      )
    }
  })

  it("hosts every file here and lists each photograph with its race page and circuit block", () => {
    for (const [slug, , races, overview] of venues) {
      const set = INDYCAR_VENUE_PHOTOS[slug]!
      const files = [
        set.hero!.src,
        ...(set.hero!.srcSet?.split(", ").map(item => item.split(" ")[0]) ??
          []),
        set["hero-mobile"]!.src,
        ...(set.overview
          ? [
              set.overview.src,
              ...(set.overview.srcSet
                ?.split(", ")
                .map(item => item.split(" ")[0]) ?? [])
            ]
          : []),
        ...(INDYCAR_OVERVIEW_MOBILE_SRC[slug]
          ? [INDYCAR_OVERVIEW_MOBILE_SRC[slug]]
          : [])
      ]
      for (const file of files) expect(publicFile(file), file).toBe(true)
      const listed = IMAGE_CREDIT_PHOTOS.filter(photo =>
        [set.hero!.commonsUrl, set.overview?.commonsUrl]
          .filter(Boolean)
          .includes(photo.commonsUrl)
      )
      expect(listed, slug).toHaveLength(overview ? 2 : 1)
      for (const photo of listed) {
        const hrefs = photo.usedOn.map(use => use.href)
        expect(hrefs, slug).toContain(`/circuits/${slug}#indycar`)
        for (const race of races) expect(hrefs, slug).toContain(race)
        expect(
          photo.usedOn.find(use => use.href === `/circuits/${slug}#indycar`)
            ?.name
        ).toBe(`IndyCar at ${getBuiltIndyCarVenue(slug)!.name}`)
      }
    }
  })

  it("shows the photographs and their credits on the race pages", () => {
    for (const [slug, , , overview] of venues) {
      const venue = getBuiltIndyCarVenue(slug)!
      const set = INDYCAR_VENUE_PHOTOS[slug]!
      const html = page(venue)
      const travel = html.slice(
        html.indexOf('id="travel"'),
        html.indexOf('id="tips"')
      )
      expect(travel, slug).toContain(`src="${set["getting-there"]!.src}"`)
      expect(travel, slug).toContain("data-indycar-photo=")
      const sit = html.slice(
        html.indexOf('id="seats"'),
        html.indexOf('id="weekend"')
      )
      const seated = set["where-to-sit"] ?? set.overview!
      expect(sit, slug).toContain(`src="${seated.src}"`)
      expect(sit, slug).toContain(`srcSet="${seated.srcSet}"`)
      expect(sit, slug).toContain(
        `srcSet="${
          set["where-to-sit"]
            ? INDYCAR_WHERE_TO_SIT_MOBILE_SRC[slug]
            : INDYCAR_OVERVIEW_MOBILE_SRC[slug]
        }"`
      )
      expect(sit, slug).toContain("data-indycar-photo=")
      const text = plain(sit)
      expect(text, slug).toContain(seated.caption)
      expect(text, slug).toContain(indyCarPhotoCreditLine(seated))
      const credits = plain(html.slice(html.indexOf('data-indycar-credits=""')))
      expect(credits, slug).toContain(indyCarPhotoCreditLine(set.hero!))
      if (overview) {
        expect(credits, slug).toContain(indyCarPhotoCreditLine(set.overview!))
      }
      const circuit = renderToStaticMarkup(
        createElement(IndyCarCircuitBlock, { venue })
      )
      expect(circuit.match(/data-indycar-photo=/g)?.length ?? 0, slug).toBe(3)
    }
  })

  it("puts each hero and its phone crop on the race page hero, with its credit", () => {
    /** The circuit as the stored race row names it. */
    const stored: Record<string, string> = {
      "world-wide-technology-raceway-gateway":
        "World Wide Technology Raceway (Gateway)"
    }
    for (const [slug, hero] of venues) {
      const venue = getBuiltIndyCarVenue(slug)!
      const race = {
        id: slug,
        name: venue.eventName,
        slug: "fixture",
        date: "2027-06-13T16:00:00.000Z",
        season: 2027,
        round: 9,
        country: "United States",
        status: "upcoming",
        series: { short_name: "IndyCar", slug: "indycar", name: "IndyCar" },
        circuit: { name: stored[slug] ?? venue.name }
      } as unknown as RaceWithDetails
      const model = indyCarHeroModel(race)
      expect(model?.photo?.src, slug).toBe(
        `/images/race-cards/${hero}-hero-1800.webp`
      )
      expect(model?.mobilePhoto?.src, slug).toBe(
        `/images/race-cards/${hero}-mobile.webp`
      )
      const html = renderToStaticMarkup(
        createElement(RaceHero, {
          race,
          onTabChange: () => undefined,
          ticketListings: "listed",
          venue: model
        })
      )
      expect(html, slug).toContain(`${hero}-hero-1800.webp`)
      expect(html, slug).toContain(`${hero}-mobile.webp`)
      expect(visible(html), slug).toContain(
        INDYCAR_VENUE_PHOTOS[slug]!.hero!.caption
      )
      expect(html, slug).toContain("data-race-venue-credit")
      expect(html, slug).not.toContain("data-race-hero-fallback")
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

describe("venue race page tickets", () => {
  const html = renderToStaticMarkup(
    createElement(IndyCarRaceTemplate, {
      venue: IMS,
      raceName: "111th Running of the Indianapolis 500",
      raceSlug: INDY_SLUG,
      raceDate: "2027-05-30T16:00:00.000Z"
    })
  )
  const closed = renderToStaticMarkup(
    createElement(IndyCarRaceTemplate, {
      venue: IMS,
      raceSlug: INDY_SLUG,
      raceDate: "2027-05-30T16:00:00.000Z",
      closed: true
    })
  )

  it("has one red buy button, watched by the nav, with its disclosure beside it", () => {
    expect(html.match(/rg-btn-cta/g)).toHaveLength(1)
    expect(html).toContain('data-race-buy="tickets"')
    expect(visible(html)).toContain(
      "Opens indianapolismotorspeedway.com. Official seller."
    )
  })

  it("always renders the gift block with six cells", () => {
    expect(html).toContain("Buying as a gift")
    expect(html.match(/data-gift-cell=/g)).toHaveLength(6)
    expect(visible(html)).toContain("Not published yet. Check")
    expect(closed).toContain("Buying as a gift")
  })

  it("has no buy button once the race is closed", () => {
    expect(closed).not.toContain("rg-btn-cta")
    expect(closed).not.toContain("data-race-buy")
  })
})
