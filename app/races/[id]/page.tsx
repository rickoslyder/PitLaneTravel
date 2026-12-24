import { cache } from "react"
import "@/styles/display-headings.css"
import { Suspense } from "react"
import {
  getRaceByIdAction,
  getRaceBySlugAction,
  getRacesAction
} from "@/actions/db/races-actions"
import {
  getCircuitWithDetailsAction,
  getHubCircuitsAction
} from "@/actions/db/circuits-actions"
import { getGrandstandsByCircuitAction } from "@/actions/db/grandstands-actions"
import { notFound } from "next/navigation"
import { RaceDetailsPage } from "@/components/races/RaceDetailsPage"
import { loadRacePageContent } from "@/lib/load-race-page-content"
import { RaceHeroIsland } from "@/components/races/race-hero-island"
import { RaceCompanion } from "@/components/races/companion/race-companion"
import { loadRaceCompanion } from "@/lib/companion/race-companion"
import { F1SupportWeekendCard } from "@/components/races/f1-support-weekend-card"
import { raceNightHero } from "@/data/circuit-photos"
import { raceHeroMap } from "@/data/race-hero-maps"
import {
  indyCarHeroModel,
  indyCarKeyFactsDates
} from "@/components/indycar/indycar-hero-model"
import {
  nascarHasAreas,
  nascarHeroForRaceRow,
  nascarWeekendForRaceRow
} from "@/lib/nascar/race-page"
import {
  isNascarRepoRace,
  nascarRepoCircuit,
  nascarRepoRace
} from "@/lib/nascar/repo-race"
import { RaceTrail } from "@/components/races/race-trail"
import { raceDetailTrail } from "@/lib/race-trail"
import LocalAttractions from "@/components/races/LocalAttractions"
import { withAttractionDetails } from "@/lib/attraction-details"
import { RaceWithDetails } from "@/types/race"
import { getRaceHistoryAction } from "@/actions/db/race-history-actions"
import { requireLoaded } from "@/lib/data-loader-error"
import { getReviewsAction } from "@/actions/db/community-actions"
import { getPublicCoverageSummariesAction } from "@/actions/db/public-coverage-actions"
import { Metadata } from "next"
import {
  buildRacePageMetadata,
  RACE_PAGE_NOT_FOUND_DESCRIPTION,
  RACE_PAGE_NOT_FOUND_TITLE
} from "@/lib/race-page-metadata"
import { fanTipsForRace } from "@/content/fan-tips"
import {
  buildRaceExperience,
  essayPhotosFromCircuit,
  experienceSketch,
  thingsFromFanTips
} from "@/lib/race-experience"
import { slugify } from "@/lib/series"
import { raceHasFinished } from "@/lib/finished-race"
import { formatRaceCalendarDate } from "@/lib/race-datetime"
import { SHARE_CARD_SIZE, shareCardCopy } from "@/lib/race-share-card"
import { seriesDisplayName } from "@/lib/series"
import {
  buildSportsEventJsonLd,
  pageSeo,
  serializeJsonLd
} from "@/lib/site-metadata"
import { raceHasTicketListingsAction } from "@/actions/db/ticket-listing-actions"
import { getRaceTicketsAction } from "@/actions/db/tickets-actions"
import {
  heroTicketLine,
  raceTicketsForRace
} from "@/lib/race-tickets-view-model"
import { officialTicketStatusEntry } from "@/lib/public-ticket-status"
import { officialTicketOffer } from "@/config/official-ticket-sellers"
import { getRacePackagesAction } from "@/actions/db/ticket-packages-actions"
import type { TicketData } from "@/components/races/tickets/use-tickets"
import { publicTicketListingState } from "@/lib/public-ticket-status"
import { grandstandHrefForRace } from "@/lib/circuit-race-links"
import { circuitHubPath } from "@/lib/circuit-hubs"
import {
  hubPathIfListed,
  racePagePath,
  selectSameWeekendRace,
  resolveFinishedRaceFollowOn,
  type FinishedRaceFollowOn,
  type NextEditionRace
} from "@/lib/finished-race-next-edition"
import { raceCardImage } from "@/lib/race-series-image"
import {
  withCheckedDescription,
  withCheckedWeekend,
  withPublicRaceName,
  withRacePageOverrides
} from "@/lib/race-page-overrides"
import {
  RACE_HERO_LCP_PRELOAD_MEDIA,
  raceHeroLcpHref
} from "@/lib/race-hero-lcp"

