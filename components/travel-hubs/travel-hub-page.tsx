import { getHubCircuitsAction } from "@/actions/db/circuits-actions"
import { getRacesAction } from "@/actions/db/races-actions"
import { requireLoaded } from "@/lib/data-loader-error"
import { AffiliateNote } from "@/components/travel-hubs/sources-disclosure"
import { BaseCompare } from "@/components/travel-hubs/base-compare"
import { Checklist } from "@/components/travel-hubs/checklist"
import { CircuitFinder } from "@/components/travel-hubs/circuit-finder"
import { FeaturePanel } from "@/components/travel-hubs/feature-panel"
import { HubHero } from "@/components/travel-hubs/hub-hero"
import { JourneyStrip } from "@/components/travel-hubs/journey-strip"
import { NextSteps } from "@/components/travel-hubs/next-steps"
import { OnThisPage } from "@/components/travel-hubs/on-this-page"
import { SourcesDisclosure } from "@/components/travel-hubs/sources-disclosure"
import { TipSteps } from "@/components/travel-hubs/tip-steps"
import { slugify } from "@/lib/series"
import { pageSeo } from "@/lib/site-metadata"
import {
  buildTravelHubCircuits,
  travelHubStats,
  type TravelHubCircuitInput,
  type TravelHubRaceInput
} from "@/lib/travel-hub-circuits"
import { findHubHeroPhoto } from "@/lib/travel-hub-photos"
import {
  parseMarkdownBullets,
  sectionProse
} from "@/lib/travel-hub-section-blocks"
import {
  getTravelHub,
  getTravelHubSection,
  type TravelHub,
  type TravelHubSlug
} from "@/lib/travel-hubs"
import type { Metadata } from "next"

export function travelHubMetadata(slug: TravelHubSlug): Metadata {
  const hub = getTravelHub(slug)
  return {
    title: hub.title,
    description: hub.description,
    robots: { index: true, follow: true },
    ...pageSeo(hub.pathname)
  }
}

function onThisPage(slug: TravelHubSlug): { href: string; label: string }[] {
  if (slug === "flights") {
    return [
      { href: "#plan", label: "How to plan" },
      { href: "#two-races", label: "Two races" },
      { href: "#mobile-data", label: "Phone data" },
      { href: "#by-series", label: "All circuits" },
      { href: "#next", label: "Next steps" }
    ]
  }
  if (slug === "hotels") {
    return [
      { href: "#choose-a-base", label: "Choose a base" },
      { href: "#book-flexible", label: "Book flexible" },
      { href: "#before-you-book", label: "Before you book" },
      { href: "#by-series", label: "All circuits" },
      { href: "#next", label: "Next steps" }
    ]
  }
  return [
    { href: "#last-leg", label: "The last leg" },
    { href: "#city-or-rural", label: "City or rural" },
    { href: "#rail-and-coach", label: "Rail and coach" },
    { href: "#leaving", label: "Leaving" },
    { href: "#by-series", label: "All circuits" },
    { href: "#next", label: "Next steps" }
  ]
}

