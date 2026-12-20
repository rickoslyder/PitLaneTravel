/**
 * View models for the NASCAR race page and series hub. Every string a card
 * shows is built here from the feed snapshot or a venue guide, so a test can
 * read the page's facts without rendering it.
 */

import { nascarVenuePhoto } from "@/data/nascar/venue-photos"
import type { MarqueeTrip } from "@/components/race-trip/marquee-trip-cards"
import type { FactCard } from "@/components/race-trip/fact-cards"
import type { TimelineMonth } from "@/components/race-trip/season-timeline"
import type { VenueMapPin } from "@/components/race-trip/venue-map"
import type { WeekendSessionCard } from "@/components/race-trip/weekend-sessions"
import type { RaceVenueHero } from "@/components/races/hero/race-venue-hero"
import { NASCAR_FEED_SOURCES } from "@/data/nascar/feed-2027"
import { NASCAR_VENUE_GUIDES } from "@/data/nascar/venue-guides"
import { INDYCAR_2027_WEEKENDS } from "@/data/indycar-2027-weekends"
import { KM_PER_MILE } from "@/lib/format-distance"
import { formatIsoCalendarDay } from "@/lib/race-datetime"
import { latestCheckedOn } from "@/lib/dated-check"
import {
  monthNameOf,
  nascarRoundLabel,
  nascarWeekends,
  weekdayOf
} from "@/lib/nascar/weekends"
import { NASCAR_STATE_NAMES as STATE_NAMES } from "@/lib/nascar/circuits"
import { parseClockTime, ukStartTime } from "@/lib/race-trip-time"
import type {
  NascarFeedEvent,
  NascarSeriesKey,
  NascarVenue,
  NascarVenueGuide,
  NascarWeekend
} from "@/lib/nascar/types"

/** The day the schedule feed was read. Shown as the page-wide check stamp. */
export const NASCAR_SCHEDULE_CHECKED_ON = NASCAR_FEED_SOURCES.schedule.checkedOn
export const NASCAR_SCHEDULE_SOURCE_URL = NASCAR_FEED_SOURCES.schedule.url
export const NASCAR_TRACKS_SOURCE_URL = NASCAR_FEED_SOURCES.tracks.url

const ZONE_LABELS: Record<string, string> = {
  "America/New_York": "Eastern Time",
  "America/Detroit": "Eastern Time",
  "America/Indiana/Indianapolis": "Eastern Time",
  "America/Chicago": "Central Time",
  "America/Phoenix": "Arizona time (Mountain Standard Time)",
  "America/Los_Angeles": "Pacific Time"
}

const SERIES_LABEL: Record<NascarSeriesKey, string> = {
  cup: "Cup Series",
  oreilly: "O'Reilly Series",
  truck: "Truck Series"
}

export function nascarGuideFor(
  weekend: Pick<NascarWeekend, "cup">
): NascarVenueGuide | null {
  return (
    NASCAR_VENUE_GUIDES.find(guide => guide.cupFeedId === weekend.cup.feedId) ??
    null
  )
}

/** "Lebanon, Tennessee". */
export function venuePlace(weekend: Pick<NascarWeekend, "venue">): string {
  const { city, state } = weekend.venue.track
  return `${city}, ${STATE_NAMES[state] ?? state}`
}

export function venueZoneLabel(timeZone: string): string {
  return ZONE_LABELS[timeZone] ?? timeZone
}

/** "June 4–6, 2027" or "May 28–June 2, 2027". Month first, en dash. */
export function formatDayRange(start: string, end: string): string {
  if (start === end) return formatIsoCalendarDay(start)
  const [startYear, startMonth, startDay] = start.split("-").map(Number)
  const [endYear, endMonth, endDay] = end.split("-").map(Number)
  const first = formatIsoCalendarDay(start)
  const last = formatIsoCalendarDay(end)
  if (startYear === endYear && startMonth === endMonth) {
    return `${monthNameOf(start)} ${startDay}–${endDay}, ${endYear}`
  }
  if (startYear === endYear) {
    return `${first.replace(`, ${startYear}`, "")}–${monthNameOf(end)} ${endDay}, ${endYear}`
  }
  return `${first}–${last}`
}

/**
 * The schedule feed writes one lap and one mile for a race whose distance it has
 * not published, so that pair is read as no distance.
 */
export function hasPublishedDistance(event: NascarFeedEvent): boolean {
  return !(event.laps === 1 && event.miles === 1)
}

