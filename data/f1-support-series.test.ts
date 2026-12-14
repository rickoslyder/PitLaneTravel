import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { RACE_TICKET_STATUS } from "@/data/race-ticket-status"
import { buildRaceSlug } from "@/lib/series"
import {
  F1_SUPPORT_WEEKENDS,
  f1SessionDays,
  f1SessionDaysLine,
  formatSupportDay,
  getF1SupportWeekend,
  listF1SupportWeekends,
  seasonSeriesCount,
  seasonSupercupRaces,
  SUPPORT_SERIES_CHECKED,
  SUPPORT_SERIES_MORE_SOURCES,
  SUPPORT_SERIES_SEASON_NOTES,
  SUPPORT_SERIES_SOURCES,
  SUPPORT_SERIES_KEYS,
  supportSeriesCount,
  supportSourceName,
  supportWeekendDates,
  type F1SupportSeason,
  type SupportSeriesKey
} from "./f1-support-series"

const F1 = {
  name: "Formula 1",
  shortName: "F1",
  slug: "f1",
  eventNoun: "Grand Prix"
}

type SeedRace = {
  name: string
  country: string
  date: string
  sprint?: boolean
  slug?: string
}

function seed(file: string): { races: SeedRace[] } {
  return JSON.parse(
    readFileSync(path.join(process.cwd(), "data/seeds", file), "utf8")
  )
}

function seedSlug(race: SeedRace, season: number): string {
  return race.slug ?? buildRaceSlug(F1, { ...race, season })
}

const OFFICIAL_HOSTS = [
  "formula1.com",
  "fia.com",
  "fiaformula2.com",
  "fiaformula3.com",
  "f1academy.com",
  "porsche.com"
]

function isOfficial(url: string): boolean {
  const host = new URL(url).hostname.toLowerCase()
  return OFFICIAL_HOSTS.some(
    domain => host === domain || host.endsWith(`.${domain}`)
  )
}

function slugsFor(season: F1SupportSeason) {
  return listF1SupportWeekends(season).map(row => row.slug)
}

