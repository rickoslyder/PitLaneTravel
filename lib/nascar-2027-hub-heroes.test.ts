import { existsSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import { CircuitHubView } from "@/components/circuits/circuit-hub-view"
import { buildCircuitHub } from "@/lib/circuit-hub-data"
import type { HubCircuit } from "@/lib/circuit-hubs"
import { IMAGE_CREDIT_PHOTOS, photographFileKey } from "@/lib/image-credits"
import {
  EXISTING_NASCAR_CIRCUITS,
  loadNascar2027Calendar
} from "@/lib/nascar-2027-calendar"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() })
}))

/**
 * No hub for a venue new to the site opens bare: its hero is a photograph
 * with its author, licence and source on record, or a map that credits
 * OpenStreetMap on the page.
 */

const STAMP = new Date("2026-01-01T00:00:00.000Z")
const NEW_VENUES = Object.entries(loadNascar2027Calendar().venues).filter(
  ([slug]) => !(EXISTING_NASCAR_CIRCUITS as readonly string[]).includes(slug)
)

function hubFor(name: string) {
  const circuit: HubCircuit = {
    id: "circuit-1",
    name,
    location: "Example City",
    country: "United States",
    latitude: "40.0000000",
    longitude: "-90.0000000",
    imageUrl: null,
    trackMapUrl: null,
    timezoneId: "America/New_York",
    timezoneName: null,
    openf1Key: null,
    openf1ShortName: null,
    websiteUrl: null,
    createdAt: STAMP,
    updatedAt: STAMP,
    series: [{ slug: "nascar", name: "NASCAR Cup Series", sortOrder: 5 }]
  }
  return buildCircuitHub({
    circuit,
    races: [],
    grandstands: [],
    locations: [],
    transport: [],
    now: new Date("2026-12-27T12:00:00.000Z")
  })
}

/** The hero card's markup, up to the first section after it. */
function heroMarkup(html: string): string {
  const start = html.indexOf('class="ch-hero-card"')
  expect(start).toBeGreaterThan(-1)
  return html.slice(start, html.indexOf('id="key-facts"', start))
}

describe("2027 NASCAR circuit hub heroes", () => {
  it("covers the 21 venues new to the site", () => {
    expect(NEW_VENUES).toHaveLength(21)
  })

  it.each(NEW_VENUES)(
    "opens %s with a credited photograph or a credited map",
    (slug, venue) => {
      const hub = hubFor(venue.name)
      expect(hub.slug).toBe(slug)
      const html = renderToStaticMarkup(createElement(CircuitHubView, { hub }))
      const hero = heroMarkup(html)
      expect(html).not.toContain("have a photo of this circuit yet")

      const image = hub.hero.image
      if (image?.kind !== "licensed") {
        expect(hero).toContain('data-map-credit="openstreetmap"')
        return
      }
      expect(image.author).not.toBe("")
      expect(image.licence).toMatch(
        /^(CC BY(-SA)? [234]\.0|CC0|Public domain)$/
      )
      expect(image.licenceUrl).toMatch(/^https:\/\//)
      expect(image.sourcePageUrl).toMatch(
        /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/
      )
      const files = [
        image.src,
        ...image.srcSet.split(",").map(part => part.trim().split(/\s+/)[0])
      ]
      for (const file of files) {
        expect(file).toContain(`/${slug}/`)
        expect(existsSync(path.join(process.cwd(), "public", file)), file).toBe(
          true
        )
      }
      // The photograph is in the hero, with its credit behind the button.
      expect(hero).toContain(`src="${image.src}"`)
      expect(hero).toContain("data-photo-attribution")
      expect(hero).toContain('aria-label="Photo credit"')
      expect(hero).toContain(image.licence)
      // And it is listed on the image credits page.
      const key = photographFileKey(image.sourcePageUrl)
      expect(
        IMAGE_CREDIT_PHOTOS.some(
          photo => photographFileKey(photo.commonsUrl) === key
        )
      ).toBe(true)
    }
  )

  it("draws nothing for an image slot with no file", () => {
    for (const [, venue] of NEW_VENUES) {
      const hub = hubFor(venue.name)
      const slots = hub.travel?.imageSlots ?? []
      expect(slots.map(slot => slot.src)).toEqual([null, null, null, null])
      const html = renderToStaticMarkup(createElement(CircuitHubView, { hub }))
      // The hero is the only picture, and no section keeps a column for one.
      expect(html.match(/<img\b/g) ?? []).toHaveLength(1)
      expect(html).not.toMatch(/class="ch-split" data-media/)
    }
  })
})
