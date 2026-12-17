import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { NASCAR_VENUE_COORDINATES } from "@/data/nascar/venue-coordinates"
import {
  isNascarRepoRace,
  nascarRepoCircuit,
  nascarRepoRace,
  nascarRepoRaceSlugs
} from "@/lib/nascar/repo-race"
import {
  nascarSeedCircuits,
  nascarSeedRaces,
  nascarSeedSql,
  nascarSeedSupportingEvents
} from "@/lib/nascar/seed"
import { nascarWeekendForRace } from "@/lib/nascar/weekends"
import { nascarWeekendForRaceRow } from "@/lib/nascar/race-page"
import { slugify } from "@/lib/series"

const SEED_FILE = path.join(process.cwd(), "db/seeds/nascar-2027-cup.sql")

describe("NASCAR 2027 seed", () => {
  it("is the file written by the generator", () => {
    expect(readFileSync(SEED_FILE, "utf8")).toBe(nascarSeedSql())
  })

  it("holds 36 points races, the Clash and the All-Star Race", () => {
    const races = nascarSeedRaces()
    expect(races).toHaveLength(38)
    expect(races.filter(race => race.points)).toHaveLength(36)
    expect(races.map(race => race.round)).toEqual(
      Array.from({ length: 38 }, (_, index) => index + 1)
    )
    const byRound = new Map(races.map(race => [race.round, race]))
    expect(byRound.get(1)).toMatchObject({
      name: "Daytona 500",
      date: "2027-02-21T12:00:00.000Z"
    })
    expect(byRound.get(37)).toMatchObject({
      name: "Wheatley Vodka Clash",
      date: "2027-02-13T12:00:00.000Z",
      points: false
    })
    expect(byRound.get(38)).toMatchObject({
      circuitName: "North Wilkesboro Speedway",
      date: "2027-05-23T12:00:00.000Z",
      points: false
    })
    expect(new Set(races.map(race => race.slug)).size).toBe(38)
  })

  it("keeps race days in order for the points races", () => {
    const points = nascarSeedRaces().filter(race => race.points)
    const days = points.map(race => race.date)
    expect(days).toEqual([...days].sort())
  })

  it("seeds the two Duels as supporting events of the Daytona 500", () => {
    expect(nascarSeedSupportingEvents()).toEqual([
      {
        raceSlug: "daytona-500-nascar-2027",
        series: "Duel 1 at Daytona",
        round: 1,
        day: "2027-02-18"
      },
      {
        raceSlug: "daytona-500-nascar-2027",
        series: "Duel 2 at Daytona",
        round: 2,
        day: "2027-02-18"
      }
    ])
  })

  it("names every circuit so that its slug is the venue's page slug", () => {
    const circuits = nascarSeedCircuits()
    expect(circuits).toHaveLength(27)
    const slugs = circuits.map(circuit => slugify(circuit.name))
    expect(new Set(slugs).size).toBe(27)
    expect(slugs).toContain("world-wide-technology-raceway-gateway")
    expect(slugs).toContain("san-diego-street-course")
    for (const race of nascarSeedRaces()) {
      expect(circuits.map(circuit => circuit.name)).toContain(race.circuitName)
    }
  })

  it("gives every circuit coordinates inside the United States, with a source", () => {
    for (const circuit of nascarSeedCircuits()) {
      expect(circuit.latitude).toBeGreaterThan(24)
      expect(circuit.latitude).toBeLessThan(50)
      expect(circuit.longitude).toBeGreaterThan(-125)
      expect(circuit.longitude).toBeLessThan(-66)
    }
    for (const coordinates of Object.values(NASCAR_VENUE_COORDINATES)) {
      expect(coordinates.sourceUrl).toMatch(
        /^https:\/\/en\.wikipedia\.org\/wiki\//
      )
      expect(coordinates.checkedOn).toBe("2026-12-15")
    }
  })

  it("is written to be run twice and to be applied by hand", () => {
    const sql = nascarSeedSql()
    expect(sql).toContain("cf.nascar.com/cacher/2027/race_list_basic.json")
    expect(sql).toContain("2026-12-15")
    // Every INSERT is guarded.
    const inserts = sql.match(/^INSERT INTO /gm) ?? []
    expect(inserts).toHaveLength(4)
    expect(sql.match(/^ON CONFLICT/gm)).toHaveLength(2)
    expect(sql.match(/^WHERE NOT EXISTS/gm)).toHaveLength(2)
    // Never changes or removes a row.
    expect(sql).not.toMatch(/\b(UPDATE|DELETE|DROP|TRUNCATE|ALTER)\b/i)
    expect(sql).toMatch(/^BEGIN;$/m)
    expect(sql).toMatch(/^COMMIT;$/m)
    // Not a migration: the migration runner reads db/migrations only.
    expect(SEED_FILE).not.toContain("migrations")
  })
})

