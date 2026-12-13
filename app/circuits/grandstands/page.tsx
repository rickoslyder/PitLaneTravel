import { Binoculars } from "lucide-react"
import { Metadata } from "next"
import Link from "next/link"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { circuitsCrumb, homeCrumb } from "@/lib/breadcrumbs"
import { getCircuitsAction } from "@/actions/db/circuits-actions"
import { getCircuitsWithGrandstandsAction } from "@/actions/db/grandstands-actions"
import { siteCopy } from "@/config/site-copy"
import { grandstandComparedPhrase } from "@/lib/grandstand-copy"
import { mergeSeedGrandstands } from "@/lib/grandstand-seed-fallback"
import { getPackagesAvailability } from "@/lib/packages-availability"
import { slugify } from "@/lib/series"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Grandstand Guides | PitLane Travel",
  description:
    "Grandstand guides for F1, MotoGP, IndyCar, WEC and Formula E circuits: the view, the shade, the price and what fans who sat there say."
}

export default async function GrandstandsPage() {
  const [{ data: dbCircuits }, { data: allCircuits }, availability] =
    await Promise.all([
      getCircuitsWithGrandstandsAction(),
      getCircuitsAction(),
      getPackagesAvailability()
    ])
  const circuits = mergeSeedGrandstands(dbCircuits ?? [], allCircuits ?? [])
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {circuits.map(circuit => (
            <Link
              key={circuit.id}
              href={`/circuits/${slugify(circuit.name)}/grandstands`}
              className="hover:border-primary hover:bg-muted/40 group rounded-lg border p-5 transition-colors"
            >
              <h2 className="group-hover:text-primary font-semibold">
                {circuit.name}
              </h2>
              <p className="text-muted-foreground text-sm">
                {circuit.location}, {circuit.country}
              </p>
              <p className="mt-3 text-sm">
                <span className="font-medium">
                  {circuit.grandstands.length}
                </span>{" "}
                {grandstandComparedPhrase(circuit.grandstands.length)}
              </p>
            </Link>
          ))}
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
