import { describe, expect, it } from "vitest"
import { parseVisualCrossingTimeline } from "@/lib/cron/visual-crossing"

function day(overrides: Record<string, unknown> = {}) {
  return {
    datetime: "2026-12-26",
    tempmax: 11.2,
    tempmin: 3.1,
    temp: 7,
    feelslike: 5.5,
    dew: 2.1,
    humidity: 81.4,
    precip: 0.4,
    precipprob: 35.5,
    windspeed: 18.7,
    winddir: 240,
    pressure: 1012,
    cloudcover: 70,
    visibility: 9.9,
    uvindex: 1,
    sunrise: "08:34:02",
    sunset: "16:32:11",
    conditions: "Partially cloudy",
    icon: "partly-cloudy-day",
    stations: ["EBLG"],
    source: "fcst",
    ...overrides
  }
}

describe("parseVisualCrossingTimeline", () => {
  it("accepts a normal response and ignores fields the provider adds", () => {
    const parsed = parseVisualCrossingTimeline({
      queryCost: 1,
      days: [day(), day({ datetime: "2026-12-27" })]
    })
    expect(parsed?.skippedDays).toBe(0)
    expect(parsed?.days).toHaveLength(2)
    expect(parsed?.days[0].tempmax).toBe(11.2)
  })

  it("keeps a day whose optional values are null", () => {
    const parsed = parseVisualCrossingTimeline({
      days: [day({ pressure: null, visibility: null, uvindex: null })]
    })
    expect(parsed?.days).toHaveLength(1)
    expect(parsed?.skippedDays).toBe(0)
  })

  it("skips and counts a day that lacks a value the table requires", () => {
    const parsed = parseVisualCrossingTimeline({
      days: [
        day(),
        day({ datetime: "2026-12-27", precip: null }),
        day({ datetime: "2026-12-28", tempmax: "warm" }),
        day({ datetime: "27 December" })
      ]
    })
    expect(parsed?.days.map(d => d.datetime)).toEqual(["2026-12-26"])
    expect(parsed?.skippedDays).toBe(3)
  })

  it("returns null for anything that is not a usable timeline", () => {
    for (const value of [
      null,
      undefined,
      "<html>rate limited</html>",
      {},
      { days: [] },
      { days: "none" },
      { days: [day({ precip: null })] }
    ]) {
      expect(parseVisualCrossingTimeline(value)).toBeNull()
    }
  })
})
