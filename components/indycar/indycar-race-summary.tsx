import Link from "next/link"
import {
  getBuiltIndyCarVenueForRace,
  type IndyCarVenue
} from "@/content/indycar-venues"
import { indyCarBlockHeading, indyCarSectionHref } from "./indycar-format"
import { IndyCarAtAGlance, indyCarFacts } from "./indycar-at-a-glance"
import { IndyCarWhatToBring } from "./indycar-what-to-bring"
import { IndyCarWhereToWatch } from "./indycar-where-to-watch"

const LINK =
  "inline-flex min-h-11 items-center font-medium underline underline-offset-4"

/** The summary for a venue, or nothing when it has no facts to show. */
export function IndyCarRaceSummaryCard({ venue }: { venue: IndyCarVenue }) {
  if (venue.status !== "built") return null
  const hasWatch = Boolean(venue.whereToWatch && venue.whereToWatch.length > 0)
  const bring = venue.whatToBring
  const hasBring = Boolean(
    bring &&
      ((bring.allowed?.length ?? 0) > 0 ||
        (bring.notAllowed?.length ?? 0) > 0 ||
        bring.bagRule?.trim())
  )
  if (indyCarFacts(venue).length === 0 && !hasWatch && !hasBring) return null

  return (
    <section
      aria-labelledby="indycar-race-summary-heading"
      data-indycar-race-summary=""
      className="max-w-page px-gutter mx-auto w-full min-w-0 pt-8"
    >
      <div className="bg-card min-w-0 space-y-6 rounded-lg border p-5 sm:p-6">
        <h2 id="indycar-race-summary-heading" className="text-h2 font-semibold">
          {indyCarBlockHeading(venue)}
        </h2>
        <IndyCarAtAGlance venue={venue} compact headingLevel="plain" />
        {hasWatch ? (
          <div className="min-w-0 space-y-2">
            <h3 className="text-lg font-semibold">Where to watch</h3>
            <IndyCarWhereToWatch venue={venue} compact headingLevel="plain" />
            <Link
              href={indyCarSectionHref(venue.slug, "whereToWatch")}
              className={LINK}
            >
              All viewing areas at {venue.name}
            </Link>
          </div>
        ) : null}
        {hasBring ? (
          <div className="min-w-0 space-y-2">
            <h3 className="text-lg font-semibold">What to bring</h3>
            <IndyCarWhatToBring venue={venue} compact headingLevel="plain" />
            <Link
              href={indyCarSectionHref(venue.slug, "whatToBring")}
              className={LINK}
            >
              Full bring list for {venue.name}
            </Link>
          </div>
        ) : null}
        <Link href={indyCarSectionHref(venue.slug)} className={LINK}>
          Full IndyCar guide for {venue.name}
        </Link>
      </div>
    </section>
  )
}

/**
 * Race-page summary for a 2027 IndyCar race. Renders nothing unless the
 * circuit's IndyCar guide is built. Takes plain race fields so the race page
 * can load it without pulling venue data into its own bundle.
 */
export function IndyCarRaceSummary({
  seriesSlug,
  season,
  circuitHubPath
}: {
  seriesSlug?: string | null
  season?: number | null
  circuitHubPath?: string | null
}) {
  const venue = getBuiltIndyCarVenueForRace({
    seriesSlug,
    season,
    circuitHubPath
  })
  if (!venue) return null
  return <IndyCarRaceSummaryCard venue={venue} />
}