describe("F1 support series data", () => {
  it("has one row per F1 race page, 25 in 2026 and 24 in 2027", () => {
    expect(listF1SupportWeekends(2026)).toHaveLength(25)
    expect(listF1SupportWeekends(2027)).toHaveLength(24)
    const slugs = F1_SUPPORT_WEEKENDS.map(row => row.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it("matches every 2026 race on the calendar seeds", () => {
    const live = seed("f1-2026-calendar.json").races
    const cancelled = seed("f1-2026-cancelled.json").races
    const liveSlugs = live.map(race => seedSlug(race, 2026))
    const cancelledSlugs = cancelled.map(race => seedSlug(race, 2026))
    const held = listF1SupportWeekends(2026).filter(
      row => row.status === "scheduled"
    )
    expect(held.map(row => row.slug).sort()).toEqual([...liveSlugs].sort())
    expect(
      listF1SupportWeekends(2026)
        .filter(row => row.status === "cancelled")
        .map(row => row.slug)
        .sort()
    ).toEqual([...cancelledSlugs].sort())
  })

  it("puts each 2026 weekend on the seed's race day, in the seed's order, with the seed's Sprint flag", () => {
    const live = seed("f1-2026-calendar.json").races
    for (const [index, race] of live.entries()) {
      const row = getF1SupportWeekend(seedSlug(race, 2026))
      expect(row, race.name).not.toBeNull()
      if (!row || row.status !== "scheduled") throw new Error(race.name)
      expect(row.round).toBe(index + 1)
      const raceDay = Date.parse(race.date.slice(0, 10))
      const lastDay = Date.parse(row.end)
      // A late-evening Las Vegas start lands on the next UTC day.
      expect(Math.abs(raceDay - lastDay)).toBeLessThanOrEqual(86_400_000)
      expect(row.series.sprint, race.name).toBe(race.sprint === true)
    }
  })

  it("matches every 2027 race in the ticket registry", () => {
    const registry = Object.keys(RACE_TICKET_STATUS).filter(slug =>
      slug.endsWith("-f1-2027")
    )
    expect(slugsFor(2027).sort()).toEqual(registry.sort())
  })

  it("lists each season in calendar order with unbroken round numbers", () => {
    for (const season of [2026, 2027] as const) {
      const rows = listF1SupportWeekends(season)
      const starts = rows.map(row => row.start)
      expect(starts).toEqual([...starts].sort())
      const rounds = rows
        .map(row => row.round)
        .filter((round): round is number => round !== null)
      expect(rounds).toEqual(rounds.map((_, index) => index + 1))
      for (const row of rows) {
        expect(row.start <= row.end).toBe(true)
        expect(row.start.startsWith(String(season))).toBe(true)
      }
    }
  })

  it("counts the Sprint weekends: 6 in 2026 and 10 in 2027", () => {
    expect(seasonSeriesCount(2026, "sprint")).toBe(6)
    expect(seasonSeriesCount(2027, "sprint")).toBe(10)
  })

  it("counts Formula 2: 14 weekends in 2026 and in 2027", () => {
    expect(seasonSeriesCount(2026, "f2")).toBe(14)
    expect(seasonSeriesCount(2027, "f2")).toBe(14)
  })

  it("counts Formula 3: 9 weekends in 2026 and 10 in 2027", () => {
    expect(seasonSeriesCount(2026, "f3")).toBe(9)
    expect(seasonSeriesCount(2027, "f3")).toBe(10)
  })

  it("counts F1 Academy: 6 weekends in 2026 and 7 in 2027", () => {
    expect(seasonSeriesCount(2026, "f1Academy")).toBe(6)
    expect(seasonSeriesCount(2027, "f1Academy")).toBe(7)
  })

  it("counts Porsche Supercup: 7 weekends and 8 races in 2026, 8 rounds in 2027", () => {
    expect(seasonSeriesCount(2026, "supercup")).toBe(7)
    expect(seasonSupercupRaces(2026)).toBe(8)
    expect(getF1SupportWeekend("dutch-grand-prix-2026-f1-2026")).toMatchObject({
      supercupRaces: 2
    })
    expect(seasonSeriesCount(2027, "supercup")).toBe(8)
    expect(seasonSupercupRaces(2027)).toBe(8)
  })

  it("gives every Yes a source on an official domain", () => {
    for (const row of F1_SUPPORT_WEEKENDS) {
      if (!row.series) continue
      for (const key of SUPPORT_SERIES_KEYS) {
        if (row.series[key] !== true) continue
        const url = row.sources[key]
        expect(url, `${row.slug} ${key}`).toMatch(/^https:\/\//)
        expect(isOfficial(url), `${row.slug} ${key} ${url}`).toBe(true)
      }
    }
  })

  it("points Porsche Supercup at the official race calendar pages", () => {
    expect(SUPPORT_SERIES_SOURCES[2027].supercup).toBe(
      "https://racing.porsche.com/mobil-1-supercup/race-calendar"
    )
    expect(
      SUPPORT_SERIES_MORE_SOURCES[2026].supercup?.map(source => source.url)
    ).toEqual([
      "https://racing.porsche.com/mobil-1-supercup/race-calendar-2026"
    ])
    for (const season of [2026, 2027] as const) {
      for (const list of Object.values(SUPPORT_SERIES_MORE_SOURCES[season])) {
        for (const source of list ?? []) {
          expect(isOfficial(source.url), source.url).toBe(true)
        }
      }
    }
  })

  it("explains the Formula 3 round that was called off in 2026", () => {
    expect(SUPPORT_SERIES_SEASON_NOTES[2026]).toEqual([
      {
        series: "f3",
        text: "Formula 3 planned 10 rounds in 2026. The Sakhir round in April was called off, so nine ran."
      }
    ])
    expect(SUPPORT_SERIES_SEASON_NOTES[2027]).toEqual([])
    expect(SUPPORT_SERIES_SOURCES[2026].f3).toBe(
      "https://www.fiaformula3.com/Calendar"
    )
  })

  it("gives every scheduled weekend a source for all five series", () => {
    for (const row of F1_SUPPORT_WEEKENDS) {
      if (row.status !== "scheduled") continue
      for (const key of SUPPORT_SERIES_KEYS) {
        expect(isOfficial(row.sources[key]), `${row.slug} ${key}`).toBe(true)
      }
    }
  })

  it("gives cancelled races no support list", () => {
    const cancelled = F1_SUPPORT_WEEKENDS.filter(
      row => row.status === "cancelled"
    )
    expect(cancelled.map(row => row.slug).sort()).toEqual([
      "bahrain-grand-prix-2026-f1-2026",
      "saudi-arabian-grand-prix-2026-f1-2026"
    ])
    for (const row of cancelled) {
      expect(row.series).toBeNull()
      expect(row.sources).toBeNull()
      expect(row.round).toBeNull()
      expect(supportSeriesCount(row)).toBe(0)
    }
    expect(seasonSeriesCount(2026, "f2")).toBe(14)
  })

  it("has no support series at the Sepang Bahrain Grand Prix", () => {
    const row = getF1SupportWeekend(
      "bahrain-grand-prix-in-malaysia-2026-f1-2026"
    )
    expect(row?.status).toBe("scheduled")
    expect(row && supportSeriesCount(row)).toBe(0)
  })

  it("stamps every row with the December 14, 2026 check", () => {
    expect(SUPPORT_SERIES_CHECKED).toBe("2026-12-14")
    for (const row of F1_SUPPORT_WEEKENDS) {
      expect(row.checked).toBe("2026-12-14")
    }
  })

  it("reads a few weekends the way the official calendars do", () => {
    const flags = (slug: string): SupportSeriesKey[] => {
      const row = getF1SupportWeekend(slug)
      if (!row?.series) return []
      return SUPPORT_SERIES_KEYS.filter(key => row.series?.[key] === true)
    }
    expect(flags("monaco-grand-prix-2027-f1-2027")).toEqual([
      "sprint",
      "f2",
      "f3",
      "supercup"
    ])
    expect(flags("british-grand-prix-2027-f1-2027")).toEqual([
      "sprint",
      "f2",
      "f3",
      "f1Academy"
    ])
    expect(flags("belgian-grand-prix-2027-f1-2027")).toEqual(["supercup"])
    expect(flags("miami-grand-prix-2027-f1-2027")).toEqual([])
    expect(flags("dutch-grand-prix-2026-f1-2026")).toEqual([
      "sprint",
      "f1Academy",
      "supercup"
    ])
  })

  it("returns null for a slug it does not hold", () => {
    expect(getF1SupportWeekend("british-grand-prix-2025-f1-2025")).toBeNull()
    expect(getF1SupportWeekend(null)).toBeNull()
    expect(getF1SupportWeekend(undefined)).toBeNull()
  })

  it("writes weekend dates month-first", () => {
    const row = getF1SupportWeekend("british-grand-prix-2027-f1-2027")
    expect(row && supportWeekendDates(row)).toBe("July 2–4, 2027")
    const cross = getF1SupportWeekend("miami-grand-prix-2027-f1-2027")
    expect(cross && supportWeekendDates(cross)).toBe("April 30–May 2, 2027")
  })

  it("keeps internal wording out of the notes", () => {
    for (const row of F1_SUPPORT_WEEKENDS) {
      expect(row.note ?? "").not.toMatch(/\b(TBC|placeholder|coming soon)\b/i)
    }
  })

  it("gives each 2027 Sprint weekend its Sprint and Grand Prix days", () => {
    const days = (slug: string) => {
      const row = getF1SupportWeekend(slug)
      return row ? f1SessionDaysLine(row) : null
    }
    expect(days("british-grand-prix-2027-f1-2027")).toBe(
      "Sprint: Saturday, July 3. Grand Prix: Sunday, July 4."
    )
    expect(days("bahrain-grand-prix-2027-f1-2027")).toBe(
      "Sprint: Saturday, March 13. Grand Prix: Sunday, March 14."
    )
    expect(days("abu-dhabi-grand-prix-2027-f1-2027")).toBe(
      "Sprint: Saturday, December 11. Grand Prix: Sunday, December 12."
    )
    expect(days("miami-grand-prix-2027-f1-2027")).toBe(
      "Grand Prix: Sunday, May 2."
    )
  })

  it("lists a Sprint day for exactly the weekends that have a Sprint", () => {
    const sprintDays = listF1SupportWeekends(2027)
      .map(row => f1SessionDays(row))
      .filter(days => days?.sprint)
    expect(sprintDays).toHaveLength(seasonSeriesCount(2027, "sprint"))
  })

  it("links each 2027 weekend to its Formula 1 race page and leaves Las Vegas without a day", () => {
    for (const row of listF1SupportWeekends(2027)) {
      const days = f1SessionDays(row)
      expect(days?.page, row.slug).toMatch(
        /^https:\/\/www\.formula1\.com\/en\/racing\/2027\/[a-z-]+$/
      )
    }
    const vegas = getF1SupportWeekend("las-vegas-grand-prix-2027-f1-2027")
    expect(vegas && f1SessionDays(vegas)?.race).toBeNull()
    expect(vegas && f1SessionDaysLine(vegas)).toBeNull()
  })

  it("has no session days for 2026 or for a cancelled round", () => {
    for (const row of listF1SupportWeekends(2026)) {
      expect(f1SessionDays(row), row.slug).toBeNull()
    }
  })

  it("writes a weekday and a month-first date", () => {
    expect(formatSupportDay("2027-07-03")).toBe("Saturday, July 3")
  })

  it("names every official page by its publisher, not its address", () => {
    const urls = new Set<string>()
    for (const season of [2026, 2027] as const) {
      for (const url of Object.values(SUPPORT_SERIES_SOURCES[season])) {
        urls.add(url)
      }
    }
    for (const url of urls) {
      expect(supportSourceName(url), url).not.toMatch(/^https?:|\//)
      expect(supportSourceName(url), url).toMatch(
        /Formula|FIA|F1 Academy|Porsche/
      )
    }
  })
})
