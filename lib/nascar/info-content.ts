/**
 * What the shared race page's Information tab needs for a NASCAR race: travel
 * copy and published facts in the shapes the tab already reads. Everything is
 * rebuilt from the schedule feed, the track feed, the venue's stored travel
 * facts and, where one exists, its venue guide, so the tab repeats nothing the
 * weekend guide above it does not already say better, and states only what a
 * source gives.
 */

import { formatIsoCalendarDay } from "@/lib/race-datetime"
import { NASCAR_VENUE_TRAVEL } from "@/data/nascar/venue-travel"
import type { CircuitTravelContent } from "@/lib/circuit-travel-content"
import {
  NASCAR_TRACKS_SOURCE_URL,
  hasPublishedDistance,
  nascarGuideFor
} from "@/lib/nascar/model"
import { nascarAirportCards, travelSourceNote } from "@/lib/nascar/travel"
import type { NascarWeekend } from "@/lib/nascar/types"
import type { RaceFacts } from "@/lib/race-facts"

const KM_PER_MILE = 1.609344

function milesText(miles: number): string {
  return `${miles} ${miles === 1 ? "mile" : "miles"}`
}

/** "1.9 miles (3 km) by road, about 8 minutes", from the stored estimate. */
function airportDistance(miles: number, minutes: number): string {
  const km = Math.round(miles * KM_PER_MILE)
  return `about ${milesText(miles)} (${km} km) by road, about ${minutes} minutes`
}

export function nascarTravelContentFor(
  weekend: NascarWeekend
): CircuitTravelContent | null {
  const travel = NASCAR_VENUE_TRAVEL[weekend.venue.slug] ?? null
  const guide = nascarGuideFor(weekend)
  const airports = travel?.airports ?? []
  const cards = travel?.cards ?? []
  const lodging = cards.filter(card => card.kind === "lodging")
  const rest = cards.filter(card => card.kind !== "lodging")
  const sources = [
    ...new Set(
      [
        ...(travel?.address ? [travel.address.source.url] : []),
        ...cards.map(card => card.source.url),
        ...(guide?.gettingThereSource ? [guide.gettingThereSource.url] : [])
      ].filter(url => url.startsWith("https://"))
    )
  ]
  if (airports.length === 0 && cards.length === 0 && !guide) return null
  const airportRows =
    guide && guide.airports.length > 0
      ? nascarAirportCards(travel, guide).map(card => ({
          name: card.name,
          code: /^[A-Z]{3}$/.test(card.code) ? card.code : null,
          distance:
            card.distanceKm !== null
              ? `about ${Math.round(card.distanceKm)} km`
              : null,
          note: card.note,
          distanceSource: "official" as const
        }))
      : airports.map(airport => ({
          name: airport.name,
          code: airport.code,
          distance: airportDistance(airport.miles, airport.minutes),
          note: "A road estimate from mapping and routing services, not a statement by the track.",
          distanceSource: "editorial" as const
        }))
  return {
    slug: weekend.venue.slug,
    sources: sources.length > 0 ? sources : [NASCAR_TRACKS_SOURCE_URL],
    keyFacts: {
      nearestAirports: airportRows,
      transitOptions: rest.map(card => card.title),
      stayAreas: lodging.map(card => ({
        name: card.title,
        summary:
          `${card.body} ${card.facts.join(". ")}${card.facts.length > 0 ? "." : ""} Read on ${formatIsoCalendarDay(card.source.checkedOn)}${travelSourceNote(card.source)}.`
            .replace(/\.\./g, ".")
            .replace(/ +/g, " ")
            .trim()
      }))
    },
    sections: [
      {
        id: "getting-around-on-race-weekend",
        label: "Getting around on race weekend",
        intro: null,
        notice: null,
        cards: rest.map(card => ({
          id: `${card.kind}-${weekend.venue.slug}`,
          title: card.title,
          intro: [card.body, ...card.facts]
            .map(text => text.trim().replace(/[.]+$/, ""))
            .filter(Boolean)
            .map(text => `${text}.`)
            .join(" "),
          items: [],
          body: `Read from the track's own page on ${formatIsoCalendarDay(card.source.checkedOn)}${travelSourceNote(card.source)}.`
        }))
      }
    ],
    imageSlots: []
  } as CircuitTravelContent
}

/**
 * The weekend as published facts: the race distance and the track length from
 * the feeds, and a line that points to the schedule cards instead of saying
 * "not listed yet" under them. A start time the venue gave is stated in it.
 */
export function nascarRaceFactsFor(weekend: NascarWeekend): RaceFacts {
  const guide = nascarGuideFor(weekend)
  const { track } = weekend.venue
  const cupStart = guide?.startTimes.cup
  const note = cupStart
    ? `The weekend schedule is in the race weekend section above. The venue lists the Cup race start as ${cupStart}, local time at the track. The other start times are shown there once the venue publishes them.`
    : "The weekend schedule, day by day, is in the race weekend section above. Each start time is shown there once the venue publishes it."
  return {
    race_slug: weekend.slug,
    series: "nascar",
    season: 2027,
    round: weekend.round,
    weekend_start: weekend.start,
    weekend_end: weekend.end,
    sessions: [],
    sessions_note: note,
    results: { status: "n/a", podium: [] },
    circuit: {
      length_km: track.lengthMiles
        ? Math.round(track.lengthMiles * KM_PER_MILE * 100) / 100
        : null,
      length_mi: track.lengthMiles,
      laps: hasPublishedDistance(weekend.cup) ? weekend.cup.laps : null,
      source_url: NASCAR_TRACKS_SOURCE_URL,
      note: null
    }
  }
}