/**
 * "300 laps, 399 miles (642 km)", or the part the feed gives. Null when the feed
 * has not published a distance, so the card reads "Not announced yet".
 */
export function distanceText(event: NascarFeedEvent): string | null {
  if (!hasPublishedDistance(event)) return null
  const parts: string[] = []
  if (event.laps) parts.push(`${event.laps} laps`)
  if (event.miles) {
    const km = Math.round(event.miles * KM_PER_MILE)
    parts.push(`${event.miles} miles (${km} km)`)
  }
  return parts.length > 0 ? parts.join(", ") : null
}

/** "1.5 miles (2.41 km)" for a track length the feed gives in miles. */
export function trackLengthText(miles: number): string {
  return `${miles} ${miles === 1 ? "mile" : "miles"} (${Math.round(miles * KM_PER_MILE * 100) / 100} km)`
}

function raceNameFor(
  event: NascarFeedEvent,
  weekend: NascarWeekend,
  guide: NascarVenueGuide | null
): string {
  if (event.feedId === weekend.cup.feedId) return weekend.displayName
  return guide?.raceNames?.[event.series] ?? event.name
}

/** Cards for Truck, O'Reilly and Cup in race-day order, then the Duels. */
export function weekendSessionCards(
  weekend: NascarWeekend,
  guide: NascarVenueGuide | null
): WeekendSessionCard[] {
  const events = [...weekend.duels, ...weekend.support, weekend.cup]
  const cards = events.map<WeekendSessionCard>(event => ({
    id: `${event.series}-${event.feedId}`,
    seriesLabel: SERIES_LABEL[event.series],
    featured: event.feedId === weekend.cup.feedId,
    weekday: weekdayOf(event.date),
    dateText: formatIsoCalendarDay(event.date),
    raceName: raceNameFor(event, weekend, guide),
    distanceText: distanceText(event),
    broadcaster: event.broadcaster,
    startTime: guide?.startTimes[event.series] ?? null
  }))
  // A three-day weekend keeps its shape: say which series is not racing.
  if (weekend.support.length > 0) {
    for (const series of ["truck", "oreilly"] as const) {
      if (weekend.support.some(event => event.series === series)) continue
      cards.unshift({
        id: `${series}-absent`,
        seriesLabel: SERIES_LABEL[series],
        featured: false,
        weekday: "",
        dateText: "",
        raceName: `No ${SERIES_LABEL[series]} race is listed for this weekend (checked ${formatIsoCalendarDay(NASCAR_SCHEDULE_CHECKED_ON)}).`,
        distanceText: null,
        broadcaster: null,
        startTime: null,
        absent: true
      })
    }
  }
  return cards
}

/** Fact cards for the top of a race page. */
export function weekendFactCards(
  weekend: NascarWeekend,
  guide: NascarVenueGuide | null
): FactCard[] {
  const { track } = weekend.venue
  const facts: FactCard[] = [
    {
      id: "round",
      label: "Where it sits",
      value: nascarRoundLabel(weekend),
      meta: weekend.cup.points ? "Counts towards the Cup points." : null
    },
    {
      id: "distance",
      label: "Race distance",
      value: distanceText(weekend.cup)
    },
    {
      id: "track",
      label: "Track length",
      value: track.lengthMiles ? trackLengthText(track.lengthMiles) : null,
      meta: [track.surface, track.turns ? `${track.turns} turns` : null]
        .filter(Boolean)
        .join(" · ")
    },
    {
      id: "start",
      label: "Cup start time",
      value: guide?.startTimes.cup ?? null,
      meta: guide?.startTimes.cup ? "Local time at the track." : null
    }
  ]
  return facts
}

/**
 * Banking as the track feed writes it, tidied: "Turns: 14° · Backstretch: 6°".
 * The feed gives a plain number or range for each part of the track, which is
 * degrees. Anything else (a list such as "2 & 7", or text already naming its
 * unit) is kept as written, and a value that is not a "label: value" pair is
 * left out. Null means nothing usable.
 */
export function bankingText(banking: string | null): string | null {
  if (!banking) return null
  const parts = banking
    // One feed row separates two parts with a colon.
    .replace(/(\d):\s*(?=[A-Za-z])/g, "$1; ")
    .split(/[;,]/)
    .flatMap(part => {
      const match =
        /^\s*(?:Degree of Banking on\s+)?([^:]+?)\s*:\s*(.+?)\s*$/i.exec(part)
      if (!match) return []
      const value = /^\d+(?:\.\d+)?(?:\s*-\s*\d+(?:\.\d+)?)?$/.test(match[2])
        ? `${match[2].replace(/\s+/g, "")}°`
        : match[2].replace(/\s*&\s*/g, " and ")
      return [`${match[1]}: ${value}`]
    })
  return parts.length > 0 ? parts.join(" · ") : null
}

