import { Suspense, cache } from "react"
import type { Metadata } from "next"
import { getHubCircuitsAction } from "@/actions/db/circuits-actions"
import { getRacesAction } from "@/actions/db/races-actions"
import { slugify } from "@/lib/series"
import { formatRaceCalendarDate } from "@/lib/race-datetime"
import { findCircuitPhoto, circuitPhotoSrc } from "@/data/circuit-photos"
import { getCircuitTravelAction } from "@/actions/db/circuit-travel-actions"
import { getCircuitsWithGrandstandsAction } from "@/actions/db/grandstands-actions"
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
import { CircuitIndexClient } from "./_components/circuit-index-client"
import { CircuitIndexList } from "./_components/circuit-index-list"

export const revalidate = 3600

const loadEntries = cache(async () => {
  const today = new Date().toISOString().slice(0, 10)
  const [hubs, guided, travel, races] = await Promise.all([
    getHubCircuitsAction(),
    getCircuitsWithGrandstandsAction(),
    getCircuitTravelAction(),
    getRacesAction({ startDate: today, excludeCancelled: true })
  ])
  const allHubs = hubs.isSuccess ? hubs.data : []
  const details = Object.fromEntries(
    allHubs.map(circuit => {
      const slug = slugify(circuit.name)
      const photo = findCircuitPhoto(slug, "photo-hero")
      const next = (races.isSuccess ? races.data : [])
        .filter(race => race.circuit_id === circuit.id)
        .sort((first, second) => +first.date - +second.date)[0]
      return [
        slug,
        {
          image: photo ? circuitPhotoSrc(photo, photo.sizes[0].width) : null,
          alt: photo?.alt ?? circuit.name,
          date: next
            ? formatRaceCalendarDate(
                next.date,
                { month: "short", day: "numeric", year: "numeric" },
                next.circuit?.timezone_id
              )
            : null
        }
      ]
    })
  )
  const guidedCircuits = guided.isSuccess ? guided.data : []
  const listed = travel.isSuccess
    ? listedHubCircuits(
        allHubs,
        groupCircuitTravel(travel.data.locations, travel.data.transport)
      )
    : allHubs
  return {
    entries: circuitIndexEntries(listed, guidedCircuits),
    details,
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
  const { entries, seriesEntries, details } = await loadEntries()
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
          <CircuitIndexList
            entries={entries}
            seriesEntries={seriesEntries}
            details={details}
          />
        }
      >
        <CircuitIndexClient
          entries={entries}
          seriesEntries={seriesEntries}
          details={details}
        />
      </Suspense>
    </PageContainer>
  )
}
