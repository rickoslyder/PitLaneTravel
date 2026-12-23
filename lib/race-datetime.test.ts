import { spawnSync } from "node:child_process"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  formatCalendarDayRange,
  formatRaceCalendarDate,
  formatRaceDateRange,
  formatSessionClock,
  isSingleDayRange,
  raceTimeZoneLabel
} from "./race-datetime"

const VEGAS = "2026-11-22T04:00:00.000Z"
const ABU_DHABI = "2026-12-06T13:00:00.000Z"
const DATE_ONLY = "2026-12-06T00:00:00.000Z"
const HOST_ZONES = ["America/Los_Angeles", "America/New_York", "UTC"] as const

function calendarInHostZone(hostZone: string) {
  const source = `
    import { formatRaceCalendarDate } from ${JSON.stringify(path.join(process.cwd(), "lib/race-datetime.ts"))}
    const vegas = formatRaceCalendarDate(${JSON.stringify(VEGAS)}, undefined, "America/Los_Angeles")
    const abuDhabi = formatRaceCalendarDate(${JSON.stringify(ABU_DHABI)}, undefined, "Asia/Dubai")
    const dateOnly = formatRaceCalendarDate(${JSON.stringify(DATE_ONLY)}, undefined, "America/Los_Angeles")
    const localDateOnly = new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    }).format(new Date(${JSON.stringify(DATE_ONLY)}))
    process.stdout.write(JSON.stringify({
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      vegas,
      abuDhabi,
      dateOnly,
      localDateOnly
    }))
  `
  const result = spawnSync(
    process.execPath,
    ["--experimental-strip-types", "--input-type=module", "--eval", source],
    {
      cwd: process.cwd(),
      env: { ...process.env, TZ: hostZone },
      encoding: "utf8"
    }
  )
  expect(result.status, result.stderr).toBe(0)
  return JSON.parse(result.stdout) as {
    tz: string
    vegas: string
    abuDhabi: string
    dateOnly: string
    localDateOnly: string
  }
}

describe("formatRaceCalendarDate", () => {
  it("agrees for Vegas, Abu Dhabi, and a date-only row in LA, New York, and UTC", () => {
    const payloads = HOST_ZONES.map(calendarInHostZone)
    for (const payload of payloads) {
      expect(payload.vegas).toBe("November 21, 2026")
      expect(payload.abuDhabi).toBe("December 6, 2026")
      expect(payload.dateOnly).toBe("December 6, 2026")
    }
    expect(payloads.map(payload => payload.tz)).toEqual([...HOST_ZONES])
    expect(payloads[0]?.localDateOnly).toBe("Dec 5, 2026")
    expect(new Set(payloads.map(payload => payload.vegas)).size).toBe(1)
    expect(new Set(payloads.map(payload => payload.abuDhabi)).size).toBe(1)
    expect(new Set(payloads.map(payload => payload.dateOnly)).size).toBe(1)
  })

  it("keeps the same labels in the current process", () => {
    expect(
      formatRaceCalendarDate(VEGAS, undefined, "America/Los_Angeles")
    ).toBe("November 21, 2026")
    expect(formatRaceCalendarDate(ABU_DHABI, undefined, "Asia/Dubai")).toBe(
      "December 6, 2026"
    )
    expect(
      formatRaceCalendarDate(DATE_ONLY, undefined, "America/Los_Angeles")
    ).toBe("December 6, 2026")
    expect(formatRaceCalendarDate(VEGAS)).toBe("November 22, 2026")
  })
})

describe("session time zone labels", () => {
  it("uses the session date, so winter labels are not the June abbreviations", () => {
    expect(
      raceTimeZoneLabel("America/Los_Angeles", "2026-11-22T04:00:00.000Z")
    ).toBe("PST")
    expect(raceTimeZoneLabel("Europe/London", "2026-01-18T14:00:00.000Z")).toBe(
      "GMT"
    )
    expect(raceTimeZoneLabel("Europe/Paris", "2026-01-18T14:00:00.000Z")).toBe(
      "CET"
    )
    expect(formatSessionClock("20:00", "America/Los_Angeles", VEGAS)).toBe(
      "20:00 PST"
    )
    expect(
      raceTimeZoneLabel("America/Los_Angeles", "2026-06-15T12:00:00.000Z")
    ).toBe("PDT")
  })
})

