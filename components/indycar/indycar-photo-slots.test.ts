import { createElement, type ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { RaceHero } from "@/components/races/hero/RaceHero"
import { INDYCAR_VENUES } from "@/content/indycar-venues"
import type { IndyCarVenue } from "@/content/indycar-venues/types"
import { INDYCAR_VENUE_PHOTOS } from "@/data/indycar-venue-photos"
import type { RaceWithDetails } from "@/types/race"
import { IndyCarCircuitBlock } from "./indycar-circuit-block"
import { indyCarHeroModel } from "./indycar-hero-model"
import { IndyCarRaceTemplate } from "./indycar-race-summary"
import { FIXTURE_VENUE } from "./indycar-venue.test-data"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

/**
 * Every photo place on an IndyCar page holds a photograph, or the venue's
 * outline or series card, whichever of the others the venue has.
 */

const PHOTO = "data-indycar-photo="
const STAND_IN = "data-indycar-art="
const PLACES = ["hero", "overview", "getting-there"] as const

/** Circuits whose stored name differs from the guide's venue name. */
const STORED_NAMES: Record<string, string> = {
  "world-wide-technology-raceway-gateway":
    "World Wide Technology Raceway (Gateway)"
}

const built = INDYCAR_VENUES.filter(venue => venue.status === "built")
const render = (element: ReactElement) => renderToStaticMarkup(element)
const count = (html: string, marker: string) => html.split(marker).length - 1
const block = (venue: IndyCarVenue) =>
  render(createElement(IndyCarCircuitBlock, { venue }))

/** One photo place of the circuit block, up to the end of its wrapper. */
function place(html: string, name: (typeof PLACES)[number]): string {
  expect(count(html, `data-indycar-place="${name}"`), name).toBe(1)
  const from = html.indexOf(`data-indycar-place="${name}"`)
  const end = name === "getting-there" ? "<section" : "</li>"
  return html.slice(from, html.indexOf(end, from))
}

const between = (html: string, from: string, to: string) =>
  html.slice(html.indexOf(`id="${from}"`), html.indexOf(`id="${to}"`))

const raceRow = (venue: IndyCarVenue) =>
  ({
    id: venue.slug,
    name: venue.eventName,
    slug: venue.slug,
    date: "2027-05-30T16:00:00.000Z",
    season: 2027,
    status: "upcoming",
    series: { short_name: "IndyCar", slug: "indycar", name: "IndyCar" },
    circuit: { name: STORED_NAMES[venue.slug] ?? venue.name }
  }) as unknown as RaceWithDetails

describe.each(built.map(venue => [venue.slug, venue] as const))(
  "photo places for %s",
  (slug, venue) => {
    const set = INDYCAR_VENUE_PHOTOS[slug]

    it("fills each place on the circuit block", () => {
      const html = block(venue)
      for (const name of PLACES) {
        const held = place(html, name)
        expect(count(held, PHOTO), name).toBe(set?.[name] ? 1 : 0)
        expect(count(held, STAND_IN), name).toBe(set?.[name] ? 0 : 1)
        if (set?.[name]) expect(held, name).toContain(`src="${set[name].src}"`)
      }
    })

    it("shows each circuit block photograph once", () => {
      const html = block(venue)
      for (const name of PLACES) {
        const photo = set?.[name]
        if (photo) expect(count(html, ` src="${photo.src}"`), name).toBe(1)
      }
    })

    it("fills each place on the race page", () => {
      const model = indyCarHeroModel(raceRow(venue))
      expect(model).not.toBeNull()
      const hero = render(
        createElement(RaceHero, {
          race: raceRow(venue),
          onTabChange: () => undefined,
          ticketListings: "listed",
          venue: model
        })
      )
      if (set?.hero) expect(hero).toContain(`src="${set.hero.src}"`)
      expect(hero).not.toMatch(/photo coming soon/i)

      const html = render(createElement(IndyCarRaceTemplate, { venue }))
      const places = {
        overview: between(
          html,
          "indycar-race-where-to-sit",
          "indycar-race-getting-there"
        ),
        "getting-there": between(
          html,
          "indycar-race-getting-there",
          "indycar-race-weekend"
        )
      }
      for (const [name, held] of Object.entries(places)) {
        const photo = set?.[name as keyof typeof places]
        expect(count(held, PHOTO), name).toBe(photo ? 1 : 0)
        if (!photo) expect(held, name).toContain(STAND_IN)
      }
      expect(html).not.toMatch(/photo coming soon|permission to publish/i)
    })
  }
)

describe("a built venue with no photograph", () => {
  it("fills all three places on the circuit block", () => {
    const html = block(FIXTURE_VENUE)
    for (const name of PLACES) {
      expect(count(place(html, name), STAND_IN), name).toBe(1)
    }
    expect(html).not.toContain(PHOTO)
  })
})
