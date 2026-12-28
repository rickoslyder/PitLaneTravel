import { usReaderMarkup } from "@/lib/units/reader-markup"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { INDYCAR_VENUES } from "@/content/indycar-venues"
import type { IndyCarVenue } from "@/content/indycar-venues/types"
import { INDYCAR_VENUE_MAPS } from "@/data/indycar-venue-maps"
import { indyCarRoadDistance } from "./indycar-format"
import {
  IndyCarGettingThere,
  type IndyCarCoordinates
} from "./indycar-getting-there"
import { FIXTURE_VENUE } from "./indycar-venue.test-data"

const built = INDYCAR_VENUES.filter(venue => venue.status === "built")
const INDIANAPOLIS: IndyCarCoordinates = {
  latitude: 39.7684,
  longitude: -86.413
}
const EMPTY_CAPTION = /<figcaption[^>]*><\/figcaption>/

const render = (
  venue: IndyCarVenue,
  coordinates: IndyCarCoordinates | null = null
) =>
  usReaderMarkup(
    renderToStaticMarkup(
      createElement(IndyCarGettingThere, {
        venue,
        circuitType: null,
        coordinates
      })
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

function stringsOf(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value)
  else if (Array.isArray(value)) value.forEach(item => stringsOf(item, out))
  else if (value && typeof value === "object") {
    Object.values(value).forEach(item => stringsOf(item, out))
  }
  return out
}

function listMarkup(html: string, attribute: string): string {
  const start = html.indexOf(`data-indycar-${attribute}=""`)
  expect(start, attribute).toBeGreaterThan(-1)
  return html.slice(start, html.indexOf("</ul>", start))
}

const airportCodes = (markup: string) =>
  [...markup.matchAll(/\(([A-Z]{3})\)/g)].map(match => match[1])
const areaNames = (markup: string) =>
  [...markup.matchAll(/class="font-semibold">([^<]+)<\/span>/g)].map(match =>
    match[1].replace(/&amp;/g, "&")
  )

const mapFigure = (html: string) => {
  const end = html.indexOf("</figure>")
  return html.slice(html.indexOf("<figure"), end + "</figure>".length)
}

describe("airports and places to stay on the race page", () => {
  it("give every built venue both cards", () => {
    expect(built).toHaveLength(17)
    for (const venue of built) {
      const html = render(venue)
      expect(html, venue.slug).toContain('data-indycar-airports=""')
      expect(html, venue.slug).toContain('data-indycar-stays=""')
    }
  })

  it.each([
    [
      "phoenix-raceway",
      ["PHX", "AZA"],
      ["On site", "Avondale and Goodyear", "Downtown Phoenix"]
    ],
    [
      "streets-of-arlington",
      ["DFW", "DAL"],
      ["Entertainment District", "Elsewhere in the region"]
    ],
    [
      "barber-motorsports-park",
      ["BHM", "ATL"],
      ["Leeds", "Greater Birmingham"]
    ],
    [
      "kansas-speedway",
      ["MCI"],
      [
        "Village West and Legends (Kansas City, KS)",
        "Downtown Kansas City, Kansas",
        "Downtown Kansas City, Missouri (Power & Light)"
      ]
    ],
    [
      "indianapolis-motor-speedway-road-course",
      ["IND", "ORD"],
      ["Town of Speedway", "Downtown Indianapolis", "Near the airport"]
    ]
  ] as const)(
    "%s lists its airports and areas in order",
    (slug, codes, areas) => {
      const venue = built.find(item => item.slug === slug)!
      const html = render(venue)
      expect(airportCodes(listMarkup(html, "airports"))).toEqual(codes)
      expect(areaNames(listMarkup(html, "stays"))).toEqual(areas)
    }
  )

  it("say on each card what the venue's own guide says", () => {
    for (const venue of built) {
      const { airports, stayAreas } = venue.template!
      const text = visible(render(venue))
      const guide = JSON.stringify(venue.circuitGuide).toLowerCase()
      const whereToStay = stringsOf(venue.circuitGuide!.whereToStay)
        .join("\n")
        .toLowerCase()

      for (const airport of airports) {
        const label = `${venue.slug}: ${airport.code}`
        expect(text, label).toContain(`(${airport.code})`)
        expect(
          guide.includes(`(${airport.code.toLowerCase()})`) ||
            guide.includes(airport.name.toLowerCase()),
          label
        ).toBe(true)
        if (airport.distanceKm !== null) {
          expect(text, label).toContain(indyCarRoadDistance(airport.distanceKm))
        }
        for (const note of airport.notes) {
          expect(text, label).toContain(note)
        }
      }

      for (const area of stayAreas) {
        const label = `${venue.slug}: ${area.name}`
        expect(whereToStay, label).toContain(area.name.toLowerCase())
        if (area.distanceKm !== null) {
          expect(text, label).toContain(
            `: ${indyCarRoadDistance(area.distanceKm)}`
          )
        }
        if (area.note) expect(text, label).toContain(area.note)
      }
    }
  })
})

describe("the caption under the map", () => {
  const hasKeyOrMap = (venue: IndyCarVenue) =>
    Boolean(INDYCAR_VENUE_MAPS[venue.slug]) || venue.template!.mapKey.length > 0
  const keyed = built.filter(hasKeyOrMap)
  const bare = built.filter(venue => !hasKeyOrMap(venue))

  it("is left out where the venue has no key and no drawn map", () => {
    expect(bare.length).toBeGreaterThan(0)
    for (const venue of [...bare, FIXTURE_VENUE]) {
      for (const coordinates of [null, INDIANAPOLIS]) {
        const figure = mapFigure(render(venue, coordinates))
        expect(figure, venue.slug).toMatch(/^<figure[\s\S]+<\/figure>$/)
        expect(figure, venue.slug).not.toContain("<figcaption")
      }
    }
  })

  it("is never empty", () => {
    for (const venue of [...built, FIXTURE_VENUE]) {
      for (const coordinates of [null, INDIANAPOLIS]) {
        expect(render(venue, coordinates), venue.slug).not.toMatch(
          EMPTY_CAPTION
        )
      }
    }
  })

  it("still holds the key, or the map credit, where the venue has one", () => {
    expect(keyed.length).toBeGreaterThan(0)
    for (const venue of keyed) {
      const caption = mapFigure(render(venue)).match(
        /<figcaption[^>]*>([\s\S]*?)<\/figcaption>/
      )?.[1]
      expect(caption, venue.slug).toBeTruthy()
      if (INDYCAR_VENUE_MAPS[venue.slug]) {
        expect(caption, venue.slug).toContain('data-map-credit="openstreetmap"')
      }
      for (const pin of venue.template!.mapKey) {
        expect(visible(caption!), `${venue.slug}: ${pin.title}`).toContain(
          pin.title
        )
      }
    }
  })
})
