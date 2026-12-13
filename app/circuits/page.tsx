import { cache, Suspense } from "react"
import type { Metadata } from "next"
import { getHubCircuitsAction } from "@/actions/db/circuits-actions"
import { getCircuitTravelAction } from "@/actions/db/circuit-travel-actions"
import { getCircuitsWithGrandstandsAction } from "@/actions/db/grandstands-actions"
import {
  CircuitsIndex,
  CircuitsIndexBody
} from "@/components/circuits/circuits-index"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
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
import { canonicalUrl, pageSeo, serializeJsonLd } from "@/lib/site-metadata"

export const revalidate = 3600

/** Shared by `generateMetadata` and the page body. */
const loadEntries = cache(async () => {
  const [hubs, guided, travel] = await Promise.all([
    getHubCircuitsAction(),
    getCircuitsWithGrandstandsAction(),
    getCircuitTravelAction()
  ])
  const allHubs = hubs.isSuccess ? hubs.data : []
  const guidedCircuits = guided.isSuccess ? guided.data : []
  // If travel data cannot be read, keep the full list rather than hiding
  // filled hubs that only have stored airports.
  const listed = travel.isSuccess
    ? listedHubCircuits(
        allHubs,
        groupCircuitTravel(travel.data.locations, travel.data.transport)
      )
    : allHubs
  return {
    // Listed hubs only: stubs stay off the index until they are filled.
    entries: circuitIndexEntries(listed, guidedCircuits),
    // Every hub, including hidden stubs, so series chips stay complete.
    seriesEntries: circuitIndexEntries(allHubs, guidedCircuits)
  }
})

export async function generateMetadata(): Promise<Metadata> {
  const { entries, seriesEntries } = await loadEntries()
  const { title, description } = circuitIndexSeo(
    circuitIndexView(entries, undefined, seriesEntries)
  )
  // Filtered lists share the canonical of the full index.
  const seo = pageSeo("/circuits")
  return {
    title,
    description,
    ...seo,
    openGraph: { ...seo.openGraph, title, description }
  }
}

/** Circuits index: each circuit once, with its series and its pages. */
export default async function CircuitsPage() {
  const { entries, seriesEntries } = await loadEntries()
  const { entries: circuits } = circuitIndexView(
    entries,
    undefined,
    seriesEntries
  )
  const hubItems = circuits.flatMap(circuit =>
    circuit.hubPath ? [{ name: circuit.name, path: circuit.hubPath }] : []
  )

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
      <PageIntro
        title="Circuits"
        lede={<>Pick a circuit to see its races and how to plan the trip.</>}
      />

      <Suspense
        fallback={
          <CircuitsIndexBody entries={entries} seriesEntries={seriesEntries} />
        }
      >
        <CircuitsIndex entries={entries} seriesEntries={seriesEntries} />
      </Suspense>
    </PageContainer>
  )
}
