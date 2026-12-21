import { describe, expect, it } from "vitest"
import { INDYCAR_2027_TRACKER } from "@/data/guides/indycar-2027-ticket-tracker"
import { BARBER_MOTORSPORTS_PARK } from "./barber-motorsports-park"
import { CIRCUIT_DE_BARCELONA_CATALUNYA } from "./circuit-de-barcelona-catalunya"
import { INDIANAPOLIS_MOTOR_SPEEDWAY } from "./indianapolis-motor-speedway"
import { INDIANAPOLIS_MOTOR_SPEEDWAY_ROAD_COURSE } from "./indianapolis-motor-speedway-road-course"
import { KANSAS_SPEEDWAY } from "./kansas-speedway"
import { MID_OHIO_SPORTS_CAR_COURSE } from "./mid-ohio-sports-car-course"
import { MILWAUKEE_MILE } from "./milwaukee-mile"
import { PHOENIX_RACEWAY } from "./phoenix-raceway"
import { PORTLAND_INTERNATIONAL_RACEWAY } from "./portland-international-raceway"
import { ROAD_AMERICA } from "./road-america"
import { STREETS_OF_ARLINGTON } from "./streets-of-arlington"
import { STREETS_OF_DETROIT } from "./streets-of-detroit"
import { STREETS_OF_LONG_BEACH } from "./streets-of-long-beach"
import { STREETS_OF_MARKHAM } from "./streets-of-markham"
import { STREETS_OF_ST_PETERSBURG } from "./streets-of-st-petersburg"
import type { IndyCarRacePage, IndyCarScheduleDay, IndyCarVenue } from "./types"
import { WEATHERTECH_RACEWAY_LAGUNA_SECA } from "./weathertech-raceway-laguna-seca"
import { WORLD_WIDE_TECHNOLOGY_RACEWAY } from "./world-wide-technology-raceway-gateway"

/**
 * The start of every 2027 IndyCar race, as IndyCar's schedule publishes it
 * (https://www.indycar.com/Schedule, read December 21, 2026). Practice,
 * qualifying and gate times are still to come, so each page says the race
 * start and keeps the rest pending.
 */

const SCHEDULE_URL = "https://www.indycar.com/Schedule"
const SCHEDULE_CHECKED_ON = "2026-12-21"

const MILWAUKEE_ROW =
  "Race 1: 2:30 PM at the track (3:30 PM ET). Race 2: 12:00 PM at the track (1:00 PM ET)."

interface ExpectedRace {
  round: number
  /** The race page, under `/races/`. */
  raceSlug: string
  venue: IndyCarVenue
  race: string
  written: string
  /** `yyyy-MM-dd`. */
  date: string
  weekday: "Saturday" | "Sunday"
  /** The start as the page writes it: Eastern Time, or the clock at the track with Eastern Time in brackets. */
  start: string
  /** The at-a-glance "Race start" row, when it differs from `start`. */
  raceStartRow?: string
  /** The words of the hero status line that give the start. */
  heroStatus: string
  /** The start as INDYCAR prints it, without "ET". */
  et: string
  /** The clock at the track. */
  local: string
  /** The at-a-glance row's source, when it is not the schedule page. */
  sourceUrl?: string
  /** The words the race-day item carries, when not the schedule phrase. */
  itemContains?: string
}

const EVENT_PAGE_500 = "https://www.indycar.com/Schedule/2027/Indianapolis-500"
const BROADCAST_TIMES =
  "https://www.indycar.com/news/2026/12/12-15-nics-broadcast-times"