/** Banking for the venue card. Ovals only: the feed's road course entries are not banking. */
export function venueBankingText(venue: NascarVenue): string | null {
  return venue.circuitType === "oval" ? bankingText(venue.track.banking) : null
}

const DAY_WORDS: Record<number, string> = {
  1: "One",
  2: "Two",
  3: "Three",
  4: "Four"
}

/** Number of different race days of a weekend: the Duels, Truck, O'Reilly and Cup days. */
export function raceDayCount(weekend: NascarWeekend): number {
  return new Set(
    [weekend.cup, ...weekend.support, ...weekend.duels].map(event => event.date)
  ).size
}

/** "Three", "Four": the day count as a word. */
export function raceDayWord(weekend: NascarWeekend): string {
  const count = raceDayCount(weekend)
  return DAY_WORDS[count] ?? String(count)
}

/** The hero of a NASCAR race page. No photograph: the fallback tile draws the track type. */
export function nascarHeroModel(weekend: NascarWeekend): RaceVenueHero {
  const guide = nascarGuideFor(weekend)
  const schedule =
    weekend.support.length > 0
      ? `${raceDayWord(weekend)} days of racing: Truck, O'Reilly and Cup${weekend.duels.length > 0 ? ", with the Duels" : ""}. ${
          guide?.ticketsOnSale
            ? `Tickets are on sale (checked ${formatIsoCalendarDay(guide.ticketSource.checkedOn)}).`
            : ""
        }`.trim()
      : `Cup Series race on ${weekdayOf(weekend.cup.date)}, ${formatIsoCalendarDay(weekend.cup.date)}.`
  return {
    title: weekend.displayName,
    eyebrow: `NASCAR Cup Series · ${nascarRoundLabel(weekend)}`,
    lead: schedule,
    dateText: formatDayRange(weekend.start, weekend.end),
    placeText: venuePlace(weekend),
    circuitType: weekend.venue.circuitType,
    photo: nascarVenuePhoto(weekend.venue.slug),
    mobilePhoto: null,
    openCredit: true
  }
}

/** One availability for the camping chip, from the venue's camping page. */
export function campingStatus(guide: NascarVenueGuide | null): {
  availability: "on_sale" | "limited" | "sold_out" | "waitlist"
  label: string
  detail: string
} | null {
  const camping = guide?.areas.filter(area => area.kind === "camping") ?? []
  if (!guide || camping.length === 0) return null
  const open = camping.filter(
    area => area.availability === "on_sale" || area.availability === "limited"
  )
  const soldOutFront = camping.filter(area =>
    area.availabilityNote?.toLowerCase().includes("front row sold out")
  ).length
  const detail = `${camping.length} camping areas. ${open.length} open${
    soldOutFront > 0 ? `, ${soldOutFront} with the front row sold out` : ""
  }.`
  if (open.length === 0) {
    return { availability: "sold_out", label: "Camping sold out", detail }
  }
  const allPlain = open.every(area => area.availability === "on_sale")
  return allPlain && soldOutFront === 0
    ? { availability: "on_sale", label: "Camping on sale", detail }
    : {
        availability: "limited",
        label: "Camping on sale, some areas limited",
        detail
      }
}

/** The check date shown in the page header: the newest day any source was read. */
export function weekendCheckedOn(guide: NascarVenueGuide | null): string {
  return (
    latestCheckedOn([
      NASCAR_SCHEDULE_CHECKED_ON,
      guide?.ticketSource.checkedOn,
      guide?.startTimeSource.checkedOn,
      guide?.campingSource?.checkedOn
    ]) ?? NASCAR_SCHEDULE_CHECKED_ON
  )
}

export interface UkStartLine {
  published: string
  uk: string
}

/** The published Cup start as UK time, or null while no start is published. */
export function cupStartInUkTime(
  weekend: NascarWeekend,
  guide: NascarVenueGuide | null
): UkStartLine | null {
  const published = guide?.startTimes.cup
  const clock = published ? parseClockTime(published) : null
  if (!published || !clock) return null
  const uk = ukStartTime(weekend.cup.date, clock, weekend.venue.timeZone)
  return {
    published,
    uk: `${uk.clock} ${uk.zone}, ${uk.day}${uk.nextDay ? " (after midnight)" : ""}`
  }
}

