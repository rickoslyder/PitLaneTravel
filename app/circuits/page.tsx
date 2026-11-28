import { Metadata } from "next"
import Link from "next/link"
import { getCircuitsWithGrandstandsAction } from "@/actions/db/grandstands-actions"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { circuitsCrumb, homeCrumb } from "@/lib/breadcrumbs"
import { grandstandComparedPhrase } from "@/lib/grandstand-copy"
import { slugify } from "@/lib/series"

export const metadata: Metadata = {
  title: "Circuits | PitLane Travel",
  description:
    "Every circuit we cover, with grandstand guides comparing the view, shade, price and what fans who sat there say."
}

/**
 * Circuits index. Lists the circuits that have a guide today; the full
 * circuit hub (getting there, where to stay, tips) builds on this route.
 */
export default async function CircuitsPage() {
  const { data } = await getCircuitsWithGrandstandsAction()
  const circuits = [...(data ?? [])].sort((a, b) =>
    a.name.localeCompare(b.name)
  )

  return (
    <div className="mx-auto w-full max-w-screen-xl px-4 pb-16 sm:px-6">
      <SiteBreadcrumb items={[homeCrumb, circuitsCrumb]} />
      <header className="max-w-3xl space-y-3 py-6">
        <h1 className="text-4xl font-bold tracking-tight">Circuits</h1>
        <p className="text-muted-foreground text-lg">
          Pick a circuit to compare its grandstands: the view, the shade, the
          price band and what fans who sat there say.
        </p>
      </header>

      {circuits.length > 0 ? (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {circuits.map(circuit => (
            <li key={circuit.id}>
              <Link
                href={`/circuits/${slugify(circuit.name)}/grandstands`}
                className="hover:border-foreground/40 bg-card group block h-full rounded-lg border p-5 transition-colors"
              >
                <h2 className="font-semibold group-hover:underline">
                  {circuit.name}
                </h2>
                <p className="text-muted-foreground text-sm">
                  {[circuit.location, circuit.country]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                <p className="mt-3 text-sm">
                  <span className="font-medium">
                    {circuit.grandstands.length}
                  </span>{" "}
                  {grandstandComparedPhrase(circuit.grandstands.length)}
                </p>
              </Link>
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
    </div>
  )
}
