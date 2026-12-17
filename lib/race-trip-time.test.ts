import { describe, expect, it } from "vitest"
import { parseClockTime, ukStartTime } from "@/lib/race-trip-time"

describe("parseClockTime", () => {
  it("reads a 12-hour time inside a sentence", () => {
    expect(parseClockTime("6:00 PM Central Time")).toEqual({
      hour: 18,
      minute: 0
    })
    expect(parseClockTime("12:30 a.m.")).toEqual({ hour: 0, minute: 30 })
  })

  it("reads a 24-hour time and refuses text without one", () => {
    expect(parseClockTime("18:45")).toEqual({ hour: 18, minute: 45 })
    expect(parseClockTime("Not announced yet")).toBeNull()
  })
})

describe("ukStartTime", () => {
  it("puts the Nashville Cup start after midnight in British Summer Time", () => {
    const uk = ukStartTime(
      "2027-06-06",
      { hour: 18, minute: 0 },
      "America/Chicago"
    )
    expect(uk).toEqual({
      clock: "00:00",
      day: "Monday, June 7",
      zone: "BST",
      hoursAhead: 6,
      nextDay: true
    })
  })

  it("reads the gap on the race day, not a fixed offset", () => {
    // The US changes its clocks before the UK in March, so the gap is 4 hours.
    const march = ukStartTime(
      "2027-03-14",
      { hour: 15, minute: 30 },
      "America/Phoenix"
    )
    expect(march.hoursAhead).toBe(7)
    const spring = ukStartTime(
      "2027-03-21",
      { hour: 15, minute: 30 },
      "America/New_York"
    )
    expect(spring.hoursAhead).toBe(4)
    expect(spring.clock).toBe("19:30")
    expect(spring.nextDay).toBe(false)
  })
})