const RACES: ExpectedRace[] = [
  {
    round: 1,
    raceSlug: "grand-prix-of-st-petersburg-2027-indycar-2027",
    venue: STREETS_OF_ST_PETERSBURG,
    race: "Firestone Grand Prix of St. Petersburg",
    written: "Sunday, March 7, 2027",
    date: "2027-03-07",
    weekday: "Sunday",
    start: "12:00 PM ET",
    heroStatus: "Race starts 12:00 PM ET on Sunday, March 7, 2027",
    et: "12:00 PM",
    local: "12:00 PM"
  },
  {
    round: 2,
    raceSlug: "indycar-at-phoenix-2027-indycar-2027",
    venue: PHOENIX_RACEWAY,
    race: "Wurth 250",
    written: "Saturday, March 13, 2027",
    date: "2027-03-13",
    weekday: "Saturday",
    start: "7:00 PM at the track (9:00 PM ET)",
    heroStatus:
      "Race starts 7:00 PM at the track (9:00 PM ET) on Saturday, March 13, 2027",
    et: "9:00 PM",
    local: "7:00 PM"
  },
  {
    round: 3,
    raceSlug: "grand-prix-of-arlington-2027-indycar-2027",
    venue: STREETS_OF_ARLINGTON,
    race: "Java House Grand Prix of Arlington",
    written: "Sunday, March 21, 2027",
    date: "2027-03-21",
    weekday: "Sunday",
    start: "11:30 AM at the track (12:30 PM ET)",
    heroStatus:
      "Race starts 11:30 AM at the track (12:30 PM ET) on Sunday, March 21, 2027",
    et: "12:30 PM",
    local: "11:30 AM",
    // Fox's coverage opens with a 30-minute prerace show at the listed time.
    sourceUrl: BROADCAST_TIMES
  },
  {
    round: 4,
    raceSlug: "indy-grand-prix-at-barber-2027-indycar-2027",
    venue: BARBER_MOTORSPORTS_PARK,
    race: "Children's of Alabama Indy Grand Prix",
    written: "Sunday, April 4, 2027",
    date: "2027-04-04",
    weekday: "Sunday",
    start: "12:00 PM at the track (1:00 PM ET)",
    heroStatus:
      "Race starts 12:00 PM at the track (1:00 PM ET) on Sunday, April 4, 2027",
    et: "1:00 PM",
    local: "12:00 PM"
  },
  {
    round: 5,
    raceSlug: "grand-prix-of-long-beach-2027-indycar-2027",
    venue: STREETS_OF_LONG_BEACH,
    race: "Acura Grand Prix of Long Beach",
    written: "Sunday, April 18, 2027",
    date: "2027-04-18",
    weekday: "Sunday",
    start: "2:30 PM at the track (5:30 PM ET)",
    heroStatus:
      "Race starts 2:30 PM at the track (5:30 PM ET) on Sunday, April 18, 2027",
    et: "5:30 PM",
    local: "2:30 PM"
  },
  {
    round: 6,
    raceSlug: "indycar-at-kansas-speedway-2027-indycar-2027",
    venue: KANSAS_SPEEDWAY,
    race: "Kansas Speedway",
    written: "Saturday, May 8, 2027",
    date: "2027-05-08",
    weekday: "Saturday",
    start: "2:00 PM at the track (3:00 PM ET)",
    heroStatus: "Race starts 2:00 PM at the track (3:00 PM ET).",
    et: "3:00 PM",
    local: "2:00 PM"
  },
  {
    round: 7,
    raceSlug: "sonsio-grand-prix-2027-indycar-2027",
    venue: INDIANAPOLIS_MOTOR_SPEEDWAY_ROAD_COURSE,
    race: "Sonsio Grand Prix",
    written: "Saturday, May 15, 2027",
    date: "2027-05-15",
    weekday: "Saturday",
    start: "2:00 PM ET",
    heroStatus: "Race starts 2:00 PM ET on Saturday, May 15, 2027",
    et: "2:00 PM",
    local: "2:00 PM"
  },
  {
    round: 8,
    raceSlug: "111th-running-of-the-indianapolis-500-2027-indycar-2027",
    venue: INDIANAPOLIS_MOTOR_SPEEDWAY,
    race: "111th Running of the Indianapolis 500",
    written: "Sunday, May 30, 2027",
    date: "2027-05-30",
    weekday: "Sunday",
    start: "12:00 PM ET",
    heroStatus:
      "Race starts 12:00 PM ET on Sunday, May 30, 2027, and Fox's coverage begins at 10:00 AM ET",
    et: "12:00 PM",
    local: "12:00 PM",
    // The event page lists the race at 12:00 PM ET; 10:00 AM ET is Fox's coverage.
    sourceUrl: EVENT_PAGE_500,
    itemContains: "IndyCar's event page lists the race at 12:00 PM ET"
  },
  {
    round: 9,
    raceSlug: "detroit-grand-prix-2027-indycar-2027",
    venue: STREETS_OF_DETROIT,
    race: "Chevrolet Detroit Grand Prix",
    written: "Sunday, June 6, 2027",
    date: "2027-06-06",
    weekday: "Sunday",
    start: "12:30 PM ET",
    heroStatus: "Race starts 12:30 PM ET on Sunday, June 6, 2027",
    et: "12:30 PM",
    local: "12:30 PM"
  },
  {
    round: 10,
    raceSlug: "indy-at-world-wide-technology-raceway-2027-indycar-2027",
    venue: WORLD_WIDE_TECHNOLOGY_RACEWAY,
    race: "Bommarito Automotive Group 500",
    written: "Sunday, June 13, 2027",
    date: "2027-06-13",
    weekday: "Sunday",
    start: "7:00 PM at the track (8:00 PM ET)",
    heroStatus:
      "Race starts 7:00 PM at the track (8:00 PM ET) on Sunday, June 13, 2027",
    et: "8:00 PM",
    local: "7:00 PM"
  },
  {
    round: 11,
    raceSlug: "grand-prix-at-road-america-2027-indycar-2027",
    venue: ROAD_AMERICA,
    race: "XPEL Grand Prix at Road America",
    written: "Sunday, June 27, 2027",
    date: "2027-06-27",
    weekday: "Sunday",
    start: "1:00 PM at the track (2:00 PM ET)",
    heroStatus:
      "Race starts 1:00 PM at the track (2:00 PM ET) on Sunday, June 27, 2027",
    et: "2:00 PM",
    local: "1:00 PM"
  },
  {
    round: 12,
    raceSlug: "indy-at-mid-ohio-2027-indycar-2027",
    venue: MID_OHIO_SPORTS_CAR_COURSE,
    race: "Honda Indy 200 at Mid-Ohio",
    written: "Sunday, July 4, 2027",
    date: "2027-07-04",
    weekday: "Sunday",
    start: "1:00 PM ET",
    heroStatus: "Race starts 1:00 PM ET on Sunday, July 4, 2027",
    et: "1:00 PM",
    local: "1:00 PM"
  },
  {
    round: 13,
    raceSlug: "grand-prix-of-barcelona-2027-indycar-2027",
    venue: CIRCUIT_DE_BARCELONA_CATALUNYA,
    race: "Circuit de Barcelona-Catalunya",
    written: "Sunday, July 18, 2027",
    date: "2027-07-18",
    weekday: "Sunday",
    start: "6:00 PM at the track (11:00 AM ET)",
    raceStartRow:
      "From 6:00 PM at the track on the circuit's site (provisional). IndyCar's schedule lists 11:00 AM ET (5:00 PM), when Fox's coverage begins with an hour-long prerace show",
    heroStatus:
      "The circuit's site lists the race from 6:00 PM on Sunday, July 18, 2027, and Fox's coverage begins at 5:00 PM at the track (11:00 AM ET)",
    et: "11:00 AM",
    local: "6:00 PM",
    sourceUrl: BROADCAST_TIMES
  },
  {
    round: 14,
    raceSlug: "grand-prix-of-portland-2027-indycar-2027",
    venue: PORTLAND_INTERNATIONAL_RACEWAY,
    race: "OnlyBulls Grand Prix of Portland",
    written: "Sunday, August 1, 2027",
    date: "2027-08-01",
    weekday: "Sunday",
    start: "11:30 AM at the track (2:30 PM ET)",
    heroStatus:
      "Race starts 11:30 AM at the track (2:30 PM ET) on Sunday, August 1, 2027",
    et: "2:30 PM",
    local: "11:30 AM"
  },
  {
    round: 15,
    raceSlug: "indy-at-markham-2027-indycar-2027",
    venue: STREETS_OF_MARKHAM,
    race: "Ontario Honda Dealers Indy at Markham",
    written: "Sunday, August 15, 2027",
    date: "2027-08-15",
    weekday: "Sunday",
    start: "12:00 PM ET",
    heroStatus: "with the race on Sunday, August 15, at 12:00 PM ET",
    et: "12:00 PM",
    local: "12:00 PM"
  },
  {
    round: 16,
    raceSlug: "milwaukee-mile-race-1-2027-indycar-2027",
    venue: MILWAUKEE_MILE,
    race: "Snap-on INDYCAR Weekend Race 1",
    written: "Saturday, August 28, 2027",
    date: "2027-08-28",
    weekday: "Saturday",
    start: "2:30 PM at the track (3:30 PM ET)",
    raceStartRow: MILWAUKEE_ROW,
    heroStatus:
      "Race 1 is Saturday, August 28, 2027, at 2:30 PM at the track (3:30 PM ET)",
    et: "3:30 PM",
    local: "2:30 PM"
  },
  {
    round: 17,
    raceSlug: "milwaukee-mile-race-2-2027-indycar-2027",
    venue: MILWAUKEE_MILE,
    race: "Snap-on INDYCAR Weekend Race 2",
    written: "Sunday, August 29, 2027",
    date: "2027-08-29",
    weekday: "Sunday",
    start: "12:00 PM at the track (1:00 PM ET)",
    raceStartRow: MILWAUKEE_ROW,
    heroStatus:
      "Race 2 is Sunday, August 29, 2027, at 12:00 PM at the track (1:00 PM ET)",
    et: "1:00 PM",
    local: "12:00 PM"
  },
  {
    round: 18,
    raceSlug: "grand-prix-of-monterey-2027-indycar-2027",
    venue: WEATHERTECH_RACEWAY_LAGUNA_SECA,
    race: "INDYCAR Grand Prix of Monterey",
    written: "Sunday, September 5, 2027",
    date: "2027-09-05",
    weekday: "Sunday",
    start: "11:30 AM at the track (2:30 PM ET)",
    heroStatus:
      "Race starts 11:30 AM at the track (2:30 PM ET) on Sunday, September 5, 2027",
    et: "2:30 PM",
    local: "11:30 AM",
    // Fox's coverage opens with a 30-minute prerace show at the listed time.
    sourceUrl: BROADCAST_TIMES
  }
]

