import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { readFileSync } from "node:fs"
import path from "node:path"
import type { RaceFactsSession } from "@/lib/race-facts"
import { RaceWeekendTimeline } from "./race-weekend-timeline"

const TZ = "Europe/Brussels"
const SOURCE = "https://example.com/2027"

function session(name: string, day: string, time: string): RaceFactsSession {
  const local = new Date(`${day}T${time}:00+02:00`)
  return {
    name,
    start_local: `${day}T${time}:00+02:00`,
    start_utc: local.toISOString().replace(".000Z", "Z"),
    tz: TZ,
    source_url: SOURCE
  }
}

const ONE_DAY: RaceFactsSession[] = [session("Race", "2027-05-15", "14:00")]
const THREE_DAYS: RaceFactsSession[] = [
  session("Practice 1", "2027-07-02", "12:30"),
  session("Qualifying", "2027-07-03", "16:00"),
  session("Race", "2027-07-04", "15:00")
]

function render(
  sessions: readonly RaceFactsSession[],
  { singleDay = false, otherRace = null } = {}
): string {
  return renderToStaticMarkup(
    createElement(RaceWeekendTimeline, {
      sessions,
      singleDay,
      otherRace
    })
  )
}

describe("race weekend timeline: the one-day line", () => {
  it("calls a one-day event one day when its one day holds the sessions", () => {
    const html = render(ONE_DAY, { singleDay: true })
    expect(html).toContain("one-day event")
    expect(html).toContain("This is a one-day event.")
  })

  it("does not call a three-day weekend one day because no weekend dates are stored", () => {
    // 18 Formula 1 pages for 2027 store the race day alone, so the page's
    // single-day flag is on while Formula 1 publishes Friday to Sunday.
    const html = render(THREE_DAYS, { singleDay: true })
    expect(html).toContain("Practice 1")
    expect(html.match(/class="rg-day"/g)).toHaveLength(3)
    expect(html).not.toContain("one-day event")
  })

  it("does not call a weekend one day when only the race start is published", () => {
    // A stored three-day weekend with one published session: the Spa page
    // said "The race weekend is May 13–15, 2027" above the one-day line.
    const html = render(ONE_DAY, { singleDay: false })
    expect(html).toContain("Race")
    expect(html).not.toContain("one-day event")
  })

  it("renders nothing without sessions or a second race", () => {
    expect(render([])).toBe("")
  })
})

describe("race weekend timeline: session rows beside the day marker", () => {
  it("lists four sessions on one day, as a MotoGP Saturday does", () => {
    const saturday = [
      session("Free Practice 2", "2026-08-29", "10:10"),
      session("Qualifying 1", "2026-08-29", "10:50"),
      session("Qualifying 2", "2026-08-29", "11:15"),
      session("Tissot Sprint", "2026-08-29", "15:00")
    ]
    const html = render(saturday)
    expect(html.match(/class="rg-day"/g)).toHaveLength(1)
    expect(html.match(/data-session-status="scheduled"/g)).toHaveLength(4)
    expect(html).toContain("Tissot Sprint")
  })

  it("keeps every session row in the text column on phones", () => {
    const css = readFileSync(
      path.join(process.cwd(), "styles/race-guide.css"),
      "utf8"
    )
    expect(css).toMatch(
      /\.rg-timeline li > p:not\(\.rg-day\)\s*\{\s*grid-column:\s*2;?\s*\}/
    )
  })
})
