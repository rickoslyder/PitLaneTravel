import { existsSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { hubPhoto, photoSourceName } from "@/lib/hub-photos"

describe("hubPhoto", () => {
  it("returns the circuit hub photograph with its full credit", () => {
    const photo = hubPhoto("silverstone-circuit")
    expect(photo).not.toBeNull()
    expect(photo?.circuitSlug).toBe("silverstone-circuit")
    expect(photo?.src).toMatch(/^\/images\/circuits\/silverstone-circuit\//)
    expect(photo?.author).toBeTruthy()
    expect(photo?.licenceUrl).toMatch(/^https:\/\//)
    expect(photo?.sourceName).toBe("Wikimedia Commons")
    expect(existsSync(path.join(process.cwd(), "public", photo!.src))).toBe(
      true
    )
  })

  it("falls back to the IndyCar venue photograph", () => {
    const photo = hubPhoto("streets-of-long-beach")
    expect(photo).not.toBeNull()
    expect(photo?.sourceUrl).toMatch(/^https:\/\//)
  })

  it("returns null for a venue with no credited photograph", () => {
    expect(hubPhoto("no-such-circuit")).toBeNull()
  })

  it("shows the venue at Assen, not the riders", () => {
    const photo = hubPhoto("tt-circuit-assen")
    expect(photo?.src).toContain("assen-main-grandstand-2006")
    expect(photo?.src).not.toContain("motogp-leaders")
    expect(photo?.licence).toBe("CC BY-SA 3.0")
    expect(photo?.sourceUrl).toBe(
      "https://commons.wikimedia.org/wiki/File:TT-circuit-Assen0605.jpg"
    )
  })

  it("shows the venue at Lusail, not the race start", () => {
    const photo = hubPhoto("lusail-international-circuit")
    expect(photo?.src).toBe(
      "/images/circuits/lusail-international-circuit/photo-hero-1200.webp"
    )
    expect(photo?.src).not.toContain("photo-overview")
    expect(photo?.author).toBe("Trinidade")
    expect(photo?.licence).toBe("CC BY-SA 3.0")
    expect(photo?.sourceUrl).toBe(
      "https://commons.wikimedia.org/wiki/File:Title_board_LIS.JPG"
    )
  })

  it("shows the venue at Miami, not the grid", () => {
    const photo = hubPhoto("miami-international-autodrome")
    expect(photo?.src).toBe(
      "/images/circuits/miami-international-autodrome/photo-overview-1200.webp"
    )
    expect(photo?.src).not.toContain("photo-hero")
    expect(photo?.author).toBe("CBP Photography")
    expect(photo?.sourceUrl).toBe(
      "https://commons.wikimedia.org/wiki/File:200127-H-PX819-0092.jpg"
    )
  })

  it("shows the Sachsenring from the air, credited and on disk", () => {
    const photo = hubPhoto("sachsenring")
    expect(photo?.src).toBe("/images/circuits/sachsenring/photo-hero-1200.webp")
    expect(photo?.author).toBe("Carsten Steger")
    expect(photo?.licence).toBe("CC BY-SA 4.0")
    expect(photo?.sourceUrl).toContain("Aerial_image_of_Sachsenring")
    for (const width of [768, 1200, 1800]) {
      expect(
        existsSync(
          path.join(
            process.cwd(),
            "public/images/circuits/sachsenring",
            `photo-hero-${width}.webp`
          )
        )
      ).toBe(true)
    }
  })

  it("names the site a file page is on", () => {
    expect(
      photoSourceName("https://commons.wikimedia.org/wiki/File:A.jpg")
    ).toBe("Wikimedia Commons")
    expect(photoSourceName("https://www.flickr.com/photos/x/1")).toBe("Flickr")
    expect(photoSourceName("not a url")).toBe("the source")
  })
})
