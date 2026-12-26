import { describe, expect, it } from "vitest"
import {
  currencyUnit,
  formatBagSize,
  formatCompanionDay,
  formatCompanionTimestamp,
  formatCompanionWeekday,
  formatRainfall,
  formatTemperature,
  formatUtcOffset,
  joinWithAnd,
  monthNameOf
} from "@/lib/companion/format"

describe("companion display formatting", () => {
  it("writes dates month first", () => {
    expect(formatCompanionDay("2027-06-26")).toBe("June 26, 2027")
    expect(formatCompanionDay("2026-12-24T06:00:00Z")).toBe("December 24, 2026")
    expect(formatCompanionDay("not a date")).toBe("not a date")
    expect(formatCompanionTimestamp("2026-12-24T06:05:00.000Z")).toBe(
      "December 24, 2026 at 06:05 UTC"
    )
    expect(formatCompanionWeekday("2027-07-25")).toBe("Sunday, July 25")
    expect(monthNameOf(7)).toBe("July")
  })

  it("joins lists with and, never an ampersand", () => {
    expect(joinWithAnd([])).toBe("")
    expect(joinWithAnd(["C"])).toBe("C")
    expect(joinWithAnd(["C", "E"])).toBe("C and E")
    expect(joinWithAnd(["C", "E", "F"])).toBe("C, E and F")
  })

  it("shows both temperature scales and inches before centimetres", () => {
    expect(formatTemperature(20.5)).toBe("21°C (69°F)")
    expect(formatTemperature(-3)).toBe("-3°C (27°F)")
    expect(formatRainfall(91.3)).toBe("91 mm (3.6 inches)")
    expect(formatRainfall(25.4)).toBe("25 mm (1 inch)")
    expect(formatBagSize(40, 30, 20)).toBe(
      "15.7 × 11.8 × 7.9 inches (40 × 30 × 20 cm)"
    )
  })

  it("works out the UTC offset on race day, so daylight saving is the race's", () => {
    expect(formatUtcOffset("Europe/Brussels", "2027-07-25")).toBe("UTC+2")
    expect(formatUtcOffset("Europe/Brussels", "2027-01-15")).toBe("UTC+1")
    expect(formatUtcOffset("Europe/London", "2027-01-15")).toBe("UTC+0")
    expect(formatUtcOffset("Asia/Kolkata", "2027-01-15")).toBe("UTC+5:30")
    expect(formatUtcOffset("America/Chicago", "2027-07-04")).toBe("UTC-5")
    expect(formatUtcOffset("Nowhere/Land", "2027-07-04")).toBeNull()
    expect(formatUtcOffset("Europe/Brussels", "nope")).toBeNull()
  })

  it("names the three home currencies by symbol", () => {
    expect(currencyUnit("GBP")).toBe("£1")
    expect(currencyUnit("USD")).toBe("$1")
    expect(currencyUnit("EUR")).toBe("€1")
    expect(currencyUnit("JPY")).toBe("1 JPY")
  })
})
