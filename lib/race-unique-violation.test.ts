import { describe, expect, it } from "vitest"
import {
  describeRaceUniqueViolation,
  isUniqueViolation,
  uniqueViolationConstraint
} from "./race-unique-violation"

function pgUnique(constraint?: string) {
  return Object.assign(
    new Error("duplicate key value violates unique constraint"),
    {
      code: "23505",
      ...(constraint ? { constraint_name: constraint } : {})
    }
  )
}

describe("race unique-violation messages", () => {
  it("ignores errors that are not unique violations", () => {
    expect(isUniqueViolation(new Error("boom"))).toBe(false)
    expect(isUniqueViolation({ code: "23503" })).toBe(false)
    expect(isUniqueViolation(null)).toBe(false)
    expect(
      describeRaceUniqueViolation(new Error("boom"), { operation: "create" })
    ).toBeNull()
  })

  it("reads the constraint name from the driver error or a wrapped cause", () => {
    expect(uniqueViolationConstraint(pgUnique("races_slug_key"))).toBe(
      "races_slug_key"
    )
    const wrapped = Object.assign(new Error("query failed"), {
      cause: pgUnique("races_series_season_round_active_idx")
    })
    expect(isUniqueViolation(wrapped)).toBe(true)
    expect(uniqueViolationConstraint(wrapped)).toBe(
      "races_series_season_round_active_idx"
    )
    expect(
      uniqueViolationConstraint({ code: "23505", constraint: "races_pkey" })
    ).toBe("races_pkey")
  })

  it("keeps the round messages for the per-season round index", () => {
    const err = pgUnique("races_series_season_round_active_idx")
    expect(
      describeRaceUniqueViolation(err, { operation: "create", round: 7 })
    ).toMatch(/^Round 7 is already taken/)
    expect(describeRaceUniqueViolation(err, { operation: "update" })).toMatch(
      /^That round is already taken/
    )
  })

  it("names the slug when the slug key fires instead of blaming the round", () => {
    const msg = describeRaceUniqueViolation(pgUnique("races_slug_key"), {
      operation: "create",
      round: 3,
      slug: "milwaukee-race-1"
    })
    expect(msg).toContain('"milwaukee-race-1"')
    expect(msg).not.toMatch(/round/i)
    expect(
      describeRaceUniqueViolation(pgUnique("races_slug_key"), {
        operation: "update"
      })
    ).toMatch(/URL slug/)
  })

  it("covers the OpenF1 keys and the primary key", () => {
    expect(
      describeRaceUniqueViolation(pgUnique("races_openf1_meeting_key_key"), {
        operation: "update"
      })
    ).toMatch(/OpenF1 meeting key/)
    expect(
      describeRaceUniqueViolation(pgUnique("races_openf1_session_key_unique"), {
        operation: "update"
      })
    ).toMatch(/OpenF1 session key/)
    expect(
      describeRaceUniqueViolation(pgUnique("races_pkey"), {
        operation: "create"
      })
    ).toMatch(/id already exists/)
  })

  it("reports an unknown constraint by name and handles a missing name", () => {
    expect(
      describeRaceUniqueViolation(pgUnique("races_future_key"), {
        operation: "create",
        round: 1
      })
    ).toBe(
      "This race conflicts with an existing race (unique rule: races_future_key)."
    )
    expect(
      describeRaceUniqueViolation(pgUnique(), { operation: "create", round: 1 })
    ).toMatch(/must be unique/)
  })
})