/** Claims that were true before INDYCAR published the race starts. */
const STALE_CLAIMS = [
  "schedule isn't published",
  "Timetable not published",
  "not published for 2027 yet",
  "session times are not published",
  "Session times and gate times are not published",
  "Start time: Not listed"
]

const VENUES: IndyCarVenue[] = [
  ...new Map(RACES.map(race => [race.venue.slug, race.venue])).values()
]

function scheduleDays(page: IndyCarRacePage): IndyCarScheduleDay[] {
  return page.schedule.blocks.flatMap(block =>
    "days" in block ? block.days : []
  )
}

function raceStartRow(page: IndyCarRacePage) {
  const row = page.atAGlance.rows.find(
    candidate => candidate.label === "Race start"
  )
  expect(row, 'at-a-glance row "Race start"').toBeDefined()
  return row!
}

/** `2027-03-07` as "March 7, 2027". */
function monthFirst(date: string): string {
  const [year, month, day] = date.split("-").map(Number)
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ]
  return `${months[month - 1]} ${day}, ${year}`
}

describe("2027 IndyCar race starts", () => {
  it("covers the 18 races on the 17 venue pages, each matched to its race page", () => {
    expect(RACES).toHaveLength(18)
    expect(VENUES).toHaveLength(17)
    for (const race of RACES) {
      const tracker = INDYCAR_2027_TRACKER.find(
        row => row.raceSlug === race.raceSlug
      )
      expect(tracker?.circuitSlug, race.raceSlug).toBe(race.venue.slug)
      expect(tracker?.round, race.raceSlug).toBe(race.round)
      expect(race.venue.status, race.raceSlug).toBe("built")
      expect(race.venue.raceDays, race.raceSlug).toContain(race.date)
      expect(
        [
          "Sunday",
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday"
        ][new Date(`${race.date}T00:00:00Z`).getUTCDay()],
        race.raceSlug
      ).toBe(race.weekday)
      expect(race.written, race.raceSlug).toBe(
        `${race.weekday}, ${monthFirst(race.date)}`
      )
      // Outside the Eastern zone the page gives the clock at the track first.
      expect(race.start).toBe(
        race.et === race.local
          ? `${race.et} ET`
          : `${race.local} at the track (${race.et} ET)`
      )
    }
  })

  it.each(RACES)(
    "round $round, $race: gives the start INDYCAR published",
    race => {
      const page = race.venue.racePage!

      const row = raceStartRow(page)
      expect(row.text).toBe(race.raceStartRow ?? race.start)
      expect(row.sourceUrl).toBe(race.sourceUrl ?? SCHEDULE_URL)

      const day = scheduleDays(page).find(
        candidate => candidate.date === race.date
      )
      expect(day, `schedule day ${race.date}`).toBeDefined()
      const timed = day!.items.filter(item => item.time)
      expect(timed, "the race is the one timed item of its day").toHaveLength(1)
      expect(timed[0].time).toBe(race.local)
      expect(timed[0].text).toContain(
        race.itemContains ??
          `IndyCar's schedule lists the start at ${race.et} ET`
      )

      expect(page.statusText).toContain(race.heroStatus)
    }
  )

  it.each(VENUES.map(venue => [venue.slug, venue] as const))(
    "%s: no longer says the 2027 times are unpublished, and cites the schedule",
    (_slug, venue) => {
      const page = venue.racePage!
      const racePage = JSON.stringify(page)
      const tiles = venue.template?.tiles ?? []
      const raceStartTile = tiles.find(tile => tile.label === "Race start")
      const links = page.sources.items
        .flatMap(item => item.text)
        .flatMap(segment => (typeof segment === "string" ? [] : [segment]))

      for (const claim of STALE_CLAIMS) {
        expect(racePage, claim).not.toContain(claim)
      }
      expect(JSON.stringify(tiles)).not.toMatch(/Race start: Not/)
      if (raceStartTile)
        expect(raceStartTile.value, "Race start tile").toBeTruthy()
      expect(
        links.some(
          link =>
            link.url === SCHEDULE_URL && link.checkedOn === SCHEDULE_CHECKED_ON
        ),
        "the schedule is a source, dated December 21, 2026"
      ).toBe(true)
    }
  )
})
