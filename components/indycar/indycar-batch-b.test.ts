import { createElement, type ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { RaceHero } from "@/components/races/hero/RaceHero"
import { getBuiltIndyCarVenue } from "@/content/indycar-venues"
import type { IndyCarVenue } from "@/content/indycar-venues/types"
import {
  CIRCUIT_TYPE_LABELS,
  circuitTypeForSlug
} from "@/data/indycar-circuit-types"
import {
  INDYCAR_OVERVIEW_MOBILE_SRC,
  INDYCAR_VENUE_PHOTOS,
  INDYCAR_WHERE_TO_SIT_MOBILE_SRC,
  indyCarPhotoCreditLine,
  type IndyCarPhotoImage
} from "@/data/indycar-venue-photos"
import { FORBIDDEN_PUBLIC_COPY } from "@/lib/public-content-hygiene"
import type { RaceWithDetails } from "@/types/race"
import { INDYCAR_MISSING_VALUE } from "./indycar-fact-tile"
import { STREET_CIRCUIT_NOTE } from "./indycar-getting-there"
import { indyCarHeroModel } from "./indycar-hero-model"
import { IndyCarCircuitBlock } from "./indycar-circuit-block"
import { IndyCarRaceTemplate } from "./indycar-race-summary"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

/**
 * The second batch of venue guides on the race page and hero templates. A
 * cleared photograph fills its slot; every other slot holds its place.
 */

const BATCH_B = [
  {
    slug: "indianapolis-motor-speedway-road-course",
    round: 7,
    views: false,
    overview: true,
    hero: "ims-road-course-turn-1-start-2026",
    overviewSrc: "/images/circuits/indianapolis-motor-speedway-road-course"
  },
  {
    slug: "streets-of-detroit",
    round: 9,
    views: true,
    overview: true,
    hero: "detroit-skyline-riverwalk-2026",
    overviewSrc: "/images/circuits/streets-of-detroit"
  },
  {
    slug: "road-america",
    round: 11,
    views: true,
    overview: true,
    hero: "road-america-hill-autumn-2007",
    overviewSrc: "/images/circuits/road-america"
  },
  {
    slug: "mid-ohio-sports-car-course",
    round: 12,
    views: true,
    overview: true,
    hero: "mid-ohio-tower-and-course-2012",
    overviewSrc: "/images/circuits/mid-ohio-sports-car-course"
  },
  {
    slug: "streets-of-markham",
    round: 15,
    views: false,
    overview: true,
    hero: "markham-downtown-aerial-2025",
    overviewSrc: "/images/circuits/streets-of-markham"
  }
] as const

const render = (element: ReactElement) => renderToStaticMarkup(element)
const page = (venue: IndyCarVenue) =>
  render(createElement(IndyCarRaceTemplate, { venue }))
const block = (venue: IndyCarVenue) =>
  render(createElement(IndyCarCircuitBlock, { venue }))
const visible = (html: string) =>
  html
    .replace(/<svg[\s\S]*?<\/svg>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&")
/** The words only, so a credit made of links reads as one line. */
const words = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&")

const raceRow = (venue: IndyCarVenue, round: number) =>
  ({
    id: venue.slug,
    name: venue.eventName,
    slug: venue.slug,
    date: `${venue.raceDays![0]}T16:00:00.000Z`,
    season: 2027,
    round,
    country: "United States",
    status: "upcoming",
    series: { short_name: "IndyCar", slug: "indycar", name: "IndyCar" },
    circuit: { name: venue.name, location: venue.name }
  }) as unknown as RaceWithDetails

/** Every file an `<img>` or `<source>` points at. */
function imageSources(html: string): string[] {
  return [...html.matchAll(/(?:src|srcSet)="([^"]+)"/g)].flatMap(match =>
    match[1]
      .split(",")
      .map(part => part.trim().split(/\s+/)[0])
      .filter(src => src.startsWith("/images/"))
  )
}

describe.each([...BATCH_B])(
  "$slug on the templates",
  ({ slug, round, views, hero }) => {
    const venue = getBuiltIndyCarVenue(slug)!
    const template = venue.template!
    const html = page(venue)
    const text = visible(html)
    const street = circuitTypeForSlug(slug) === "street"
    const photos = INDYCAR_VENUE_PHOTOS[slug]
    const heroPhoto = photos?.hero
    const overviewPhoto = photos?.overview

    it("is found for its stored circuit name", () => {
      expect(venue.status).toBe("built")
      expect(template).not.toBeNull()
    })

    it("shows eight tiles and fills the place of every missing map", () => {
      expect(html.match(/data-tile-state=/g)).toHaveLength(8)
      // No coordinates are passed here, so getting there draws the venue too.
      expect(html.match(/data-indycar-art=/g)?.length).toBeGreaterThanOrEqual(2)
      expect(html).not.toContain("data-indycar-slot")
      expect(text).not.toMatch(/being drawn|photo coming soon/i)
      expect(photos?.["getting-there"]).toBeDefined()
      expect(template.tiles.filter(tile => !tile.value).length).toBeGreaterThan(
        0
      )
      expect(text).toContain(INDYCAR_MISSING_VALUE)
    })

    it("shows only the cleared photographs, each with its caption and credit", () => {
      const set = INDYCAR_VENUE_PHOTOS[slug]!
      expect(set.hero).toBeDefined()
      expect(set["hero-mobile"]).toBeDefined()
      expect(set.overview).toBeDefined()
      expect(set["getting-there"]).toBeDefined()
      expect(set["hero-mobile"]?.commonsUrl).toBe(set.hero!.commonsUrl)
      expect(set["hero-mobile"]?.caption).toBe(set.hero!.caption)

      const seated = set["where-to-sit"]
      const primary = seated ?? overviewPhoto!
      const shown: IndyCarPhotoImage[] = [primary, set["getting-there"]!]
      // Track outlines are drawings, not photographs.
      const images = (html.match(/<img[^>]*>/g) ?? []).filter(
        image => !image.includes("data-track-map-src")
      )
      expect(images).toHaveLength(shown.length)
      for (const photo of shown) {
        expect(html).toContain(`alt="${photo.alt}"`)
        expect(text).toContain(photo.caption)
        expect(words(html)).toContain(indyCarPhotoCreditLine(photo))
      }
      expect(imageSources(html)).toContain(primary.src)
      expect(imageSources(html)).toContain(
        seated
          ? INDYCAR_WHERE_TO_SIT_MOBILE_SRC[slug]
          : INDYCAR_OVERVIEW_MOBILE_SRC[slug]
      )
      expect(imageSources(html)).toContain(
        primary.srcSet!.split(",")[0].trim().split(" ")[0]
      )
      // Hosted here: nothing loads from another site.
      expect(html).not.toMatch(/src="https?:/)
    })

    it("prices in its own currency, or says why there is no price", () => {
      expect(html).toContain("data-indycar-price-cards")
      if (template.race.currency === "CAD") {
        expect(text).toContain("No price yet")
        expect(text).not.toContain("US$")
      } else {
        expect(text).toContain("US$")
        expect(text).not.toContain("C$")
        expect(text).not.toContain("No price yet")
      }
    })

    it("says roads close only at a street circuit", () => {
      if (street) {
        expect(html).toContain("data-indycar-street-note")
        expect(text).toContain(STREET_CIRCUIT_NOTE)
      } else {
        expect(html).not.toContain("data-indycar-street-note")
      }
    })

    it("marks the schedule provisional only while it can still change", () => {
      expect(text.includes("Provisional schedule")).toBe(
        template.race.scheduleProvisional
      )
    })

    it("offers views to pick only where the copy names them, and never a stand", () => {
      expect(html).not.toContain("data-stand-zone")
      expect(html).not.toContain("data-indycar-price-steps")
      if (views) {
        expect(template.seating?.pick).toBe("view")
        expect(html).toContain('aria-label="Views"')
        expect(html.match(/aria-pressed="false"/g)).toHaveLength(
          template.seating!.zones.length
        )
      } else {
        expect(template.seating).toBeNull()
        expect(html).not.toContain("data-indycar-seating")
      }
    })

    it("lists its airports and places to stay, and a travel card per way in", () => {
      for (const airport of template.airports) {
        expect(text).toContain(`(${airport.code})`)
      }
      if (template.airports.length > 0)
        expect(html).toContain("data-indycar-airports")
      if (template.stayAreas.length > 0)
        expect(html).toContain("data-indycar-stays")
      for (const mode of template.travelModes) {
        expect(text, mode.title).toContain(mode.title)
      }
    })

    it("carries no redirect link and no internal wording", () => {
      for (const source of [html, block(venue)]) {
        expect(source).not.toMatch(/\/go\/|\/api\/redirect\//)
        for (const { label, pattern } of FORBIDDEN_PUBLIC_COPY) {
          expect(visible(source), label).not.toMatch(pattern)
        }
      }
    })

    it("adds its cleared photographs to the circuit block", () => {
      const circuit = block(venue)
      const shown = [
        heroPhoto!,
        overviewPhoto!,
        INDYCAR_VENUE_PHOTOS[slug]!["getting-there"]!
      ]
      expect(circuit.match(/data-indycar-photo=/g)?.length ?? 0).toBe(
        shown.length
      )
      for (const photo of shown) {
        expect(circuit).toContain(`alt="${photo.alt}"`)
        expect(words(circuit)).toContain(indyCarPhotoCreditLine(photo))
      }
      expect(circuit).not.toContain("data-indycar-art")
      expect(circuit).not.toMatch(/src="https?:/)
    })

    it("gives the race page hero its title, chips, circuit type and cleared photograph", () => {
      const model = indyCarHeroModel(raceRow(venue, round))
      expect(model).toMatchObject({
        title: venue.racePage!.title,
        eyebrow: `IndyCar · Round ${round} of 18`,
        lead: venue.racePage!.statusText,
        dateText: template.heroDateText,
        placeText: template.placeText,
        circuitType: circuitTypeForSlug(slug),
        photo: heroPhoto,
        mobilePhoto: INDYCAR_VENUE_PHOTOS[slug]!["hero-mobile"]
      })
      const heroHtml = render(
        createElement(RaceHero, {
          race: raceRow(venue, round),
          onTabChange: () => undefined,
          ticketListings: "listed",
          venue: model
        })
      )
      expect(heroHtml.match(/<h1/g)).toHaveLength(1)
      expect(heroHtml).toContain("data-race-credit-top")
      // The credit is one open, linked line: no pill to tap first.
      expect(words(heroHtml)).toContain(indyCarPhotoCreditLine(heroPhoto!))
      expect(heroHtml).not.toContain("Show photograph credit")
      expect(heroHtml).toContain("data-race-hero-caption")
      expect(heroHtml).not.toContain("data-race-hero-fallback")
      expect(visible(heroHtml)).toContain(
        CIRCUIT_TYPE_LABELS[circuitTypeForSlug(slug)!]
      )
      expect(visible(heroHtml)).toContain(heroPhoto!.caption)
      const sources = imageSources(heroHtml)
      expect(sources).toContain(`/images/race-cards/${hero}-1800.webp`)
      expect(sources).toContain(`/images/race-cards/${hero}-mobile.webp`)
      // Hosted here, never loaded from another site.
      expect(heroHtml).not.toMatch(/src="https?:/)
      for (const src of sources) expect(src).toMatch(/^\/images\/.+\.webp$/)
    })
  }
)
