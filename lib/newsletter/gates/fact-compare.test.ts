import { describe, expect, it } from "vitest"
import {
  expectedFactValue,
  factContainedIn,
  factsEqual,
  normalizeForCompare
} from "./fact-compare"

describe("fact comparison", () => {
  it("normalises a Date to its calendar date", () => {
    expect(normalizeForCompare(new Date("2027-08-29T00:00:00.000Z"))).toBe(
      "2027-08-29"
    )
  })

  it("normalises an ISO timestamp string to its calendar date", () => {
    expect(normalizeForCompare("2027-08-29T13:00:00.000Z")).toBe("2027-08-29")
    expect(
      factsEqual(
        "2027-08-29T13:00:00.000Z",
        new Date("2027-08-29T00:00:00.000Z")
      )
    ).toBe(true)
  })

  it("treats a date and its ISO day string as equal", () => {
    expect(factsEqual(new Date("2027-08-29T12:00:00.000Z"), "2027-08-29")).toBe(
      true
    )
  })

  it("compares objects regardless of key order", () => {
    expect(factsEqual({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(true)
  })

  it("treats a differing date as unequal", () => {
    expect(factsEqual("2027-08-29", "2027-09-01")).toBe(false)
  })

  it("contains-check ignores extra fields on the actual value", () => {
    expect(
      factContainedIn(
        { status: "cancelled" },
        { status: "cancelled", round: 14 }
      )
    ).toBe(true)
  })

  it("contains-check fails on a missing key", () => {
    expect(factContainedIn({ status: "cancelled" }, { round: 14 })).toBe(false)
  })

  it("extracts the fact_key value from an object fact_value", () => {
    expect(expectedFactValue("status", { status: "cancelled" })).toBe(
      "cancelled"
    )
  })

  it("returns the whole fact_value when fact_key is absent", () => {
    expect(expectedFactValue(null, { status: "cancelled" })).toEqual({
      status: "cancelled"
    })
  })
})
