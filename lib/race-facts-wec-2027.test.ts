import { describe, expect, it } from "vitest"
import { getRaceFactsContent } from "./race-facts-content"
import { officialSessionRows } from "./race-facts"
import { noteSaysOtherDaysPending } from "@/components/races/guide/race-weekend-timeline"

/**
 * [race slug, round, the race page's key on fiawec.com, time zone, race
 * start in UTC] for the 2027 rounds, in calendar order. The organiser's race
 * pages list every practice and qualifying row as TBC and the race with its
 * start time; only the race start is published (read December 21, 2026).
 */
const WEC_2027: ReadonlyArray<
  readonly [string, number, string, string, string]
> = [
  [
    "qatar-1812km-2027-wec-2027",
    1,
    "qatar-1812km-2027",
    "Asia/Qatar",
    "2027-03-27T10:00:00Z"
  ],
  [
    "6-hours-of-imola-2027-wec-2027",
    2,
    "6-hours-of-imola-2027",
    "Europe/Rome",
    "2027-04-11T11:00:00Z"
  ],
  [
    "6-hours-of-silverstone-2027-wec-2027",
    3,
    "6-hours-of-silverstone-2027",
    "Europe/London",
    "2027-04-25T11:30:00Z"
  ],
  [
    "totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027",
    4,
    "totalenergies-6-hours-of-spa-francorchamps-2027",
    "Europe/Brussels",
    "2027-05-15T12:00:00Z"
  ],
  [
    "24-hours-of-le-mans-2027-wec-2027",
    5,
    "24-hours-of-le-mans-2027",
    "Europe/Paris",
    "2027-06-12T14:00:00Z"
  ],
  [
    "rolex-6-hours-of-sao-paulo-2027-wec-2027",
    6,
    "rolex-6-hours-of-sao-paulo-2027",
    "America/Sao_Paulo",
    "2027-07-11T14:30:00Z"
  ],
  [
    "lone-star-le-mans-2027-wec-2027",
    7,
    "lone-star-le-mans-2027",
    "America/Chicago",
    "2027-09-12T18:00:00Z"
  ],
  [
    "6-hours-of-fuji-2027-wec-2027",
    8,
    "6-hours-of-fuji-2027",
    "Asia/Tokyo",
    "2027-09-26T02:00:00Z"
  ],
  [
    "bapco-energies-8-hours-of-bahrain-2027-wec-2027",
    9,
    "bapco-energies-8-hours-of-bahrain-2027",
    "Asia/Bahrain",
    "2027-11-06T11:00:00Z"
  ]
]

const NOTE =
  /^The race starts at \d{1,2}:\d{2} [AP]M local time on [A-Z][a-z]+, [A-Z][a-z]+ \d{1,2}, 2027\. .+ have not been published yet\.$/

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

describe("FIA WEC 2027 race start times", () => {
  it("publishes the race start for each of the nine rounds and nothing else", () => {
    expect(WEC_2027).toHaveLength(9)
    for (const [slug, round, key, tz, startUtc] of WEC_2027) {
      const facts = getRaceFactsContent(slug)
      expect(facts, slug).not.toBeNull()
      expect(facts?.season, slug).toBe(2027)
      expect(facts?.round, slug).toBe(round)
      expect(facts?.circuit_slug, slug).toBeTruthy()
      expect(facts?.sessions_note ?? "", slug).toMatch(NOTE)
      // Every other row on the organiser's page reads TBC.
      expect(
        officialSessionRows(facts).map(s => s.name),
        slug
      ).toEqual(["Race"])
      const race = officialSessionRows(facts)[0]
      expect(race?.start_utc, slug).toBe(startUtc)
      expect(race?.tz, slug).toBe(tz)
      expect(race?.source_url, slug).toBe(
        `https://www.fiawec.com/en/race/${key}`
      )
      // Spa's row carries its own earlier check; the other eight were read on
      // December 21, 2026.
      expect(race?.checked_on, slug).toBe(
        key === "totalenergies-6-hours-of-spa-francorchamps-2027"
          ? "2026-12-07"
          : "2026-12-21"
      )
      // The local time is the instant on the circuit's own clock.
      const instant = new Date(race!.start_utc)
      expect(race!.start_local.slice(0, 16).replace("T", " "), slug).toBe(
        wallClock(instant, tz)
      )
      expect(new Date(race!.start_local).getTime(), slug).toBe(
        instant.getTime()
      )
    }
  })

  it("numbers the rounds 1 to 9 in calendar order", () => {
    expect(WEC_2027.map(([slug]) => getRaceFactsContent(slug)?.round)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9
    ])
    const starts = WEC_2027.map(
      ([slug]) => officialSessionRows(getRaceFactsContent(slug))[0]?.start_utc
    )
    expect(starts).toEqual([...starts].sort())
  })

  it("writes each note in month-first English", () => {
    for (const [slug] of WEC_2027) {
      const note = getRaceFactsContent(slug)?.sessions_note ?? ""
      expect(note, slug).not.toMatch(/\b\d{1,2}\/\d/)
      expect(note, slug).not.toMatch(/\b\d{4}-\d{2}-\d{2}\b/)
    }
  })

  it("names the days still to come, so the timeline never calls a weekend one day", () => {
    // Each page lists the race alone; the timeline prints its one-day line
    // under a single day unless the note says other days are still to come.
    for (const [slug] of WEC_2027) {
      const facts = getRaceFactsContent(slug)
      expect(facts?.sessions, slug).toHaveLength(1)
      expect(noteSaysOtherDaysPending(facts?.sessions_note), slug).toBe(true)
    }
  })
})
