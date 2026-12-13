import { describe, expect, it } from "vitest"
import type { SelectCircuit } from "@/db/schema/circuits-schema"
import type { SelectGrandstand } from "@/db/schema/grandstands-schema"
import {
  CircuitWithGrandstands,
  mergeSeedGrandstands,
  seedGrandstandsForCircuit,
  seedGrandstandId
} from "@/lib/grandstand-seed-fallback"
import { slugify } from "@/lib/series"

const CHANG_CIRCUIT: SelectCircuit = {
  id: "circuit-chang",
  name: "Chang International Circuit",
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

const OTHER_CIRCUIT: SelectCircuit = {
  ...CHANG_CIRCUIT,
  id: "circuit-other",
  name: "Some Unseeded Circuit"
}

function withStands(
  circuit: SelectCircuit,
  stands: SelectGrandstand[]
): CircuitWithGrandstands {
  return { ...circuit, grandstands: stands }
}

describe("Chang grandstand slug", () => {
  it("slugifies the circuit name to chang-international-circuit", () => {
    expect(slugify("Chang International Circuit")).toBe(
      "chang-international-circuit"
    )
  })
})

describe("Chang seed stands", () => {
  it("lists the six official stands in order", () => {
    const stands = seedGrandstandsForCircuit(CHANG_CIRCUIT)
    expect(stands.map(stand => stand.slug)).toEqual([
      "main-grandstand",
      "side-grandstands",
      "yamaha-grandstand",
      "chantra-grandstand",
      "marquez-grandstand",
      "quartararo-grandstand"
    ])
  })

  it("passes through sourced view ratings and price tiers while keeping unset fields null", () => {
    const stands = seedGrandstandsForCircuit(CHANG_CIRCUIT)
    expect(
      stands.map(stand => ({
        slug: stand.slug,
        viewRating: stand.viewRating,
        priceTier: stand.priceTier
      }))
    ).toEqual([
      { slug: "main-grandstand", viewRating: 5, priceTier: "premium" },
      { slug: "side-grandstands", viewRating: 4, priceTier: "budget" },
      { slug: "yamaha-grandstand", viewRating: 4, priceTier: "budget" },
      { slug: "chantra-grandstand", viewRating: 4, priceTier: "mid" },
      { slug: "marquez-grandstand", viewRating: 4, priceTier: "mid" },
      { slug: "quartararo-grandstand", viewRating: 4, priceTier: "mid" }
    ])
    for (const stand of stands) {
      expect(stand.typicalPrice).toBeNull()
      expect(stand.priceCurrency).toBeNull()
      expect(stand.sunExposure).toBeNull()
      expect(stand.covered).toBe(true)
      expect(stand.hasBigScreen).toBe(true)
    }
  })

  it("passes through sunExposure when a seeded circuit defines it", () => {
    const zandvoort = seedGrandstandsForCircuit({
      ...CHANG_CIRCUIT,
      id: "circuit-zandvoort",
      name: "Circuit Zandvoort",
      location: "Zandvoort",
      country: "Netherlands"
    })
    expect(zandvoort.length).toBeGreaterThan(0)
    expect(zandvoort.some(stand => stand.sunExposure !== null)).toBe(true)
  })

  it("gives only the Main Grandstand an image", () => {
    const stands = seedGrandstandsForCircuit(CHANG_CIRCUIT)
    expect(
      stands.find(stand => stand.slug === "main-grandstand")?.imageUrl
    ).toBe(
      "/images/circuits/chang-international-circuit/grandstands/chang-circuit-start-finish-straight-2018.webp"
    )
    for (const stand of stands.filter(
      stand => stand.slug !== "main-grandstand"
    )) {
      expect(stand.imageUrl).toBeNull()
    }
  })
})

describe("mergeSeedGrandstands", () => {
  it("attaches seed stands when the circuit exists but the database has none", () => {
    const merged = mergeSeedGrandstands([], [CHANG_CIRCUIT])
    expect(merged).toHaveLength(1)
    expect(merged[0].name).toBe("Chang International Circuit")
    expect(merged[0].grandstands.map(stand => stand.slug)).toEqual([
      "main-grandstand",
      "side-grandstands",
      "yamaha-grandstand",
      "chantra-grandstand",
      "marquez-grandstand",
      "quartararo-grandstand"
    ])
  })

  it("does not duplicate a circuit that already has database stands", () => {
    const stored: CircuitWithGrandstands = withStands(CHANG_CIRCUIT, [
      seedGrandstandsForCircuit(CHANG_CIRCUIT)[0]
    ])
    const merged = mergeSeedGrandstands([stored], [CHANG_CIRCUIT])
    expect(merged).toHaveLength(1)
    expect(merged[0].grandstands).toHaveLength(1)
  })

  it("skips circuits with no seed data", () => {
    const merged = mergeSeedGrandstands([], [OTHER_CIRCUIT])
    expect(merged).toHaveLength(0)
  })

  it("keeps deterministic stand ids stable per circuit and stand slug", () => {
    expect(
      seedGrandstandId("chang-international-circuit", "main-grandstand")
    ).toBe("seed-grandstand:chang-international-circuit:main-grandstand")
    const first = seedGrandstandsForCircuit(CHANG_CIRCUIT)
    const second = seedGrandstandsForCircuit(CHANG_CIRCUIT)
    expect(first.map(stand => stand.id)).toEqual(second.map(stand => stand.id))
  })
})
