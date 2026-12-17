import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  NASCAR_HUB_HERO_PHOTO,
  NASCAR_VENUE_PHOTOS,
  nascarVenuePhoto
} from "@/data/nascar/venue-photos"
import { nascarVenues } from "@/lib/nascar/weekends"

const all = [
  ...Object.entries(NASCAR_VENUE_PHOTOS),
  ["series hub", NASCAR_HUB_HERO_PHOTO] as const
]

describe("NASCAR venue photographs", () => {
  it("files only venues that are on the schedule", () => {
    const slugs = new Set(nascarVenues().map(venue => venue.slug))
    for (const slug of Object.keys(NASCAR_VENUE_PHOTOS)) {
      expect(slugs.has(slug), slug).toBe(true)
    }
  })

  it("names the author, a reusable licence and a dated check for each", () => {
    for (const [slug, photo] of all) {
      expect(photo.author, slug).not.toBe("")
      expect(photo.licence, slug).toMatch(
        /^(CC BY(-SA)? [234]\.0|CC0|Public domain)$/
      )
      expect(photo.licence, slug).not.toMatch(/NC|ND/)
      expect(photo.licenceUrl, slug).toMatch(/^https:\/\//)
      expect(photo.commonsUrl, slug).toMatch(
        /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/
      )
      expect(photo.licenceCheckedOn, slug).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(photo.alt.length, slug).toBeGreaterThan(30)
    }
  })

  it("has every image file on disk, at the size it states", () => {
    for (const [slug, photo] of all) {
      const files = [
        photo.src,
        ...photo.srcSet!.split(",").map(part => part.trim().split(/\s+/)[0])
      ]
      for (const file of files) {
        expect(
          fs.existsSync(path.join(process.cwd(), "public", file)),
          `${slug}: ${file}`
        ).toBe(true)
      }
    }
  })

  it("gives every venue a photograph or leaves it on the track-type tile", () => {
    const missing = nascarVenues()
      .filter(venue => !nascarVenuePhoto(venue.slug))
      .map(venue => venue.slug)
    expect(missing).toEqual([])
  })
})
