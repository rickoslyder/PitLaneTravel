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
import { INDYCAR_VENUE_PHOTOS } from "@/data/indycar-venue-photos"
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
 * The second batch of venue guides on the race page and hero templates:
 * no photograph or map yet, so every one of them holds its place.
 */

const BATCH_B = [
  { slug: "indianapolis-motor-speedway-road-course", round: 7, views: false },
  { slug: "streets-of-detroit", round: 9, views: true },
  { slug: "road-america", round: 11, views: true },
  { slug: "mid-ohio-sports-car-course", round: 12, views: true },
  { slug: "streets-of-markham", round: 15, views: false }
] as const

const render = (element: ReactElement) => renderToStaticMarkup(element)
const page = (venue: IndyCarVenue) =>
  render(createElement(IndyCarRaceTemplate, { venue }))
const visible = (html: string) =>
  html
    .replace(/<svg[\s\S]*?<\/svg>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")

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

describe.each([...BATCH_B])(
  "$slug on the templates",
  ({ slug, round, views }) => {
    const venue = getBuiltIndyCarVenue(slug)!
    const template = venue.template!
    const html = page(venue)
    const text = visible(html)
    const street = circuitTypeForSlug(slug) === "street"

    it("is found for its stored circuit name", () => {
      expect(venue.status).toBe("built")
      expect(template).not.toBeNull()
    })

    it("shows eight tiles and holds the place of every missing photo and map", () => {
      expect(html.match(/data-tile-state=/g)).toHaveLength(8)
      expect(
        html.match(/data-indycar-slot="map"/g)?.length
      ).toBeGreaterThanOrEqual(2)
      expect(
        html.match(/data-indycar-slot="photo"/g)?.length
      ).toBeGreaterThanOrEqual(2)
      expect(html).not.toContain("<img")
      expect(INDYCAR_VENUE_PHOTOS[slug]).toBeUndefined()
      expect(template.tiles.filter(tile => !tile.value).length).toBeGreaterThan(
        0
      )
      expect(text).toContain(INDYCAR_MISSING_VALUE)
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
      for (const source of [
        html,
        render(createElement(IndyCarCircuitBlock, { venue }))
      ]) {
        expect(source).not.toMatch(/\/go\/|\/api\/redirect\//)
        expect(source).not.toContain("<img")
        for (const { label, pattern } of FORBIDDEN_PUBLIC_COPY) {
          expect(visible(source), label).not.toMatch(pattern)
        }
      }
    })

    it("gives the race page hero its title, chips and circuit type, with no photo", () => {
      const hero = indyCarHeroModel(raceRow(venue, round))
      expect(hero).toMatchObject({
        title: venue.racePage!.title,
        eyebrow: `IndyCar · Round ${round} of 18`,
        lead: venue.racePage!.statusText,
        dateText: template.heroDateText,
        placeText: template.placeText,
        circuitType: circuitTypeForSlug(slug),
        photo: null,
        mobilePhoto: null
      })
      expect(hero?.photo ?? null).toBeNull()
      const heroHtml = render(
        createElement(RaceHero, {
          race: raceRow(venue, round),
          onTabChange: () => undefined,
          ticketListings: "listed",
          venue: hero
        })
      )
      expect(heroHtml.match(/<h1/g)).toHaveLength(1)
      expect(heroHtml).toContain("data-race-hero-fallback")
      expect(visible(heroHtml)).toContain(
        CIRCUIT_TYPE_LABELS[circuitTypeForSlug(slug)!]
      )
      expect(heroHtml).not.toMatch(/\.webp|\.jpg/)
    })
  }
)
