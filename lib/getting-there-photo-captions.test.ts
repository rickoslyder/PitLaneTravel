import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { CircuitTravelSections } from "@/components/circuits/circuit-travel-sections"
import { CIRCUIT_PHOTOS, findCircuitPhoto } from "@/data/circuit-photos"
import type { CircuitHub } from "@/lib/circuit-hub-data"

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
      `<figcaption class="attribution pt-1"><span class="block pb-0.5">${text}</span><span>Photo: `
    )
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
