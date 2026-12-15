import { existsSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { hubPhoto, photoSourceName, raceCardHubPhoto } from "@/lib/hub-photos"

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

  it("reads a race-card photograph by its file", () => {
    const photo = raceCardHubPhoto(
      "/images/race-cards/sachsenring-motogp.webp",
      "sachsenring"
    )
    expect(photo?.author).toBe("Neuwieser")
    expect(raceCardHubPhoto("/images/race-cards/missing.webp", "x")).toBeNull()
  })

  it("names the site a file page is on", () => {
    expect(
      photoSourceName("https://commons.wikimedia.org/wiki/File:A.jpg")
    ).toBe("Wikimedia Commons")
    expect(photoSourceName("https://www.flickr.com/photos/x/1")).toBe("Flickr")
    expect(photoSourceName("not a url")).toBe("the source")
  })
})
