import Link from "next/link"
import { ExternalLink } from "lucide-react"
import { CheckedStamp } from "@/components/race-trip/checked-stamp"
import { CircuitTypeChip } from "@/components/race-trip/circuit-type-chip"
import { FactCards, type FactCard } from "@/components/race-trip/fact-cards"
import { MarqueeTripCards } from "@/components/race-trip/marquee-trip-cards"
import { SeasonTimeline } from "@/components/race-trip/season-timeline"
import { TripSection } from "@/components/race-trip/trip-section"
import { VenueMap } from "@/components/race-trip/venue-map"
import { NASCAR_EXISTING_CIRCUIT_PAGES } from "@/data/nascar/venues"
import { formatIsoCalendarDay } from "@/lib/race-datetime"
import {
  marqueeTrips,
  NASCAR_SCHEDULE_CHECKED_ON,
  NASCAR_SCHEDULE_SOURCE_URL,
  NASCAR_TRACKS_SOURCE_URL,
  seasonTimeline,
  venuePins,
  venueSummary
} from "@/lib/nascar/model"
import {
  NASCAR_POINTS_ROUNDS,
  NASCAR_SEASON,
  nascarPointsWeekends,
  nascarWeekends
} from "@/lib/nascar/weekends"
import type { NascarWeekend } from "@/lib/nascar/types"

const HUB_IDS = {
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

  return (
    <div data-nascar-hub="" className="space-y-12">
      <TripSection
        id={HUB_IDS.glance}
        title="The 2027 season at a glance"
        description="Every Cup race day comes from NASCAR's own schedule. Race pages open as each weekend's tickets, camping and start times are published."
        checkedOn={NASCAR_SCHEDULE_CHECKED_ON}
        sourceUrl={NASCAR_SCHEDULE_SOURCE_URL}
        sourceLabel="NASCAR 2027 schedule"
      >
        <FactCards facts={glance} checkedOn={NASCAR_SCHEDULE_CHECKED_ON} />
      </TripSection>

      <TripSection
        id={HUB_IDS.trips}
        title="Marquee trips"
        description="The weekends worth building a holiday around."
        checkedOn={NASCAR_SCHEDULE_CHECKED_ON}
        sourceUrl={NASCAR_SCHEDULE_SOURCE_URL}
        sourceLabel="NASCAR 2027 schedule"
      >
        <MarqueeTripCards trips={marqueeTrips(hrefFor)} />
      </TripSection>

      <TripSection
        id={HUB_IDS.season}
        title="The season by month"
        description="Each race on its Sunday, with its venue and whether it is an oval, a road course or a street circuit."
        checkedOn={NASCAR_SCHEDULE_CHECKED_ON}
        sourceUrl={NASCAR_SCHEDULE_SOURCE_URL}
        sourceLabel="NASCAR 2027 schedule"
      >
        <SeasonTimeline months={seasonTimeline(weekends, hrefFor)} />
      </TripSection>

      <TripSection
        id={HUB_IDS.venues}
        title="Where the races are"
        description="One pin for each of the venues. Select a pin to jump to its card."
        checkedOn={NASCAR_SCHEDULE_CHECKED_ON}
        sourceUrl={NASCAR_TRACKS_SOURCE_URL}
        sourceLabel="NASCAR track list"
      >
        <VenueMap
          pins={venuePins(weekends)}
          caption="Map of the United States with the 2027 NASCAR Cup Series venues"
        />
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {venues.map(list => {
            const summary = venueSummary(list)
            const { venue } = list[0]
            const hub = NASCAR_EXISTING_CIRCUIT_PAGES.includes(venue.slug)
              ? `/circuits/${venue.slug}`
              : null
            return (
              <li
                key={venue.trackId}
                id={`venue-${venue.slug}`}
                className="bg-card flex min-w-0 scroll-mt-24 flex-col gap-3 rounded-lg border p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="min-w-0 break-words font-semibold">
                    {summary.name}
                  </h3>
                  <CircuitTypeChip type={venue.circuitType} />
                </div>
                <p className="text-muted-foreground text-sm">{summary.place}</p>
                <dl className="space-y-1.5 text-sm">
                  {summary.lengthText ? (
                    <div className="flex gap-2">
                      <dt className="text-muted-foreground w-20 shrink-0">
                        Length
                      </dt>
                      <dd>{summary.lengthText}</dd>
                    </div>
                  ) : null}
                  {summary.surface ? (
                    <div className="flex gap-2">
                      <dt className="text-muted-foreground w-20 shrink-0">
                        Surface
                      </dt>
                      <dd>{summary.surface}</dd>
                    </div>
                  ) : null}
                  {summary.banking ? (
                    <div className="flex gap-2">
                      <dt className="text-muted-foreground w-20 shrink-0">
                        Banking
                      </dt>
                      <dd className="min-w-0 break-words">{summary.banking}</dd>
                    </div>
                  ) : null}
                  <div className="flex gap-2">
                    <dt className="text-muted-foreground w-20 shrink-0">
                      {list.length === 1 ? "Race day" : "Race days"}
                    </dt>
                    <dd className="min-w-0">
                      {list.map(weekend => {
                        const href = hrefFor(weekend)
                        const label = `${weekend.displayName}, ${formatIsoCalendarDay(weekend.cup.date)}`
                        return (
                          <span key={weekend.slug} className="block">
                            {href ? (
                              <Link
                                href={href}
                                className="font-medium underline underline-offset-4"
                              >
                                {label}
                              </Link>
                            ) : (
                              label
                            )}
                          </span>
                        )
                      })}
                    </dd>
                  </div>
                </dl>
                <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  {hub ? (
                    <Link
                      href={hub}
                      className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
                    >
                      Circuit guide
                    </Link>
                  ) : null}
                  {summary.siteUrl ? (
                    <a
                      href={summary.siteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1 font-medium underline underline-offset-4"
                    >
                      Venue website
                      <ExternalLink aria-hidden="true" className="size-3.5" />
                    </a>
                  ) : null}
                </div>
              </li>
            )
          })}
        </ul>
        <CheckedStamp
          checkedOn={NASCAR_SCHEDULE_CHECKED_ON}
          sourceUrl={NASCAR_TRACKS_SOURCE_URL}
          sourceLabel="Track details: NASCAR track list"
        />
      </TripSection>
    </div>
  )
}
