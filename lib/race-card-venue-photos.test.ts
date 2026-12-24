import { existsSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { RACE_CARD_PHOTOS } from "@/data/race-card-photos"
import { raceCardImage, resolveRaceImage } from "@/lib/race-series-image"

/** Cards whose /races tile wears a photograph of its own circuit. */
const VENUE_PHOTO_SLUGS = [
  "grand-prix-of-st-petersburg-2027-indycar-2027",
  "indycar-at-phoenix-2027-indycar-2027",
  "indy-grand-prix-at-barber-2027-indycar-2027",
  "6-hours-of-imola-2027-wec-2027",
  "grand-prix-of-long-beach-2027-indycar-2027",
  "6-hours-of-silverstone-2027-wec-2027",
  "indycar-at-kansas-speedway-2027-indycar-2027",
  "sonsio-grand-prix-2027-indycar-2027",
  "24-hours-of-le-mans-2027-wec-2027",
  "indy-at-world-wide-technology-raceway-2027-indycar-2027",
  "grand-prix-at-road-america-2027-indycar-2027",
  "indy-at-mid-ohio-2027-indycar-2027",
  "rolex-6-hours-of-sao-paulo-2027-wec-2027",
  "grand-prix-of-barcelona-2027-indycar-2027",
  "milwaukee-mile-race-1-2027-indycar-2027",
  "milwaukee-mile-race-2-2027-indycar-2027",
  "grand-prix-of-monterey-2027-indycar-2027",
  "lone-star-le-mans-2027-wec-2027",
  "6-hours-of-fuji-2027-wec-2027",
  "grand-prix-of-japan-2027-motogp-2027",
  "grand-prix-of-malaysia-2027-motogp-2027",
  "monaco-e-prix-2027-race-1-formula-e-2027",
  "london-e-prix-2027-race-1-formula-e-2027",
  "london-e-prix-2027-race-2-formula-e-2027",
  "shanghai-e-prix-2027-race-1-formula-e-2027",
  "shanghai-e-prix-2027-race-2-formula-e-2027",
  "mexico-city-e-prix-2027-formula-e-2027",
  "bahrain-grand-prix-2027-f1-2027",
  "grand-prix-of-qatar-2027-motogp-2027",
  "japanese-grand-prix-2027-f1-2027",
  "grand-prix-of-argentina-2027-motogp-2027",
  "chinese-grand-prix-2027-f1-2027",
  "grand-prix-of-the-united-states-2027-motogp-2027",
  "berlin-e-prix-2027-race-1-formula-e-2027",
  "grand-prix-of-spain-2027-motogp-2027",
  "berlin-e-prix-2027-race-2-formula-e-2027",
  "totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027",
  "grand-prix-of-france-2027-motogp-2027",
  "canadian-grand-prix-2027-f1-2027",
  "grand-prix-of-italy-2027-motogp-2027",
  "grand-prix-of-catalunya-2027-motogp-2027",
  "grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027",
  "british-grand-prix-2027-f1-2027",
  "grand-prix-of-germany-2027-motogp-2027",
  "austrian-grand-prix-2027-f1-2027",
  "grand-prix-of-czechia-2027-motogp-2027",
  "tokyo-e-prix-2027-race-1-formula-e-2027",
  "tokyo-e-prix-2027-race-2-formula-e-2027",
  "grand-prix-of-great-britain-2027-motogp-2027",
  "grand-prix-of-austria-2027-motogp-2027",
  "italian-grand-prix-2027-f1-2027",
  "grand-prix-of-san-marino-and-the-rimini-riviera-2027-motogp-2027",
  "grand-prix-of-aragon-2027-motogp-2027",
  "turkish-grand-prix-2027-f1-2027",
  "bapco-energies-8-hours-of-bahrain-2027-wec-2027",
  "brazilian-grand-prix-2027-f1-2027",
  "las-vegas-grand-prix-2027-f1-2027",
  "qatar-grand-prix-2027-f1-2027",
  "abu-dhabi-grand-prix-2027-f1-2027",
  // Same-circuit shares of a photograph filed above.
  "monaco-e-prix-2027-race-2-formula-e-2027",
  "qatar-1812km-2027-wec-2027",
  // Photographs on file whose subject is a gate or a crowd. Kept for now.
  "grand-prix-of-portland-2027-indycar-2027",
  "azerbaijan-grand-prix-2027-f1-2027",
  "grand-prix-of-portugal-2027-motogp-2027",
  "grand-prix-of-valencia-2027-motogp-2027"
] as const

/** Cards with no free-licence photograph of the circuit yet. */
const NO_PHOTO_SLUGS = [
  "grand-prix-of-arlington-2027-indycar-2027",
  "detroit-grand-prix-2027-indycar-2027",
  "indy-at-markham-2027-indycar-2027",
  "spanish-grand-prix-2027-f1-2027"
] as const

/** Cards held back for the same reason that keep the generic Formula E car. */
const GENERIC_CAR_SLUGS = [
  "sanya-e-prix-2027-formula-e-2027",
  "jeddah-e-prix-2027-race-1-formula-e-2027",
  "jeddah-e-prix-2027-race-2-formula-e-2027"
] as const

const slugsOf = (photo: (typeof RACE_CARD_PHOTOS)[number]) =>
  photo.races.map(race => race.slug)

describe("race card venue photographs", () => {
  const all = RACE_CARD_PHOTOS.flatMap(slugsOf)

  it("lists each race slug once", () => {
    expect(all.filter((slug, i) => all.indexOf(slug) !== i)).toEqual([])
  })

  it("puts a venue photograph on every wired card", () => {
    expect(new Set(VENUE_PHOTO_SLUGS).size).toBe(65)
    for (const slug of VENUE_PHOTO_SLUGS) {
      const photo = RACE_CARD_PHOTOS.find(entry =>
        slugsOf(entry).includes(slug)
      )
      expect(photo, slug).toBeDefined()
      expect(photo!.raceAction, slug).toBeUndefined()
      expect(photo!.anyVenue, slug).toBeUndefined()
      expect(
        existsSync(path.join(process.cwd(), "public", photo!.src)),
        slug
      ).toBe(true)
      const card = raceCardImage({ slug, series: { slug: "motogp" } })
      expect(card.src, slug).toBe(photo!.src)
      expect(card.credit?.author, slug).toBe(photo!.author)
      expect(card.credit?.commonsUrl, slug).toBe(photo!.commonsUrl)
    }
  })

  it("shows a photograph to its own race, whichever series the card names", () => {
    for (const slug of VENUE_PHOTO_SLUGS) {
      for (const series of ["f1", "indycar", "wec", "formula-e"]) {
        expect(
          resolveRaceImage({ slug, series: { slug: series } }),
          slug
        ).toBeTruthy()
      }
    }
  })

  it("shares one photograph between cards at the same circuit", () => {
    const src = (slug: string) =>
      RACE_CARD_PHOTOS.find(entry => slugsOf(entry).includes(slug))?.src
    expect(src("monaco-e-prix-2027-race-2-formula-e-2027")).toBe(
      src("monaco-e-prix-2027-race-1-formula-e-2027")
    )
    expect(src("qatar-1812km-2027-wec-2027")).toBe(
      src("qatar-grand-prix-2027-f1-2027")
    )
  })

  it("leaves the seven cards without a photograph alone", () => {
    for (const slug of VENUE_PHOTO_SLUGS) {
      expect(NO_PHOTO_SLUGS).not.toContain(slug)
      expect(GENERIC_CAR_SLUGS).not.toContain(slug)
    }
    for (const slug of NO_PHOTO_SLUGS) {
      expect(all, slug).not.toContain(slug)
    }
    for (const slug of GENERIC_CAR_SLUGS) {
      const photo = RACE_CARD_PHOTOS.find(entry =>
        slugsOf(entry).includes(slug)
      )
      expect(photo?.src, slug).toBe("/images/race-cards/formula-e-car.webp")
    }
  })

  it("describes the Argentina photograph as the works it shows", () => {
    // Dated 2026 on its file page, the picture shows the track bed as bare
    // earth; the page says the city opens the renovated circuit in April 2027.
    const photo = RACE_CARD_PHOTOS.find(entry =>
      slugsOf(entry).includes("grand-prix-of-argentina-2027-motogp-2027")
    )
    expect(photo?.alt).toBe(
      "Aerial of the Autódromo Oscar y Juan Gálvez, Buenos Aires, during its 2026 renovation: full lap layout, lake beside the back straight."
    )
  })
})
