import { describe, expect, it } from "vitest"
import { getRaceFactsContent } from "./race-facts-content"
import { officialSessionRows } from "./race-facts"

/**
 * [race slug, round, Formula E's event page key, time zone, session names]
 * for the 2027 races whose session times Formula E had published on
 * December 21, 2026. The second day of a doubleheader lists no race row on
 * Formula E's page.
 */
const FE_2027: ReadonlyArray<
  readonly [string, number, string, string, readonly string[]]
> = [
  [
    "mexico-city-e-prix-2027-formula-e-2027",
    1,
    "mexicocity",
    "America/Mexico_City",
    ["Practice 1", "Practice 2", "Qualifying", "Race"]
  ],
  [
    "austin-e-prix-2027-formula-e-2027",
    2,
    "austin",
    "America/Chicago",
    ["Practice 1", "Practice 2", "Qualifying", "Race"]
  ],
  [
    "miami-e-prix-2027-formula-e-2027",
    3,
    "miami",
    "America/New_York",
    ["Practice 1", "Practice 2", "Qualifying", "Race"]
  ],
  [
    "sao-paulo-e-prix-2027-formula-e-2027",
    4,
    "sao-paulo",
    "America/Sao_Paulo",
    ["Practice 1", "Practice 2", "Qualifying", "Race"]
  ],
  [
    "monaco-e-prix-2027-race-1-formula-e-2027",
    8,
    "monaco",
    "Europe/Monaco",
    ["Practice 1", "Qualifying", "Race"]
  ],
  [
    "monaco-e-prix-2027-race-2-formula-e-2027",
    9,
    "monaco",
    "Europe/Monaco",
    ["Practice 2", "Qualifying"]
  ],
  [
    "madrid-e-prix-2027-race-1-formula-e-2027",
    16,
    "madrid",
    "Europe/Madrid",
    ["Practice 1", "Qualifying", "Race"]
  ],
  [
    "madrid-e-prix-2027-race-2-formula-e-2027",
    17,
    "madrid",
    "Europe/Madrid",
    ["Practice 2", "Qualifying"]
  ]
]

/** `yyyy-MM-dd HH:mm` for an instant on the wall clock of a time zone. */
function wallClock(instant: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).formatToParts(instant)
  const get = (type: string) => parts.find(part => part.type === type)?.value
  return `${get("year")}-${get("month")}-${get("day")} ${get("hour")}:${get("minute")}`
}

const DAY = /^\d{4}-\d{2}-\d{2}$/
const NOTE =
  /^Session times are from Formula E's official event page, in track time, checked [A-Z][a-z]+ \d{1,2}, \d{4}, and can still change\./
const NO_RACE =
  " Formula E's page lists Practice 2 and Qualifying for this day and does not yet list the race start."

describe("Formula E 2027 session times", () => {
  it("lists Formula E's published sessions for each of the eight races", () => {
    expect(FE_2027).toHaveLength(8)
    for (const [slug, round, key, tz, names] of FE_2027) {
      const facts = getRaceFactsContent(slug)
      expect(facts, slug).not.toBeNull()
      expect(facts?.series, slug).toBe("Formula E")
      expect(facts?.season, slug).toBe("2027 (Season 13)")
      expect(facts?.round, slug).toBe(round)
      expect(facts?.circuit_slug, slug).toBeTruthy()
      expect(facts?.sessions_note ?? "", slug).toMatch(NOTE)
      const sessions = facts?.sessions ?? []
      expect(
        sessions.map(session => session.name),
        slug
      ).toEqual(names)
      expect(
        sessions.map(session => session.start_utc),
        slug
      ).toEqual([...sessions.map(session => session.start_utc)].sort())
      for (const session of sessions) {
        const label = `${slug} ${session.name}`
        const instant = new Date(session.start_utc)
        expect(session.start_utc.endsWith("Z"), label).toBe(true)
        expect(session.tz, label).toBe(tz)
        expect(session.source_url, label).toBe(
          `https://www.fiaformulae.com/en/${key}`
        )
        expect(session.status ?? null, label).toBeNull()
        // The local time is the instant on the circuit's own clock.
        expect(session.start_local.slice(0, 16).replace("T", " "), label).toBe(
          wallClock(instant, tz)
        )
        expect(new Date(session.start_local).getTime(), label).toBe(
          instant.getTime()
        )
      }
    }
  })

  it("matches the race start Formula E's calendar gives in UTC for Round 1", () => {
    const race = getRaceFactsContent(FE_2027[0][0])?.sessions.find(
      session => session.name === "Race"
    )
    // "Race starts 16 January 2027 at 21:05 UTC" on fiaformulae.com/en/calendar.
    expect(race?.start_utc).toBe("2027-01-16T21:05:00Z")
    expect(race?.start_local).toBe("2027-01-16T15:05:00-06:00")
  })

  it("says the race day where the race row is published, and says so where it is not", () => {
    for (const [slug, , , , names] of FE_2027) {
      const facts = getRaceFactsContent(slug)
      const sessions = facts?.sessions ?? []
      const hasRace = names.includes("Race")
      expect(facts?.weekend_start, slug).toMatch(DAY)
      expect(facts?.weekend_end, slug).toMatch(DAY)
      expect(facts?.weekend_start, slug).toBe(
        sessions[0]?.start_local.slice(0, 10)
      )
      const last = sessions[sessions.length - 1]?.start_local.slice(0, 10)
      expect(facts?.weekend_end, slug).toBe(last)
      if (hasRace) {
        expect(sessions[sessions.length - 1]?.name, slug).toBe("Race")
        expect(facts?.sessions_note ?? "", slug).not.toContain(NO_RACE.trim())
      } else {
        expect(facts?.sessions_note ?? "", slug).toContain(NO_RACE.trim())
      }
    }
  })

  it("numbers the rounds in calendar order and does not publish the other rounds", () => {
    const rounds = FE_2027.map(([slug]) => getRaceFactsContent(slug)?.round)
    expect(rounds).toEqual([...rounds].sort((a, b) => (a ?? 0) - (b ?? 0)))
    // Formula E had no session table for these rounds on December 21, 2026.
    for (const slug of [
      "sanya-e-prix-2027-formula-e-2027",
      "berlin-e-prix-2027-race-1-formula-e-2027",
      "tokyo-e-prix-2027-race-2-formula-e-2027"
    ]) {
      const facts = getRaceFactsContent(slug)
      expect(facts, slug).not.toBeNull()
      expect(officialSessionRows(facts), slug).toEqual([])
    }
  })
})
