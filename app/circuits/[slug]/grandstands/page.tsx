import { cache } from "react"
import Image from "next/image"
import { Metadata } from "next"
import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { SiteBreadcrumb } from "@/components/site-breadcrumb"
import { circuitsCrumb, homeCrumb } from "@/lib/breadcrumbs"
import { notFound } from "next/navigation"
import { getCircuitsAction } from "@/actions/db/circuits-actions"
import { getCircuitsWithGrandstandsAction } from "@/actions/db/grandstands-actions"
import { getRacesAtCircuitAction } from "@/actions/db/races-actions"
import { requireLoaded } from "@/lib/data-loader-error"
import {
  CHANG_GRANDSTAND_PAGE_PHOTO,
  CHANG_GRANDSTAND_SOURCES,
  changGrandstandAccessNote
} from "@/content/chang-grandstands"
import { mergeSeedGrandstands } from "@/lib/grandstand-seed-fallback"
import { GrandstandAtAGlance } from "@/components/grandstands/grandstand-at-a-glance"
import { GrandstandGuide } from "@/components/grandstands/grandstand-guide"
import { GrandstandHero } from "@/components/grandstands/grandstand-hero"
import {
  GrandstandRaceGuideLink,
  GrandstandTicketsCta
} from "@/components/grandstands/grandstand-race-links"
import { SeatingSyncProvider } from "@/components/maps/seating-sync"
import { withGrandstandOverrides } from "@/content/grandstand-card-overrides"
import { circuitFanNotes } from "@/content/grandstand-fan-notes"
import { getCircuitSeatingMap } from "@/data/circuit-seating-maps"
import { upcomingRaceLink } from "@/lib/circuit-race-links"
import { circuitVenuePhoto, standPhotoFor } from "@/lib/grandstand-media"
import { slugify } from "@/lib/series"
import {
  FORMULA_E_LONDON_VENUE_NOTE,
  isEvergreenFormulaELondonVenue
} from "@/config/formula-e-london"

interface PageProps {
  params: Promise<{ slug: string }>
}

export const revalidate = 3600

export async function generateStaticParams() {
  return []
}

/**
 * Circuits have no slug column, so resolve by slugifying the stored name.
 *
 * Wrapped in React `cache` because both `generateMetadata` and the page body need the
 * circuit: without it each request loads every circuit and all ~145 grandstands twice.
 */
const findCircuit = cache(async (slug: string) => {
  const [circuits, allCircuits] = await Promise.all([
    getCircuitsWithGrandstandsAction(),
    getCircuitsAction()
  ])
  // A failed read throws; it must not turn into a 404 for a real circuit.
  const merged = mergeSeedGrandstands(
    requireLoaded("getCircuitsWithGrandstandsAction", circuits),
    requireLoaded("getCircuitsAction", allCircuits)
  )
  return merged.find(c => slugify(c.name) === slug) ?? null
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

  const races = requireLoaded(
    "getRacesAtCircuitAction",
    await getRacesAtCircuitAction(circuit.id)
  )
  const raceLink = upcomingRaceLink(races, new Date())

  const ranked = withGrandstandOverrides(slug, circuit.grandstands).sort(
    (a, b) => (b.viewRating ?? 0) - (a.viewRating ?? 0)
  )
  const preparedMap = getCircuitSeatingMap(slug)
  const londonVenue =
    isEvergreenFormulaELondonVenue(circuit.name) ||
    isEvergreenFormulaELondonVenue(circuit.location)
  const fanNotes = circuitFanNotes(slug)
  const isChang = slug === "chang-international-circuit"
  const heroPhoto = circuitVenuePhoto(slug, circuit.name)
  const standPhotos = Object.fromEntries(
    ranked.flatMap(stand => {
      const photo = standPhotoFor(slug, stand.slug, stand.name, circuit.name)
      return photo ? [[stand.slug, photo] as const] : []
    })
  )
  const title = <>Best grandstands at {circuit.name}</>
  const lede = (
    <>
      {circuit.location}, {circuit.country} · {ranked.length} stands compared
    </>
  )
  const extras = (
    <>
      <GrandstandRaceGuideLink race={raceLink} />
      {londonVenue && (
        <p className="text-muted-foreground max-w-reading text-base">
          {FORMULA_E_LONDON_VENUE_NOTE}
        </p>
      )}
    </>
  )

  return (
    <PageContainer className="pb-section min-w-0 space-y-6">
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

      {heroPhoto ? (
        <GrandstandHero title={title} lede={lede} photo={heroPhoto}>
          {extras}
        </GrandstandHero>
      ) : (
        <div className="border-b">
          <PageIntro title={title} lede={lede}>
            {extras}
          </PageIntro>
        </div>
      )}

      {isChang ? (
        <>
          <p className="text-muted-foreground max-w-reading text-base">
            {changGrandstandAccessNote()}
          </p>
          <figure className="min-w-0">
            <Image
              src={CHANG_GRANDSTAND_PAGE_PHOTO.src}
              alt={CHANG_GRANDSTAND_PAGE_PHOTO.alt}
              width={CHANG_GRANDSTAND_PAGE_PHOTO.width}
              height={CHANG_GRANDSTAND_PAGE_PHOTO.height}
              className="h-auto w-full rounded-lg"
            />
            <figcaption className="attribution pt-1">
              Photo:{" "}
              <a
                href={CHANG_GRANDSTAND_PAGE_PHOTO.sourceUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                {CHANG_GRANDSTAND_PAGE_PHOTO.author}
              </a>
              ,{" "}
              <a
                href={CHANG_GRANDSTAND_PAGE_PHOTO.licenceUrl}
                rel="license noopener noreferrer"
                target="_blank"
              >
                {CHANG_GRANDSTAND_PAGE_PHOTO.licence}
              </a>
              , via{" "}
              <a
                href={CHANG_GRANDSTAND_PAGE_PHOTO.sourceUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                Wikimedia Commons
              </a>
              . {CHANG_GRANDSTAND_PAGE_PHOTO.caption}
            </figcaption>
          </figure>
          <p className="attribution">
            Sources:{" "}
            {CHANG_GRANDSTAND_SOURCES.map((source, index) => (
              <span key={source.href}>
                {index > 0 ? ", " : null}
                <a
                  href={source.href}
                  rel="noopener noreferrer"
                  target="_blank"
                  className="underline underline-offset-2"
                >
                  {source.label}
                </a>
              </span>
            ))}
            .
          </p>
        </>
      ) : null}

      <SeatingSyncProvider>
        <GrandstandGuide
          circuitName={circuit.name}
          circuitSlug={slug}
          map={preparedMap}
          trackMapUrl={circuit.trackMapUrl}
          grandstands={ranked}
          fanNotes={fanNotes}
          standPhotos={standPhotos}
          glance={
            <GrandstandAtAGlance circuitSlug={slug} grandstands={ranked} />
          }
          tickets={<GrandstandTicketsCta race={raceLink} />}
        />
      </SeatingSyncProvider>
    </PageContainer>
  )
}
