import { CheckedStamp } from "@/components/race-trip/checked-stamp"
import { NascarNextRace } from "@/components/nascar/nascar-next-race"
import { NascarVenueList } from "@/components/nascar/nascar-venue-list"
import { FactCards, type FactCard } from "@/components/race-trip/fact-cards"
import { MarqueeTripCards } from "@/components/race-trip/marquee-trip-cards"
import { SeasonTimeline } from "@/components/race-trip/season-timeline"
import { TripSection } from "@/components/race-trip/trip-section"
import { VenueMap } from "@/components/race-trip/venue-map"
import { nascarVenuePhoto } from "@/data/nascar/venue-photos"
import { formatIsoCalendarDay } from "@/lib/race-datetime"
import {
  marqueeTrips,
  nextNascarWeekend,
  NASCAR_SCHEDULE_CHECKED_ON,
  NASCAR_SCHEDULE_SOURCE_URL,
  NASCAR_TRACKS_SOURCE_URL,
  seasonTimeline,
  venuePins
} from "@/lib/nascar/model"
import {
  NASCAR_POINTS_ROUNDS,
  NASCAR_SEASON,
  nascarPointsWeekends,
  nascarWeekends
} from "@/lib/nascar/weekends"
import type { NascarWeekend } from "@/lib/nascar/types"

export const NASCAR_HUB_IDS = {
  next: "nascar-hub-next",
  glance: "nascar-hub-at-a-glance",
  trips: "nascar-hub-marquee-trips",
  season: "nascar-hub-season",
  venues: "nascar-hub-venues"
} as const

/**
 * The NASCAR Cup Series hub: the whole 2027 season built from the schedule
 * feed. A race links to its page only when that page exists, so the hub never
 * points at a 404. `racePaths` maps a weekend slug to the path of its race page.
 */
function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

export function NascarSeriesHub({
  racePaths
}: {
  racePaths: Readonly<Record<string, string>>
}) {
  const weekends = nascarWeekends()
  const points = nascarPointsWeekends()
  const hrefFor = (weekend: NascarWeekend) => racePaths[weekend.slug] ?? null

  const byVenue = new Map<number, NascarWeekend[]>()
  for (const weekend of weekends) {
    byVenue.set(weekend.venue.trackId, [
      ...(byVenue.get(weekend.venue.trackId) ?? []),
      weekend
    ])
  }
  const venues = [...byVenue.values()]
  const countOf = (type: "oval" | "road" | "street") =>
    venues.filter(list => list[0].venue.circuitType === type).length
  const first = points[0]
  const last = points[points.length - 1]
  const next = nextNascarWeekend(weekends, todayIso())
  const tripleHeaders = weekends.filter(w => w.support.length === 2).length

  const glance: FactCard[] = [
    {
      id: "points",
      label: "Points races",
      value: `${NASCAR_POINTS_ROUNDS} in ${NASCAR_SEASON}`,
      meta: `${formatIsoCalendarDay(first.cup.date)} to ${formatIsoCalendarDay(last.cup.date)}`
    },
    {
      id: "venues",
      label: "Venues",
      value: String(venues.length),
      meta: `${countOf("oval")} ovals, ${countOf("road")} road courses, ${countOf("street")} street circuit`
    },
    {
      id: "triple",
      label: "Three-day weekends",
      value: String(tripleHeaders),
      meta: "Truck, O'Reilly and Cup at one venue"
    },
    {
      id: "non-points",
      label: "Non-points events",
      value: String(weekends.length - points.length),
      meta: "The Clash and the All-Star Race"
    }
  ]

  const trips = marqueeTrips(hrefFor).map(trip => ({
    ...trip,
    photo: trip.venueSlug ? nascarVenuePhoto(trip.venueSlug) : null
  }))

  return (
    <div data-nascar-hub="" className="space-y-14">
      {next ? (
        <section
          id={NASCAR_HUB_IDS.next}
          aria-label="The next race"
          className="scroll-mt-24"
        >
          <NascarNextRace weekend={next} href={hrefFor(next)} />
        </section>
      ) : null}

      <TripSection
        id={NASCAR_HUB_IDS.glance}
        title="The 2027 season at a glance"
        description="Every Cup race day comes from NASCAR's own schedule. Race pages open as each weekend's tickets, camping and start times are published."
        checkedOn={NASCAR_SCHEDULE_CHECKED_ON}
        sourceUrl={NASCAR_SCHEDULE_SOURCE_URL}
        sourceLabel="NASCAR 2027 schedule"
      >
        <FactCards facts={glance} checkedOn={NASCAR_SCHEDULE_CHECKED_ON} />
      </TripSection>

      <TripSection
        id={NASCAR_HUB_IDS.trips}
        title="Marquee trips"
        description="The weekends worth building a holiday around."
        checkedOn={NASCAR_SCHEDULE_CHECKED_ON}
        sourceUrl={NASCAR_SCHEDULE_SOURCE_URL}
        sourceLabel="NASCAR 2027 schedule"
      >
        <MarqueeTripCards trips={trips} />
      </TripSection>

      <TripSection
        id={NASCAR_HUB_IDS.season}
        title="The season by month"
        description="Each race on its Sunday, with its venue and whether it is an oval, a road course or a street circuit."
        checkedOn={NASCAR_SCHEDULE_CHECKED_ON}
        sourceUrl={NASCAR_SCHEDULE_SOURCE_URL}
        sourceLabel="NASCAR 2027 schedule"
      >
        <SeasonTimeline months={seasonTimeline(weekends, hrefFor)} />
      </TripSection>

      <TripSection
        id={NASCAR_HUB_IDS.venues}
        title="Where the races are"
        description="One pin for each of the venues. Select a pin to jump to its entry in the list below."
        checkedOn={NASCAR_SCHEDULE_CHECKED_ON}
        sourceUrl={NASCAR_TRACKS_SOURCE_URL}
        sourceLabel="NASCAR track list"
      >
        <VenueMap
          pins={venuePins(weekends)}
          caption="Map of the United States with the 2027 NASCAR Cup Series venues"
        />
        <NascarVenueList venues={venues} hrefFor={hrefFor} />
        <CheckedStamp
          checkedOn={NASCAR_SCHEDULE_CHECKED_ON}
          sourceUrl={NASCAR_TRACKS_SOURCE_URL}
          sourceLabel="Track details: NASCAR track list"
        />
      </TripSection>
    </div>
  )
}
