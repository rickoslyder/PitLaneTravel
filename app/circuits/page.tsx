import { Metadata } from "next"
import Link from "next/link"
import { getHubCircuitsAction } from "@/actions/db/circuits-actions"
import { getCircuitsWithGrandstandsAction } from "@/actions/db/grandstands-actions"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { circuitsCrumb, homeCrumb } from "@/lib/breadcrumbs"
import { circuitIndexEntries } from "@/lib/circuit-index"
import { grandstandComparedPhrase } from "@/lib/grandstand-copy"
import { canonicalUrl, pageSeo, serializeJsonLd } from "@/lib/site-metadata"

export const metadata: Metadata = {
  title: "Circuits | PitLane Travel",
  description:
    "Every circuit we cover: race dates and travel pages for Formula 1 venues, and grandstand guides comparing the view, shade, price and what fans who sat there say.",
  ...pageSeo("/circuits")
}

/** Circuits index: each circuit's hub, and its grandstand guide if it has one. */
export default async function CircuitsPage() {
  const [hubs, guided] = await Promise.all([
    getHubCircuitsAction(),
    getCircuitsWithGrandstandsAction()
  ])
  const circuits = circuitIndexEntries(
    hubs.isSuccess ? hubs.data : [],
    guided.isSuccess ? guided.data : []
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
        lede={
          <>
            Pick a circuit to see its races and how to plan the trip, or compare
            its grandstands.
          </>
        }
      />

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
              {circuit.grandstands ? (
                <Link
                  href={circuit.grandstands.path}
                  className="mt-3 inline-flex min-h-11 items-center text-sm underline underline-offset-4"
                >
                  {circuit.grandstands.count}{" "}
                  {grandstandComparedPhrase(circuit.grandstands.count)}
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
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
