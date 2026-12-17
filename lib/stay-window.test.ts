import { describe, expect, it } from "vitest"
import { stayWindow } from "./stay-window"

describe("stay window", () => {
  it("is the day before to the day after a single-day race", () => {
    expect(stayWindow({ date: "2027-05-23T00:00:00.000Z" })).toEqual({
      arrive: "2027-05-22",
      leave: "2027-05-24"
    })
  })

  it("covers the whole weekend, and both races of a double-header", () => {
    expect(
      stayWindow({
        date: "2027-06-27T00:00:00.000Z",
        weekendStart: "2027-06-25T00:00:00.000Z",
        weekendEnd: "2027-06-27T00:00:00.000Z"
      })
    ).toEqual({ arrive: "2027-06-24", leave: "2027-06-28" })
  })

  it("uses the attendance window for a month-long calendar, never the month", () => {
    expect(
      stayWindow({
        date: "2027-05-30T00:00:00.000Z",
        weekendStart: "2027-05-18T00:00:00.000Z",
        weekendEnd: "2027-05-30T00:00:00.000Z",
        monthLong: true
      })
    ).toEqual({ arrive: "2027-05-27", leave: "2027-05-31" })
  })

  it("is null for a date it cannot read", () => {
    expect(stayWindow({ date: "not a date" })).toBeNull()
  })
})
