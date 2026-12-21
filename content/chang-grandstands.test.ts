import { describe, expect, it } from "vitest"
import {
  CHANG_GRANDSTAND_MAIN_STAND_PHOTO,
  CHANG_GRANDSTAND_PAGE_PHOTO,
  CHANG_GRANDSTAND_SOURCES,
  changGrandstandAccessNote
} from "@/content/chang-grandstands"
import { IMAGE_CREDIT_PHOTOS } from "@/lib/image-credits"

describe("Chang grandstand access note", () => {
  it("renders the official length with miles in words", () => {
    const note = changGrandstandAccessNote()
    expect(note).toContain("a layout of about 2.8 miles (4.554 km)")
    expect(note).toContain("miles")
    expect(note).not.toContain("a about")
    expect(note).not.toMatch(/\(about [\d.]+ mi\)/)
  })

  it("keeps the child height in centimetres, not a distance", () => {
    expect(changGrandstandAccessNote()).toContain("110 cm")
  })
})

describe("Chang grandstand official sources", () => {
  it("links only the six official pages", () => {
    expect(CHANG_GRANDSTAND_SOURCES.map(source => source.href)).toEqual([
      "https://www.motogpthailand.com/en/map-of-the-grandstands-40",
      "https://tickets.motogp.com/en/22001-thailand/",
      "https://motogppremier.motogp.com/2027-motogp-thailand",
      "https://motogppremier.motogp.com/2027-motogp-thailand/hero",
      "https://motogppremier.motogp.com/2027-motogp-thailand/rookie",
      "https://www.motogp.com/en/calendar/2026/event/thailand/364a0bd9-d3c2-4ab3-a4cd-211ff469953e"
    ])
  })
})

describe("Chang grandstand image credits", () => {
  it("lists both photographs as used on the Chang grandstands page", () => {
    const use = {
      href: "/circuits/chang-international-circuit/grandstands",
      name: "Chang International Circuit grandstands"
    }
    for (const photo of [
      CHANG_GRANDSTAND_PAGE_PHOTO,
      CHANG_GRANDSTAND_MAIN_STAND_PHOTO
    ]) {
      const entry = IMAGE_CREDIT_PHOTOS.find(
        item => item.commonsUrl === photo.sourceUrl
      )
      expect(entry).toBeDefined()
      expect(entry?.author).toBe(photo.author)
      expect(entry?.licence).toBe(photo.licence)
      expect(entry?.commonsUrl).toBe(photo.sourceUrl)
      expect(entry?.usedOn).toContainEqual(use)
    }
  })
})
