import { cache } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { getHubCircuitsAction } from "@/actions/db/circuits-actions"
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
  circuitIndexHref,
  circuitIndexPendingGuidesCopy,
  circuitIndexSeo,
  circuitIndexView
} from "@/lib/circuit-index"
import { grandstandComparedPhrase } from "@/lib/grandstand-copy"
import { canonicalUrl, pageSeo, serializeJsonLd } from "@/lib/site-metadata"

interface PageProps {
  searchParams: Promise<{ series?: string | string[] }>
}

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

export async function generateMetadata({
  searchParams
}: PageProps): Promise<Metadata> {
  const { series } = await searchParams
  const { entries, seriesEntries } = await loadEntries()
  const { title, description } = circuitIndexSeo(
    circuitIndexView(entries, series, seriesEntries)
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
export default async function CircuitsPage({ searchParams }: PageProps) {
  const { series } = await searchParams
  const { entries, seriesEntries } = await loadEntries()
  const {
    filters,
    selected,
    entries: circuits
  } = circuitIndexView(entries, series, seriesEntries)
  const pendingGuides = selected
    ? circuitIndexPendingGuidesCopy(selected)
    : null
  const hubItems = circuits.flatMap(circuit =>
    circuit.hubPath ? [{ name: circuit.name, path: circuit.hubPath }] : []
  )
  const options = [
    { slug: null, name: "All series" },
    ...filters.map(({ slug, name }) => ({ slug, name }))
  ]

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

      {filters.length > 1 ? (
        <nav aria-label="Filter by series" className="pb-4">
          <ul className="flex flex-wrap gap-x-6">
            {options.map(option => (
              <li key={option.slug ?? "all"}>
                <Link
                  href={circuitIndexHref(option.slug)}
                  aria-current={
                    option.slug === (selected?.slug ?? null)
                      ? "page"
                      : undefined
                  }
                  className="inline-flex min-h-11 items-center underline underline-offset-4 aria-[current=page]:font-semibold aria-[current=page]:no-underline"
                >
                  {option.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {circuits.length > 0 ? (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {circuits.map(circuit => (
            <li key={circuit.slug} className="bg-card rounded-lg border p-5">
              <h2 className="font-semibold">
                {circuit.hubPath ? (
                  <Link
                    href={circuit.hubPath}
                    className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                  >
                    {circuit.name}
                  </Link>
                ) : (
                  circuit.name
                )}
              </h2>
              <p className="text-muted-foreground text-sm">{circuit.place}</p>
              {circuit.series.length > 0 ? (
                <p className="text-sm">
                  {circuit.series.map(item => item.name).join(" · ")}
                </p>
              ) : null}
              {circuit.grandstands ? (
                <Link
                  href={circuit.grandstands.path}
                  className="mt-3 inline-flex min-h-11 items-center text-sm underline underline-offset-4"
                >
                  {circuit.grandstands.count} Formula 1{" "}
                  {grandstandComparedPhrase(circuit.grandstands.count)}
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      ) : pendingGuides ? (
        <p className="text-muted-foreground">
          {pendingGuides.message}{" "}
          <Link
            href={pendingGuides.calendarHref}
            className="text-foreground underline"
          >
            {pendingGuides.calendarLabel}
          </Link>
        </p>
      ) : (
        <p className="text-muted-foreground">
          <Link href="/races" className="text-foreground underline">
            Browse the race calendar
          </Link>{" "}
          to find a circuit.
        </p>
      )}
    </PageContainer>
  )
}