export const revalidate = 3600

export async function generateStaticParams() {
  return []
}

interface RacePageProps {
  params: Promise<{
    id: string
  }>
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Helper function to reduce code duplication. Cached so metadata and the page
// share one race lookup in the same request.
const getRaceData = cache(async function getRaceData(id: string) {
  // UUIDs are primary keys; anything else is a slug (series- and season-agnostic).
  // Both readers throw when the database fails, so only a race that is really
  // missing falls through to the other reader, the data files or a 404.
  let raceResult
  if (UUID_RE.test(id)) {
    raceResult = await getRaceByIdAction(id)
    if (!raceResult.isSuccess) {
      raceResult = await getRaceBySlugAction(id)
    }
  } else {
    raceResult = await getRaceBySlugAction(id)
    if (!raceResult.isSuccess) {
      raceResult = await getRaceByIdAction(id)
    }
  }

  // A NASCAR race that the database has no row for is served from the data
  // files. A stored row always wins.
  const stored =
    raceResult.isSuccess && raceResult.data.circuit ? raceResult.data : null
  const raceData = stored ?? (UUID_RE.test(id) ? null : nascarRepoRace(id))
  if (!raceData) {
    return null
  }

  return {
    race: withCheckedDescription(
      withCheckedWeekend(withPublicRaceName(raceData))
    )
  }
})

// One ticket read per request: the hero and the Tickets section share it.
const getRaceTicketsOnce = cache((raceId: string) =>
  getRaceTicketsAction(raceId)
)

// The hero and the details section both ask whether the race has ticket
// listings, and the hub list is read for the hero's follow-on link and for the
// circuit hub link. One read each per request keeps a race page's fan-out
// small; a cold burst of race pages otherwise runs these twice per page.
const getTicketListingsOnce = cache((raceId: string) =>
  raceHasTicketListingsAction(raceId)
)

const getHubCircuitsOnce = cache(() => getHubCircuitsAction())

const getPublicRaceList = cache(async function getPublicRaceList() {
  return requireLoaded(
    "getRacesAction",
    await getRacesAction({ excludeCancelled: true })
  )
})

const getHubCircuitIds = cache(async function getHubCircuitIds() {
  const hubs = requireLoaded("getHubCircuitsAction", await getHubCircuitsOnce())
  return new Set(hubs.map(circuit => circuit.id))
})

async function finishedRaceFollowOnFor(
  race: NextEditionRace,
  asOf: Date
): Promise<FinishedRaceFollowOn> {
  const [races, hubIds] = await Promise.all([
    getPublicRaceList(),
    getHubCircuitIds()
  ])
  return resolveFinishedRaceFollowOn(race, races, {
    circuitHubPath: hubPathIfListed(
      { id: race.circuit_id ?? race.circuit?.id, name: race.circuit?.name },
      hubIds
    ),
    asOf
  })
}

export async function generateMetadata({
  params
}: RacePageProps): Promise<Metadata> {
  const { id } = await params
  const data = await getRaceData(id)

  if (!data) {
    return {
      title: RACE_PAGE_NOT_FOUND_TITLE,
      description: RACE_PAGE_NOT_FOUND_DESCRIPTION
    }
  }

  const { race } = data
  const circuit = race.circuit
  const copy = buildRacePageMetadata({
    raceName: race.name,
    series: race.series,
    circuitName: circuit?.name,
    circuitLocation: circuit?.location,
    season: race.season
  })

  const pathname = race.slug ? `/races/${race.slug}` : `/races/${id}`
  const seo = pageSeo(pathname)
  const card = shareCardCopy({
    raceName: race.name,
    seriesName: seriesDisplayName(race.series),
    dateLabel: race.date
      ? formatRaceCalendarDate(race.date, undefined, circuit?.timezone_id)
      : null,
    circuitName: circuit?.name,
    season: race.season
  })
  // The share card route draws the race name, date and circuit.
  const shareImage = {
    url: `${seo.openGraph.url}/opengraph-image`,
    width: SHARE_CARD_SIZE.width,
    height: SHARE_CARD_SIZE.height,
    alt: card.alt
  }

  return {
    title: copy.title,
    description: copy.description,
    alternates: seo.alternates,
    openGraph: {
      title: copy.openGraph.title,
      description: copy.openGraph.description,
      url: seo.openGraph.url,
      images: [shareImage]
    },
    twitter: {
      card: "summary_large_image",
      title: copy.openGraph.title,
      description: copy.openGraph.description,
      images: [{ url: shareImage.url, alt: shareImage.alt }]
    }
  }
}

export default async function RacePage({ params }: RacePageProps) {
  const resolvedParams = await params
  const data = await getRaceData(resolvedParams.id)

  if (!data?.race.circuit) {
    return notFound()
  }

  const raceRow = data.race
  const asOf = new Date()
  const [hasTicketListings, finishedRaceFollowOn, heroTicketsResult] =
    await Promise.all([
      getTicketListingsOnce(raceRow.id),
      raceHasFinished(raceRow, asOf)
        ? finishedRaceFollowOnFor(raceRow, asOf)
        : Promise.resolve(null),
      // The hero button is red only when something can be bought, so the hero
      // needs the same ticket state the Tickets section works out.
      getRaceTicketsOnce(raceRow.id)
    ])
  const heroTickets = raceTicketsForRace({
    race: raceRow,
    rows: (requireLoaded("getRaceTicketsAction", heroTicketsResult) ??
      []) as TicketData["tickets"],
    checked: officialTicketStatusEntry(raceRow.slug) ?? null,
    storeOffer: officialTicketOffer({
      seriesSlug: raceRow.series?.slug,
      season: raceRow.season
    }),
    finished: raceHasFinished(raceRow, asOf)
  })
  const venueHero = indyCarHeroModel(raceRow) ?? nascarHeroForRaceRow(raceRow)
  const heroImage = raceCardImage(raceRow)
  // A venue hero, a map illustration and a photograph with its own crops all
  // serve their own files, so the optimiser URL would be a second download.
  const heroPreload =
    venueHero || raceHeroMap(raceRow.slug) || heroImage.hero
      ? null
      : raceHeroLcpHref(heroImage.src)
  const racePath = raceRow.slug
    ? `/races/${raceRow.slug}`
    : `/races/${resolvedParams.id}`
  const sportsEvent = buildSportsEventJsonLd({
    name: raceRow.name,
    startDate: raceRow.date,
    endDate: raceRow.weekend_end,
    status: raceRow.status,
    url: racePath,
    sport: raceRow.series?.name ?? null,
    locationName: raceRow.circuit?.name ?? null,
    addressLocality: raceRow.circuit?.location ?? null,
    addressCountry: raceRow.circuit?.country ?? raceRow.country
  })

  return (
    <div className="display-headings w-full">
      {heroPreload ? (
        <link
          rel="preload"
          as="image"
          href={heroPreload}
          media={RACE_HERO_LCP_PRELOAD_MEDIA}
          fetchPriority="high"
        />
      ) : null}
      <div className="max-w-page px-gutter mx-auto w-full py-4 sm:py-6">
        <RaceTrail
          items={raceDetailTrail(
            // A venue page writes the series as its own heading does.
            venueHero
              ? raceRow.name.replace(/^INDYCAR\b/, "IndyCar")
              : raceRow.name,
            racePath
          )}
        />
      </div>
      {sportsEvent ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(sportsEvent)
          }}
        />
      ) : null}
      <div className="w-full">
        <RaceHeroIsland
          race={raceRow}
          ticketState={heroTickets.state}
          ticketLine={heroTicketLine(heroTickets)}
          eyebrowNote={
            heroTickets.flags.doubleHeader
              ? `Race ${heroTickets.flags.doubleHeader.part} of ${heroTickets.flags.doubleHeader.of} at ${raceRow.circuit?.name ?? "this circuit"}`
              : null
          }
          ticketListings={publicTicketListingState({
            hasListings: hasTicketListings,
            slug: raceRow.slug
          })}
          finishedRaceFollowOn={finishedRaceFollowOn}
          venue={venueHero}
          nightPhoto={raceNightHero(raceRow.slug)}
        />
      </div>
      <F1SupportWeekendCard race={raceRow} />
      <Suspense
        fallback={<div aria-hidden="true" style={{ minHeight: "50vh" }} />}
      >
        <RaceDetailsLoaded id={resolvedParams.id} />
      </Suspense>
    </div>
  )
}

