import { describe, expect, it } from "vitest"
import {
  EXISTING_NASCAR_CIRCUITS,
  isUsCoordinate,
  loadNascar2027Calendar,
  nascar2027RaceSlug,
  validateNascar2027Calendar
} from "@/lib/nascar-2027-calendar"

const calendar = loadNascar2027Calendar()

describe("2027 NASCAR Cup Series calendar data", () => {
  it("validates cleanly", () => {
    expect(validateNascar2027Calendar(calendar)).toEqual([])
  })

  it("holds the full season: 36 points races, 26 venues, the Clash, the All-Star and the two Duels", () => {
    const points = calendar.races.filter(race => race.kind === "points")
    const nonPoints = calendar.races.filter(race => race.kind === "non-points")
    expect(points).toHaveLength(36)
    expect(new Set(points.map(race => race.circuit))).toHaveLength(26)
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
      circuit: "Daytona International Speedway",
      date: "2027-02-21"
    })
    expect(points[35]).toMatchObject({
      round: 36,
      name: "NASCAR Cup Series Championship Race",
      circuit: "Homestead-Miami Speedway",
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
    expect(clash).toMatchObject({ round: 37, kind: "non-points" })
    expect(allStar).toMatchObject({ round: 38, kind: "non-points" })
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
    expect(
      playoff.every(
        race => race.date >= "2027-09-11" && race.date <= "2027-11-14"
      )
    ).toBe(true)
  })

  it("gives every race a slug that ends with -nascar-2027, without duplicates", () => {
    const slugs = calendar.races.map(nascar2027RaceSlug)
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

  it("carries the official event title alongside the stored name", () => {
    for (const race of calendar.races) {
      expect(race.officialName, race.name).not.toBeNull()
      expect((race.officialName as string).length, race.name).toBeGreaterThan(0)
    }
    const atlanta = calendar.races.find(race =>
      race.name.startsWith("NASCAR Cup Series race at Atlanta (February)")
    )
    expect(atlanta?.officialName).toBe("Autotrader 400")
    const kansas = calendar.races.find(
      race => race.name === "NASCAR Cup Series race at Kansas"
    )
    expect(kansas?.officialName).toBe("AdventHealth 400")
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

  it("names the official 2027 venues, including EchoPark Speedway and the San Diego street course", () => {
    const names = calendar.races.map(race => race.name)
    const autotrader = calendar.races.find(
      race => race.officialName === "Autotrader 400"
    )
    expect(autotrader?.circuit).toBe("EchoPark Speedway")
    expect(autotrader?.name).toBe(
      "NASCAR Cup Series race at Atlanta (February)"
    )
    expect(
      calendar.races.find(
        race => race.officialName === "Anduril 250 Race the Base"
      )?.circuit
    ).toBe("San Diego Street Course")
    expect(
      calendar.races.some(race => race.officialName === "AdventHealth 400")
    ).toBe(true)
  })

  it("leaves laps and distance out of the All-Star Race until the feed publishes real figures", () => {
    const allStar = calendar.races.find(
      race => race.name === "NASCAR Cup Series All-Star Race"
    )
    expect(allStar?.laps).toBeUndefined()
    expect(allStar?.distanceMiles).toBeUndefined()
  })

  it("gives every venue that is new to the site real US coordinates and an official website", () => {
    const venues = new Set(calendar.races.map(race => race.circuit))
    for (const name of venues) {
      if ((EXISTING_NASCAR_CIRCUITS as readonly string[]).includes(name)) {
        continue
      }
      const venue = calendar.venues[name]
      expect(venue, name).toBeDefined()
      expect(venue?.latitude, name).not.toBeNull()
      expect(venue?.longitude, name).not.toBeNull()
      expect(
        isUsCoordinate(venue!.latitude as number, venue!.longitude as number),
        name
      ).toBe(true)
      expect(venue?.websiteUrl.startsWith("https://"), name).toBe(true)
    }
  })

  it("reuses the existing site circuits without coordinates", () => {
    for (const venue of EXISTING_NASCAR_CIRCUITS) {
      const race = calendar.races.find(entry => entry.circuit === venue)
      expect(race, venue).toBeDefined()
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

  it("marks the Coca-Cola 600 and the Indianapolis 500 weekend fact in the notes", () => {
    const cocaCola600 = calendar.races.find(
      race => race.name === "Coca-Cola 600"
    )
    expect(cocaCola600?.date).toBe("2027-05-30")
    expect(cocaCola600?.notes.join(" ")).toMatch(/Indianapolis 500/)
  })
})
