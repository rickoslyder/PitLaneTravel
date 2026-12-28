import { existsSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

import { CIRCUIT_PHOTOS } from "@/data/circuit-photos"
import { INDYCAR_VENUE_PHOTOS } from "@/data/indycar-venue-photos"
import { NASCAR_VENUE_PHOTOS } from "@/data/nascar/venue-photos"
import { RACE_CARD_MAPS, RACE_CARD_PHOTOS } from "@/data/race-card-photos"
import { nascarSeedRaces } from "@/lib/nascar/seed"
import { photoAllowsSeries } from "@/lib/photo-series-scope"
import {
  raceCardImage,
  resolveRaceImage,
  STORED_IMAGE_SCOPES
} from "@/lib/race-series-image"

const SERIES = ["f1", "indycar", "nascar", "wec", "motogp", "formula-e"]

const SHORT_NAMES: Record<string, string> = {
  f1: "F1",
  indycar: "IndyCar",
  nascar: "NASCAR",
  wec: "WEC",
  motogp: "MotoGP",
  "formula-e": "Formula E"
}

/** A card with no per-race photograph, so only the stored one can apply. */
function storedCard(series: string, imageUrl: string) {
  return {
    slug: `unlisted-race-2030-${series}-2030`,
    series: { slug: series, short_name: SHORT_NAMES[series] },
    circuit: { name: "Unlisted Circuit", image_url: imageUrl }
  }
}

describe("NASCAR 2027 race cards", () => {
  const races = nascarSeedRaces()

  it("has 38 races", () => {
    expect(races).toHaveLength(38)
  })

  it.each(races.map(race => [race.slug, race.circuitName] as const))(
    "shows a credited venue photograph for %s",
    (slug, circuitName) => {
      const image = raceCardImage({
        name: slug,
        slug,
        series: { slug: "nascar", short_name: "NASCAR" },
        circuit: { name: circuitName, image_url: null }
      })
      expect(image.src).toMatch(/^\/images\/(nascar|circuits|race-cards)\//)
      expect(existsSync(path.join(process.cwd(), "public", image.src!))).toBe(
        true
      )
      expect(image.credit?.author).toBeTruthy()
      expect(image.credit?.licence).toBeTruthy()
      expect(image.credit?.licenceUrl).toMatch(/^https:\/\//)
      expect(image.credit?.commonsUrl).toMatch(/^https:\/\//)
      expect(image.alt).toBeTruthy()
    }
  )

  it("shows the venue's own photograph, not a stored Formula 1 one", () => {
    const image = raceCardImage({
      slug: races[0]!.slug,
      series: { slug: "nascar", short_name: "NASCAR" },
      circuit: {
        name: "Daytona International Speedway",
        image_url: "/images/race-cards/monza-formula-1.webp"
      }
    })
    expect(image.src).toBe(
      NASCAR_VENUE_PHOTOS["daytona-international-speedway"]!.src
    )
  })
})

describe("series scope tags", () => {
  const entries = [
    ...CIRCUIT_PHOTOS.map(photo => ({
      id: `circuit ${photo.circuitSlug}/${photo.slot}`,
      url: photo.sourcePageUrl,
      scope: photo.seriesScope
    })),
    ...Object.entries(INDYCAR_VENUE_PHOTOS).flatMap(([slug, set]) =>
      Object.entries(set).map(([slot, photo]) => ({
        id: `indycar ${slug}/${slot}`,
        url: photo.commonsUrl,
        scope: photo.seriesScope
      }))
    ),
    ...Object.entries(NASCAR_VENUE_PHOTOS).map(([slug, photo]) => ({
      id: `nascar ${slug}`,
      url: photo.commonsUrl,
      scope: photo.seriesScope
    })),
    ...RACE_CARD_PHOTOS.map(photo => ({
      id: `card ${photo.src}`,
      url: photo.commonsUrl,
      scope: photo.seriesScope
    })),
    ...RACE_CARD_MAPS.map(map => ({
      id: `map ${map.mapId}`,
      url: map.src,
      scope: map.seriesScope
    }))
  ]

  it("is on every photograph entry", () => {
    const untagged = entries.filter(
      ({ scope }) =>
        scope !== "agnostic" &&
        !(
          Array.isArray(scope) &&
          scope.length > 0 &&
          scope.every(slug => SERIES.includes(slug))
        )
    )
    expect(untagged.map(entry => entry.id)).toEqual([])
  })

  it("gives one source photograph the same tag wherever it is filed", () => {
    const tags = new Map<string, Set<string>>()
    for (const { url, scope } of entries) {
      const key = decodeURIComponent(url)
      tags.set(key, (tags.get(key) ?? new Set()).add(JSON.stringify(scope)))
    }
    expect([...tags].filter(([, seen]) => seen.size > 1)).toEqual([])
  })
})

describe("stored venue photograph fallback", () => {
  const cases = [...STORED_IMAGE_SCOPES]

  it("reuses an agnostic photograph for every series", () => {
    const agnostic = RACE_CARD_PHOTOS.find(
      photo => photo.seriesScope === "agnostic" && photo.circuitImageUrl
    )!
    for (const series of SERIES) {
      const image = raceCardImage(storedCard(series, agnostic.circuitImageUrl!))
      expect(image.src).toBe(agnostic.circuitImageUrl)
      expect(image.credit?.author).toBe(agnostic.author)
    }
  })

  it("never puts a series-locked photograph on another series", () => {
    const leaks = cases.flatMap(([url, scope]) =>
      SERIES.filter(
        series =>
          !photoAllowsSeries(scope, series) &&
          resolveRaceImage(storedCard(series, url)) !== null
      ).map(series => `${series} ${url}`)
    )
    expect(leaks).toEqual([])
  })

  it("treats a photograph with no registry entry as Formula 1 only", () => {
    const url = "/images/circuits/unregistered.webp"
    expect(resolveRaceImage(storedCard("f1", url))).toBe(url)
    for (const series of SERIES.filter(slug => slug !== "f1")) {
      expect(resolveRaceImage(storedCard(series, url))).toBeNull()
    }
  })

  it("keeps a photograph locked to another series off a Formula 1 card", () => {
    expect(
      resolveRaceImage(
        storedCard("f1", "/images/race-cards/lusail-motogp.webp")
      )
    ).toBeNull()
  })

  it("lets an explicit override win over the scope", () => {
    expect(
      resolveRaceImage({
        slug: "qatar-grand-prix-2026-f1-2026",
        series: { slug: "f1", short_name: "F1" },
        circuit: { name: "Lusail International Circuit" }
      })
    ).toBe("/images/race-cards/lusail-motogp.webp")
  })

  // Hand-picked per-race photographs that show another series. A new one has to
  // be added here on purpose.
  it("lists every per-race photograph that is locked to another series", () => {
    const crossSeries = RACE_CARD_PHOTOS.flatMap(photo =>
      photo.races.flatMap(race => {
        // Slugs without a series and season are the 2025 Formula 1 rows.
        const series =
          /-(f1|indycar|nascar|wec|motogp|formula-e)-20\d\d$/.exec(
            race.slug
          )?.[1] ?? "f1"
        return photoAllowsSeries(photo.seriesScope, series) ? [] : [race.slug]
      })
    )
    expect(crossSeries.sort()).toEqual([
      "austin-e-prix-2027-formula-e-2027",
      "bapco-energies-8-hours-of-bahrain-2027-wec-2027",
      "grand-prix-of-austria-2027-motogp-2027",
      "grand-prix-of-great-britain-2027-motogp-2027",
      "indy-at-world-wide-technology-raceway-2027-indycar-2027",
      "mexico-city-e-prix-2027-formula-e-2027",
      "qatar-1812km-2027-wec-2027",
      "qatar-grand-prix-2025",
      "qatar-grand-prix-2026-f1-2026",
      "qatar-grand-prix-2027-f1-2027"
    ])
  })
})
