import { cache } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getHubCircuitsAction } from "@/actions/db/circuits-actions"
import { getCircuitLocationsAction } from "@/actions/db/circuit-locations-actions"
import { getGrandstandsByCircuitAction } from "@/actions/db/grandstands-actions"
import { getRacesAction } from "@/actions/db/races-actions"
import { requireLoaded } from "@/lib/data-loader-error"
import { getTransportInfoByCircuitAction } from "@/actions/db/transport-info-actions"
import { CircuitHubView } from "@/components/circuits/circuit-hub-view"
import { buildCircuitHub, circuitHubSeo } from "@/lib/circuit-hub-data"
import {
  circuitHubRobots,
  listedHubCircuits
} from "@/lib/circuit-hub-visibility"
import { circuitHubPath } from "@/lib/circuit-hubs"
import { DisplayHeadings } from "@/components/display-headings"
import { listCircuitTravelContentSlugs } from "@/lib/circuit-travel-content"
import { pageSeo } from "@/lib/site-metadata"
import { slugify } from "@/lib/series"

interface PageProps {
  params: Promise<{ slug: string }>
}

export const revalidate = 3600

export async function generateStaticParams() {
  const slugs = new Set(listCircuitTravelContentSlugs())
  // A failed read throws and fails the build, rather than silently skipping
  // every stored circuit's page.
  const circuits = requireLoaded(
    "getHubCircuitsAction",
    await getHubCircuitsAction()
  )
  for (const entry of circuits) {
    slugs.add(slugify(entry.name))
  }
  return [...slugs].map(slug => ({ slug }))
}

/**
 * Circuits have no slug column, so resolve by slugifying the stored name.
 * Wrapped in React `cache` because both `generateMetadata` and the page body
 * need the hub. A failed read throws, so an outage is not served as a 404.
 *
 * The picker is built from this request's hub list plus published travel
 * files, without a second full-table travel query. That query was enough,
 * under a burst of hub requests, to hit the function time limit.
 */
const loadHub = cache(async (slug: string) => {
  const circuits = requireLoaded(
    "getHubCircuitsAction",
    await getHubCircuitsAction()
  )
  const circuit = circuits.find(entry => slugify(entry.name) === slug)
  if (!circuit) return null

  const [races, grandstands, locations, transport] = await Promise.all([
    getRacesAction({ circuitId: circuit.id }),
    getGrandstandsByCircuitAction(circuit.id),
    getCircuitLocationsAction(circuit.id),
    getTransportInfoByCircuitAction(circuit.id)
  ])

  const hub = buildCircuitHub({
    circuit,
    races: requireLoaded("getRacesAction", races),
    grandstands: requireLoaded("getGrandstandsByCircuitAction", grandstands),
    locations: requireLoaded("getCircuitLocationsAction", locations),
    transport: requireLoaded("getTransportInfoByCircuitAction", transport),
    now: new Date()
  })
  const circuitPicker = listedHubCircuits(circuits, new Map())
    .map(entry => ({
      name: entry.name,
      slug: slugify(entry.name),
      path: circuitHubPath(entry.name)
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
  return { hub, circuitPicker }
})

export async function generateMetadata({
  params
}: PageProps): Promise<Metadata> {
  const { slug } = await params
  const loaded = await loadHub(slug)
  if (!loaded) return { title: "Circuit not found | PitLane Travel" }
  const { hub } = loaded

  const { title, description } = circuitHubSeo(hub)
  const seo = pageSeo(hub.path)
  const robots = circuitHubRobots(hub)
  return {
    title,
    description,
    ...seo,
    ...(robots ? { robots } : {}),
    openGraph: { ...seo.openGraph, title, description }
  }
}

export default async function CircuitHubPage({ params }: PageProps) {
  const { slug } = await params
  const loaded = await loadHub(slug)
  if (!loaded) return notFound()

  return (
    <DisplayHeadings>
      <CircuitHubView hub={loaded.hub} circuitPicker={loaded.circuitPicker} />
    </DisplayHeadings>
  )
}
