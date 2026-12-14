import { describe, expect, it } from "vitest"
import {
  completedRaceNextLink,
  raceHasRun,
  showsCompletedRaceState
} from "./completed-race"
import type { FinishedRaceFollowOn } from "./finished-race-next-edition"

const now = new Date("2026-12-14T12:00:00.000Z")
const past = "2026-06-14T12:00:00.000Z"
const future = "2027-06-14T12:00:00.000Z"

const calendar = { href: "/series/motogp", name: "MotoGP" }
function followOn(
  partial: Partial<FinishedRaceFollowOn>
): FinishedRaceFollowOn {
  return {
    sameWeekend: null,
    nextEdition: null,
    circuitHub: null,
    seriesCalendar: calendar,
    ...partial
  }
}

describe("showsCompletedRaceState", () => {
  it("is true for a race that has run", () => {
    expect(
      showsCompletedRaceState(
        { slug: "grand-prix-of-aragon-2026-motogp-2026", date: past },
        now
      )
    ).toBe(true)
    expect(
      showsCompletedRaceState(
        { slug: "x", date: future, status: "completed" },
        now
      )
    ).toBe(true)
  })

  it("is false for an upcoming race", () => {
    expect(showsCompletedRaceState({ slug: "x", date: future }, now)).toBe(
      false
    )
  })

  it("is false for a cancelled race", () => {
    expect(
      showsCompletedRaceState(
        { slug: "x", date: past, status: "cancelled" },
        now
      )
    ).toBe(false)
  })

  it("is false for the WEC rounds that were replaced", () => {
    expect(
      showsCompletedRaceState(
        { slug: "qatar-1812km-2026-wec-2026", date: past, status: "completed" },
        now
      )
    ).toBe(false)
    expect(
      raceHasRun({ slug: "qatar-1812km-2026-wec-2026", date: past }, now)
    ).toBe(false)
  })

  it("leaves Abu Dhabi on its own post-race page", () => {
    expect(
      showsCompletedRaceState(
        { slug: "abu-dhabi-grand-prix-2026-f1-2026", date: past },
        now
      )
    ).toBe(false)
    expect(
      raceHasRun({ slug: "abu-dhabi-grand-prix-2026-f1-2026", date: past }, now)
    ).toBe(true)
  })
})

describe("completedRaceNextLink", () => {
  it("prefers the next edition of the same race in the same series", () => {
    expect(
      completedRaceNextLink(
        followOn({
          nextEdition: {
            href: "/races/aragon-2027",
            name: "Grand Prix of Aragon 2027",
            sameSeries: true
          },
          nextInSeries: { href: "/races/other", name: "Other 2027" }
        })
      )
    ).toEqual({
      kind: "next-edition",
      href: "/races/aragon-2027",
      name: "Grand Prix of Aragon 2027"
    })
  })

  it("falls back to the series' next race when the next edition is another series", () => {
    expect(
      completedRaceNextLink(
        followOn({
          nextEdition: {
            href: "/races/f1-here",
            name: "F1 here",
            sameSeries: false
          },
          nextInSeries: { href: "/races/next", name: "Next race" }
        })
      )
    ).toEqual({ kind: "next-race", href: "/races/next", name: "Next race" })
  })

  it("falls back to the series' next race when there is no later edition", () => {
    expect(
      completedRaceNextLink(
        followOn({ nextInSeries: { href: "/races/next", name: "Next race" } })
      )?.kind
    ).toBe("next-race")
  })

  it("returns null when nothing follows", () => {
    expect(completedRaceNextLink(followOn({}))).toBeNull()
    expect(completedRaceNextLink(null)).toBeNull()
    expect(completedRaceNextLink(undefined)).toBeNull()
  })
})
