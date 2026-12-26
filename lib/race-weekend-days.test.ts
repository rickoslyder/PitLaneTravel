import { describe, expect, it } from "vitest"
import {
  attendanceWindow,
  groupSessionsByDay,
  splitAttendanceDays
} from "./race-weekend-days"

const session = (name: string, local: string, utc: string) => ({
  name,
  start_local: local,
  start_utc: utc,
  tz: "Europe/Amsterdam",
  checked_on: "2027-06-15"
})

describe("weekend days", () => {
  it("groups sessions by local day in time order", () => {
    const days = groupSessionsByDay([
      session("Race", "2027-06-27T15:00:00", "2027-06-27T13:00:00Z"),
      session("Practice 2", "2027-06-25T15:00:00", "2027-06-25T13:00:00Z"),
      session("Practice 1", "2027-06-25T11:00:00", "2027-06-25T09:00:00Z")
    ])
    expect(days.map(day => day.date)).toEqual(["2027-06-25", "2027-06-27"])
    expect(days[0].sessions.map(item => item.name)).toEqual([
      "Practice 1",
      "Practice 2"
    ])
  })

  it("splits a month-long calendar into attendance days and the rest", () => {
    const days = [
      "2027-04-29",
      "2027-05-14",
      "2027-05-18",
      "2027-05-21",
      "2027-05-27",
      "2027-05-28",
      "2027-05-30",
      "2027-05-31"
    ].map(date => ({ date }))
    const split = splitAttendanceDays(days, ["2027-05-30"])
    expect(split.split).toBe(true)
    expect(split.attendance.map(day => day.date)).toEqual([
      "2027-05-27",
      "2027-05-28",
      "2027-05-30",
      "2027-05-31"
    ])
    expect(split.rest).toHaveLength(4)
    expect(splitAttendanceDays(days.slice(0, 3), ["2027-05-30"]).split).toBe(
      false
    )
  })

  it("gives flights the attendance window, not the month", () => {
    expect(attendanceWindow(["2027-05-30"])).toEqual({
      from: "2027-05-27",
      to: "2027-05-31"
    })
    expect(attendanceWindow(null)).toBeNull()
  })
})
