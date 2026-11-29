import { describe, expect, it } from "vitest"
import type { SelectCircuit } from "@/db/schema"
import { slugify } from "@/lib/series"
import {
  circuitHubPath,
  hubCircuitsFromRows,
  isHubRace,
  type HubCircuitRow,
  type HubSeries
} from "./circuit-hubs"

const STAMP = new Date("2026-01-01T00:00:00.000Z")

const F1: HubSeries = { slug: "f1", name: "Formula 1", sortOrder: 0 }
const FE: HubSeries = { slug: "formula-e", name: "Formula E", sortOrder: 1 }
const MOTOGP: HubSeries = { slug: "motogp", name: "MotoGP", sortOrder: 2 }
const WEC: HubSeries = {
  slug: "wec",
  name: "World Endurance Championship",
  sortOrder: 4
}

function circuit(name: string, id = name): SelectCircuit {
  return {
    id,
    name,
    location: "Town",
    country: "Country",
    latitude: "0",
    longitude: "0",
    imageUrl: null,
    trackMapUrl: null,
    timezoneId: null,
    timezoneName: null,
    openf1Key: null,
    openf1ShortName: null,
    websiteUrl: null,
    createdAt: STAMP,
    updatedAt: STAMP
  }
}

function row(
  name: string,
  series: HubSeries,
  overrides: Partial<HubCircuitRow> & { id?: string } = {}
): HubCircuitRow {
  const { id, ...rest } = overrides
  return {
    circuit: circuit(name, id),
    series,
    season: 2027,
    status: "upcoming",
    ...rest
  }
}

describe("circuit hub eligibility", () => {
  it("counts any series from 2026, whether the race is run or to come", () => {
    expect(isHubRace({ season: 2026, status: "completed" })).toBe(true)
    expect(isHubRace({ season: 2027, status: "upcoming" })).toBe(true)
    expect(isHubRace({ season: 2025, status: "completed" })).toBe(false)
    expect(isHubRace({ season: 2027, status: "cancelled" })).toBe(false)
  })

  it("gives a hub to every venue with a qualifying race", () => {
    const hubs = hubCircuitsFromRows([
      row("Sachsenring", MOTOGP),
      row("Fuji Speedway", WEC),
      row("Tokyo Street Circuit", FE),
      row("Hungaroring", F1, { season: 2026, status: "completed" }),
      row("Old Venue", MOTOGP, { season: 2025 }),
      row("Called Off Venue", WEC, { status: "cancelled" })
    ])
    expect(hubs.map(hub => hub.name)).toEqual([
      "Fuji Speedway",
      "Hungaroring",
      "Sachsenring",
      "Tokyo Street Circuit"
    ])
  })

  it("lists each circuit once with its series, Formula 1 first", () => {
    const [hub, ...others] = hubCircuitsFromRows([
      row("Circuit of The Americas", WEC),
      row("Circuit of The Americas", MOTOGP),
      row("Circuit of The Americas", MOTOGP, { season: 2026 }),
      row("Circuit of The Americas", F1),
      row("Circuit of The Americas", FE, { season: 2025 })
    ])
    expect(others).toEqual([])
    expect(hub.series.map(series => series.slug)).toEqual([
      "f1",
      "motogp",
      "wec"
    ])
  })
})

describe("circuit hub slugs", () => {
  const sample = [
    row("Autódromo Hermanos Rodríguez", FE, { id: "b" }),
    row("Autodromo Hermanos Rodriguez", F1, { id: "a" }),
    row("MotorLand Aragón", MOTOGP, { id: "second" }),
    row("MotorLand Aragon", MOTOGP, { id: "first" }),
    row("Sachsenring", MOTOGP, { id: "2" }),
    row("Sachsenring", WEC, { id: "1" }),
    row("Circuit de Monaco", F1),
    row("Circuit de Monaco", FE),
    row("Streets of Long Beach", WEC)
  ]

  it("has no duplicates in the live set", () => {
    const slugs = hubCircuitsFromRows(sample).map(hub => slugify(hub.name))
    expect(slugs).toHaveLength(5)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(circuitHubPath("MotorLand Aragón")).toBe(
      "/circuits/motorland-aragon"
    )
  })

  it("keeps the first in name order, whatever order the rows arrive in", () => {
    for (const rows of [sample, [...sample].reverse()]) {
      const ids = hubCircuitsFromRows(rows).map(hub => hub.id)
      expect(ids).toContain("first")
      expect(ids).not.toContain("second")
      expect(ids).toContain("1")
      expect(ids).not.toContain("2")
    }
  })

  it("never replaces a Formula 1 venue with one without Formula 1", () => {
    const hubs = hubCircuitsFromRows([
      row("Aaa Ring", MOTOGP, { id: "other" }),
      row("Aaa-Ring", F1, { id: "formula-one" })
    ])
    expect(hubs.map(hub => hub.id)).toEqual(["formula-one"])
  })
})
