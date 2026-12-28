import { measured } from "@/components/units/measure"
import { PhotoAttribution } from "@/components/photos/photo-attribution"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { CircuitTypeChip } from "@/components/race-trip/circuit-type-chip"
import {
  PhotoCreditLine,
  VenuePhoto,
  VenueTile
} from "@/components/nascar/nascar-photo"
import { nascarVenuePhoto } from "@/data/nascar/venue-photos"
import { distanceText, formatDayRange, venuePlace } from "@/lib/nascar/model"
import { raceTicketState } from "@/lib/race-ticket-sale"
import { formatIsoCalendarDay } from "@/lib/race-datetime"
import type { NascarWeekend } from "@/lib/nascar/types"
import { nascarRoundLabel, weekdayOf } from "@/lib/nascar/weekends"

/**
 * The next race on the schedule as one wide feature: its venue photograph on
 * one side and the facts of the weekend on the other. Facts are from the
 * schedule feed; the ticket line names who sells the tickets and claims no
 * status that has not been read.
 */
export function NascarNextRace({
  weekend,
  href
}: {
  weekend: NascarWeekend
  href: string | null
}) {
  const photo = nascarVenuePhoto(weekend.venue.slug)
  const tickets = raceTicketState({
    hasListings: false,
    slug: weekend.slug,
    seriesSlug: "nascar",
    season: 2027
  })
  const distance = distanceText(weekend.cup)
  return (
    <article
      data-nascar-next-race=""
      className="bg-card grid overflow-hidden rounded-2xl border md:grid-cols-5"
    >
      <figure className="bg-muted relative min-h-56 md:col-span-2 md:min-h-full">
        <div className="absolute inset-0">
          {photo ? (
            <VenuePhoto
              photo={photo}
              sizes="(min-width: 1280px) 480px, (min-width: 768px) 40vw, 100vw"
            />
          ) : (
            <VenueTile
              type={weekend.venue.circuitType}
              label={weekend.venue.track.name}
            />
          )}
        </div>
        {photo ? (
          <PhotoAttribution>
            <PhotoCreditLine photo={photo} />
          </PhotoAttribution>
        ) : null}
      </figure>
      <div className="flex min-w-0 flex-col gap-4 p-6 md:col-span-3 md:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="bg-brand-tint text-brand-text rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide">
            Next race
          </span>
          <CircuitTypeChip type={weekend.venue.circuitType} />
          <span className="text-muted-foreground text-sm">
            {nascarRoundLabel(weekend)}
          </span>
        </div>
        <div>
          <h2 className="text-2xl font-bold md:text-3xl">
            {weekend.displayName}
          </h2>
          <p className="text-muted-foreground mt-1">
            {formatDayRange(weekend.start, weekend.end)} ·{" "}
            {weekend.venue.track.name}, {venuePlace(weekend)}
          </p>
        </div>
        <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Race day</dt>
            <dd className="font-medium">
              {weekdayOf(weekend.cup.date)},{" "}
              {formatIsoCalendarDay(weekend.cup.date)}
            </dd>
          </div>
          {distance ? (
            <div>
              <dt className="text-muted-foreground">Distance</dt>
              <dd className="font-medium">{measured(distance)}</dd>
            </div>
          ) : null}
          <div>
            <dt className="text-muted-foreground">Tickets</dt>
            <dd className="font-medium">
              {tickets.kind === "seller" &&
              tickets.href &&
              tickets.linkLabel ? (
                <>
                  {tickets.lead}
                  <a
                    href={tickets.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4"
                  >
                    {tickets.linkLabel}
                  </a>
                </>
              ) : tickets.kind === "on_sale" ||
                tickets.kind === "not_on_sale" ||
                tickets.kind === "seller" ? (
                tickets.message
              ) : (
                "Sold by the venue"
              )}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Racing that weekend</dt>
            <dd className="font-medium">
              {weekend.support.length > 0
                ? "Truck, O'Reilly and Cup"
                : "Cup Series only"}
            </dd>
          </div>
        </dl>
        {href ? (
          <Link
            href={href}
            className="bg-brand text-brand-foreground mt-auto inline-flex min-h-11 w-fit items-center gap-2 rounded-md px-5 text-sm font-semibold"
          >
            Plan this weekend
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        ) : null}
      </div>
    </article>
  )
}
