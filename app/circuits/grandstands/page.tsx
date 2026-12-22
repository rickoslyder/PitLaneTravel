import { Binoculars } from "lucide-react"
import { Metadata } from "next"
import Link from "next/link"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { circuitsCrumb, homeCrumb } from "@/lib/breadcrumbs"
import { getCircuitsAction } from "@/actions/db/circuits-actions"
import { getCircuitsWithGrandstandsAction } from "@/actions/db/grandstands-actions"
import { siteCopy } from "@/config/site-copy"
import { requireLoaded } from "@/lib/data-loader-error"
import { GrandstandHubCard } from "@/components/grandstands/grandstand-hub-card"
import { mergeSeedGrandstands } from "@/lib/grandstand-seed-fallback"
import { getPackagesAvailability } from "@/lib/packages-availability"
import { officialCircuitFacts } from "@/lib/grandstand-official-facts"
import { circuitVenuePhoto } from "@/lib/grandstand-media"
import { slugify } from "@/lib/series"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Grandstand Guides | PitLane Travel",
  description:
    "Grandstand guides for F1, MotoGP, IndyCar, WEC and Formula E circuits: the view, the shade, the price and what fans who sat there say."
}

export default async function GrandstandsPage() {
  const [dbCircuits, allCircuits, availability] = await Promise.all([
    getCircuitsWithGrandstandsAction(),
    getCircuitsAction(),
    getPackagesAvailability()
  ])
  const circuits = mergeSeedGrandstands(
    requireLoaded("getCircuitsWithGrandstandsAction", dbCircuits),
    requireLoaded("getCircuitsAction", allCircuits)
  )
  const hasContent = circuits.length > 0
  const copy = siteCopy(availability.siteWide)

  return (
    <PageContainer className="pb-section space-y-10">
      <SiteBreadcrumb
        items={[
          homeCrumb,
          circuitsCrumb,
          { name: "Grandstands", path: "/circuits/grandstands" }
        ]}
      />
      <PageIntro
        eyebrow={<Binoculars className="text-primary size-12" />}
        title="Grandstand Guides"
        lede={copy.grandstandLede}
      />

      {hasContent ? (
        <dl
          data-hub-summary=""
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {[
            ["Circuits", String(circuits.length)],
            [
              "Stands compared",
              String(
                circuits.reduce(
                  (total, circuit) => total + circuit.grandstands.length,
                  0
                )
              )
            ],
            [
              "With official seating facts",
              String(
                circuits.filter(circuit =>
                  officialCircuitFacts(slugify(circuit.name))
                ).length
              )
            ]
          ].map(([label, value]) => (
            <div key={label} className="bg-card rounded-lg border p-4">
              <dt className="text-muted-foreground text-small font-medium">
                {label}
              </dt>
              <dd className="text-foreground text-2xl font-semibold">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      {hasContent ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {circuits.map(circuit => {
            const slug = slugify(circuit.name)
            return (
              <GrandstandHubCard
                key={circuit.id}
                href={`/circuits/${slug}/grandstands`}
                name={circuit.name}
                place={`${circuit.location}, ${circuit.country}`}
                standCount={circuit.grandstands.length}
                circuitSlug={slug}
                photo={circuitVenuePhoto(slug, circuit.name, 768)}
              />
            )
          })}
        </div>
      ) : (
        <div className="text-muted-foreground rounded-lg border border-dashed p-12 text-center">
          <p className="text-lg font-medium">
            Seat guides for this circuit are on the way.
          </p>
          <p className="mt-2">
            In the meantime,{" "}
            <Link href="/races" className="text-primary hover:underline">
              browse the race calendar
            </Link>
            .
          </p>
        </div>
      )}
    </PageContainer>
  )
}
