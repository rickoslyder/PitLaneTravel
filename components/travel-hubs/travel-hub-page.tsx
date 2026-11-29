import { TravelHubArticle } from "@/components/travel-hubs/travel-hub-article"
import { getHubCircuitsAction } from "@/actions/db/circuits-actions"
import { getCircuitTravelAction } from "@/actions/db/circuit-travel-actions"
import {
  circuitHubHasTravelSection,
  groupCircuitTravel
} from "@/lib/circuit-hub-visibility"
import { compareSeries } from "@/lib/circuit-hubs"
import { slugify } from "@/lib/series"
import { getTravelHub, type TravelHubSlug } from "@/lib/travel-hubs"
import type { TravelHubCircuitLinkContext } from "@/lib/travel-hub-circuit-links"
import { pageSeo } from "@/lib/site-metadata"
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

async function loadCircuitLinkContext(): Promise<TravelHubCircuitLinkContext> {
  const [hubs, travel] = await Promise.all([
    getHubCircuitsAction(),
    getCircuitTravelAction()
  ])
  const circuits = hubs.isSuccess ? hubs.data : []
  const bundles = travel.isSuccess
    ? groupCircuitTravel(travel.data.locations, travel.data.transport)
    : new Map()
  const bySlug = new Map(
    circuits.map(circuit => [slugify(circuit.name), circuit])
  )

  return {
    hasSection: (slug, section) => {
      const circuit = bySlug.get(slug)
      if (!circuit) {
        return false
      }
      const bundle = bundles.get(circuit.id) ?? { locations: [], transport: [] }
      return circuitHubHasTravelSection(
        {
          circuit: { id: circuit.id, name: circuit.name },
          locations: bundle.locations,
          transport: bundle.transport,
          series: circuit.series
        },
        section
      )
    },
    fallbackHref: slug => {
      const circuit = bySlug.get(slug)
      const series = circuit
        ? [...circuit.series].sort(compareSeries)[0]
        : undefined
      if (series?.slug) return `/series/${series.slug}`
      return `/circuits/${slug}`
    }
  }
}

export async function TravelHubPage({ slug }: { slug: TravelHubSlug }) {
  const hub = getTravelHub(slug)
  const circuitLinks = await loadCircuitLinkContext()
  return (
    <article className="max-w-reading px-gutter mx-auto w-full space-y-8 py-12 sm:py-16">
      <h1 className="text-h1 text-foreground font-bold">{hub.headline}</h1>
      <TravelHubArticle hub={hub} circuitLinks={circuitLinks} />
    </article>
  )
}
