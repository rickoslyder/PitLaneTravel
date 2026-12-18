import { describe, expect, it } from "vitest"
import {
  daysLines,
  daysToRaceDay,
  heroPlaceLines,
  heroStandfirst
} from "./race-hero-copy"

describe("hero standfirst", () => {
  it("takes the first sentence when it is short and plain", () => {
    const standfirst = heroStandfirst(
      "A 2.5-mile oval, a 33-car field and a crowd of 350,000. More follows here."
    )
    expect(standfirst?.text).toBe(
      "A 2.5-mile oval, a 33-car field and a crowd of 350,000."
    )
    expect(standfirst?.fitsMobile).toBe(true)
  })

  it("is null for long, stock or empty copy", () => {
    expect(heroStandfirst(null)).toBeNull()
    expect(heroStandfirst("x".repeat(130))).toBeNull()
    expect(
      heroStandfirst("An unforgettable weekend of racing awaits you.")
    ).toBeNull()
  })

  it("flags a standfirst that is too long for the phone deck", () => {
    const text = `${"Word ".repeat(19).trim()}.`
    expect(text.length).toBeGreaterThan(90)
    expect(text.length).toBeLessThanOrEqual(110)
    expect(heroStandfirst(text)?.fitsMobile).toBe(false)
  })
})

describe("hero place and days", () => {
  it("always names the circuit and adds the city only when it is not carried", () => {
    expect(
      heroPlaceLines({
        circuitName: "Indianapolis Motor Speedway",
        location: "Indianapolis",
        country: "United States"
      })
    ).toEqual({
      short: "Indianapolis Motor Speedway",
      long: "Indianapolis Motor Speedway, United States"
    })
    expect(
      heroPlaceLines({
        circuitName: "Albert Park Circuit",
        location: "Melbourne",
        country: "Australia"
      })
    ).toEqual({
      short: "Albert Park Circuit, Melbourne",
      long: "Albert Park Circuit, Melbourne, Australia"
    })
  })

  it("counts whole days to race day and words them for both sizes", () => {
    const now = new Date("2026-12-17T15:00:00Z")
    expect(daysToRaceDay(new Date("2027-05-30T00:00:00Z"), now)).toBe(164)
    expect(daysToRaceDay(new Date("2026-12-01T00:00:00Z"), now)).toBe(0)
    expect(daysLines(164)).toEqual({
      long: "164 days to race day",
      short: "164 days to go"
    })
    expect(daysLines(1).long).toBe("1 day to race day")
  })
})

describe("heroStandfirst dates", () => {
  it("writes day-first dates month first", () => {
    const line = heroStandfirst(
      "Dates are from the 2027 Formula 1 calendar published on 16 Sep 2026."
    )
    expect(line?.text).toBe(
      "Dates are from the 2027 Formula 1 calendar published on September 16, 2026."
    )
  })
})
