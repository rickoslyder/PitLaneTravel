import { describe, expect, it } from "vitest"
import {
  formatCalendarDay,
  formatCalendarDayRange,
  formatIsoCalendarDay,
  formatDayFirstDatesInText
} from "./format-date"

describe("formatCalendarDay", () => {
  it("writes a single day month first with the full month", () => {
    expect(formatCalendarDay({ year: 2027, month: 5, day: 15 })).toBe(
      "May 15, 2027"
    )
    expect(formatCalendarDay({ year: 2026, month: 9, day: 16 })).toBe(
      "September 16, 2026"
    )
  })
})

describe("formatCalendarDayRange", () => {
  it("keeps the month once for a same-month range", () => {
    expect(
      formatCalendarDayRange(
        { year: 2027, month: 7, day: 9 },
        { year: 2027, month: 7, day: 11 }
      )
    ).toBe("July 9\u201311, 2027")
  })

  it("names both months across a month boundary", () => {
    expect(
      formatCalendarDayRange(
        { year: 2027, month: 3, day: 30 },
        { year: 2027, month: 4, day: 1 }
      )
    ).toBe("March 30\u2013April 1, 2027")
  })

  it("names both years across a year boundary", () => {
    expect(
      formatCalendarDayRange(
        { year: 2026, month: 12, day: 31 },
        { year: 2027, month: 1, day: 2 }
      )
    ).toBe("December 31, 2026\u2013January 2, 2027")
  })

  it("collapses a one-day range and swaps a reversed pair", () => {
    const day = { year: 2027, month: 5, day: 15 }
    expect(formatCalendarDayRange(day, day)).toBe("May 15, 2027")
    expect(
      formatCalendarDayRange(
        { year: 2027, month: 3, day: 21 },
        { year: 2027, month: 3, day: 19 }
      )
    ).toBe("March 19\u201321, 2027")
  })

  it("never uses a hyphen or spaces around the dash", () => {
    const label = formatCalendarDayRange(
      { year: 2027, month: 7, day: 9 },
      { year: 2027, month: 7, day: 11 }
    )
    expect(label).not.toMatch(/ - |-| \u2013 /)
  })
})

describe("formatIsoCalendarDay", () => {
  it("formats a date-only ISO string month first", () => {
    expect(formatIsoCalendarDay("2026-11-28")).toBe("November 28, 2026")
    expect(formatIsoCalendarDay("2026-09-16")).toBe("September 16, 2026")
  })

  it("accepts a longer ISO stamp and its leading date", () => {
    expect(formatIsoCalendarDay("2026-11-28T00:00:00.000Z")).toBe(
      "November 28, 2026"
    )
  })

  it("returns the input unchanged when it is not a real calendar day", () => {
    expect(formatIsoCalendarDay("not a date")).toBe("not a date")
    expect(formatIsoCalendarDay("2026-13-01")).toBe("2026-13-01")
    expect(formatIsoCalendarDay(null)).toBe("")
    expect(formatIsoCalendarDay(undefined)).toBe("")
  })
})

describe("formatDayFirstDatesInText", () => {
  it("moves day-first dates in copy to month-first", () => {
    expect(
      formatDayFirstDatesInText(
        "announced 14 March 2026. On 26 July 2026 the race moved, and it ran on 4 October 2026."
      )
    ).toBe(
      "announced March 14, 2026. On July 26, 2026 the race moved, and it ran on October 4, 2026."
    )
    expect(formatDayFirstDatesInText("28 Nov")).toBe("Nov 28")
    expect(formatDayFirstDatesInText("13–15 May")).toBe("May 13–15")
    expect(formatDayFirstDatesInText("26–27 June 2027")).toBe(
      "June 26–27, 2027"
    )
    expect(formatDayFirstDatesInText("opened on 9 and 10 November")).toBe(
      "opened on November 9 and 10"
    )
    expect(formatDayFirstDatesInText("6 and 8–13 Jun")).toBe("Jun 6 and 8–13")
    expect(
      formatDayFirstDatesInText("phases ran on 9, 12 and 16 November")
    ).toBe("phases ran on November 9, 12 and 16")
    expect(
      formatDayFirstDatesInText("Wednesday 9 December 2026 at 16:00 CET")
    ).toBe("Wednesday, December 9, 2026 at 16:00 CET")
  })

  it("moves weekday ranges, 'to' ranges and dotted dates to month-first", () => {
    expect(
      formatDayFirstDatesInText("had Thu 5–Fri 6 Nov 2026, from 09:00")
    ).toBe("had Thu, Nov 5–Fri, Nov 6, 2026, from 09:00")
    expect(formatDayFirstDatesInText("ran Mon 9–Tue 10 Nov 2026")).toBe(
      "ran Mon, Nov 9–Tue, Nov 10, 2026"
    )
    expect(formatDayFirstDatesInText("valid 2 to 7 December")).toBe(
      "valid December 2 to 7"
    )
    expect(formatDayFirstDatesInText("13 to 16 May")).toBe("May 13 to 16")
    expect(formatDayFirstDatesInText("15% until 30.11.2026")).toBe(
      "15% until November 30, 2026"
    )
  })

  it("moves weekday-to-weekday 'to' ranges to month-first", () => {
    expect(formatDayFirstDatesInText("Fri 24 to Sun 26 Sep 2027")).toBe(
      "Fri, Sep 24 to Sun, Sep 26, 2027"
    )
    expect(
      formatDayFirstDatesInText(
        "from Friday 4 June to midday on Monday 14 June 2027"
      )
    ).toBe("from Friday, June 4 to midday on Monday, June 14, 2027")
    expect(
      formatDayFirstDatesInText(
        "open from Thursday 8 July to Monday 12 July 2027"
      )
    ).toBe("open from Thursday, July 8 to Monday, July 12, 2027")
  })

  it("handles weekday-to-weekday ranges without a year, and leaves month-first ones", () => {
    expect(formatDayFirstDatesInText("Fri 24 to Sun 26 Sep")).toBe(
      "Fri, Sep 24 to Sun, Sep 26"
    )
    expect(
      formatDayFirstDatesInText(
        "the areas are open from Friday, June 4 to midday on Monday, June 14, 2027"
      )
    ).toBe(
      "the areas are open from Friday, June 4 to midday on Monday, June 14, 2027"
    )
  })

  it("leaves month-first dates unchanged", () => {
    expect(formatDayFirstDatesInText("March 14, 2026")).toBe("March 14, 2026")
    expect(formatDayFirstDatesInText("Nov 28")).toBe("Nov 28")
    expect(formatDayFirstDatesInText("May 13–15")).toBe("May 13–15")
  })
})
