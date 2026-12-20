import { Suspense, cache } from "react"
import type { Metadata } from "next"
import { getHubCircuitsAction } from "@/actions/db/circuits-actions"
import { getCircuitTravelAction } from "@/actions/db/circuit-travel-actions"
import { getCircuitsWithGrandstandsAction } from "@/actions/db/grandstands-actions"
import { getRacesAction } from "@/actions/db/races-actions"
import { PageContainer } from "@/components/design/page-intro"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { circuitsCrumb, homeCrumb } from "@/lib/breadcrumbs"
import {
  groupCircuitTravel,
  listedHubCircuits
} from "@/lib/circuit-hub-visibility"
import {
  circuitIndexEntries,
  circuitIndexSeo,
  circuitIndexView,
  type CircuitIndexNextRace
} from "@/lib/circuit-index"
import { racePagePath } from "@/lib/circuit-race-links"
import { raceHasFinished } from "@/lib/finished-race"
import { raceDatesLabel } from "@/lib/race-key-facts"
import { withCheckedWeekend } from "@/lib/race-page-overrides"
import { canonicalUrl, pageSeo, serializeJsonLd } from "@/lib/site-metadata"
import { CircuitIndexClient } from "./_components/circuit-index-client"
import { CircuitIndexList } from "./_components/circuit-index-list"

export const revalidate = 3600

const loadEntries = cache(async () => {
  const [hubs, guided, travel, racesResult] = await Promise.all([
    getHubCircuitsAction(),
    getCircuitsWithGrandstandsAction(),
    getCircuitTravelAction(),
    getRacesAction({ excludeCancelled: true })
  ])
  const allHubs = hubs.isSuccess ? hubs.data : []
  const guidedCircuits = guided.isSuccess ? guided.data : []
  const listed = travel.isSuccess
    ? listedHubCircuits(
        allHubs,
        groupCircuitTravel(travel.data.locations, travel.data.transport)
      )
    : allHubs

  const now = new Date()
  const nextRacesByCircuitId = new Map<string, CircuitIndexNextRace[]>()
  if (racesResult.isSuccess) {
    for (const rawRace of racesResult.data) {
      if (!rawRace.circuit_id || rawRace.status === "cancelled") continue
      const race = withCheckedWeekend(rawRace)
      if (raceHasFinished(race, now)) continue
      const href = racePagePath(race)
      if (!href) continue
      const season = String(race.season)
      const title = race.name.includes(season)
        ? race.name
        : `${race.name} ${season}`
      const entry: CircuitIndexNextRace = {
        title,
        dates: raceDatesLabel({
          ...race,
          circuit: { timezone_id: race.circuit?.timezone_id ?? null }
        }),
        href,
        seriesSlug: race.series?.slug ?? null,
        seriesName: race.series?.name ?? null,
        dateIso: race.weekend_start ?? race.date
      }
      const list = nextRacesByCircuitId.get(rawRace.circuit_id) ?? []
      list.push(entry)
      nextRacesByCircuitId.set(rawRace.circuit_id, list)
    }
  }

  return {
    entries: circuitIndexEntries(listed, guidedCircuits, {
      nextRacesByCircuitId
    }),
    seriesEntries: circuitIndexEntries(allHubs, guidedCircuits)
  }
})

export async function generateMetadata(): Promise<Metadata> {
  const { entries, seriesEntries } = await loadEntries()
  const { title, description } = circuitIndexSeo(
    circuitIndexView(entries, undefined, seriesEntries)
  )
  const seo = pageSeo("/circuits")
  return {
    title,
    description,
    ...seo,
    openGraph: { ...seo.openGraph, title, description }
  }
}

export default async function CircuitsPage() {
  const { entries, seriesEntries } = await loadEntries()
  const { filters, entries: circuits } = circuitIndexView(
    entries,
    undefined,
    seriesEntries
  )
  const hubItems = circuits.flatMap(circuit =>
    circuit.hubPath ? [{ name: circuit.name, path: circuit.hubPath }] : []
  )
  const regionCount = new Set(
    circuits.map(circuit => circuit.region).filter(Boolean)
  ).size
  const grandstandCount = circuits.filter(
    circuit => circuit.grandstands !== null
  ).length

  return (
    <PageContainer className="pb-section">
      <SiteBreadcrumb items={[homeCrumb, circuitsCrumb]} />
      {hubItems.length > 0 ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd({
              "@context": "https://schema.org",
              "@type": "ItemList",
              itemListElement: hubItems.map((item, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: item.name,
                url: canonicalUrl(item.path)
              }))
            })
          }}
        />
      ) : null}

      <header className="ch-index-hero">
        <div className="ch-hero-bar" aria-hidden="true" />
        <div className="ch-index-hero-body">
          <div className="space-y-3">
            <p className="ch-kicker">Worldwide motorsport venues</p>
            <h1 className="text-h1 text-foreground font-bold">Circuits</h1>
            <p className="text-muted-foreground text-lead max-w-reading">
              Pick a circuit to see its races and how to plan the trip.
            </p>
          </div>
          {circuits.length > 0 ? (
            <dl
              aria-label="Circuit directory summary"
              className="ch-index-stats"
            >
              <div className="ch-index-stat">
                <dt className="ch-index-stat-label">Circuits</dt>
                <dd className="ch-index-stat-num">{circuits.length}</dd>
              </div>
              <div className="ch-index-stat">
                <dt className="ch-index-stat-label">Series covered</dt>
                <dd className="ch-index-stat-num">{filters.length}</dd>
              </div>
              {regionCount > 0 ? (
                <div className="ch-index-stat">
                  <dt className="ch-index-stat-label">Regions</dt>
                  <dd className="ch-index-stat-num">{regionCount}</dd>
                </div>
              ) : null}
              {grandstandCount > 0 ? (
                <div className="ch-index-stat">
                  <dt className="ch-index-stat-label">Grandstand guides</dt>
                  <dd className="ch-index-stat-num">{grandstandCount}</dd>
                </div>
              ) : null}
            </dl>
          ) : null}
        </div>
      </header>

      <Suspense
        fallback={
          <CircuitIndexList entries={entries} seriesEntries={seriesEntries} />
        }
      >
        <CircuitIndexClient entries={entries} seriesEntries={seriesEntries} />
      </Suspense>
    </PageContainer>
  )
}
