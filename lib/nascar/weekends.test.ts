import { existsSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { NASCAR_FEED_TRACKS } from "@/data/nascar/feed-2027"
import {
  NASCAR_EXISTING_CIRCUIT_PAGES,
  NASCAR_VENUE_SEEDS
} from "@/data/nascar/venues"
import {
  distanceText,
  weekendFactCards,
  weekendSessionCards
} from "@/lib/nascar/model"
import {
  NASCAR_POINTS_ROUNDS,
  nascarPointsWeekends,
  nascarRoundLabel,
  nascarWeekendBySlug,
  nascarWeekendForRace,
  nascarWeekends
} from "@/lib/nascar/weekends"

describe("2027 Cup weekends", () => {
  const weekends = nascarWeekends()

  it("has 36 points races and two non-points events", () => {
    expect(nascarPointsWeekends()).toHaveLength(NASCAR_POINTS_ROUNDS)
    expect(weekends.filter(w => !w.cup.points)).toHaveLength(2)
  })

  it("numbers points races 1 to 36 by date and the other events after them", () => {
    const rounds = nascarPointsWeekends().map(w => w.round)
    expect(rounds).toEqual(Array.from({ length: 36 }, (_, i) => i + 1))
    const dates = nascarPointsWeekends().map(w => w.cup.date)
    expect([...dates].sort()).toEqual(dates)
    const extra = weekends.filter(w => !w.cup.points).map(w => w.round)
    expect(extra).toEqual([37, 38])
    expect(new Set(weekends.map(w => w.round)).size).toBe(weekends.length)
  })

  it("gives every race page a slug that ends -nascar-2027 and is unique", () => {
    const slugs = weekends.map(w => w.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) expect(slug).toMatch(/-nascar-2027$/)
  })

  it("puts the Daytona 500 first with the Duels folded in", () => {
    const daytona = nascarPointsWeekends()[0]
    expect(daytona.displayName).toBe("Daytona 500")
    expect(daytona.cup.date).toBe("2027-02-21")
    expect(daytona.duels.length).toBeGreaterThan(0)
    expect(weekends.some(w => /duel/i.test(w.displayName))).toBe(false)
  })

  it("has the Nashville triple-header on June 4 to 6, 2027", () => {
    const nashville = nascarWeekendBySlug("cracker-barrel-400-nascar-2027")
    expect(nashville?.start).toBe("2027-06-04")
    expect(nashville?.end).toBe("2027-06-06")
    expect(nashville?.support.map(e => e.series)).toEqual(["truck", "oreilly"])
    expect(nashville?.venue.slug).toBe("nashville-superspeedway")
  })

  it("finds a stored race by slug first and by day and circuit second", () => {
    const bySlug = nascarWeekendForRace({
      slug: "cracker-barrel-400-nascar-2027"
    })
    expect(bySlug?.displayName).toBe("Cracker Barrel 400")
    const byDay = nascarWeekendForRace({
      slug: "something-else",
      date: "2027-06-06",
      season: 2027,
      circuit: { name: "Nashville Superspeedway" }
    })
    expect(byDay?.slug).toBe("cracker-barrel-400-nascar-2027")
    expect(nascarWeekendForRace({ slug: "x", date: "2026-06-06" })).toBeNull()
  })

  it("labels round and non-points events", () => {
    expect(nascarRoundLabel(nascarPointsWeekends()[0])).toBe("Round 1 of 36")
    const clash = weekends.find(w => !w.cup.points)!
    expect(nascarRoundLabel(clash)).toBe("Non-points event")
  })
})

describe("venues", () => {
  it("has a seed, a time zone and a map pin for every track on the schedule", () => {
    const used = new Set(nascarWeekends().map(w => w.venue.trackId))
    for (const id of used) {
      const seed = NASCAR_VENUE_SEEDS.find(s => s.trackId === id)
      expect(seed, `seed for track ${id}`).toBeDefined()
      expect(seed?.timeZone).toMatch(/^America\//)
      expect(NASCAR_FEED_TRACKS.some(t => t.id === id)).toBe(true)
    }
  })

  it("lists only circuit pages that exist on disk", () => {
    for (const slug of NASCAR_EXISTING_CIRCUIT_PAGES) {
      expect(
        existsSync(
          path.join(process.cwd(), "content", "circuit-hubs", `${slug}.json`)
        ),
        slug
      ).toBe(true)
    }
  })
})

describe("race distances", () => {
  const weekends = nascarWeekends()
  const allStarSlug = "nascar-cup-series-all-star-race-nascar-2027"
  const allStar = nascarWeekendBySlug(allStarSlug)!

  it("reads no distance for a race whose feed row holds the one-lap placeholder", () => {
    expect(`${allStar.cup.laps}/${allStar.cup.miles}`).toBe("1/1")
    expect(distanceText(allStar.cup)).toBeNull()
    expect(
      weekendFactCards(allStar, null).find(f => f.id === "distance")?.value
    ).toBeNull()
  })

  it("keeps the placeholder out of the weekend tables that list those races", () => {
    const slugs = [
      allStarSlug,
      "nascar-cup-series-race-at-pocono-nascar-2027",
      "nascar-cup-series-race-at-atlanta-july-nascar-2027"
    ]
    for (const slug of slugs) {
      const cards = weekendSessionCards(nascarWeekendBySlug(slug)!, null)
      expect(
        cards.filter(c => c.distanceText === null).length,
        `${slug} lists a race with no published distance`
      ).toBeGreaterThan(0)
      expect(
        cards.some(c => c.distanceText?.startsWith("1 laps")),
        `${slug} prints the placeholder`
      ).toBe(false)
    }
  })

  it("prints a published distance for every other Cup race", () => {
    for (const weekend of weekends) {
      if (weekend.cup.feedId === allStar.cup.feedId) continue
      expect(distanceText(weekend.cup), weekend.slug).toMatch(
        /^\d+ laps, [\d.]+ miles \(\d+ km\)$/
      )
    }
  })
})
