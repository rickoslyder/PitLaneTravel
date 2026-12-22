import type { MetadataRoute } from "next"
import {
  getCircuitsAction,
  getHubCircuitsAction
} from "@/actions/db/circuits-actions"
import { getCircuitTravelAction } from "@/actions/db/circuit-travel-actions"
import { getCircuitsWithGrandstandsAction } from "@/actions/db/grandstands-actions"
import { db } from "@/db/db"
import { raceHistoryTable, racesTable, seriesTable } from "@/db/schema"
import { eq, isNotNull } from "drizzle-orm"
import {
  groupCircuitTravel,
  listedHubCircuits
} from "@/lib/circuit-hub-visibility"
import { mergeSeedGrandstands } from "@/lib/grandstand-seed-fallback"
import { listGuides } from "@/lib/guides"
import { publishedRaceHubSubpagePaths } from "@/lib/race-hub-subpages"
import {
  SITEMAP_STATIC_PATHS,
  SITEMAP_STATIC_ROUTE_META,
  SITE_ORIGIN,
  sitemapCircuitHubEntries,
  sitemapRaceDetailEntries,
  sitemapRaceHistoryEntries,
  staticSitemapUrl
} from "@/lib/sitemap-routes"
import { listedSeriesSlugs, slugify } from "@/lib/series"
import { nascarRepoRaceSlugs } from "@/lib/nascar/repo-race"

/** NASCAR races served from the data files; a stored row of the same slug is merged into one entry. */
function repoServedRaceRows() {
  return nascarRepoRaceSlugs().map(slug => ({
    slug,
    updatedAt: null,
    status: "upcoming" as const
  }))
}
import { loaderFailure, requireLoaded } from "@/lib/data-loader-error"
import { cachedPublicRead, PUBLIC_CACHE_TAGS } from "@/lib/public-cache"

const BASE_URL = SITE_ORIGIN

export const revalidate = 3600

const loadCachedSitemapEntries = cachedPublicRead(
  async () => {
    const [series, races, racesWithHistory] = await Promise.all([
      db
        .select({ slug: seriesTable.slug, isActive: seriesTable.isActive })
        .from(seriesTable),
      db
        .select({
          slug: racesTable.slug,
          updatedAt: racesTable.updatedAt,
          status: racesTable.status
        })
        .from(racesTable)
        .where(isNotNull(racesTable.slug)),
      // Only races with a history record: /races/<slug>/history 404s without one.
      db
        .select({
          slug: racesTable.slug,
          status: racesTable.status,
          updatedAt: raceHistoryTable.updatedAt
        })
        .from(raceHistoryTable)
        .innerJoin(racesTable, eq(raceHistoryTable.raceId, racesTable.id))
    ])
    return { series, races, racesWithHistory }
  },
  ["public", "sitemap-db-entries"],
  {
    tags: [
      PUBLIC_CACHE_TAGS.sitemap,
      PUBLIC_CACHE_TAGS.series,
      PUBLIC_CACHE_TAGS.races,
      PUBLIC_CACHE_TAGS.raceHistory
    ]
  }
)

/**
 * Sitemap from cached public database reads, refreshed hourly or on admin writes.
 * Auth-gated routes (trips, bookings, budget) and noindexed stub circuit hubs
 * stay out. Past, upcoming, and cancelled races with a slug are all included.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static paths live in lib/sitemap-routes.ts.
  const staticRoutes: MetadataRoute.Sitemap = SITEMAP_STATIC_PATHS.map(
    path => ({
      url: staticSitemapUrl(path),
      changeFrequency: SITEMAP_STATIC_ROUTE_META[path].changeFrequency,
      priority: SITEMAP_STATIC_ROUTE_META[path].priority
    })
  )

  const guideRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/guides`, changeFrequency: "weekly", priority: 0.7 },
    ...listGuides().map(guide => ({
      url: `${BASE_URL}/guides/${guide.slug}`,
      lastModified: guide.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6
    })),
    ...publishedRaceHubSubpagePaths().map(pathname => ({
      url: `${BASE_URL}${pathname}`,
      changeFrequency: "monthly" as const,
      priority: 0.5
    }))
  ]

  // A failed read throws and fails the build. Returning only the static routes
  // would publish a sitemap with every race, series, hub and grandstand URL
  // dropped; when a refresh fails, Next keeps serving the last good sitemap.
  const [
    { series, races, racesWithHistory },
    allCircuits,
    dbCircuitsWithStands,
    hubCircuits,
    travel
  ] = await Promise.all([
    loadCachedSitemapEntries().catch(error => {
      throw loaderFailure("sitemap", error)
    }),
    getCircuitsAction(),
    getCircuitsWithGrandstandsAction(),
    getHubCircuitsAction(),
    getCircuitTravelAction()
  ])
  // The action returns one circuit per hub URL: a circuit with at least one
  // non-cancelled race. Stub hubs (no Getting there section) are noindexed
  // until travel data fills them, so they stay off the sitemap. The pages
  // themselves still return 200. If travel data cannot be read at request
  // time, keep every hub rather than hiding ones that are filled only by
  // stored airports. During `next build` that read throws instead.
  const hubs = requireLoaded("getHubCircuitsAction", hubCircuits)
  const listedHubs = travel.isSuccess
    ? listedHubCircuits(
        hubs,
        groupCircuitTravel(travel.data.locations, travel.data.transport)
      )
    : hubs
  // Circuits that have a guide from the database, plus seed-backed circuits
  // that exist but have no grandstand rows yet (Chang International Circuit).
  const guidedCircuits = mergeSeedGrandstands(
    requireLoaded("getCircuitsWithGrandstandsAction", dbCircuitsWithStands),
    requireLoaded("getCircuitsAction", allCircuits)
  )

  return [
    ...staticRoutes,
    ...guideRoutes,
    { url: `${BASE_URL}/series`, changeFrequency: "weekly", priority: 0.9 },
    ...listedSeriesSlugs(series).map(slug => ({
      url: `${BASE_URL}/series/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.9
    })),
    ...sitemapCircuitHubEntries(listedHubs),
    ...guidedCircuits.map(c => ({
      url: `${BASE_URL}/circuits/${slugify(c.name)}/grandstands`,
      changeFrequency: "monthly" as const,
      priority: 0.8
    })),
    // Past and upcoming races. History URLs are only races that have a
    // history row — the page 404s otherwise.
    ...sitemapRaceDetailEntries([...races, ...repoServedRaceRows()]),
    ...sitemapRaceHistoryEntries(racesWithHistory)
  ]
}
