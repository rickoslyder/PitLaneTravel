import { readFileSync } from "node:fs"
import path from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import type { RaceFactsSession } from "@/lib/race-facts"
import {
  noteSaysOtherDaysPending,
  RaceWeekendTimeline
} from "./race-weekend-timeline"

const session = (
  name: string,
  startLocal: string,
  tz = "America/Los_Angeles"
): RaceFactsSession =>
  ({
    name,
    start_local: startLocal,
    start_utc: new Date(startLocal).toISOString(),
    tz,
    source_url: "https://www.formula1.com/en/racing/2026/las-vegas",
    checked_on: "2026-12-15"
  }) as RaceFactsSession

const render = (props: Parameters<typeof RaceWeekendTimeline>[0]) =>
  renderToStaticMarkup(createElement(RaceWeekendTimeline, props))

const ONE_DAY = "This is a one-day event"

const lasVegas2026 = [
  session("Practice 1", "2026-11-19T16:30:00-08:00"),
  session("Practice 2", "2026-11-19T20:00:00-08:00"),
  session("Practice 3", "2026-11-20T16:30:00-08:00"),
  session("Qualifying", "2026-11-20T20:00:00-08:00"),
  session("Race", "2026-11-21T20:00:00-08:00")
]

const spaRace2027 = [
  session("Race", "2027-05-15T14:00:00+02:00", "Europe/Brussels")
]

const berlinRace2 = [
  session("Race", "2026-05-03T16:05:00+02:00", "Europe/Berlin")
]

const SPA_DAY = "2027-05-15T00:00:00.000Z"

describe("RaceWeekendTimeline one-day note", () => {
  it("shows the one-day note for an event on a single day with one day of sessions", () => {
    const html = render({
      sessions: spaRace2027,
      weekendStart: SPA_DAY,
      weekendEnd: SPA_DAY,
      timeZoneId: "Europe/Brussels"
    })
    expect(html).toContain(ONE_DAY)
  })

  it("hides the one-day note for a three-day event that lists only one day of sessions", () => {
    // Berlin E-Prix 2026, Race 2: the weekend runs May 1-3 and only the race
    // day has session times listed.
    const html = render({
      sessions: berlinRace2,
      weekendStart: "2026-05-01T00:00:00.000Z",
      weekendEnd: "2026-05-03T00:00:00.000Z",
      timeZoneId: "Europe/Berlin",
      doubleHeader: { part: 2, of: 2 }
    })
    expect(html.match(/<li/g)).toHaveLength(1)
    expect(html).not.toContain(ONE_DAY)
  })

  it("hides the one-day note when the event has no known start and end", () => {
    expect(render({ sessions: spaRace2027 })).not.toContain(ONE_DAY)
    expect(
      render({
        sessions: spaRace2027,
        weekendStart: SPA_DAY,
        weekendEnd: null
      })
    ).not.toContain(ONE_DAY)
  })

  it("drops the one-day note when the timeline lists more than one day", () => {
    const html = render({
      sessions: lasVegas2026,
      weekendStart: "2026-11-19T00:00:00.000Z",
      weekendEnd: "2026-11-19T00:00:00.000Z"
    })
    expect(html.match(/<li/g)).toHaveLength(3)
    expect(html).not.toContain(ONE_DAY)
  })

  it("drops the one-day note when the note says other days are still to come", () => {
    const html = render({
      sessions: spaRace2027,
      weekendStart: SPA_DAY,
      weekendEnd: SPA_DAY,
      note: "The race starts at 2:00 PM local time on Saturday, May 15, 2027. Thursday and Friday session times have not been published yet."
    })
    expect(html).not.toContain(ONE_DAY)
    expect(html).toContain(
      "Thursday and Friday session times have not been published yet."
    )
  })
})

describe("noteSaysOtherDaysPending", () => {
  it("recognises notes that leave other days open", () => {
    for (const note of [
      "Thursday and Friday session times have not been published yet.",
      "Friday practice times are to be confirmed.",
      "Session times for the other days are TBC."
    ]) {
      expect(noteSaysOtherDaysPending(note), note).toBe(true)
    }
  })

  it("ignores notes that do not mention other days", () => {
    for (const note of [
      null,
      "",
      "Session times have not been published yet.",
      "The race starts at 2:00 PM on Saturday.",
      "Saturday gates open at 8:00 AM."
    ]) {
      expect(noteSaysOtherDaysPending(note), String(note)).toBe(false)
    }
  })
})

describe("timeline mobile grid", () => {
  const css = readFileSync(
    path.join(process.cwd(), "styles/race-guide.css"),
    "utf8"
  )

  it("keeps every session in the wide column below 1024px", () => {
    const knob = /\.rg-knob \{([^}]*)\}/.exec(css)?.[1] ?? ""
    expect(knob).toContain("grid-row: 1 / -1")
    expect(knob).not.toContain("span 4")
    expect(css).toMatch(/\.rg-timeline li > p \{\s*grid-column: 2;\s*\}/)
  })
})