/** Months of the season for the timeline. `hrefFor` returns a race page path or null. */
export function seasonTimeline(
  weekends: readonly NascarWeekend[],
  hrefFor: (weekend: NascarWeekend) => string | null
): TimelineMonth[] {
  const months: TimelineMonth[] = []
  for (const weekend of weekends) {
    const month = monthNameOf(weekend.cup.date)
    let bucket = months.find(entry => entry.month === month)
    if (!bucket) {
      bucket = { month, events: [] }
      months.push(bucket)
    }
    const guide = nascarGuideFor(weekend)
    ;(bucket.events as TimelineMonth["events"][number][]).push({
      id: weekend.slug,
      day: Number(weekend.cup.date.slice(8, 10)),
      weekday: weekdayOf(weekend.cup.date),
      name: weekend.displayName,
      venue: weekend.venue.shortName,
      circuitType: weekend.venue.circuitType,
      points: weekend.cup.points,
      href: hrefFor(weekend),
      tickets: guide?.ticketsOnSale ? "on_sale" : null
    })
  }
  return months
}

/** One pin per venue, with the number of Cup events there. */
export function venuePins(weekends: readonly NascarWeekend[]): VenueMapPin[] {
  const byVenue = new Map<number, NascarWeekend[]>()
  for (const weekend of weekends) {
    byVenue.set(weekend.venue.trackId, [
      ...(byVenue.get(weekend.venue.trackId) ?? []),
      weekend
    ])
  }
  return [...byVenue.values()].flatMap(list => {
    const { venue } = list[0]
    if (!venue.location) return []
    return [
      {
        id: venue.slug,
        name: venue.track.name,
        place: venuePlace(list[0]),
        latitude: venue.location.latitude,
        longitude: venue.location.longitude,
        circuitType: venue.circuitType,
        races: list.length
      }
    ]
  })
}

const find = (predicate: (weekend: NascarWeekend) => boolean) =>
  nascarWeekends().find(predicate) ?? null

