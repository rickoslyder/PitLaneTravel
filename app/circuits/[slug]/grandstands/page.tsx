import { cache } from "react"
import { Metadata } from "next"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { circuitsCrumb, homeCrumb } from "@/lib/breadcrumbs"
import { notFound } from "next/navigation"
import { getCircuitsWithGrandstandsAction } from "@/actions/db/grandstands-actions"
import { getRacesAtCircuitAction } from "@/actions/db/races-actions"
import { GrandstandPriceLegend } from "@/components/grandstands/grandstand-card"
import { GrandstandGuide } from "@/components/grandstands/grandstand-guide"
import {
  GrandstandRaceGuideLink,
  GrandstandTicketsCta
} from "@/components/grandstands/grandstand-race-links"
import { SeatingSyncProvider } from "@/components/maps/seating-sync"
import { circuitFanNotes } from "@/content/grandstand-fan-notes"
import { getCircuitSeatingMap } from "@/data/circuit-seating-maps"
import { upcomingRaceLink } from "@/lib/circuit-race-links"
import { slugify } from "@/lib/series"
import {
  FORMULA_E_LONDON_VENUE_NOTE,
  isEvergreenFormulaELondonVenue
} from "@/config/formula-e-london"

interface PageProps {
  params: Promise<{ slug: string }>
}

/**
 * Circuits have no slug column, so resolve by slugifying the stored name.
 *
 * Wrapped in React `cache` because both `generateMetadata` and the page body need the
 * circuit: without it each request loads every circuit and all ~145 grandstands twice.
 */
const findCircuit = cache(async (slug: string) => {
  const { data: circuits } = await getCircuitsWithGrandstandsAction()
  return (circuits ?? []).find(c => slugify(c.name) === slug) ?? null
})

export async function generateMetadata({
  params
}: PageProps): Promise<Metadata> {
  const { slug } = await params
  const circuit = await findCircuit(slug)
  if (!circuit) return { title: "Grandstand Guide | PitLane Travel" }

  const londonVenue =
    isEvergreenFormulaELondonVenue(circuit.name) ||
    isEvergreenFormulaELondonVenue(circuit.location)
  const description = `Which grandstand should you book at ${circuit.name}, ${circuit.location}? Compare all ${circuit.grandstands.length} stands on view rating, price, shade, big screens and the corners they overlook.${londonVenue ? ` ${FORMULA_E_LONDON_VENUE_NOTE}` : ""}`

  return {
    title: `Best Grandstands at ${circuit.name} | Seat Guide | PitLane Travel`,
    description,
    keywords: [
      `best grandstand ${circuit.name}`,
      `${circuit.name} seating guide`,
      `${circuit.name} tickets which stand`,
      `where to sit ${circuit.name}`
    ]
  }
}

export default async function CircuitGrandstandsPage({ params }: PageProps) {
  const { slug } = await params
  const circuit = await findCircuit(slug)
  if (!circuit) return notFound()

  const races = await getRacesAtCircuitAction(circuit.id)
  const raceLink = races.isSuccess
    ? upcomingRaceLink(races.data, new Date())
    : null

  const ranked = [...circuit.grandstands].sort(
    (a, b) => (b.viewRating ?? 0) - (a.viewRating ?? 0)
  )
  const preparedMap = getCircuitSeatingMap(slug)
  const londonVenue =
    isEvergreenFormulaELondonVenue(circuit.name) ||
    isEvergreenFormulaELondonVenue(circuit.location)
  const fanNotes = circuitFanNotes(slug)

  return (
    <PageContainer className="pb-section min-w-0 space-y-8">
      <SiteBreadcrumb
        items={[
          homeCrumb,
          circuitsCrumb,
          {
            name: `${circuit.name} grandstands`,
            path: `/circuits/${slug}/grandstands`
          }
        ]}
      />

      <div className="border-b">
        <PageIntro
          title={<>Best grandstands at {circuit.name}</>}
          lede={
            <>
              {circuit.location}, {circuit.country} · {ranked.length} stands
              compared
            </>
          }
        >
          <GrandstandRaceGuideLink race={raceLink} />
          {londonVenue && (
            <p className="text-muted-foreground max-w-reading text-base">
              {FORMULA_E_LONDON_VENUE_NOTE}
            </p>
          )}
          {ranked.some(stand => stand.priceTier) ? (
            <GrandstandPriceLegend />
          ) : null}
        </PageIntro>
      </div>

      <GrandstandTicketsCta race={raceLink} />

      <SeatingSyncProvider>
        <GrandstandGuide
          circuitName={circuit.name}
          circuitSlug={slug}
          map={preparedMap}
          trackMapUrl={circuit.trackMapUrl}
          grandstands={ranked}
          fanNotes={fanNotes}
        />
      </SeatingSyncProvider>
    </PageContainer>
  )
}
