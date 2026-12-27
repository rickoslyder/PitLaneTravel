import { PhotoAttribution } from "@/components/photos/photo-attribution"
import Link from "next/link"
import { ExternalLink } from "lucide-react"
import { CircuitTypeChip } from "@/components/race-trip/circuit-type-chip"
import {
  PhotoCreditLine,
  VenuePhoto,
  VenueTile
} from "@/components/nascar/nascar-photo"
import type { CircuitType } from "@/data/indycar-circuit-types"
import { NASCAR_EXISTING_CIRCUIT_PAGES } from "@/data/nascar/venues"
import { nascarVenuePhoto } from "@/data/nascar/venue-photos"
import { venueSummary } from "@/lib/nascar/model"
import { formatIsoCalendarDay } from "@/lib/race-datetime"
import type { NascarWeekend } from "@/lib/nascar/types"

const TYPE_ORDER: readonly CircuitType[] = ["oval", "road", "street"]

const TYPE_HEADING: Record<CircuitType, string> = {
  oval: "Ovals",
  road: "Road courses",
  street: "Street circuit"
}

const TYPE_INTRO: Record<CircuitType, string> = {
  oval: "Banked tracks where the field runs in a pack.",
  road: "Left and right turns, with the cars braking hard into corners.",
  street: "Temporary circuits laid out on closed roads."
}

/**
 * The venues as a list read down the page, grouped by the kind of track. Each
 * row has the photograph, the track facts from NASCAR's track list and the
 * race days with a link to each race page. A venue with no usable photograph
 * shows the track-type tile in its place. Each row keeps `id="venue-<slug>"`
 * so a pin on the map can jump to it.
 */
export function NascarVenueList({
  venues,
  hrefFor
}: {
  venues: readonly (readonly NascarWeekend[])[]
  hrefFor: (weekend: NascarWeekend) => string | null
}) {
  return (
    <div data-nascar-venue-list="" className="space-y-10">
      {TYPE_ORDER.map(type => {
        const group = venues.filter(list => list[0].venue.circuitType === type)
        if (group.length === 0) return null
        return (
          <section
            key={type}
            aria-labelledby={`venues-${type}`}
            className="space-y-2"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b pb-2">
              <h3 id={`venues-${type}`} className="text-xl font-bold">
                {TYPE_HEADING[type]}{" "}
                <span className="text-muted-foreground text-base font-medium">
                  ({group.length})
                </span>
              </h3>
              <p className="text-muted-foreground text-sm">
                {TYPE_INTRO[type]}
              </p>
            </div>
            <ul className="divide-y">
              {group.map(list => (
                <VenueRow
                  key={list[0].venue.trackId}
                  list={list}
                  hrefFor={hrefFor}
                />
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

function VenueRow({
  list,
  hrefFor
}: {
  list: readonly NascarWeekend[]
  hrefFor: (weekend: NascarWeekend) => string | null
}) {
  const summary = venueSummary(list)
  const { venue } = list[0]
  const photo = nascarVenuePhoto(venue.slug)
  const hub = NASCAR_EXISTING_CIRCUIT_PAGES.includes(venue.slug)
    ? `/circuits/${venue.slug}`
    : null
  const facts = [
    summary.lengthText ? ["Length", summary.lengthText] : null,
    summary.surface ? ["Surface", summary.surface] : null,
    summary.banking ? ["Banking", summary.banking] : null
  ].filter((fact): fact is string[] => fact !== null)

  return (
    <li
      id={`venue-${venue.slug}`}
      className="grid min-w-0 scroll-mt-24 gap-4 py-5 sm:grid-cols-[14rem_1fr] lg:grid-cols-[18rem_1fr]"
    >
      <figure className="min-w-0">
        <div className="bg-muted relative aspect-[16/10] overflow-hidden rounded-lg">
          {photo ? (
            <VenuePhoto
              photo={photo}
              sizes="(min-width: 1024px) 288px, (min-width: 640px) 224px, 100vw"
            />
          ) : (
            <VenueTile type={venue.circuitType} label={summary.name} />
          )}
          {photo ? (
            <PhotoAttribution>
              <PhotoCreditLine photo={photo} />
            </PhotoAttribution>
          ) : null}
        </div>
      </figure>
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h4 className="min-w-0 break-words text-lg font-semibold">
            {summary.name}
          </h4>
          <CircuitTypeChip type={venue.circuitType} />
        </div>
        <p className="text-muted-foreground -mt-2 text-sm">{summary.place}</p>
        {facts.length > 0 ? (
          <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
            {facts.map(([label, value]) => (
              <div key={label} className="flex min-w-0 gap-1.5">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="min-w-0 break-words font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <ul className="flex flex-wrap gap-x-5 text-sm">
          {list.map(weekend => {
            const href = hrefFor(weekend)
            const label = `${weekend.displayName}, ${formatIsoCalendarDay(weekend.cup.date)}`
            return (
              <li key={weekend.slug}>
                {href ? (
                  <Link
                    href={href}
                    className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
                  >
                    {label}
                  </Link>
                ) : (
                  <span className="inline-flex min-h-11 items-center font-medium">
                    {label}
                  </span>
                )}
              </li>
            )
          })}
          {hub ? (
            <li>
              <Link
                href={hub}
                className="text-muted-foreground inline-flex min-h-11 items-center underline underline-offset-4"
              >
                Circuit guide
              </Link>
            </li>
          ) : null}
          {summary.siteUrl ? (
            <li>
              <a
                href={summary.siteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground inline-flex min-h-11 items-center gap-1 underline underline-offset-4"
              >
                Venue website
                <ExternalLink aria-hidden="true" className="size-3.5" />
              </a>
            </li>
          ) : null}
        </ul>
      </div>
    </li>
  )
}
