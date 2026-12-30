import { measured } from "@/components/units/measure"
import Link from "next/link"
import { ExternalLink } from "lucide-react"
import { AirportDriveCards } from "@/components/race-trip/airport-drive-cards"
import { AreaPicker } from "@/components/race-trip/area-picker"
import { CampspotCampingBlock } from "@/components/nascar/campspot-camping"
import { nascarShowsCampspot } from "@/lib/campspot-affiliate"
import { AvailabilityChip } from "@/components/race-trip/availability-chip"
import { CheckedStamp } from "@/components/race-trip/checked-stamp"
import { CircuitTypeChip } from "@/components/race-trip/circuit-type-chip"
import { FactCards } from "@/components/race-trip/fact-cards"
import { InternationalStrip } from "@/components/race-trip/international-strip"
import { PriceByDateTable } from "@/components/race-trip/price-by-date-table"
import { TailgateCards } from "@/components/race-trip/tailgate-cards"
import { TripSection } from "@/components/race-trip/trip-section"
import { WeekendSessionCards } from "@/components/race-trip/weekend-sessions"
import { NASCAR_EXISTING_CIRCUIT_PAGES } from "@/data/nascar/venues"
import {
  nascarAirportCards,
  nascarTravelCards,
  nascarTravelFor
} from "@/lib/nascar/travel"
import { notAnnouncedYet } from "@/lib/dated-check"
import { ticketKeyFact } from "@/lib/race-key-facts"
import { formatIsoCalendarDay } from "@/lib/race-datetime"
import {
  venueBankingText,
  campingStatus,
  formatDayRange,
  NASCAR_SCHEDULE_CHECKED_ON,
  raceDayWord,
  NASCAR_SCHEDULE_SOURCE_URL,
  NASCAR_TRACKS_SOURCE_URL,
  nascarGuideFor,
  trackLengthText,
  venuePlace,
  venueZoneLabel,
  weekendCheckedOn,
  weekendFactCards,
  weekendSessionCards
} from "@/lib/nascar/model"
import { nascarWeekendBySlug } from "@/lib/nascar/weekends"

// The shared race page owns "tickets" and "travel" for its own sections and jump
// nav, so every id here carries the nascar prefix.
const SECTION_IDS = {
  glance: "nascar-at-a-glance",
  weekend: "nascar-weekend",
  tickets: "nascar-tickets",
  camping: "nascar-camping",
  travel: "nascar-travel",
  tailgating: "nascar-tailgating",
  visitors: "nascar-international",
  track: "nascar-track",
  sources: "nascar-sources"
} as const

export type NascarGuidePart =
  | "glance"
  | "track"
  | "tickets"
  | "seats"
  | "weekend"
  | "travel"
  | "sources"

/**
 * The NASCAR blocks of one section of the shared race page. The page owns the
 * section headings, so a block's own heading is an h3 and none repeats it.
 * Every block reads the schedule feed or a venue guide in the data files: a
 * weekend with no venue guide shows its own schedule and track facts, and each
 * missing fact says "Not announced yet" with the day it was checked. Nothing
 * here is estimated.
 */
