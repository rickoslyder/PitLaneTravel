import { describe, expect, it } from "vitest"
import {
  diffNascarCalendar,
  feedVenueToStored,
  parseNascarFeed,
  type NascarFeedEvent
} from "@/lib/nascar-2027-diff"
import type { Nascar2027Calendar } from "@/lib/nascar-2027-calendar"

function event(overrides: Partial<NascarFeedEvent>): NascarFeedEvent {
  return {
    raceId: 5700,
    name: "DAYTONA 500",
    trackName: "Daytona International Speedway",
    date: "2027-02-21",
    laps: 200,
    distance: 500,
    tv: "FOX",
    playoffRound: 0,
    raceTypeId: 1,
    ...overrides
  }
}

function storedCalendar(
  races: Nascar2027Calendar["races"],
  supporting: Nascar2027Calendar["supportingEvents"] = []
): Nascar2027Calendar {
  return {
    _note: "",
    checkedOn: "2026-12-15",
    season: 2027,
    series: { slug: "nascar", name: "NASCAR Cup Series" },
    sources: {},
    races,
    supportingEvents: supporting
  }
}

const daytona500 = {
  round: 1,
  feedRaceId: 5700,
  kind: "points" as const,
  name: "Daytona 500 2027",
  displayName: "Daytona 500",
  feedName: "DAYTONA 500",
  announcementName: "Daytona 500 (Daytona International Speedway)",
  circuit: "Daytona International Speedway",
  location: "Daytona Beach, Florida",
  country: "United States",
  date: "2027-02-21",
  dayOfWeek: "Sunday",
  tvNetwork: "FOX",
  tvPartner: "FOX Sports",
  tvSource: "feed" as const,
  playoffRound: 0 as const,
  startTime: "Not announced yet (checked December 15, 2026)",
  description: "",
  notes: [],
  laps: 200,
  distanceMiles: 500,
  sources: [],
  latitude: null,
  longitude: null
}

const allStar = {
  round: 37,
  feedRaceId: 5721,
  kind: "non-points" as const,
  name: "NASCAR Cup Series All-Star Race 2027",
  displayName: "NASCAR Cup Series All-Star Race",
  feedName: "NASCAR Cup Series All-Star Race",
  announcementName: "All-Star Race (North Wilkesboro Speedway)",
  circuit: "North Wilkesboro Speedway",
  location: "North Wilkesboro, North Carolina",
  country: "United States",
  date: "2027-05-23",
  dayOfWeek: "Sunday",
  tvNetwork: null,
  tvPartner: "FOX Sports",
  tvSource: "announcement" as const,
  playoffRound: 0 as const,
  startTime: "Not announced yet (checked December 15, 2026)",
  description: "",
  notes: [],
  sources: [],
  latitude: 36.25,
  longitude: -81.15
}

describe("parseNascarFeed", () => {
  it("parses the Cup series entries from the feed payload", () => {
    const feed = parseNascarFeed({
      series_1: [
        {
          race_id: 5700,
          race_name: " DAYTONA 500",
          track_name: "Daytona International Speedway",
          date_scheduled: "2027-02-21T00:00:00",
          scheduled_laps: 200,
          scheduled_distance: 500,
          television_broadcaster: "FOX",
          playoff_round: 0,
          race_type_id: 1
        }
      ],
      series_2: [],
      series_3: []
    })
    expect(feed).toEqual([
      {
        raceId: 5700,
        name: "DAYTONA 500",
        trackName: "Daytona International Speedway",
        date: "2027-02-21",
        laps: 200,
        distance: 500,
        tv: "FOX",
        playoffRound: 0,
        raceTypeId: 1
      }
    ])
  })

  it("rejects a payload without series_1", () => {
    expect(() => parseNascarFeed({ series_2: [] })).toThrow(/series_1/)
  })
})

describe("feedVenueToStored", () => {
  it("maps lagging feed venue names to the official 2027 names", () => {
    expect(feedVenueToStored("Atlanta Motor Speedway")).toBe(
      "EchoPark Speedway"
    )
    expect(feedVenueToStored("World Wide Technology Raceway")).toBe(
      "World Wide Technology Raceway (Gateway)"
    )
    expect(feedVenueToStored("Phoenix Raceway")).toBe("Phoenix Raceway")
  })
})

describe("diffNascarCalendar", () => {
  it("reports no changes when the feed matches the stored calendar", () => {
    const diff = diffNascarCalendar(storedCalendar([daytona500]), [event({})])
    expect(diff).toEqual({
      added: [],
      removed: [],
      changed: [],
      unchanged: 1
    })
  })

  it("reports a changed date and a new TV network", () => {
    const diff = diffNascarCalendar(storedCalendar([daytona500]), [
      event({ date: "2027-02-28", tv: "FS1" })
    ])
    expect(diff.changed).toHaveLength(1)
    expect(diff.changed[0].fields).toEqual(
      expect.arrayContaining([
        { field: "date", stored: "2027-02-21", feed: "2027-02-28" },
        { field: "tv", stored: "FOX", feed: "FS1" }
      ])
    )
  })

  it("reports events that only the feed has and events only the calendar has", () => {
    const diff = diffNascarCalendar(storedCalendar([daytona500]), [
      event({}),
      event({
        raceId: 5701,
        name: "Autotrader 400",
        trackName: "EchoPark Speedway",
        date: "2027-02-28"
      })
    ])
    expect(diff.added).toHaveLength(1)
    expect(diff.added[0].raceId).toBe(5701)
    expect(diff.removed).toHaveLength(0)
  })

  it("ignores feed placeholder laps and distance when the stored event has none", () => {
    const diff = diffNascarCalendar(storedCalendar([allStar]), [
      event({
        raceId: 5721,
        name: "NASCAR Cup Series All-Star Race",
        trackName: "North Wilkesboro Speedway",
        date: "2027-05-23",
        laps: 1,
        distance: 1,
        tv: ""
      })
    ])
    expect(diff.changed).toHaveLength(0)
    expect(diff.unchanged).toBe(1)
  })

  it("maps the feed's former Atlanta name to EchoPark Speedway", () => {
    const diff = diffNascarCalendar(storedCalendar([daytona500]), [
      event({ trackName: "Atlanta Motor Speedway" })
    ])
    expect(
      diff.changed.find(change => change.fields.some(f => f.field === "venue"))
    ).toBeDefined()
    const atlanta = {
      ...daytona500,
      feedRaceId: 5701,
      name: "Autotrader 400 2027",
      displayName: "Autotrader 400",
      feedName: "NASCAR Cup Series Race at Atlanta",
      circuit: "EchoPark Speedway",
      date: "2027-02-28"
    }
    const match = diffNascarCalendar(storedCalendar([atlanta]), [
      event({
        raceId: 5701,
        name: "NASCAR Cup Series Race at Atlanta",
        trackName: "Atlanta Motor Speedway",
        date: "2027-02-28"
      })
    ])
    expect(match.changed).toHaveLength(0)
  })
})
