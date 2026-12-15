import { describe, expect, it } from "vitest"
import { CIRCUIT_PHOTOS } from "@/data/circuit-photos"
import { INDYCAR_VENUE_PHOTOS } from "@/data/indycar-venue-photos"
import { RACE_CARD_PHOTOS } from "@/data/race-card-photos"
import { RACE_PHOTO_VENUES } from "@/data/race-photo-venues"
import { raceCardImage } from "@/lib/race-series-image"
import {
  raceCircuitSlug,
  raceHeroImage,
  resolveRaceVenuePhoto
} from "@/lib/race-venue-photo"
import snapshot from "@/lib/race-venue-photo.races.json"

type SnapshotRace = {
  slug: string
  series: string
  circuit: string
  circuitSlug: string
}

const races = snapshot.races as SnapshotRace[]

function asRace(race: SnapshotRace) {
  return {
    slug: race.slug,
    series: { slug: race.series },
    circuit: { name: race.circuit }
  }
}

/**
 * Circuits that still have no credited photograph of the venue. A circuit
 * leaves this list when a photograph is filed; the test fails if a circuit
 * not on it loses its photograph.
 */
const NO_VENUE_PHOTO_YET = new Set([
  "excel-london-circuit",
  "sanya-street-circuit-haitang-bay-circuit"
])

describe("race venue photo resolver", () => {
  it("covers a snapshot of every public race page", () => {
    expect(races.length).toBeGreaterThan(200)
    expect(new Set(races.map(race => race.slug)).size).toBe(races.length)
  })

  it("keys the snapshot by the same slug the circuit hubs use", () => {
    for (const race of races) {
      expect(raceCircuitSlug(asRace(race))).toBe(race.circuitSlug)
    }
  })

  it("only ever resolves a photograph of the race's own circuit", () => {
    for (const race of races) {
      const photo = resolveRaceVenuePhoto(asRace(race))
      if (!photo) continue
      expect(photo.circuitSlug, race.slug).toBe(race.circuitSlug)
      // Check the underlying registry row, not the resolver's own label.
      if (photo.origin === "race" || photo.origin === "series-at-circuit") {
        expect(RACE_PHOTO_VENUES[photo.src]?.circuitSlug, race.slug).toBe(
          race.circuitSlug
        )
      } else if (photo.origin === "circuit-hub") {
        const rows = CIRCUIT_PHOTOS.filter(
          row => row.credit && photo.credit.commonsUrl === row.sourcePageUrl
        )
        expect(rows.length, race.slug).toBeGreaterThan(0)
        expect(
          rows.every(row => row.circuitSlug === race.circuitSlug),
          race.slug
        ).toBe(true)
      } else {
        expect(
          INDYCAR_VENUE_PHOTOS[race.circuitSlug],
          race.slug
        ).toBeDefined()
        expect(race.series).toBe("indycar")
      }
      expect(photo.credit.author).toBeTruthy()
      expect(photo.credit.licence).toBeTruthy()
      expect(photo.credit.licenceUrl).toMatch(/^https:\/\//)
      expect(photo.credit.commonsUrl).toMatch(/^https:\/\//)
    }
  })

  it("leaves no race without a photograph unless the venue has none on file", () => {
    const without = new Set(
      races
        .filter(race => !resolveRaceVenuePhoto(asRace(race)))
        .map(race => race.circuitSlug)
    )
    for (const circuit of without) {
      expect(NO_VENUE_PHOTO_YET.has(circuit), circuit).toBe(true)
    }
  })

  it("never shows a photograph of a series' car at no particular venue", () => {
    const anyVenue = new Set(
      RACE_CARD_PHOTOS.filter(photo => photo.anyVenue).map(photo => photo.src)
    )
    for (const race of races) {
      const photo = resolveRaceVenuePhoto(asRace(race))
      if (photo) expect(anyVenue.has(photo.src), race.slug).toBe(false)
    }
  })

  it("has a circuit row for every venue-specific race-card photograph", () => {
    for (const photo of RACE_CARD_PHOTOS) {
      if (photo.anyVenue) {
        expect(RACE_PHOTO_VENUES[photo.src]).toBeUndefined()
      } else {
        expect(RACE_PHOTO_VENUES[photo.src], photo.src).toBeDefined()
      }
    }
    for (const src of Object.keys(RACE_PHOTO_VENUES)) {
      expect(
        RACE_CARD_PHOTOS.some(photo => photo.src === src),
        src
      ).toBe(true)
    }
  })

  it("does not use a race-specific photograph filed against another circuit", () => {
    const photo = RACE_CARD_PHOTOS.find(
      entry => !entry.anyVenue && entry.races.length > 0
    )
    expect(photo).toBeDefined()
    const venue = RACE_PHOTO_VENUES[photo!.src]
    const resolved = resolveRaceVenuePhoto({
      slug: photo!.races[0].slug,
      series: { slug: "f1" },
      circuit: { name: "A Circuit That Is Not Here" }
    })
    expect(resolved?.circuitSlug ?? "none").not.toBe(venue.circuitSlug)
    expect(resolved).toBeNull()
  })

  it("prefers the race's own photograph, then its series at the circuit, then the hub hero", () => {
    const own = resolveRaceVenuePhoto({
      slug: "grand-prix-of-malaysia-2026-motogp-2026",
      series: { slug: "motogp" },
      circuit: { name: "Petronas Sepang International Circuit" }
    })
    expect(own?.origin).toBe("race")
    expect(own?.src).toBe("/images/race-cards/sepang-motogp-2014-pack.webp")

    const hub = resolveRaceVenuePhoto({
      slug: "bahrain-grand-prix-in-malaysia-2026-f1-2026",
      series: { slug: "f1" },
      circuit: { name: "Petronas Sepang International Circuit" }
    })
    expect(hub?.origin).toBe("circuit-hub")
    expect(hub?.circuitSlug).toBe("petronas-sepang-international-circuit")
  })

  it("credits a hub photograph with its file page and licence", () => {
    const photo = resolveRaceVenuePhoto({
      slug: "6-hours-of-silverstone-2027-wec-2027",
      series: { slug: "wec" },
      circuit: { name: "Silverstone Circuit" }
    })
    expect(photo).not.toBeNull()
    expect(photo!.credit.commonsUrl).toMatch(/^https:\/\//)
    expect(photo!.src).toContain("/images/circuits/silverstone-circuit/")
  })

  it("drops the stored circuit image when there is no venue photograph", () => {
    const base = raceCardImage({
      slug: "x",
      series: { slug: "f1", short_name: "F1" },
      circuit: { name: "Nowhere", image_url: "/images/race-cards/spa-formula-1.webp" }
    })
    const image = raceHeroImage(base, null)
    expect(image.src).toBeNull()
    expect(image.credit).toBeNull()
  })

  it("returns nothing for a race with no circuit", () => {
    expect(resolveRaceVenuePhoto({ slug: "x", series: { slug: "f1" } })).toBeNull()
  })
})
