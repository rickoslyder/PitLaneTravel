import { describe, expect, it } from "vitest"
import { NASCAR_2027_PLAYOFF_ROUNDS } from "@/data/nascar/calendar-extras"
import {
  EXISTING_NASCAR_CIRCUITS,
  dayOfWeekOf,
  isUsCoordinate,
  loadNascar2027Calendar,
  validateNascar2027Calendar
} from "@/lib/nascar-2027-calendar"

const calendar = loadNascar2027Calendar()

describe("2027 NASCAR Cup Series calendar data", () => {
  it("validates cleanly", () => {
    expect(validateNascar2027Calendar(calendar)).toEqual([])
  })

  it("serves the full season from the snapshot: 36 points races at 26 venues, the Clash, the All-Star Race and the two Duels", () => {
    const points = calendar.races.filter(race => race.kind === "points")
    const nonPoints = calendar.races.filter(race => race.kind === "non-points")
    expect(points).toHaveLength(36)
    expect(new Set(points.map(race => race.venueSlug))).toHaveLength(26)
    expect(nonPoints.map(race => race.name)).toEqual([
      "Wheatley Vodka Clash",
      "NASCAR Cup Series All-Star Race"
    ])
    expect(calendar.supportingEvents.map(event => event.series)).toEqual([
      "Duel 1 at Daytona",
      "Duel 2 at Daytona"
    ])
  })

  it("numbers the points races 1-36 in schedule order, from the Daytona 500 to Homestead-Miami", () => {
    const points = calendar.races.filter(race => race.kind === "points")
    expect(points[0]).toMatchObject({
      round: 1,
      name: "Daytona 500",
      venueSlug: "daytona-international-speedway",
      date: "2027-02-21",
      dayOfWeek: "Sunday"
    })
    expect(points[35]).toMatchObject({
      round: 36,
      name: "NASCAR Cup Series Championship Race",
      venueSlug: "homestead-miami-speedway",
      date: "2027-11-14"
    })
    points.forEach((race, index) => {
      expect(race.round).toBe(index + 1)
    })
  })

  it("keeps the Clash at round 37 and the All-Star Race at round 38 as non-points events", () => {
    const clash = calendar.races.find(
      race => race.name === "Wheatley Vodka Clash"
    )
    const allStar = calendar.races.find(
      race => race.name === "NASCAR Cup Series All-Star Race"
    )
    expect(clash).toMatchObject({
      round: 37,
      kind: "non-points",
      date: "2027-02-13"
    })
    expect(allStar).toMatchObject({
      round: 38,
      kind: "non-points",
      date: "2027-05-23"
    })
  })

  it("marks exactly the ten Chase playoff races", () => {
    const playoff = calendar.races
      .filter(race => race.kind === "points")
      .filter(race => race.playoffRound === 1)
    expect(playoff.map(race => race.name)).toEqual([
      "Cook Out 400",
      "Busch Light at The Glen",
      "NASCAR Cup Series race at New Hampshire",
      "Hollywood Casino 400",
      "South Point 400",
      "Bank of America 400",
      "NASCAR Cup Series race at Phoenix",
      "NASCAR Cup Series race at Talladega (October)",
      "NASCAR Cup Series race at Martinsville (November)",
      "NASCAR Cup Series Championship Race"
    ])
    expect(playoff.map(race => race.round)).toEqual(NASCAR_2027_PLAYOFF_ROUNDS)
  })

  it("gives every race a unique page slug that ends with -nascar-2027", () => {
    const slugs = calendar.races.map(race => race.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) {
      expect(slug.endsWith("-nascar-2027")).toBe(true)
    }
    expect(slugs).toContain("daytona-500-nascar-2027")
    expect(slugs).toContain("cracker-barrel-400-nascar-2027")
    expect(slugs).toContain(
      "nascar-cup-series-race-at-atlanta-february-nascar-2027"
    )
  })

  it("carries an https source with a check date for every race", () => {
    for (const race of calendar.races) {
      expect(race.sources.length, race.name).toBeGreaterThan(0)
      for (const source of race.sources) {
        expect(source.url.startsWith("https://"), race.name).toBe(true)
        expect(source.checkedOn, race.name).toBe("2026-12-15")
      }
    }
  })

  it("stores start times only where announced, otherwise the dated not-announced wording", () => {
    for (const race of calendar.races) {
      expect(race.startTime, race.name).toBe(
        "Not announced yet (checked December 15, 2026)"
      )
    }
  })

  it("matches the day of week against the race day", () => {
    for (const race of calendar.races) {
      expect(race.dayOfWeek, race.name).toBe(dayOfWeekOf(race.date))
    }
  })

  it("gives every venue real US coordinates and an official website", () => {
    for (const [slug, venue] of Object.entries(calendar.venues)) {
      expect(isUsCoordinate(venue.latitude, venue.longitude), slug).toBe(true)
      expect(venue.websiteUrl?.startsWith("https://"), slug).toBe(true)
      expect(venue.coordinatesSourceUrl.startsWith("https://"), slug).toBe(true)
    }
  })

  it("keeps the venue locations as the official track feed writes them", () => {
    expect(calendar.venues["san-diego-street-course"]?.location).toBe(
      "San Diego, California"
    )
    expect(calendar.venues["talladega-superspeedway"]?.location).toBe(
      "Talladega, Alabama"
    )
  })

  it("lists the circuit pages that already exist on the site", () => {
    expect(EXISTING_NASCAR_CIRCUITS).toEqual([
      "circuit-of-the-americas",
      "indianapolis-motor-speedway",
      "kansas-speedway",
      "nashville-superspeedway",
      "phoenix-raceway",
      "world-wide-technology-raceway-gateway"
    ])
    for (const slug of EXISTING_NASCAR_CIRCUITS) {
      expect(calendar.venues[slug], slug).toBeDefined()
    }
  })

  it("attaches the two Duels to the Daytona 500 as supporting events on February 18", () => {
    const daytona500 = calendar.races.find(race => race.name === "Daytona 500")
    for (const event of calendar.supportingEvents) {
      expect(event.parentRound).toBe(daytona500?.round)
      expect(event.parentName).toBe("Daytona 500")
      expect(event.date).toBe("2027-02-18")
      expect(event.dayOfWeek).toBe("Thursday")
      expect(event.round).toBeGreaterThan(0)
    }
  })

  it("runs the Coca-Cola 600 on the same Sunday as the 111th Indianapolis 500", () => {
    const cocaCola600 = calendar.races.find(
      race => race.name === "Coca-Cola 600"
    )
    expect(cocaCola600?.date).toBe("2027-05-30")
    expect(cocaCola600?.dayOfWeek).toBe("Sunday")
  })
})
