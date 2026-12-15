import { cache } from "react"
import { notFound } from "next/navigation"
import Link from "next/link"
import { Metadata } from "next"
import { getSeriesBySlugAction } from "@/actions/db/series-actions"
import { formatFormulaESeason, pluralizeEventNoun } from "@/lib/series"
import {
  getSeriesCalendarAction,
  listSeriesTicketedRaceIdsAction
} from "@/actions/db/series-calendar-actions"
import { isActiveRaceStatus } from "@/lib/race-status"
import { firstRaceIdWithImage, raceCardImage } from "@/lib/race-series-image"
import {
  SERIES_CARD_LCP_PRELOAD_MEDIA,
  SERIES_CARD_SIZES,
  seriesCardMobileImageHref
} from "@/lib/series-card-image"
import { RaceGrid } from "@/components/races/RaceGrid"
import { getPublicCoverageSummariesAction } from "@/actions/db/public-coverage-actions"
import { coverageByRaceId } from "@/lib/public-coverage"
import { withFormulaELondonVenueNote } from "@/config/formula-e-london"
import { formatIsoRange } from "@/lib/series-season"
import { SeriesBadge } from "@/components/series/series-badge"
import { GuideCard } from "@/components/hub/guide-card"
import { HubPhotoFigure } from "@/components/hub/hub-photo"
import { SeasonGlance } from "@/components/hub/season-glance"
import { VenueGrid } from "@/components/hub/venue-grid"
import { seriesSeason } from "@/data/series-season-facts"
import { guidesForSeries } from "@/lib/guide-hub"
import { listGuides } from "@/lib/guides"
import { hubPhoto } from "@/lib/hub-photos"

export const revalidate = 3600

export async function generateStaticParams() {
  return []
}

interface SeriesPageProps {
  params: Promise<{ slug: string }>
}

const loadSeries = cache(async (slug: string) => getSeriesBySlugAction(slug))

export async function generateMetadata({
  params
}: SeriesPageProps): Promise<Metadata> {
  const { slug } = await params
  const { isSuccess, data: series } = await loadSeries(slug)
  if (!isSuccess || !series) {
    return { title: "Series | PitLane Travel" }
  }
  const description = withFormulaELondonVenueNote(slug, series.description)

  return {
    title: `${series.name} travel and tickets | PitLane Travel`,
    description:
      `Plan your ${series.name} trips: the full calendar, ${series.eventNoun} tickets, grandstand guides, flights and accommodation. ${description}`.trim(),
    keywords: [
      `${series.name} travel`,
      `${series.name} tickets`,
      `${series.shortName} calendar`,
      `${series.name} grandstands`
    ]
  }
}

