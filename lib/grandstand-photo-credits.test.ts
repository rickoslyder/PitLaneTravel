import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import grandstandsSeed from "@/data/seeds/grandstands.json"
import { CIRCUIT_PHOTOS } from "@/data/circuit-photos"
import { withGrandstandOverrides } from "@/content/grandstand-card-overrides"
import { GrandstandCard } from "@/components/grandstands/grandstand-card"
import type { SelectCircuit } from "@/db/schema/circuits-schema"
import { standPhotoFor } from "@/lib/grandstand-media"
import { seedGrandstandsForCircuit } from "@/lib/grandstand-seed-fallback"
import { IMAGE_CREDIT_PHOTOS, photographFileKey } from "@/lib/image-credits"
import { slugify } from "@/lib/series"

const STAND_PHOTOS = CIRCUIT_PHOTOS.filter(photo =>
  photo.slot.startsWith("photo-stand-")
)

describe("grandstand stand photo credits", () => {
  it("credits every stand photo and lists each on the image credits page", () => {
    expect(STAND_PHOTOS.length).toBeGreaterThan(0)
    for (const photo of STAND_PHOTOS) {
      const label = `${photo.circuitSlug} ${photo.slot}`
      expect(photo.author, label).toBeTruthy()
      expect(photo.licence, label).toBeTruthy()
      expect(photo.credit, label).toContain("Photo:")
      expect(photo.creditHtml, label).toContain("Photo:")
      expect(photo.creditHtml, label).toContain(photo.author)

      const listed = IMAGE_CREDIT_PHOTOS.find(
        entry =>
          photographFileKey(entry.commonsUrl) ===
          photographFileKey(photo.sourcePageUrl)
      )
      expect(listed, label).toBeDefined()
      expect(listed?.author, label).toBe(photo.author)
      expect(listed?.licence, label).toBe(photo.licence)
      expect(
        listed?.usedOn.some(
          use => use.href === `/circuits/${photo.circuitSlug}/grandstands`
        ),
        label
      ).toBe(true)
    }
  })

  it("gives every stand photo a credited figure on its guide", () => {
    for (const photo of STAND_PHOTOS) {
      const standSlug = photo.slot.replace(/^photo-stand-/, "")
      const stand = standPhotoFor(
        photo.circuitSlug,
        standSlug,
        "Stand",
        "Circuit"
      )
      expect(stand, `${photo.circuitSlug} ${standSlug}`).not.toBeNull()
      expect(stand?.creditHtml).toContain("Photo:")
      expect(stand?.creditHtml).toContain(photo.author)
      expect(stand?.src).toContain(`/circuits/${photo.circuitSlug}/`)
    }
  })

  it("credits a seeded stand image through the stand photo registry", () => {
    const circuits = grandstandsSeed.circuits as Record<
      string,
      Array<{ name: string; slug?: string; imageUrl?: string }>
    >
    let checked = 0
    for (const [circuitName, stands] of Object.entries(circuits)) {
      for (const stand of stands) {
        if (!stand.imageUrl) continue
        checked += 1
        const circuitSlug = slugify(circuitName)
        const standSlug = stand.slug ?? slugify(stand.name)
        const photo = standPhotoFor(
          circuitSlug,
          standSlug,
          stand.name,
          circuitName
        )
        expect(photo, `${circuitSlug} ${standSlug}`).not.toBeNull()
        expect(photo?.creditHtml).toContain("Photo:")
        const listed = IMAGE_CREDIT_PHOTOS.find(
          entry => entry.src === photo?.src
        )
        expect(listed, `${circuitSlug} ${standSlug}`).toBeDefined()
        expect(
          listed?.usedOn.some(
            use => use.href === `/circuits/${circuitSlug}/grandstands`
          )
        ).toBe(true)
      }
    }
    expect(checked).toBeGreaterThan(0)
  })

  it("renders the Chang Main Grandstand photo with a visible credit", () => {
    const circuitSlug = "chang-international-circuit"
    const circuitName = "Chang International Circuit"
    const photo = standPhotoFor(
      circuitSlug,
      "main-grandstand",
      "Main Grandstand",
      circuitName
    )
    expect(photo).toMatchObject({
      src: "/images/circuits/chang-international-circuit/grandstands/chang-circuit-start-finish-straight-2018.webp",
      width: 1600,
      height: 900
    })
    expect(photo?.creditHtml).toContain("Photo:")
    expect(photo?.creditHtml).toContain("Box Repsol")
    expect(photo?.creditHtml).toContain("CC BY 2.0")
    expect(photo?.creditHtml).toContain(
      "https://www.flickr.com/photos/box_repsol/38505981650/"
    )

    const listed = IMAGE_CREDIT_PHOTOS.find(entry => entry.src === photo?.src)
    expect(listed).toMatchObject({
      author: "Box Repsol",
      licence: "CC BY 2.0",
      sourceName: "Flickr"
    })
    expect(listed?.usedOn).toContainEqual({
      href: "/circuits/chang-international-circuit/grandstands",
      name: "Chang International Circuit grandstands"
    })

    const circuit: SelectCircuit = {
      id: "circuit-chang",
      name: circuitName,
      location: "Buriram",
      country: "Thailand",
      latitude: "14.9",
      longitude: "103.0",
      imageUrl: null,
      trackMapUrl: null,
      timezoneId: null,
      timezoneName: null,
      openf1Key: null,
      openf1ShortName: null,
      websiteUrl: null,
      createdAt: new Date(0),
      updatedAt: new Date(0)
    }
    const stand = seedGrandstandsForCircuit(circuit).find(
      item => item.slug === "main-grandstand"
    )
    expect(stand).toBeDefined()
    const [prepared] = withGrandstandOverrides(circuitSlug, [stand!])
    const html = renderToStaticMarkup(
      createElement(GrandstandCard, {
        grandstand: prepared,
        photo
      })
    )
    expect(html).toContain('data-grandstand-photo="credited"')
    expect(html).toContain("Photo:")
    expect(html).toContain("Box Repsol")
    expect(html).toContain("CC BY 2.0")
    expect(html).toContain(
      "/images/circuits/chang-international-circuit/grandstands/chang-circuit-start-finish-straight-2018.webp"
    )
  })
})