describe("formatCalendarDayRange", () => {
  it("writes a same-month weekend with one month and an en dash", () => {
    expect(
      formatCalendarDayRange(
        { year: 2027, month: 3, day: 19 },
        { year: 2027, month: 3, day: 21 }
      )
    ).toBe("March 19\u201321, 2027")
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
        { year: 2026, month: 12, day: 30 },
        { year: 2027, month: 1, day: 1 }
      )
    ).toBe("December 30, 2026\u2013January 1, 2027")
  })

  it("collapses a one-day event and swaps a reversed pair", () => {
    const day = { year: 2027, month: 3, day: 21 }
    expect(formatCalendarDayRange(day, day)).toBe("March 21, 2027")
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

describe("isSingleDayRange", () => {
  it("is true only when both ends fall on the same calendar day", () => {
    expect(
      isSingleDayRange("2027-05-08T00:00:00.000Z", "2027-05-08T00:00:00.000Z")
    ).toBe(true)
    expect(
      isSingleDayRange("2026-05-01T00:00:00.000Z", "2026-05-03T00:00:00.000Z")
    ).toBe(false)
  })

  it("reads real start instants in the circuit zone", () => {
    expect(
      isSingleDayRange(
        "2027-05-08T08:00:00.000Z",
        "2027-05-08T20:00:00.000Z",
        "Europe/Berlin"
      )
    ).toBe(true)
  })

  it("is false when an end is missing or unreadable", () => {
    expect(isSingleDayRange("2027-05-08T00:00:00.000Z", null)).toBe(false)
    expect(isSingleDayRange(null, "2027-05-08T00:00:00.000Z")).toBe(false)
    expect(isSingleDayRange(null, null)).toBe(false)
    expect(isSingleDayRange("2027-05-08T00:00:00.000Z", "nonsense")).toBe(false)
  })
})

describe("formatRaceDateRange", () => {
  it("shows a one-day event as a single date", () => {
    expect(
      formatRaceDateRange(
        "2027-05-08T00:00:00.000Z",
        "2027-05-08T00:00:00.000Z"
      )
    ).toBe("May 8, 2027")
    expect(
      formatRaceDateRange(
        "2027-05-08T00:00:00.000Z",
        "2027-05-08T00:00:00.000Z",
        "Europe/Berlin"
      )
    ).toBe("May 8, 2027")
  })

  it("treats two instants on the same calendar day as one date", () => {
    expect(
      formatRaceDateRange(
        "2026-11-22T04:00:00.000Z",
        "2026-11-22T06:00:00.000Z",
        "America/Los_Angeles"
      )
    ).toBe("November 21, 2026")
  })

  it("formats a same-month weekend", () => {
    expect(
      formatRaceDateRange(
        "2026-06-10T00:00:00.000Z",
        "2026-06-14T00:00:00.000Z"
      )
    ).toBe("June 10\u201314, 2026")
  })

  it("formats a weekend across months", () => {
    expect(
      formatRaceDateRange(
        "2026-08-28T00:00:00.000Z",
        "2026-09-01T00:00:00.000Z"
      )
    ).toBe("August 28\u2013September 1, 2026")
  })

  it("reads real start instants in the circuit zone", () => {
    expect(
      formatRaceDateRange(
        "2026-11-20T02:30:00.000Z",
        "2026-11-22T04:00:00.000Z",
        "America/Los_Angeles"
      )
    ).toBe("November 19\u201321, 2026")
  })

  it("falls back to whichever date is valid", () => {
    expect(formatRaceDateRange("", "2026-06-14T00:00:00.000Z")).toBe(
      "June 14, 2026"
    )
    expect(formatRaceDateRange("2026-06-10T00:00:00.000Z", "not a date")).toBe(
      "June 10, 2026"
    )
    expect(formatRaceDateRange(null, null)).toBe("")
  })
})
