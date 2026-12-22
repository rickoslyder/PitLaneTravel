import {
  getRaceByIdAction,
  getRaceBySlugAction
} from "@/actions/db/races-actions"
import { getRaceHistoryAction } from "@/actions/db/race-history-actions"
import {
  getCircuitWithDetailsAction,
  getHubCircuitsAction
} from "@/actions/db/circuits-actions"
import { notFound } from "next/navigation"
import { CircuitAtAGlance } from "@/components/races/circuit-at-a-glance"
import { circuitFactsForRace } from "@/lib/circuit-facts"
import { circuitHubPath } from "@/lib/circuit-hubs"
import { resolveRaceVenuePhoto } from "@/lib/race-venue-photo"
import { PageContainer } from "@/components/design/page-intro"
import { RaceHistoryPage } from "@/components/races/RaceHistoryPage"
import { RaceTrail } from "@/components/races/race-trail"
import { raceHistoryTrail } from "@/lib/race-trail"
import { Metadata } from "next"
import {
  buildRaceHistoryDescription,
  RACE_HISTORY_NOT_FOUND_DESCRIPTION,
  RACE_HISTORY_NOT_FOUND_TITLE
} from "@/lib/race-page-metadata"
import { pageSeo } from "@/lib/site-metadata"

export const revalidate = 3600

export async function generateStaticParams() {
  return []
}

interface RaceHistoryPageProps {
  params: Promise<{
    id: string
  }>
}

// Helper function to reduce code duplication
async function getRaceData(id: string) {
  // If identifier ends in 2025, try slug first
  let raceResult
  if (id.endsWith("2025")) {
    raceResult = await getRaceBySlugAction(id)
    if (!raceResult.isSuccess) {
      raceResult = await getRaceByIdAction(id)
    }
  } else {
    // For other cases, try ID first
    raceResult = await getRaceByIdAction(id)
    if (!raceResult.isSuccess) {
      raceResult = await getRaceBySlugAction(id)
    }
  }

  if (!raceResult.isSuccess) {
    return null
  }

  const historyResult = await getRaceHistoryAction(raceResult.data.id)
  if (!historyResult.isSuccess) {
    return null
  }

  return {
    race: raceResult.data,
    history: historyResult.data
  }
}

export async function generateMetadata({
  params
}: RaceHistoryPageProps): Promise<Metadata> {
  const { id } = await params
  const data = await getRaceData(id)

  if (!data) {
    return {
      title: RACE_HISTORY_NOT_FOUND_TITLE,
      description: RACE_HISTORY_NOT_FOUND_DESCRIPTION
    }
  }

  const title =
    data.history.metaTitle || `${data.race.name} History | PitLane Travel`
  const description = buildRaceHistoryDescription({
    raceName: data.race.name,
    series: data.race.series,
    metaDescription: data.history.metaDescription
  })
  const seo = pageSeo(
    data.race.slug ? `/races/${data.race.slug}/history` : `/races/${id}/history`
  )

  return {
    title,
    description,
    alternates: seo.alternates,
    openGraph: {
      title,
      description,
      url: seo.openGraph.url,
      images: seo.openGraph.images
    }
  }
}

export default async function RaceHistoryRoute({
  params
}: RaceHistoryPageProps) {
  const { id } = await params

  const data = await getRaceData(id)
  if (!data) {
    return notFound()
  }

  const racePath = data.race.slug ? `/races/${data.race.slug}` : `/races/${id}`
  const { race } = data
  const circuit = race.circuit
  const [circuitResult, hubsResult] = circuit
    ? await Promise.all([
        getCircuitWithDetailsAction(race.circuit_id),
        getHubCircuitsAction()
      ])
    : [null, null]
  const details = circuitResult?.isSuccess ? circuitResult.data.details : null
  const facts = circuit
    ? circuitFactsForRace({
        name: race.name,
        season: race.season,
        series: race.series,
        circuit: {
          name: circuit.name,
          details: details
            ? {
                length: Number(details.length),
                corners: details.corners,
                drs_zones: details.drsZones,
                lap_record_time: details.lapRecordTime
              }
            : null
        }
      })
    : []
  const hubPath =
    circuit &&
    hubsResult?.isSuccess &&
    hubsResult.data.some(hub => hub.id === race.circuit_id)
      ? circuitHubPath(circuit.name)
      : null

  return (
    <PageContainer className="pb-section">
      <RaceTrail items={raceHistoryTrail(data.race.name, racePath)} />
      <RaceHistoryPage
        race={data.race}
        history={data.history}
        venue={
          circuit ? (
            <CircuitAtAGlance
              className="!px-0"
              circuitName={circuit.name}
              location={circuit.location}
              hubPath={hubPath}
              facts={facts}
              photo={resolveRaceVenuePhoto(race)}
              priority
            />
          ) : null
        }
      />
    </PageContainer>
  )
}
