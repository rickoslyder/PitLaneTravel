import { describe, expect, it } from "vitest"
import { formatDisplayDates } from "./brand-format"

describe("formatDisplayDates", () => {
  it("rewrites day-first dates month first with the full month", () => {
    expect(
      formatDisplayDates(
        "Provisional. Dates are from the 2027 Formula 1 calendar published on 16 Sep 2026 and can still change."
      )
    ).toBe(
      "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change."
    )
    expect(formatDisplayDates("through 12 December 2027")).toBe(
      "through December 12, 2027"
    )
    expect(formatDisplayDates("on 3 Sept 2026")).toBe("on September 3, 2026")
    expect(formatDisplayDates("checked 1 Oct. 2026")).toBe(
      "checked October 1, 2026"
    )
  })

  it("rewrites day ranges with an en dash", () => {
    expect(formatDisplayDates("(29-30 May 2027, provisional)")).toBe(
      "(May 29–30, 2027, provisional)"
    )
    expect(formatDisplayDates("19–21 March 2027")).toBe("March 19–21, 2027")
  })

  it("leaves everything else alone", () => {
    for (const text of [
      "September 16, 2026",
      "May 29–30, 2027",
      "2026-09-16",
      "Round 22 of 24 in 2027",
      "Turn 16 May be wet",
      "32 Sep 2026",
      "5 laps 2026",
      "Lap 1 Mon 2026"
    ]) {
      expect(formatDisplayDates(text)).toBe(text)
    }
    const once = formatDisplayDates("published on 16 Sep 2026")
    expect(formatDisplayDates(once)).toBe(once)
  })
})
