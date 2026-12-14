import { describe, expect, it } from "vitest"
import {
  checkDatabaseMatch,
  GATE_DATABASE_MATCH,
  raceSlugFromKey,
  type RaceRow
} from "./g5-database-match"
import { validItem } from "./test-utils"

const NOW = new Date("2027-01-16T12:00:00.000Z")

const SPA_RACE: RaceRow = {
  slug: "belgian-grand-prix-2027-f1-2027",
  status: "upcoming",
  date: new Date("2027-08-29T00:00:00.000Z"),
  weekendStart: new Date("2027-08-27T00:00:00.000Z"),
  weekendEnd: new Date("2027-08-29T00:00:00.000Z"),
  round: 14,
  cancellationReason: null
}

function deps(race: RaceRow | null = SPA_RACE) {
  return {
    getRaceBySlug: async (slug: string) =>
      slug === SPA_RACE.slug ? race : null,
    now: () => NOW
  }
}

describe("g5 database match", () => {
  it("passes when the fact matches the races row", async () => {
    const item = validItem({
      factKey: "date",
      factValue: { date: "2027-08-29" }
    })
    const result = await checkDatabaseMatch(item, deps())
    expect(result.passed).toBe(true)
  })

  it("fails on a date mismatch with the races row", async () => {
    const item = validItem({
      factKey: "date",
      factValue: { date: "2027-09-01" }
    })
    const result = await checkDatabaseMatch(item, deps())
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/do not match the races row/)
  })

  it("fails when the race row is missing", async () => {
    const item = validItem({ raceKey: "nowhere-grand-prix-2027-f1-2027" })
    const result = await checkDatabaseMatch(item, deps(null))
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/no race row found/)
  })

  it("fails an upcoming race with a past date", async () => {
    const item = validItem({
      factKey: "status",
      factValue: { status: "upcoming" }
    })
    const result = await checkDatabaseMatch(
      item,
      deps({
        ...SPA_RACE,
        status: "upcoming",
        date: new Date("2020-01-01T00:00:00.000Z")
      })
    )
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/past/)
  })

  it("fails closed when the race reader throws", async () => {
    const item = validItem()
    const result = await checkDatabaseMatch(item, {
      getRaceBySlug: async () => {
        throw new Error("db down")
      },
      now: () => NOW
    })
    expect(result.passed).toBe(false)
    expect(result.holdReason).toMatch(/db down/)
  })

  it("passes when the item has no race key", async () => {
    const item = validItem({ raceKey: null, factKey: null, factValue: null })
    const result = await checkDatabaseMatch(item, deps())
    expect(result.passed).toBe(true)
  })

  it("compares a cancellation status and reason", async () => {
    const item = validItem({
      factKey: "status",
      factValue: { status: "cancelled", cancellation_reason: "Track works" }
    })
    const result = await checkDatabaseMatch(
      item,
      deps({
        ...SPA_RACE,
        status: "cancelled",
        cancellationReason: "Track works"
      })
    )
    expect(result.passed).toBe(true)
  })

  it("strips the race: prefix from a race key", () => {
    expect(raceSlugFromKey("race:belgian-grand-prix-2027-f1-2027")).toBe(
      "belgian-grand-prix-2027-f1-2027"
    )
    expect(raceSlugFromKey(null)).toBeNull()
  })

  it("exposes the gate name", () => {
    expect(GATE_DATABASE_MATCH).toBe("g5_database_match")
  })
})