export function NascarWeekendGuide({
  weekendSlug,
  part,
  hasTicketRows = false,
  affiliatePartners = []
}: {
  weekendSlug: string
  part: NascarGuidePart
  /** The catalogue holds ticket rows: the shared section lists them. */
  hasTicketRows?: boolean
  /** Affiliate partners already on the page, named in the campsite disclosure. */
  affiliatePartners?: readonly string[]
}) {
  const weekend = nascarWeekendBySlug(weekendSlug)
  if (!weekend) return null
  const guide = nascarGuideFor(weekend)
  const checkedOn = weekendCheckedOn(guide)
  const { venue } = weekend
  const { track } = venue
  const camping = campingStatus(guide)
  const travel = nascarTravelFor(venue.slug)
  const airportCards = nascarAirportCards(travel, guide)
  const travelCards = nascarTravelCards(travel, guide)
  const airportSource =
    guide?.gettingThereSource ?? travel?.airports[0]?.source ?? null
  const sessions = weekendSessionCards(weekend, guide)
  const campingAreas =
    guide?.areas.filter(area => area.kind === "camping") ?? []
  const seatingAreas =
    guide?.areas.filter(area => area.kind === "seating") ?? []
  const hubPath = NASCAR_EXISTING_CIRCUIT_PAGES.includes(venue.slug)
    ? `/circuits/${venue.slug}`
    : null
  const banking = venueBankingText(venue)
  const trackFacts = [
    {
      label: "Track length",
      value: track.lengthMiles ? trackLengthText(track.lengthMiles) : null
    },
    { label: "Surface", value: track.surface },
    // Only ovals have banking in the feed; a road course has no such fact to miss.
    ...(venue.circuitType === "oval" || banking
      ? [{ label: "Banking", value: banking }]
      : []),
    { label: "Turns", value: track.turns ? String(track.turns) : null },
    { label: "Opened", value: track.yearBuilt ? String(track.yearBuilt) : null }
  ]
  const showOval = venue.circuitType === "oval"
  const showCampspot = nascarShowsCampspot(weekend)
  const address = travel?.address ?? null
  const travelSources = [
    ...(address ? [address.source] : []),
    ...(travel?.cards ?? []).map(card => card.source)
  ].filter(
    (source, index, all) =>
      all.findIndex(other => other.url === source.url) === index
  )

  if (part === "glance") {
    return (
      <div
        id={SECTION_IDS.glance}
        data-nascar-weekend-guide={weekend.slug}
        className="min-w-0 space-y-4"
      >
        <FactCards
          facts={weekendFactCards(weekend, guide)}
          checkedOn={checkedOn}
        />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <CircuitTypeChip type={venue.circuitType} />
          {guide && guide.ticketsOnSale !== null ? (
            <span
              data-tickets-status=""
              className="flex flex-wrap items-center gap-2 text-sm"
            >
              <span className="font-semibold">Tickets</span>
              <AvailabilityChip
                availability={guide.ticketsOnSale ? "on_sale" : "not_on_sale"}
              />
            </span>
          ) : null}
          {camping ? (
            <span
              data-camping-status={camping.availability}
              className="flex flex-wrap items-center gap-2 text-sm"
            >
              <span className="font-semibold">Camping</span>
              <AvailabilityChip availability={camping.availability} />
              <span className="text-muted-foreground">{camping.detail}</span>
            </span>
          ) : null}
        </div>
        <CheckedStamp
          checkedOn={NASCAR_SCHEDULE_CHECKED_ON}
          sourceUrl={NASCAR_SCHEDULE_SOURCE_URL}
          sourceLabel="NASCAR 2027 schedule"
        />
      </div>
    )
  }
  if (part === "weekend") {
    return (
      <TripSection
        level={3}
        id={SECTION_IDS.weekend}
        title="The race weekend"
        description={`${formatDayRange(weekend.start, weekend.end)}. ${
          weekend.support.length > 0
            ? `${raceDayWord(weekend)} race days: Truck, O'Reilly and Cup${weekend.duels.length > 0 ? ", with the Duels" : ""}. Each start time is shown once the venue publishes it.`
            : "One Cup race day. The start time is shown once the venue publishes it."
        }`}
        checkedOn={
          guide?.startTimeSource.checkedOn ?? NASCAR_SCHEDULE_CHECKED_ON
        }
        sourceUrl={guide?.startTimeSource.url ?? NASCAR_SCHEDULE_SOURCE_URL}
        sourceLabel={guide?.startTimeSource.label ?? "NASCAR 2027 schedule"}
      >
        <WeekendSessionCards sessions={sessions} checkedOn={checkedOn} />
      </TripSection>
    )
  }
  if (part === "tickets") {
    if (guide?.priceTable) {
      return (
        <TripSection
          level={3}
          id={SECTION_IDS.tickets}
          title="Tickets by day"
          description="One row per ticket day, with what the track lists for each."
          checkedOn={guide.ticketSource.checkedOn}
          sourceUrl={guide.ticketSource.url}
          sourceLabel={guide.ticketSource.label}
        >
          <PriceByDateTable
            columns={guide.priceTable.columns}
            rows={guide.priceTable.rows}
            checkedOn={guide.priceTable.source.checkedOn}
            caption={`Ticket days and prices for the ${weekend.displayName}`}
          />
          {guide.priceTable.note ? (
            <p className="text-muted-foreground max-w-[70ch] text-sm">
              {guide.priceTable.note}
            </p>
          ) : null}
        </TripSection>
      )
    }
    // A checked status or stored listings say more than this note could.
    if (hasTicketRows || ticketKeyFact(weekend.slug)) return null
    return (
      <div id={SECTION_IDS.tickets} className="min-w-0 space-y-2">
        <p className="text-muted-foreground max-w-[70ch] text-sm">
          Prices and on-sale dates are not listed here yet. Check {track.name}
          &apos;s official site for current ticket details.
        </p>
        {track.siteUrl ? (
          <a
            href={track.siteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 w-fit items-center gap-1.5 font-medium underline underline-offset-4"
          >
            {track.name} website
            <ExternalLink aria-hidden="true" className="size-4" />
          </a>
        ) : null}
      </div>
    )
  }
  if (part === "seats") {
    if (campingAreas.length === 0 && seatingAreas.length === 0) return null
    return (
      <TripSection
        level={3}
        id={SECTION_IDS.camping}
        title="Where to camp and sit"
        description={
          camping
            ? `${camping.detail} ${guide?.campingNote ?? ""}`.trim()
            : undefined
        }
        checkedOn={
          guide?.campingSource?.checkedOn ?? guide?.ticketSource.checkedOn
        }
        sourceUrl={guide?.campingSource?.url ?? guide?.ticketSource.url}
        sourceLabel={guide?.campingSource?.label ?? guide?.ticketSource.label}
      >
        {campingAreas.length > 0 && guide ? (
          <AreaPicker
            positions={guide.positions}
            areas={campingAreas}
            showOval={showOval}
            checkedOn={checkedOn}
            kindLabel="camping area"
          />
        ) : null}
        {seatingAreas.length > 0 && guide ? (
          <AreaPicker
            positions={guide.positions}
            areas={seatingAreas}
            showOval={showOval}
            checkedOn={checkedOn}
            kindLabel="seating area"
          />
        ) : null}
        {showCampspot ? (
          <CampspotCampingBlock
            trackName={track.name}
            venueSlug={venue.slug}
            partners={affiliatePartners}
          />
        ) : null}
      </TripSection>
    )
  }
  if (part === "travel") {
    return (
      <div className="min-w-0 space-y-8">
        <TripSection
          level={3}
          id={SECTION_IDS.travel}
          title="Airports and drive times"
          description={`The track is in ${venuePlace(weekend)}.`}
          checkedOn={airportSource?.checkedOn}
          sourceUrl={airportSource?.url}
          sourceLabel={airportSource?.label}
        >
          <AirportDriveCards
            airports={airportCards}
            venueName={track.name}
            venueSiteUrl={track.siteUrl}
            checkedOn={checkedOn}
          />
          {hubPath ? (
            <p className="text-sm">
              More on getting around:{" "}
              <Link
                href={hubPath}
                className="font-medium underline underline-offset-4"
              >
                {track.name} circuit guide
              </Link>
              .
            </p>
          ) : null}
        </TripSection>

        {travelCards.length > 0 ? (
          <TripSection
            level={3}
            id={SECTION_IDS.tailgating}
            title="Parking, camping and where to stay"
            description="What the track says on its own pages. Each card names the page and the day it was read."
            checkedOn={checkedOn}
          >
            <TailgateCards cards={travelCards} />
            {showCampspot &&
            campingAreas.length === 0 &&
            seatingAreas.length === 0 ? (
              <CampspotCampingBlock
                trackName={track.name}
                venueSlug={venue.slug}
                partners={affiliatePartners}
              />
            ) : null}
          </TripSection>
        ) : (
          <TripSection
            level={3}
            id={SECTION_IDS.tailgating}
            title="Parking, camping and where to stay"
            checkedOn={NASCAR_SCHEDULE_CHECKED_ON}
          >
            <div className="bg-muted flex min-w-0 flex-col gap-2 rounded-lg border border-dashed p-5">
              <p className="font-semibold">
                Parking, camping and lodging details for {track.name}
              </p>
              <p>{notAnnouncedYet(NASCAR_SCHEDULE_CHECKED_ON)}</p>
              {track.siteUrl ? (
                <a
                  href={track.siteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-medium underline underline-offset-4"
                >
                  {track.name} website
                  <ExternalLink aria-hidden="true" className="size-4" />
                </a>
              ) : null}
            </div>
            {showCampspot &&
            campingAreas.length === 0 &&
            seatingAreas.length === 0 ? (
              <CampspotCampingBlock
                trackName={track.name}
                venueSlug={venue.slug}
                partners={affiliatePartners}
              />
            ) : null}
          </TripSection>
        )}

        <TripSection
          level={3}
          id={SECTION_IDS.visitors}
          title="Visiting from the UK"
          description="Start time in UK time, and the official pages for entry and car hire."
          checkedOn={checkedOn}
        >
          <InternationalStrip
            raceDay={weekend.cup.date}
            venueTimeZone={venue.timeZone}
            venueZoneLabel={venueZoneLabel(venue.timeZone)}
            publishedStart={guide?.startTimes.cup ?? null}
            checkedOn={checkedOn}
          />
        </TripSection>
      </div>
    )
  }
  if (part === "track") {
    return (
      <TripSection
        level={3}
        id={SECTION_IDS.track}
        title={`About ${track.name}`}
        description={`${venuePlace(weekend)}.`}
        checkedOn={NASCAR_SCHEDULE_CHECKED_ON}
        sourceUrl={NASCAR_TRACKS_SOURCE_URL}
        sourceLabel="NASCAR track list"
      >
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
          {trackFacts.map(fact => (
            <div
              key={fact.label}
              className="bg-card min-w-0 rounded-lg border p-4"
            >
              <dt className="text-muted-foreground text-xs font-semibold uppercase tracking-wide">
                {fact.label}
              </dt>
              <dd className="mt-1 break-words font-semibold">
                {measured(fact.value) ?? (
                  <span className="text-muted-foreground text-sm font-medium">
                    {notAnnouncedYet(NASCAR_SCHEDULE_CHECKED_ON)}
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
        {address ? (
          <p className="text-sm">
            <span className="font-semibold">Address: </span>
            {address.text}{" "}
            <span className="text-muted-foreground">
              (
              <a
                href={address.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2"
              >
                {address.source.label}
              </a>
              , read on {formatIsoCalendarDay(address.source.checkedOn)}
              {address.source.copyNote ? `, ${address.source.copyNote}` : ""})
            </span>
          </p>
        ) : null}
      </TripSection>
    )
  }
  return (
    <section
      id={SECTION_IDS.sources}
      aria-labelledby={`${SECTION_IDS.sources}-heading`}
      className="rg-endnote min-w-0"
    >
      <div className="rg-wrap space-y-3">
        <h2 id={`${SECTION_IDS.sources}-heading`} className="text-xl font-bold">
          Sources
        </h2>
        <ul className="space-y-2 text-sm">
          <li>
            <CheckedStamp
              checkedOn={NASCAR_SCHEDULE_CHECKED_ON}
              sourceUrl={NASCAR_SCHEDULE_SOURCE_URL}
              sourceLabel="NASCAR 2027 schedule: race days, laps and distance"
            />
          </li>
          <li>
            <CheckedStamp
              checkedOn={NASCAR_SCHEDULE_CHECKED_ON}
              sourceUrl={NASCAR_TRACKS_SOURCE_URL}
              sourceLabel="NASCAR track list: length, surface, banking and turns"
            />
          </li>
          {travelSources.map(source => (
            <li key={source.url}>
              <CheckedStamp
                checkedOn={source.checkedOn}
                sourceUrl={source.url}
                sourceLabel={`${source.label}${source.copyNote ? ` (${source.copyNote})` : ""}`}
              />
            </li>
          ))}
          {guide ? (
            <>
              <li>
                <CheckedStamp
                  checkedOn={guide.ticketSource.checkedOn}
                  sourceUrl={guide.ticketSource.url}
                  sourceLabel={`${guide.ticketSource.label ?? "Venue"}: tickets and start time`}
                />
              </li>
              {guide.campingSource ? (
                <li>
                  <CheckedStamp
                    checkedOn={guide.campingSource.checkedOn}
                    sourceUrl={guide.campingSource.url}
                    sourceLabel={`${guide.campingSource.label ?? "Venue"}: camping`}
                  />
                </li>
              ) : null}
              {guide.gettingThereSource ? (
                <li>
                  <CheckedStamp
                    checkedOn={guide.gettingThereSource.checkedOn}
                    sourceUrl={guide.gettingThereSource.url}
                    sourceLabel={`${guide.gettingThereSource.label ?? "Venue"}: parking and directions`}
                  />
                </li>
              ) : null}
            </>
          ) : null}
        </ul>
      </div>
    </section>
  )
}