/** The trips worth building a holiday around, every figure from the data files. */
export function marqueeTrips(
  hrefFor: (weekend: NascarWeekend) => string | null
): MarqueeTrip[] {
  const trips: MarqueeTrip[] = []
  const daytona = find(w => w.displayName === "Daytona 500")
  if (daytona) {
    trips.push({
      id: "daytona-500",
      title: "Daytona 500 weekend",
      dates: formatDayRange(daytona.start, daytona.end),
      place: venuePlace(daytona),
      venueSlug: daytona.venue.slug,
      tags: ["Season opener", "Four days"],
      body: `The season opens on ${weekdayOf(daytona.cup.date)}, ${formatIsoCalendarDay(daytona.cup.date)}. The schedule lists ${distanceText(daytona.cup)}. The Duels run on ${weekdayOf(daytona.duels[0]?.date ?? daytona.start)}, the Truck race on ${weekdayOf(daytona.support[0].date)} and the O'Reilly race on ${weekdayOf(daytona.support[1]?.date ?? daytona.support[0].date)}.`,
      href: hrefFor(daytona)
    })
  }
  const coke = find(w => w.displayName === "Coca-Cola 600")
  const indy500 =
    INDYCAR_2027_WEEKENDS[
      "111th-running-of-the-indianapolis-500-2027-indycar-2027"
    ]
  if (coke && indy500?.weekendEnd === coke.cup.date) {
    trips.push({
      id: "coca-cola-600",
      title: "Coca-Cola 600",
      dates: formatDayRange(coke.start, coke.end),
      place: venuePlace(coke),
      venueSlug: coke.venue.slug,
      tags: ["Longest race", "Same day as the Indy 500"],
      body: `${distanceText(coke.cup)}, the longest distance on the 2027 Cup schedule. The Indianapolis 500 is on the same Sunday, ${formatIsoCalendarDay(coke.cup.date)}, so a trip covers one of the two in person.`,
      href: hrefFor(coke)
    })
  }
  const nashville = find(w => w.displayName === "Cracker Barrel 400")
  const nashvilleGuide = nashville ? nascarGuideFor(nashville) : null
  if (nashville && nashvilleGuide) {
    const uk = cupStartInUkTime(nashville, nashvilleGuide)
    trips.push({
      id: "nashville",
      title: "Nashville triple-header",
      dates: formatDayRange(nashville.start, nashville.end),
      place: venuePlace(nashville),
      venueSlug: nashville.venue.slug,
      tags: ["Triple-header", "Tickets on sale", "Camping"],
      body: `Truck, O'Reilly and Cup on three days, with camping and tailgate parking at the track. Tickets are on sale (checked ${formatIsoCalendarDay(nashvilleGuide.ticketSource.checkedOn)}).${uk ? ` The Cup race starts at ${uk.published}, which is ${uk.uk} in the UK.` : ""}`,
      href: hrefFor(nashville)
    })
  }
  const phoenix = find(
    w =>
      w.cup.points &&
      w.venue.slug === "phoenix-raceway" &&
      w.cup.date.startsWith("2027-03")
  )
  const kansas = find(
    w =>
      w.cup.points &&
      w.venue.slug === "kansas-speedway" &&
      w.cup.date.startsWith("2027-05")
  )
  const phoenixIndy =
    INDYCAR_2027_WEEKENDS["indycar-at-phoenix-2027-indycar-2027"]
  const kansasIndy =
    INDYCAR_2027_WEEKENDS["indycar-at-kansas-speedway-2027-indycar-2027"]
  if (
    phoenix &&
    kansas &&
    phoenixIndy?.weekendStart &&
    phoenixIndy.weekendEnd &&
    kansasIndy?.weekendStart &&
    kansasIndy.weekendEnd
  ) {
    trips.push({
      id: "two-series",
      title: "IndyCar and NASCAR, one venue",
      dates: `${formatDayRange(phoenixIndy.weekendStart, phoenixIndy.weekendEnd)} and ${formatDayRange(kansasIndy.weekendStart, kansasIndy.weekendEnd)}`,
      place: "Phoenix and Kansas City",
      venueSlug: phoenix.venue.slug,
      tags: ["Two series"],
      body: `Phoenix: IndyCar's weekend is ${formatDayRange(phoenixIndy.weekendStart, phoenixIndy.weekendEnd)} and the Cup race is on ${formatIsoCalendarDay(phoenix.cup.date)}. Kansas: IndyCar's weekend is ${formatDayRange(kansasIndy.weekendStart, kansasIndy.weekendEnd)} and the Cup race is on ${formatIsoCalendarDay(kansas.cup.date)}.`,
      href: hrefFor(phoenix)
    })
  }
  const street = find(w => w.venue.circuitType === "street")
  if (street) {
    trips.push({
      id: "street-race",
      title: "The street race",
      dates: formatDayRange(street.start, street.end),
      place: venuePlace(street),
      venueSlug: street.venue.slug,
      tags: ["Only street circuit"],
      body: `The only street circuit on the 2027 Cup schedule. ${street.displayName}: ${distanceText(street.cup)}.`,
      href: hrefFor(street)
    })
  }
  const finale = find(
    w => w.displayName === "NASCAR Cup Series Championship Race"
  )
  if (finale) {
    trips.push({
      id: "championship",
      title: "Championship Race",
      dates: formatDayRange(finale.start, finale.end),
      place: venuePlace(finale),
      venueSlug: finale.venue.slug,
      tags: ["Season finale"],
      body: `The season ends on ${weekdayOf(finale.cup.date)}, ${formatIsoCalendarDay(finale.cup.date)}: ${distanceText(finale.cup)}. The Truck and O'Reilly championship races run on the two days before.`,
      href: hrefFor(finale)
    })
  }
  return trips
}

/** Facts of one venue card: place, length, surface, banking and its Cup dates. */
export function venueSummary(weekends: readonly NascarWeekend[]) {
  const first = weekends[0]
  const { track } = first.venue
  return {
    name: track.name,
    place: venuePlace(first),
    lengthText: track.lengthMiles ? trackLengthText(track.lengthMiles) : null,
    surface: track.surface,
    banking: venueBankingText(first.venue),
    turns: track.turns,
    yearBuilt: track.yearBuilt,
    dates: weekends.map(w => formatIsoCalendarDay(w.cup.date)),
    siteUrl: track.siteUrl
  }
}

/**
 * The first weekend whose Cup race day is `today` or later, or null once the
 * season is over. `today` is `yyyy-MM-dd`.
 */
export function nextNascarWeekend(
  weekends: readonly NascarWeekend[],
  today: string
): NascarWeekend | null {
  return (
    [...weekends]
      .sort((a, b) => a.cup.date.localeCompare(b.cup.date))
      .find(weekend => weekend.cup.date >= today) ?? null
  )
}