async function RaceDetailsLoaded({ id }: { id: string }) {
  const data = await getRaceData(id)
  if (!data?.race.circuit) {
    return notFound()
  }

  const raceRow = data.race
  const repoServed = isNascarRepoRace(raceRow)
  const repoCircuit = repoServed ? nascarRepoCircuit(raceRow) : null
  const circuitResult = repoCircuit
    ? { isSuccess: true as const, data: repoCircuit }
    : await getCircuitWithDetailsAction(raceRow.circuit_id)
  // Only a circuit that is really missing is not found; a failed read throws.
  if (!circuitResult.isSuccess) {
    return notFound()
  }
  const circuitData = circuitResult.data
  const asOf = new Date()

  const [
    historyResult,
    coverageResult,
    hasTicketListings,
    grandstandsResult,
    hubCircuitsResult,
    reviewsResult,
    finishedRaceFollowOn,
    ticketsResult,
    packagesResult,
    companionData
  ] = await Promise.all([
    getRaceHistoryAction(raceRow.id),
    getPublicCoverageSummariesAction([raceRow.id]),
    getTicketListingsOnce(raceRow.id),
    getGrandstandsByCircuitAction(circuitData.id),
    getHubCircuitsOnce(),
    getReviewsAction(raceRow.id),
    raceHasFinished(raceRow, asOf)
      ? finishedRaceFollowOnFor(raceRow, asOf)
      : Promise.resolve(null),
    getRaceTicketsOnce(raceRow.id),
    getRacePackagesAction(raceRow.id),
    // A finished or cancelled race has nothing left to pack for.
    raceHasFinished(raceRow, asOf) || raceRow.status === "cancelled"
      ? Promise.resolve(null)
      : loadRaceCompanion({
          raceId: raceRow.id,
          raceSlug: raceRow.slug,
          raceDate: raceRow.date,
          country: circuitData.country ?? raceRow.country ?? null,
          circuitName: circuitData.name,
          now: asOf
        })
  ])
  const coverage =
    requireLoaded("getPublicCoverageSummariesAction", coverageResult)[0] ?? null

  // Convert to RaceWithDetails
  const raceWithDetails: RaceWithDetails = {
    ...raceRow,
    status: raceRow.status,
    circuit_hub_path: requireLoaded(
      "getHubCircuitsAction",
      hubCircuitsResult
    ).some(hub => hub.id === circuitData.id)
      ? circuitHubPath(circuitData.name)
      : null,
    circuit: circuitData
      ? {
          id: circuitData.id,
          name: circuitData.name,
          location: circuitData.location,
          country: circuitData.country,
          latitude: Number(circuitData.latitude),
          longitude: Number(circuitData.longitude),
          image_url: circuitData.imageUrl,
          track_map_url: circuitData.trackMapUrl,
          openf1_key: circuitData.openf1Key,
          openf1_short_name: circuitData.openf1ShortName,
          timezone_id: circuitData.timezoneId,
          timezone_name: circuitData.timezoneName,
          created_at: circuitData.createdAt.toISOString(),
          updated_at: circuitData.updatedAt.toISOString(),
          website_url: circuitData.websiteUrl,
          details: circuitData.details
            ? {
                id: circuitData.details.id,
                circuit_id: circuitData.details.circuitId,
                length: Number(circuitData.details.length),
                corners: circuitData.details.corners,
                drs_zones: circuitData.details.drsZones,
                lap_record_time: circuitData.details.lapRecordTime,
                lap_record_year: circuitData.details.lapRecordYear,
                lap_record_driver: circuitData.details.lapRecordDriver,
                created_at: circuitData.details.createdAt.toISOString(),
                updated_at: circuitData.details.updatedAt.toISOString()
              }
            : undefined,
          locations: circuitData.locations?.map(location => ({
            ...location,
            created_at: location.createdAt.toISOString(),
            updated_at: location.updatedAt.toISOString()
          })),
          local_attractions: withAttractionDetails(
            circuitData.name,
            circuitData.local_attractions
          ).map(attraction => ({
            id: attraction.id,
            circuit_id: attraction.circuitId,
            name: attraction.name,
            description: attraction.description,
            latitude: attraction.latitude ? Number(attraction.latitude) : null,
            longitude: attraction.longitude
              ? Number(attraction.longitude)
              : null,
            distance_from_circuit: attraction.distance_from_circuit
              ? Number(attraction.distance_from_circuit)
              : null,
            distance_from_city: attraction.distance_from_city
              ? Number(attraction.distance_from_city)
              : null,
            estimated_duration: attraction.estimated_duration || null,
            recommended_times: attraction.recommended_times || null,
            booking_required: attraction.booking_required || false,
            price_range: attraction.price_range || null,
            f1_relevance: attraction.f1_relevance || null,
            peak_times: attraction.peak_times || null,
            details: attraction.details,
            created_at: attraction.createdAt.toISOString(),
            updated_at: attraction.updatedAt.toISOString()
          })),
          transport_info: circuitData.transport_info?.map(info => ({
            id: info.id,
            circuit_id: info.circuitId,
            type: info.type,
            name: info.name,
            description: info.description,
            options: info.options,
            created_at: info.createdAt.toISOString(),
            updated_at: info.updatedAt.toISOString()
          }))
        }
      : null
  }

  const pageContent = loadRacePageContent(raceWithDetails)

  const pageRace = withRacePageOverrides(raceWithDetails)
  const siblingRace = selectSameWeekendRace(raceRow, await getPublicRaceList())
  const nascarWeekend = nascarWeekendForRaceRow(raceRow)
  const heroPhoto = raceCardImage(raceRow)
  const experience = indyCarHeroModel(raceRow)
    ? null
    : buildRaceExperience({
        sketch: experienceSketch(raceRow.description),
        things: thingsFromFanTips(
          fanTipsForRace({
            slug: raceRow.slug,
            season: raceRow.season,
            circuitName: circuitData.name,
            seriesSlug: raceRow.series?.slug
          })
        ),
        photos: essayPhotosFromCircuit({
          circuitSlug: slugify(circuitData.name),
          raceSlug: raceRow.slug,
          heroSrcs: [
            heroPhoto.src,
            heroPhoto.hero?.large.src,
            heroPhoto.hero?.mobile.src
          ]
        }),
        heroSrcs: [heroPhoto.src]
      })

  return (
    <RaceDetailsPage
      indyCarGuide={Boolean(indyCarHeroModel(raceRow))}
      indyCarKeyFactsDates={indyCarKeyFactsDates(raceRow)}
      nascarWeekendSlug={nascarWeekend?.slug ?? null}
      nascarSeatAreas={nascarWeekend ? nascarHasAreas(nascarWeekend) : false}
      hasTicketRows={hasTicketListings}
      race={pageRace}
      showHero={false}
      // A race without a history entry is normal; a failed read throws.
      history={historyResult.isSuccess ? historyResult.data : undefined}
      coverage={coverage}
      ticketListings={publicTicketListingState({
        hasListings: hasTicketListings,
        slug: raceRow.slug
      })}
      reviewCount={requireLoaded("getReviewsAction", reviewsResult).length}
      tickets={{
        tickets: (requireLoaded("getRaceTicketsAction", ticketsResult) ??
          []) as TicketData["tickets"],
        packages: (requireLoaded("getRacePackagesAction", packagesResult) ??
          []) as TicketData["packages"]
      }}
      grandstandHref={grandstandHrefForRace({
        circuitName: circuitData.name,
        grandstandCount: requireLoaded(
          "getGrandstandsByCircuitAction",
          grandstandsResult
        ).length,
        raceSeriesSlug: raceRow.series?.slug
      })}
      scheduleSessions={pageContent.scheduleSessions}
      travelContent={pageContent.travelContent}
      hubHasTravel={pageContent.hubHasTravel}
      raceFacts={pageContent.raceFacts}
      finishedRaceFollowOn={finishedRaceFollowOn}
      experience={experience}
      companion={companionData ? <RaceCompanion data={companionData} /> : null}
      otherRace={
        siblingRace
          ? { href: racePagePath(siblingRace), name: siblingRace.name }
          : null
      }
    />
  )
}
