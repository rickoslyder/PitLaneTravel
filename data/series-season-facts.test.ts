import { existsSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { SERIES } from "@/config/series"
import { OFFICIAL_PACKAGE_RACES } from "@/data/official-packages"
import {
  SERIES_FACTS_CHECKED_ON,
  SERIES_SEASONS,
  seriesSeason,
  type SeasonVenue
} from "@/data/series-season-facts"
import { NASCAR_FEED_SOURCES } from "@/data/nascar/feed-2027"
import { hubPhoto } from "@/lib/hub-photos"
import {
  nascarPointsWeekends,
  nascarVenues,
  nascarWeekends
} from "@/lib/nascar/weekends"

const ISO = /^\d{4}-\d{2}-\d{2}$/
const root = process.cwd()

function hubExists(slug: string): boolean {
  return (
    existsSync(path.join(root, "content/circuit-hubs", `${slug}.json`)) ||
    existsSync(path.join(root, "content/indycar-venues", `${slug}.ts`))
  )
}

describe("2027 season facts", () => {
  it("has a season for every series the site covers", () => {
    for (const entry of SERIES) {
      expect(seriesSeason(entry.slug), entry.slug).not.toBeNull()
    }
    expect(Object.keys(SERIES_SEASONS).sort()).toEqual(
      SERIES.map(entry => entry.slug).sort()
    )
  })

  describe.each(Object.values(SERIES_SEASONS))("$slug", season => {
    it("cites an official page with a checked date", () => {
      expect(season.sources.length).toBeGreaterThan(0)
      for (const source of season.sources) {
        expect(source.url).toMatch(/^https:\/\//)
        expect(source.name.length).toBeGreaterThan(3)
      }
      expect(season.checkedOn).toMatch(ISO)
      expect(season.checkedOn).toBe(SERIES_FACTS_CHECKED_ON)
    })

    it("has facts, and an opener and finale inside the season", () => {
      expect(season.facts.length).toBeGreaterThanOrEqual(3)
      expect(season.count).toBeGreaterThan(0)
      for (const day of [
        season.opener.start,
        season.opener.end,
        season.finale.start,
        season.finale.end
      ]) {
        expect(day).toMatch(ISO)
        expect(day.startsWith(String(season.season))).toBe(true)
      }
      expect(season.opener.start <= season.finale.end).toBe(true)
    })

    it("shows at least three venue cards, each with its own credited photograph", () => {
      const cards = season.venues.slice(1)
      expect(cards.length).toBeGreaterThanOrEqual(3)
      const bySrc = new Map<string, string>()
      for (const venue of season.venues) {
        const photo = hubPhoto(venue.circuitSlug)
        expect(
          photo,
          `${venue.circuitSlug} has no credited photograph`
        ).not.toBeNull()
        if (!photo) continue
        expect(photo.author.length).toBeGreaterThan(0)
        expect(photo.licence.length).toBeGreaterThan(0)
        expect(photo.licenceUrl).toMatch(/^https:\/\//)
        expect(photo.sourceUrl).toMatch(/^https:\/\//)
        // A venue card shows the venue, not riders or cars at speed.
        expect(photo.src, photo.src).not.toContain("motogp-leaders")
        expect(photo.src, photo.src).not.toContain("sachsenring-motogp")
        expect(
          existsSync(path.join(root, "public", photo.src)),
          photo.src
        ).toBe(true)
        // One photograph is never shown for two different venues on a page.
        const other = bySrc.get(photo.src)
        expect(other === undefined || other === venue.circuitSlug).toBe(true)
        bySrc.set(photo.src, venue.circuitSlug)
      }
    })

    it("links each card to an existing circuit page", () => {
      for (const venue of season.venues) {
        expect(hubExists(venue.circuitSlug), venue.circuitSlug).toBe(true)
      }
    })

    it("keeps card dates real and in calendar order", () => {
      const cards: readonly SeasonVenue[] = season.venues.slice(1)
      for (const venue of season.venues) {
        expect(venue.start).toMatch(ISO)
        expect(venue.end).toMatch(ISO)
        expect(venue.start <= venue.end).toBe(true)
        expect(venue.start.startsWith(String(season.season))).toBe(true)
        if (venue.dateKind === "race-day") {
          expect(venue.end).toBe(venue.start)
        }
      }
      const starts = cards.map(venue => venue.start)
      expect([...starts].sort()).toEqual(starts)
    })
  })

  it("matches the NASCAR facts to the schedule feed", () => {
    const nascar = seriesSeason("nascar")!
    const points = nascarPointsWeekends()
    expect(nascar.count).toBe(points.length)
    expect(nascar.opener.start).toBe(points[0].cup.date)
    expect(nascar.finale.start).toBe(points[points.length - 1].cup.date)
    expect(nascar.sources[0].url).toBe(NASCAR_FEED_SOURCES.schedule.url)
    expect(nascar.checkedOn).toBe(NASCAR_FEED_SOURCES.schedule.checkedOn)
    expect(nascar.facts.find(fact => fact.label === "Venues")?.value).toBe(
      String(nascarVenues().length)
    )
    for (const venue of nascar.venues) {
      const weekend = nascarWeekends().find(
        entry =>
          entry.venue.slug === venue.circuitSlug &&
          entry.cup.date === venue.start
      )
      expect(weekend, venue.circuitSlug).toBeDefined()
      expect(weekend?.round).toBe(venue.round)
    }
  })

  it("matches the F1 round numbers and dates on the packages list", () => {
    const f1 = seriesSeason("f1")
    expect(f1?.count).toBe(24)
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec"
    ]
    for (const venue of f1?.venues ?? []) {
      const race = OFFICIAL_PACKAGE_RACES.find(
        entry => entry.circuitSlug === venue.circuitSlug
      )
      expect(race, venue.circuitSlug).toBeDefined()
      expect(race?.round).toBe(venue.round)
      const [, month, day] = venue.start.split("-").map(Number)
      const [, endMonth, endDay] = venue.end.split("-").map(Number)
      expect(race?.dates.startsWith(`${months[month - 1]} ${day}`)).toBe(true)
      expect(race?.dates).toContain(
        month === endMonth
          ? `–${endDay},`
          : `–${months[endMonth - 1]} ${endDay},`
      )
    }
  })

  it("never uses wording the site avoids for unpublished facts", () => {
    const text = JSON.stringify(SERIES_SEASONS)
    expect(text).not.toMatch(/coming soon|\bTBC\b|to be confirmed/i)
  })
})
