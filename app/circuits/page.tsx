import { Suspense, cache } from "react"
import type { Metadata } from "next"
import { getHubCircuitsAction } from "@/actions/db/circuits-actions"
import { getCircuitTravelAction } from "@/actions/db/circuit-travel-actions"
import { getCircuitsWithGrandstandsAction } from "@/actions/db/grandstands-actions"
import { getRacesAction } from "@/actions/db/races-actions"
import { requireLoaded } from "@/lib/data-loader-error"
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
  circuitIndexView
} from "@/lib/circuit-index"
import { circuitIndexCards } from "@/lib/circuit-index-cards"
import { canonicalUrl, pageSeo, serializeJsonLd } from "@/lib/site-metadata"
import { CircuitIndexClient } from "./_components/circuit-index-client"
import { CircuitIndexHeader } from "./_components/circuit-index-header"
import { CircuitIndexList } from "./_components/circuit-index-list"

export const revalidate = 3600

const loadEntries = cache(async () => {
  const [hubs, guided, travel, races] = await Promise.all([
    getHubCircuitsAction(),
    getCircuitsWithGrandstandsAction(),
    getCircuitTravelAction(),
    getRacesAction()
  ])
  const allHubs = requireLoaded("getHubCircuitsAction", hubs)
  const guidedCircuits = requireLoaded(
    "getCircuitsWithGrandstandsAction",
    guided
  )
  const allRaces = requireLoaded("getRacesAction", races)
  // A failed circuit travel read lists every hub at request time (the stub
  // hubs reappear until the next refresh). During `next build` the loader
  // throws, so a build never publishes that list.
  const listed = travel.isSuccess
    ? listedHubCircuits(
        allHubs,
        groupCircuitTravel(travel.data.locations, travel.data.transport)
      )
    : allHubs
  return {
    entries: circuitIndexEntries(listed, guidedCircuits),
    seriesEntries: circuitIndexEntries(allHubs, guidedCircuits),
    // Photograph, region and next race for each card.
    cards: circuitIndexCards(listed, allRaces, new Date())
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
  const { entries, seriesEntries, cards } = await loadEntries()
  const { entries: circuits, filters } = circuitIndexView(
    entries,
    undefined,
    seriesEntries
  )
  const hubItems = circuits.flatMap(circuit =>
    circuit.hubPath ? [{ name: circuit.name, path: circuit.hubPath }] : []
  )
  const countries = new Set(
    circuits.flatMap(circuit => {
      const country = cards[circuit.slug]?.country
      return country ? [country] : []
    })
  )

  return (
    <PageContainer className="circuit-index pb-section">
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
      <CircuitIndexHeader
        title="Circuits"
        lede={<>Pick a circuit to see its races and how to plan the trip.</>}
        stats={[
          { value: hubItems.length, label: "circuit guides" },
          { value: filters.length, label: "racing series" },
          { value: countries.size, label: "countries" }
        ]}
      />

      <Suspense
        fallback={
          <CircuitIndexList
            entries={entries}
            seriesEntries={seriesEntries}
            cards={cards}
          />
        }
      >
        <CircuitIndexClient
          entries={entries}
          seriesEntries={seriesEntries}
          cards={cards}
        />
      </Suspense>
    </PageContainer>
  )
}