function Guidance({ hub }: { hub: TravelHub }) {
  const section = (id: string) => getTravelHubSection(hub, id)
  const disclosure = hub.affiliateDisclosure

  if (hub.slug === "flights") {
    const plan = section("plan")
    const two = section("two-races")
    const data = section("mobile-data")
    return (
      <div className="space-y-section">
        {plan ? (
          <TipSteps
            id={plan.id}
            title={plan.title}
            steps={parseMarkdownBullets(plan.body)}
          />
        ) : null}
        <div className="grid gap-4 lg:grid-cols-2">
          {two ? (
            <FeaturePanel id={two.id} title={two.title} body={two.body} />
          ) : null}
          {data ? (
            <FeaturePanel id={data.id} title={data.title} body={data.body} />
          ) : null}
        </div>
        {disclosure ? <AffiliateNote disclosure={disclosure} /> : null}
      </div>
    )
  }

  if (hub.slug === "hotels") {
    const base = section("choose-a-base")
    const flexible = section("book-flexible")
    const before = section("before-you-book")
    return (
      <div className="space-y-section">
        {base ? (
          <BaseCompare
            id={base.id}
            title={base.title}
            options={parseMarkdownBullets(base.body)}
            footer={sectionProse(base.body)}
          />
        ) : null}
        {flexible ? (
          <FeaturePanel
            id={flexible.id}
            title={flexible.title}
            body={flexible.body}
          />
        ) : null}
        {before ? (
          <Checklist
            id={before.id}
            title={before.title}
            items={parseMarkdownBullets(before.body)}
          />
        ) : null}
      </div>
    )
  }

  const last = section("last-leg")
  const city = section("city-or-rural")
  const rail = section("rail-and-coach")
  const leaving = section("leaving")
  return (
    <div className="space-y-section">
      {last ? (
        <JourneyStrip
          id={last.id}
          title={last.title}
          steps={parseMarkdownBullets(last.body)}
        />
      ) : null}
      <div className="grid gap-4 lg:grid-cols-2">
        {city ? (
          <FeaturePanel id={city.id} title={city.title} body={city.body} />
        ) : null}
        {rail ? (
          <FeaturePanel id={rail.id} title={rail.title} body={rail.body} />
        ) : null}
        {leaving ? (
          <FeaturePanel
            id={leaving.id}
            title={leaving.title}
            body={leaving.body}
          />
        ) : null}
      </div>
      {disclosure ? <AffiliateNote disclosure={disclosure} /> : null}
    </div>
  )
}

function CircuitListJsonLd({
  circuits
}: {
  circuits: { slug: string; name: string }[]
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    numberOfItems: circuits.length,
    itemListElement: circuits.map((circuit, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: circuit.name,
      url: `https://www.pitlanetravel.com/circuits/${circuit.slug}`
    }))
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

export async function TravelHubPage({ slug }: { slug: TravelHubSlug }) {
  const hub = getTravelHub(slug)
  const [hubs, racesResult] = await Promise.all([
    getHubCircuitsAction(),
    getRacesAction({ excludeCancelled: true })
  ])

  // A failed read throws; it must not publish a hub with no circuits or races.
  const circuitInputs: TravelHubCircuitInput[] = requireLoaded(
    "getHubCircuitsAction",
    hubs
  ).map(circuit => ({
    slug: slugify(circuit.name),
    name: circuit.name,
    location: circuit.location,
    country: circuit.country,
    latitude: circuit.latitude,
    longitude: circuit.longitude,
    imageUrl: circuit.imageUrl
  }))

  const races: TravelHubRaceInput[] = requireLoaded(
    "getRacesAction",
    racesResult
  ).flatMap(race => {
    if (!race.circuit?.name || !race.series || !race.slug) return []
    return [
      {
        circuitSlug: slugify(race.circuit.name),
        season: race.season,
        status: race.status,
        date: race.date,
        slug: race.slug,
        series: { slug: race.series.slug, name: race.series.name },
        imageUrl: race.circuit.image_url
      }
    ]
  })

  const circuits = buildTravelHubCircuits(slug, circuitInputs, races)
  const next = getTravelHubSection(hub, "next")
  const photo = findHubHeroPhoto(slug)

  return (
    <article className="travel-hub-atlas max-w-page space-y-section px-gutter mx-auto w-full py-12 sm:py-16">
      <CircuitListJsonLd circuits={circuits} />
      <HubHero
        hub={hub}
        intro={hub.intro}
        stats={travelHubStats(slug, circuits)}
        photo={photo}
      />
      <OnThisPage items={onThisPage(slug)} />
      <Guidance hub={hub} />
      <CircuitFinder kind={slug} circuits={circuits} />
      {next ? <NextSteps title={next.title} body={next.body} /> : null}
      <SourcesDisclosure
        sources={hub.sources}
        disclosure={slug === "hotels" ? hub.affiliateDisclosure : null}
      />
    </article>
  )
}
