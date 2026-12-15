import { cache } from "react"
import { notFound } from "next/navigation"
import Link from "next/link"
import { Metadata } from "next"
import { getSeriesBySlugAction } from "@/actions/db/series-actions"
import {
  formatFormulaESeason,
  pluralizeEventNoun,
  REPO_SERVED_SERIES_SLUGS
} from "@/lib/series"
import { SERIES_BY_SLUG } from "@/config/series"
import type { SelectSeries } from "@/db/schema/series-schema"
import { NascarSeriesHub } from "@/components/nascar/nascar-series-hub"
import { nascarWeekends, NASCAR_SERIES_SLUG } from "@/lib/nascar/weekends"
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
import { SeriesBadge } from "@/components/series/series-badge"

export const revalidate = 3600

export async function generateStaticParams() {
  return []
}

interface SeriesPageProps {
  params: Promise<{ slug: string }>
}

/**
 * A series that is served from files in the repository has a page before its
 * database row exists. The row, once it exists, wins and can deactivate it.
 */
function repoSeriesFor(slug: string): SelectSeries | null {
  const definition = SERIES_BY_SLUG[slug]
  if (!definition || !REPO_SERVED_SERIES_SLUGS.includes(slug)) return null
  return {
    id: `repo-${slug}`,
    name: definition.name,
    shortName: definition.shortName,
    slug: definition.slug,
    governingBody: definition.governingBody,
    eventNoun: definition.eventNoun,
    seasonLabel: definition.seasonLabel ?? null,
    logoUrl: null,
    accentColor: definition.accentColor,
    description: definition.description,
    isActive: true,
    sortOrder: definition.sortOrder,
    dataProvider: definition.dataProvider,
    createdAt: new Date(0),
    updatedAt: new Date(0)
  } as SelectSeries
}

const loadSeries = cache(async (slug: string) => {
  const result = await getSeriesBySlugAction(slug)
  if (result.isSuccess && result.data) return result
  const fallback = repoSeriesFor(slug)
  return fallback
    ? { isSuccess: true as const, message: "Series from files", data: fallback }
    : result
})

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
  const nascarRacePaths: Record<string, string> =
    series.slug === NASCAR_SERIES_SLUG
      ? Object.fromEntries(
          nascarWeekends().flatMap(weekend =>
            upcoming.some(race => race.slug === weekend.slug)
              ? [[weekend.slug, `/races/${weekend.slug}`]]
              : []
          )
        )
      : {}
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

        {series.slug === NASCAR_SERIES_SLUG ? (
          <NascarSeriesHub racePaths={nascarRacePaths} />
        ) : null}

        {series.slug === NASCAR_SERIES_SLUG && upcoming.length === 0 ? null : (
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
                The {series.name} calendar is being finalised. Check back soon
                or browse the{" "}
                <Link href="/races" className="text-primary hover:underline">
                  full race calendar
                </Link>
                .
              </div>
            )}
          </section>
        )}
      </div>
    </>
  )
}
