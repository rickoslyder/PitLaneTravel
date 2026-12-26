import { describe, expect, it } from "vitest"
import { getRaceFactsContent } from "./race-facts-content"

/** [race slug, Formula 1's 2027 page key, Sprint weekend] in round order. */
const F1_2027: ReadonlyArray<readonly [string, string, boolean]> = [
  ["bahrain-grand-prix-2027-f1-2027", "bahrain", true],
  ["saudi-arabian-grand-prix-2027-f1-2027", "saudi-arabia", false],
  ["australian-grand-prix-2027-f1-2027", "australia", true],
  ["japanese-grand-prix-2027-f1-2027", "japan", true],
  ["chinese-grand-prix-2027-f1-2027", "china", false],
  ["miami-grand-prix-2027-f1-2027", "miami", false],
  ["canadian-grand-prix-2027-f1-2027", "canada", true],
  ["monaco-grand-prix-2027-f1-2027", "monaco", true],
  ["portuguese-grand-prix-2027-f1-2027", "portugal", false],
  ["british-grand-prix-2027-f1-2027", "great-britain", true],
  ["austrian-grand-prix-2027-f1-2027", "austria", false],
  ["belgian-grand-prix-2027-f1-2027", "belgium", false],
  ["hungarian-grand-prix-2027-f1-2027", "hungary", false],
  ["italian-grand-prix-2027-f1-2027", "italy", true],
  ["spanish-grand-prix-2027-f1-2027", "spain", false],
  ["azerbaijan-grand-prix-2027-f1-2027", "azerbaijan", false],
  ["turkish-grand-prix-2027-f1-2027", "turkey", false],
  ["singapore-grand-prix-2027-f1-2027", "singapore", false],
  ["united-states-grand-prix-2027-f1-2027", "united-states", false],
  ["mexico-city-grand-prix-2027-f1-2027", "mexico", false],
  ["brazilian-grand-prix-2027-f1-2027", "brazil", true],
  ["las-vegas-grand-prix-2027-f1-2027", "las-vegas", false],
  ["qatar-grand-prix-2027-f1-2027", "qatar", true],
  ["abu-dhabi-grand-prix-2027-f1-2027", "united-arab-emirates", true]
]

const STANDARD = [
  "Practice 1",
  "Practice 2",
  "Practice 3",
  "Qualifying",
  "Race"
]
const SPRINT = [
  "Practice 1",
  "Sprint Qualifying",
  "Sprint",
  "Qualifying",
  "Race"
]

const DAY = /^\d{4}-\d{2}-\d{2}$/
const NOTE =
  /^Session times are from Formula 1's official schedule for the weekend, checked [A-Z][a-z]+ \d{1,2}, \d{4}, and can still change\.$/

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

function daysBetween(first: string, last: string): number {
  return Math.round(
    (Date.parse(last) - Date.parse(first)) / (24 * 60 * 60 * 1000)
  )
}

describe("Formula 1 2027 session times", () => {
  it("lists Formula 1's published sessions for each of the 24 races", () => {
    expect(F1_2027).toHaveLength(24)
    for (const [slug, key, sprint] of F1_2027) {
      const facts = getRaceFactsContent(slug)
      expect(facts, slug).not.toBeNull()
      expect(facts?.series, slug).toBe("Formula 1")
      expect(facts?.season, slug).toBe(2027)
      expect(facts?.circuit_slug, slug).toBeTruthy()
      expect(facts?.sessions_note, slug).toMatch(NOTE)
      const sessions = facts?.sessions ?? []
      expect(
        sessions.map(session => session.name),
        slug
      ).toEqual(sprint ? SPRINT : STANDARD)
      expect(
        sessions.map(session => session.start_utc),
        slug
      ).toEqual([...sessions.map(session => session.start_utc)].sort())
      for (const session of sessions) {
        const label = `${slug} ${session.name}`
        const instant = new Date(session.start_utc)
        expect(session.start_utc.endsWith("Z"), label).toBe(true)
        expect(session.source_url, label).toBe(
          `https://www.formula1.com/en/racing/2027/${key}`
        )
        expect(session.status ?? null, label).toBeNull()
        // The local time is the instant on the circuit's own clock.
        expect(session.start_local.slice(0, 16).replace("T", " "), label).toBe(
          wallClock(instant, session.tz)
        )
        expect(new Date(session.start_local).getTime(), label).toBe(
          instant.getTime()
        )
      }
    }
  })

  it("spans Friday to Sunday, or Thursday to Saturday, and ends with the race", () => {
    for (const [slug] of F1_2027) {
      const facts = getRaceFactsContent(slug)
      const sessions = facts?.sessions ?? []
      expect(facts?.weekend_start, slug).toMatch(DAY)
      expect(facts?.weekend_end, slug).toMatch(DAY)
      expect(facts?.weekend_start, slug).toBe(
        sessions[0]?.start_local.slice(0, 10)
      )
      expect(facts?.weekend_end, slug).toBe(
        sessions[sessions.length - 1]?.start_local.slice(0, 10)
      )
      expect(
        daysBetween(facts!.weekend_start!, facts!.weekend_end!),
        slug
      ).toBe(2)
      const firstDay = new Date(
        Date.parse(`${facts!.weekend_start}T12:00:00Z`)
      ).getUTCDay()
      const lastDay = new Date(
        Date.parse(`${facts!.weekend_end}T12:00:00Z`)
      ).getUTCDay()
      // Friday to Sunday, or the Thursday to Saturday of Las Vegas.
      expect([5, 4], slug).toContain(firstDay)
      expect(lastDay, slug).toBe((firstDay + 2) % 7)
    }
  })

  it("numbers the rounds 1 to 24 in calendar order", () => {
    const rounds = F1_2027.map(([slug]) => getRaceFactsContent(slug)?.round)
    expect(rounds).toEqual(Array.from({ length: 24 }, (_, i) => i + 1))
    const raceStarts = F1_2027.map(([slug]) => {
      const race = getRaceFactsContent(slug)?.sessions.find(
        session => session.name === "Race"
      )
      return race?.start_utc
    })
    expect(raceStarts).toEqual([...raceStarts].sort())
  })

  it("says the race weekend and the session source in month-first English", () => {
    for (const [slug] of F1_2027) {
      const facts = getRaceFactsContent(slug)
      const note = facts?.sessions_note ?? ""
      expect(note, slug).not.toMatch(/\b\d{1,2}\/\d/)
      expect(note, slug).not.toMatch(/\b\d{4}-\d{2}-\d{2}\b/)
    }
  })
})
