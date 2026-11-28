import { describe, expect, it } from "vitest"
import { raceMapRaces } from "./race-map-races"

const NOW = new Date("2026-06-15T12:00:00.000Z")

function race(
  name: string,
  date: string,
  season?: number | null
): { name: string; date: string; season?: number | null } {
  return { name, date, season }
}

describe("raceMapRaces", () => {
  it("drops seasons that are neither the current nor the next year", () => {
    const races = [
      race("Melbourne", "2026-03-08", 2026),
      race("Past season", "2025-03-02", 2025),
      race("Far future", "2028-03-05", 2028)
    ]

    expect(raceMapRaces(races, NOW).map(r => r.name)).toEqual(["Melbourne"])
  })

  it("falls back to the year of the date when season is missing", () => {
    const races = [
      race("No season", "2027-04-11"),
      race("Null season", "2026-09-06", null)
    ]

    expect(raceMapRaces(races, NOW).map(r => r.name)).toEqual([
      "Null season",
      "No season"
    ])
  })

  it("puts unfinished races first, soonest first, then finished races", () => {
    const races = [
      race("Finished opener", "2026-03-08", 2026),
      race("Next year", "2027-03-07", 2027),
      race("Later this year", "2026-08-30", 2026),
      race("Today", "2026-06-15T00:00:00.000Z", 2026),
      race("Finished in spring", "2026-05-01", 2026),
      race("Next week", "2026-06-21", 2026)
    ]

    expect(raceMapRaces(races, NOW).map(r => r.name)).toEqual([
      "Today",
      "Next week",
      "Later this year",
      "Next year",
      "Finished opener",
      "Finished in spring"
    ])
  })

  it("treats midnight UTC on today as unfinished", () => {
    const atMidnight = race("Midnight", "2026-06-15T00:00:00.000Z", 2026)
    const justBefore = race("Yesterday", "2026-06-14T23:59:59.000Z", 2026)

    expect(
      raceMapRaces([justBefore, atMidnight], NOW).map(r => r.name)
    ).toEqual(["Midnight", "Yesterday"])
  })

  it("returns a new array and keeps the original untouched", () => {
    const races = [race("B", "2026-07-01", 2026), race("A", "2026-06-20", 2026)]
    const result = raceMapRaces(races, NOW)

    expect(result).not.toBe(races)
    expect(races.map(r => r.name)).toEqual(["B", "A"])
  })
})
