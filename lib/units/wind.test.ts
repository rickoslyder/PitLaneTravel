import { describe, expect, it } from "vitest"
import { formatWindSpeed } from "@/lib/units/wind"

describe("formatWindSpeed", () => {
  it("shows a US-dataset wind in mph as stored", () => {
    // A 20 mph forecast must not be converted again and read as 12 mph.
    expect(formatWindSpeed("20", "us", true)).toBe("20 mph")
    expect(formatWindSpeed("12.7", "us", true)).toBe("12.7 mph")
  })

  it("converts a US-dataset wind to km/h", () => {
    expect(formatWindSpeed("20", "us", false)).toBe("32 km/h")
  })

  it("converts a metric-dataset wind to mph", () => {
    expect(formatWindSpeed("32.2", "metric", true)).toBe("20 mph")
  })

  it("shows a metric-dataset wind in km/h as stored", () => {
    expect(formatWindSpeed("32.2", "metric", false)).toBe("32.2 km/h")
  })
})
