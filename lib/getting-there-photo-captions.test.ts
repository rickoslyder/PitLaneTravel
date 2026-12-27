import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { CircuitTravelSections } from "@/components/circuits/circuit-travel-sections"
import { RaceInfoTab } from "@/components/races/tabs/RaceInfoTab"
import { CIRCUIT_PHOTOS, findCircuitPhoto } from "@/data/circuit-photos"
import type { CircuitHub } from "@/lib/circuit-hub-data"
import type { RaceWithDetails } from "@/types/race"

const CAPTIONS = [
  ["chang-international-circuit", "Buriram Airport terminal at dusk, 2020."],
  ["lusail-international-circuit", "A Doha Metro Red Line train, 2024."]
] as const

describe("getting-there photograph captions", () => {
  it.each(CAPTIONS)("shows the %s caption above its credit", (slug, text) => {
    const photo = findCircuitPhoto(slug, "photo-getting-there")!
    expect(photo.caption).toBe(text)
    const hub = {
      travel: {
        keyFacts: {
          nearestAirports: [],
          transitOptions: [],
          stayAreas: []
        },
        imageSlots: [],
        sections: [{ id: "getting-there", cards: [] }]
      },
      gettingTherePhoto: { ...photo, src: "/photo.webp", alt: "Photo" },
      overviewPhoto: null,
      leaving: null
    } as unknown as CircuitHub
    const html = renderToStaticMarkup(
      createElement(CircuitTravelSections, { hub })
    )
    expect(html).toContain(
      `<figcaption class="attribution pt-1">${text}</figcaption>`
    )
    expect(html).toContain('aria-label="Photo credit"')
  })
})

describe("race Information tab getting-there photograph", () => {
  const names = {
    "chang-international-circuit": "Chang International Circuit",
    "lusail-international-circuit": "Lusail International Circuit"
  }

  it.each(CAPTIONS)("captions and credits the %s photo", (slug, text) => {
    const photo = findCircuitPhoto(slug, "photo-getting-there")!
    const race = {
      name: "Race",
      slug: "race",
      date: "2026-11-08T16:00:00.000Z",
      circuit: { name: names[slug], location: "Town", country: "Country" }
    } as unknown as RaceWithDetails
    const html = renderToStaticMarkup(createElement(RaceInfoTab, { race }))
    const figure = html.slice(html.indexOf('data-info-image=""'))
    expect(figure).toContain(
      `<figcaption class="attribution border-border border-t px-3 py-2">${text}</figcaption>`
    )
    expect(figure).toContain(`<a href="${photo.sourcePageUrl}"`)
    expect(figure).toContain(`>${photo.credit}</a>`)
  })
})

describe("circuit photograph credits on the Bahrain, Lusail and Madring pages", () => {
  const photos = CIRCUIT_PHOTOS.filter(photo =>
    [
      "bahrain-international-circuit",
      "lusail-international-circuit",
      "madring"
    ].includes(photo.circuitSlug)
  )

  it("reads author, licence, then source, in the visible and plain lines", () => {
    expect(photos.length).toBeGreaterThan(0)
    for (const photo of photos) {
      const visible = photo.creditHtml.replace(/<[^>]+>/g, "")
      expect(visible, `${photo.circuitSlug} ${photo.slot}`).toBe(photo.credit)
      expect(visible).not.toContain("·")
      expect(photo.creditHtml).toContain(`href="${photo.licenceUrl}"`)
      expect(photo.creditHtml).toContain(`href="${photo.sourcePageUrl}"`)
    }
  })
})