describe("NASCAR races served from the data files", () => {
  it("builds a race for every seeded slug and none for other slugs", () => {
    for (const slug of nascarRepoRaceSlugs()) {
      expect(nascarRepoRace(slug)?.slug).toBe(slug)
    }
    expect(nascarRepoRace("monaco-grand-prix-2026-f1-2026")).toBeNull()
    expect(nascarRepoRace(null)).toBeNull()
  })

  it("matches the seed row for the Daytona 500", () => {
    const race = nascarRepoRace("daytona-500-nascar-2027")
    expect(race).toMatchObject({
      name: "Daytona 500",
      date: "2027-02-21T12:00:00.000Z",
      season: 2027,
      round: 1,
      status: "upcoming",
      series: { slug: "nascar", short_name: "NASCAR" },
      circuit: { name: "Daytona International Speedway" }
    })
    expect(race?.supporting_series.map(event => event.series)).toEqual([
      "Duel 1 at Daytona",
      "Duel 2 at Daytona"
    ])
    const seed = nascarSeedRaces().find(row => row.round === 1)
    expect(race?.description).toBe(seed?.description)
  })

  it("uses ids that are valid UUIDs and recognises its own races", () => {
    const race = nascarRepoRace("daytona-500-nascar-2027")!
    const uuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    expect(race.id).toMatch(uuid)
    expect(race.circuit_id).toMatch(uuid)
    expect(race.series?.id).toMatch(uuid)
    expect(isNascarRepoRace(race)).toBe(true)
    expect(
      isNascarRepoRace({ id: "11111111-1111-4111-8111-111111111111" })
    ).toBe(false)
    const other = nascarRepoRace("coca-cola-600-nascar-2027")!
    expect(other.id).not.toBe(race.id)
  })

  it("finds its weekend and circuit page for every race", () => {
    for (const slug of nascarRepoRaceSlugs()) {
      const race = nascarRepoRace(slug)!
      expect(nascarWeekendForRaceRow(race)?.slug).toBe(slug)
      expect(nascarWeekendForRace(race)?.slug).toBe(slug)
      expect(slugify(race.circuit!.name)).toBe(
        nascarWeekendForRaceRow(race)!.venue.slug
      )
    }
  })

  it("builds the circuit in the shape of the circuit lookup, with nothing made up", () => {
    const circuit = nascarRepoCircuit(
      nascarRepoRace("daytona-500-nascar-2027")!
    )
    expect(circuit).toMatchObject({
      name: "Daytona International Speedway",
      location: "Daytona Beach, Florida",
      country: "United States",
      websiteUrl: "https://www.daytonainternationalspeedway.com/"
    })
    expect(Number(circuit?.latitude)).toBeCloseTo(29.1856, 3)
    expect(circuit?.details).toBeUndefined()
    expect(circuit?.local_attractions).toEqual([])
    expect(circuit?.transport_info).toEqual([])
    expect(circuit?.imageUrl).toBeNull()
  })
})