export default async function SeriesPage({ params }: SeriesPageProps) {
  const { slug } = await params
  const [{ isSuccess, data: series, message }, calendarResult] =
    await Promise.all([loadSeries(slug), getSeriesCalendarAction(slug)])
  const races = calendarResult.isSuccess
    ? calendarResult.data?.races
    : undefined

  // Distinguish "no such series" from "the database is down": returning 404 during an
  // outage tells search engines the page is gone and gets it deindexed.
  if (!isSuccess && message !== "Series not found") {
    throw new Error(`Failed to load series "${slug}": ${message}`)
  }
  // A deactivated championship must not keep serving a public page.
  if (!series || !series.isActive) return notFound()

  const seriesDescription = withFormulaELondonVenueNote(
    series.slug,
    series.description
  )

  const upcoming = (races ?? []).filter(r => isActiveRaceStatus(r.status))
  const upcomingIds = upcoming.map(race => race.id)
  const [ticketedRaceIds, coverageResult] = await Promise.all([
    listSeriesTicketedRaceIdsAction(upcomingIds),
    getPublicCoverageSummariesAction(upcomingIds)
  ])
  const coverageMap = coverageResult.isSuccess
    ? coverageByRaceId(coverageResult.data)
    : {}
  const formulaESeasons =
    series.slug === "formula-e"
      ? [...new Set((races ?? []).map(race => race.season))]
          .sort((a, b) => a - b)
          .map(year => formatFormulaESeason(year))
      : []
  const season = seriesSeason(series.slug)
  const feature = season?.venues[0]
  const featurePhoto = feature ? hubPhoto(feature.circuitSlug) : null
  const seriesGuides = guidesForSeries(listGuides(), series.slug)
  const priorityRace = upcoming.find(
    race => race.id === firstRaceIdWithImage(upcoming)
  )
  const lcpSrc = priorityRace ? raceCardImage(priorityRace).src : null
  const lcpHref =
    typeof lcpSrc === "string" && lcpSrc.trim()
      ? seriesCardMobileImageHref(lcpSrc)
      : null

  return (
    <>
      {lcpHref ? (
        <link
          rel="preload"
          as="image"
          href={lcpHref}
          media={SERIES_CARD_LCP_PRELOAD_MEDIA}
          fetchPriority="high"
        />
      ) : null}
      <div
        data-series-page=""
        className="max-w-page px-gutter mx-auto w-full space-y-8 py-4 sm:py-8"
      >
        <header className="border-border bg-card rounded-2xl border p-8">
          <div className="flex flex-wrap items-center gap-3">
            <SeriesBadge
              label={series.shortName}
              accentColor={series.accentColor}
            />
            <p className="text-muted-foreground text-sm font-medium uppercase tracking-wide">
              {series.seasonLabel ?? series.governingBody}
            </p>
          </div>
          {formulaESeasons.length > 0 && (
            <p className="text-muted-foreground mt-2 text-sm">
              {formulaESeasons.join(" · ")}
            </p>
          )}
          <h1 className="text-h1 text-foreground mt-3 font-bold">
            {series.name} Travel
          </h1>
          {seriesDescription && (
            <p className="text-muted-foreground mt-3 max-w-2xl">
              {seriesDescription}
            </p>
          )}
        </header>

        {season ? (
          <section
            aria-label={`${series.name} 2027 season`}
            className="grid items-start gap-6 lg:grid-cols-2"
          >
            <SeasonGlance season={season} />
            {feature && featurePhoto ? (
              <HubPhotoFigure
                photo={featurePhoto}
                sizes="(min-width: 1024px) 560px, 100vw"
                caption={`${feature.event} at ${feature.venue}, ${feature.place}. ${formatIsoRange(feature.start, feature.end)}.`}
              />
            ) : null}
          </section>
        ) : null}

        {season && season.venues.length > 1 ? (
          <section aria-labelledby="series-venues" className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="series-venues" className="text-2xl font-bold">
                Venues on the 2027 calendar
              </h2>
              <Link
                href="/circuits"
                className="text-primary text-sm hover:underline"
              >
                All circuit guides →
              </Link>
            </div>
            <VenueGrid venues={season.venues.slice(1)} />
          </section>
        ) : null}

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">
              Upcoming {pluralizeEventNoun(series.eventNoun)}
            </h2>
            <Link
              href="/races"
              className="text-primary text-sm hover:underline"
            >
              View full calendar →
            </Link>
          </div>

          {upcoming.length > 0 ? (
            <RaceGrid
              races={upcoming}
              viewType="grid"
              coverageByRaceId={coverageMap}
              ticketedRaceIds={ticketedRaceIds ?? undefined}
              imageSizes={SERIES_CARD_SIZES}
            />
          ) : (
            <div className="text-muted-foreground rounded-lg border border-dashed p-10 text-center">
              No upcoming {series.name} {pluralizeEventNoun(series.eventNoun)}{" "}
              are listed on the calendar right now. Browse the{" "}
              <Link href="/races" className="text-primary hover:underline">
                full race calendar
              </Link>
              .
            </div>
          )}
        </section>

        {seriesGuides.length > 0 ? (
          <section aria-labelledby="series-guides" className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="series-guides" className="text-2xl font-bold">
                {series.name} guides
              </h2>
              <Link
                href="/guides"
                className="text-primary text-sm hover:underline"
              >
                All guides →
              </Link>
            </div>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {seriesGuides.slice(0, 6).map(item => (
                <li key={item.guide.slug} className="flex">
                  <GuideCard
                    guide={item.guide}
                    series={item.series ?? "multi"}
                    photo={item.photo}
                  />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </>
  )
}
