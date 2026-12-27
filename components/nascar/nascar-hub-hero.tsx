import { PhotoAttribution } from "@/components/photos/photo-attribution"
import Link from "next/link"
import { SeriesBadge } from "@/components/series/series-badge"
import { PhotoCreditLine, VenuePhoto } from "@/components/nascar/nascar-photo"
import { NASCAR_HUB_HERO_PHOTO } from "@/data/nascar/venue-photos"
import { formatDayRange } from "@/lib/nascar/model"
import {
  NASCAR_POINTS_ROUNDS,
  NASCAR_SEASON,
  nascarPointsWeekends,
  nascarVenues
} from "@/lib/nascar/weekends"

/**
 * The top of the NASCAR series page: a venue photograph under the title, with
 * the season in three numbers. The numbers come from the schedule, not from
 * copy, so they cannot drift from the page below.
 */
export function NascarHubHero({
  name,
  shortName,
  accentColor,
  seasonLabel,
  description,
  nextHref
}: {
  name: string
  shortName: string
  accentColor: string | null
  seasonLabel: string | null
  description: string | null
  /** Anchor of the next-race block, when the season is not over. */
  nextHref: string | null
}) {
  const photo = NASCAR_HUB_HERO_PHOTO
  const points = nascarPointsWeekends()
  const first = points[0]
  const last = points[points.length - 1]
  const facts = [
    {
      label: "Points races",
      value: `${NASCAR_POINTS_ROUNDS} in ${NASCAR_SEASON}`
    },
    { label: "Venues", value: String(nascarVenues().length) },
    {
      label: "Season",
      value: formatDayRange(first.cup.date, last.cup.date)
    }
  ]

  return (
    <header
      data-nascar-hero=""
      className="bg-foreground text-background relative isolate flex min-h-[26rem] flex-col justify-end overflow-hidden rounded-2xl md:min-h-[34rem]"
    >
      {photo ? (
        <div className="absolute inset-0 -z-10">
          <VenuePhoto
            photo={photo}
            priority
            sizes="(min-width: 1280px) 1232px, 100vw"
          />
        </div>
      ) : null}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/45 to-black/10"
      />
      <div className="px-gutter flex flex-col gap-4 py-8 text-white md:max-w-3xl md:p-10">
        <div className="flex flex-wrap items-center gap-3">
          <SeriesBadge label={shortName} accentColor={accentColor} />
          <p className="text-sm font-medium uppercase tracking-wide text-white/80">
            {seasonLabel ?? "NASCAR"}
          </p>
        </div>
        <h1 className="text-h1 font-bold text-white">{name} Travel</h1>
        {description ? (
          <p className="max-w-2xl text-base text-white/90 md:text-lg">
            {description}
          </p>
        ) : null}
        <dl className="flex flex-wrap gap-x-8 gap-y-3">
          {facts.map(fact => (
            <div key={fact.label}>
              <dt className="text-xs uppercase tracking-wide text-white/70">
                {fact.label}
              </dt>
              <dd className="text-lg font-semibold">{fact.value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-3 pt-1">
          {nextHref ? (
            <Link
              href={nextHref}
              className="bg-brand text-brand-foreground inline-flex min-h-11 items-center rounded-md px-5 text-sm font-semibold"
            >
              See the next race
            </Link>
          ) : null}
          <Link
            href="#nascar-hub-venues"
            className="inline-flex min-h-11 items-center rounded-md border border-white/60 px-5 text-sm font-semibold text-white"
          >
            Browse the venues
          </Link>
        </div>
      </div>
      {photo ? (
        <PhotoAttribution corner="top-right">
          <PhotoCreditLine photo={photo} />
        </PhotoAttribution>
      ) : null}
    </header>
  )
}
