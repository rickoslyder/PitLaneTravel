import { describe, expect, it } from "vitest"
import {
  diffNascarCalendar,
  feedVenueToStored,
  normalizeFeedName,
  parseNascarFeed,
  type NascarFeedEvent
} from "@/lib/nascar-2027-diff"
import type {
  Nascar2027Calendar,
  Nascar2027Race
} from "@/lib/nascar-2027-calendar"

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

function race(overrides: Partial<Nascar2027Race>): Nascar2027Race {
  return {
    round: 1,
    feedRaceId: 5700,
    kind: "points",
    name: "Daytona 500",
    slug: "daytona-500-nascar-2027",
    feedName: "DAYTONA 500",
    venueSlug: "daytona-international-speedway",
    circuitName: "Daytona International Speedway",
    location: "Daytona Beach, Florida",
    country: "United States",
    date: "2027-02-21",
    dayOfWeek: "Sunday",
    tvNetwork: "FOX",
    playoffRound: 0,
    startTime: "Not announced yet (checked December 15, 2026)",
    laps: 200,
    distanceMiles: 500,
    sources: [],
    ...overrides
  }
}

function storedCalendar(races: Nascar2027Race[]): Nascar2027Calendar {
  return {
    checkedOn: "2026-12-15",
    season: 2027,
    series: { slug: "nascar", name: "NASCAR Cup Series" },
    sources: {},
    races,
    supportingEvents: [],
    venues: {}
  }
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
          race_date: "2027-02-21T00:00:00",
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

  it("reads the date the snapshot is written from, not the originally scheduled one", () => {
    // The official feed carries both fields. The stored calendar's date comes
    // from race_date (scripts/refresh-nascar-feed.ts), so the comparison reads
    // the same field: a rescheduled race moves race_date.
    const feed = parseNascarFeed({
      series_1: [
        {
          race_id: 5700,
          race_name: "DAYTONA 500",
          track_name: "Daytona International Speedway",
          date_scheduled: "2027-02-21T00:00:00",
          race_date: "2027-02-28T00:00:00",
          scheduled_laps: 200,
          scheduled_distance: 500,
          television_broadcaster: "FOX",
          playoff_round: 0,
          race_type_id: 1
        }
      ]
    })
    expect(feed[0].date).toBe("2027-02-28")
  })

  it("rejects a payload without series_1", () => {
    expect(() => parseNascarFeed({ series_2: [] })).toThrow(/series_1/)
  })
})

describe("feedVenueToStored", () => {
  it("maps lagging feed venue names to the circuit names on the site", () => {
    expect(feedVenueToStored("Atlanta Motor Speedway")).toBe(
      "EchoPark Speedway"
    )
    expect(feedVenueToStored("World Wide Technology Raceway")).toBe(
      "World Wide Technology Raceway (Gateway)"
    )
    expect(feedVenueToStored("Phoenix Raceway")).toBe("Phoenix Raceway")
  })
})

describe("normalizeFeedName", () => {
  it("corrects the typos the snapshot corrects when it is read", () => {
    expect(normalizeFeedName("NSCAR Cup Series Race at Talladega")).toBe(
      "NASCAR Cup Series Race at Talladega"
    )
    expect(normalizeFeedName("DAYTONA 500")).toBe("DAYTONA 500")
  })
})

describe("diffNascarCalendar", () => {
  it("reports no changes when the feed matches the stored calendar", () => {
    const diff = diffNascarCalendar(storedCalendar([race({})]), [event({})])
    expect(diff).toEqual({
      added: [],
      removed: [],
      changed: [],
      unchanged: 1
    })
  })

  it("reports a changed date and a new TV network", () => {
    const diff = diffNascarCalendar(storedCalendar([race({})]), [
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

  it("reports a rescheduled race whose race_date moves and date_scheduled does not", () => {
    const stored = storedCalendar([race({})])
    const feed = parseNascarFeed({
      series_1: [
        {
          race_id: 5700,
          race_name: "DAYTONA 500",
          track_name: "Daytona International Speedway",
          date_scheduled: "2027-02-21T00:00:00",
          race_date: "2027-02-28T00:00:00",
          scheduled_laps: 200,
          scheduled_distance: 500,
          television_broadcaster: "FOX",
          playoff_round: 0,
          race_type_id: 1
        }
      ]
    })
    const diff = diffNascarCalendar(stored, feed)
    expect(diff.changed).toHaveLength(1)
    expect(diff.changed[0].fields).toEqual([
      { field: "date", stored: "2027-02-21", feed: "2027-02-28" }
    ])
    expect(diff.unchanged).toBe(0)
  })

  it("reports events that only the feed has and events only the calendar has", () => {
    const diff = diffNascarCalendar(storedCalendar([race({})]), [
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
    const allStar = race({
      round: 38,
      feedRaceId: 5721,
      kind: "non-points",
      name: "NASCAR Cup Series All-Star Race",
      slug: "nascar-cup-series-all-star-race-nascar-2027",
      feedName: "NASCAR Cup Series All-Star Race",
      venueSlug: "north-wilkesboro-speedway",
      circuitName: "North Wilkesboro Speedway",
      location: "North Wilkesboro, North Carolina",
      date: "2027-05-23",
      dayOfWeek: "Sunday",
      tvNetwork: null,
      laps: null,
      distanceMiles: null
    })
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
    const diff = diffNascarCalendar(storedCalendar([race({})]), [
      event({ trackName: "Atlanta Motor Speedway" })
    ])
    expect(
      diff.changed.find(change => change.fields.some(f => f.field === "venue"))
    ).toBeDefined()
    const atlanta = race({
      round: 2,
      feedRaceId: 5701,
      name: "NASCAR Cup Series race at Atlanta (February)",
      slug: "nascar-cup-series-race-at-atlanta-february-nascar-2027",
      feedName: "NASCAR Cup Series Race at Atlanta",
      venueSlug: "echopark-speedway",
      circuitName: "EchoPark Speedway",
      location: "Hampton, Georgia",
      date: "2027-02-28"
    })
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

  it("does not flag the feed's NSCAR typo as a name change", () => {
    const talladega = race({
      round: 9,
      feedRaceId: 5709,
      name: "NASCAR Cup Series race at Talladega (April)",
      slug: "nascar-cup-series-race-at-talladega-april-nascar-2027",
      feedName: "NASCAR Cup Series Race at Talladega",
      venueSlug: "talladega-superspeedway",
      circuitName: "Talladega Superspeedway",
      location: "Talladega, Alabama",
      date: "2027-04-25",
      dayOfWeek: "Sunday",
      tvNetwork: null,
      laps: 188,
      distanceMiles: 500.08
    })
    const diff = diffNascarCalendar(storedCalendar([talladega]), [
      event({
        raceId: 5709,
        name: "NSCAR Cup Series Race at Talladega",
        trackName: "Talladega Superspeedway",
        date: "2027-04-25",
        laps: 188,
        distance: 500.08,
        tv: ""
      })
    ])
    expect(diff.changed).toHaveLength(0)
  })
})
