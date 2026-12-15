import { describe, expect, it } from "vitest"
import { CIRCUIT_PHOTOS } from "@/data/circuit-photos"
import {
  IMAGE_CREDIT_PHOTOS,
  circuitPhotoUses,
  hubContentPublished,
  photographFileKey
} from "@/lib/image-credits"

/**
 * A photograph can be filed for a circuit before that circuit's hub is
 * published. While it is, the credits page must not link the hub, which would
 * not open, and must still say where the photograph is shown. The hub link
 * returns by itself on the day the hub's content file arrives.
 */

const pending = CIRCUIT_PHOTOS.filter(photo => photo.hubPending)
const listed = CIRCUIT_PHOTOS.filter(
  photo => photo.slot === "photo-hero" || photo.creditPage
)

function creditRow(photo: (typeof CIRCUIT_PHOTOS)[number]) {
  const key = photographFileKey(photo.sourcePageUrl)
  const rows = IMAGE_CREDIT_PHOTOS.filter(
    row => photographFileKey(row.commonsUrl) === key
  )
  expect(rows, `${photo.circuitSlug} ${photo.slot}`).toHaveLength(1)
  return rows[0]
}

describe("photographs filed before their circuit hub is published", () => {
  it("are used on a page that exists, so each one is still credited", () => {
    expect(pending.length).toBeGreaterThan(0)
    for (const photo of pending) {
      expect(
        photo.pages?.length,
        `${photo.circuitSlug} ${photo.slot}`
      ).toBeGreaterThan(0)
      for (const page of photo.pages ?? []) {
        expect(page.href).toMatch(/^\/guides\/[a-z0-9-]+$/)
      }
    }
  })

  it("are listed with those pages and no hub link until the hub content exists", () => {
    for (const photo of pending) {
      expect(hubContentPublished(photo.circuitSlug), photo.circuitSlug).toBe(
        false
      )
      const row = creditRow(photo)
      expect(row.usedOn).toEqual([...photo.pages!])
    }
  })

  it("link the hub again once the hub content is in the repository", () => {
    const photo = pending[0]!
    const hub = {
      href: `/circuits/${photo.circuitSlug}`,
      name: "Daytona International Speedway"
    }
    expect(circuitPhotoUses(photo, true)).toEqual([...photo.pages!, hub])
    expect(circuitPhotoUses(photo, false)).toEqual([...photo.pages!])

    // A hub that already has content is recognised.
    expect(hubContentPublished("nashville-superspeedway")).toBe(true)
  })

  it("leave every other listed photograph linked to its hub", () => {
    const others = listed.filter(photo => !photo.hubPending)
    expect(others.length).toBeGreaterThan(30)
    for (const photo of others) {
      const row = creditRow(photo)
      expect(
        row.usedOn.some(use => use.href === `/circuits/${photo.circuitSlug}`),
        `${photo.circuitSlug} ${photo.slot}`
      ).toBe(true)
      // An entry without the flag links its hub whatever the repository holds.
      expect(
        circuitPhotoUses(photo, false).some(
          use => use.href === `/circuits/${photo.circuitSlug}`
        )
      ).toBe(true)
    }
  })

  it("keeps race pages first, then other pages, then the hub", () => {
    const photo = CIRCUIT_PHOTOS.find(entry => entry.racePages?.length)
    expect(photo).toBeDefined()
    const uses = circuitPhotoUses(photo!, true)
    const hrefs = uses.map(use => use.href)
    expect(hrefs[0]).toBe(`/races/${photo!.racePages![0]!.slug}`)
    expect(hrefs.at(-1)).toBe(`/circuits/${photo!.circuitSlug}`)
  })
})
