import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import basemaps from "@/data/travel-hub-maps/locator-basemaps.json"
import { slugify } from "@/lib/series"
import { LOCATOR_CIRCUITS } from "@/scripts/locator-fixtures"

type Point = { latitude: number; longitude: number }

/**
 * Two street circuits were seeded at points 5.7 km and 25.5 km from where they
 * are held, so their hub map, travel map and locator basemap centred on the
 * wrong place. The seed checks a coordinate only against its stated country,
 * which both wrong points satisfy. Each reference here is an OpenStreetMap
 * feature read on December 24, 2026; every stored copy of the point sits on it.
 */
const VENUE_POINTS: (Point & { circuit: string })[] = [
  {
    circuit: "Streets of Arlington",
    // The midpoint of AT&T Stadium (way 47086748) and Globe Life Field (way
    // 704674261), the two venues the circuit runs around.
    latitude: 32.7477462,
    longitude: -97.0884693
  },
  {
    circuit: "Streets of Markham",
    // The centre of the circuit's own mapped way (way 1548558439).
    latitude: 43.8530637,
    longitude: -79.3100433
  }
]

/** Great-circle distance in kilometres. */
function kmBetween(a: Point, b: Point): number {
  const rad = Math.PI / 180
  const lat1 = a.latitude * rad
  const lat2 = b.latitude * rad
  const h =
    Math.sin((lat2 - lat1) / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(((b.longitude - a.longitude) * rad) / 2) ** 2
  return 2 * 6371.0088 * Math.asin(Math.sqrt(h))
}

type SeedRound = { circuit?: string; latitude?: number; longitude?: number }

function seedRounds(): SeedRound[] {
  const seed = JSON.parse(
    readFileSync(
      path.join(process.cwd(), "data/seeds/multi-series-2026-calendars.json"),
      "utf8"
    )
  ) as { series: Record<string, { rounds: SeedRound[] }> }
  return Object.values(seed.series).flatMap(series => series.rounds)
}

function storedCopies(circuit: string): { source: string; point: Point }[] {
  const copies = seedRounds()
    .filter(round => round.circuit === circuit)
    .map((round, index) => ({
      source: `calendar seed round ${index + 1}`,
      point: { latitude: round.latitude!, longitude: round.longitude! }
    }))
  const snapshot = LOCATOR_CIRCUITS.find(entry => entry.name === circuit)
  if (snapshot) {
    copies.push({
      source: "locator-circuits.json",
      point: { latitude: snapshot.latitude, longitude: snapshot.longitude }
    })
  }
  const basemap = (basemaps as Record<string, Point>)[slugify(circuit)]
  if (basemap) {
    copies.push({ source: "locator-basemaps.json", point: basemap })
  }
  return copies
}

describe("stored circuit points for two street circuits", () => {
  it.each(VENUE_POINTS)(
    "keeps every stored copy of $circuit on its venue",
    venue => {
      const copies = storedCopies(venue.circuit)
      expect(copies.length).toBeGreaterThanOrEqual(3)
      for (const { source, point } of copies) {
        expect(kmBetween(point, venue), source).toBeLessThan(0.5)
      }
    }
  )

  it("still names both circuits in the calendar seed", () => {
    const circuits = new Set(seedRounds().map(round => round.circuit))
    for (const { circuit } of VENUE_POINTS) {
      expect(circuits.has(circuit)).toBe(true)
    }
  })
})
