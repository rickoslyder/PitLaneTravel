import { cache } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getHubCircuitsAction } from "@/actions/db/circuits-actions"
import { getCircuitLocationsAction } from "@/actions/db/circuit-locations-actions"
import { getGrandstandsByCircuitAction } from "@/actions/db/grandstands-actions"
import { getRacesAction } from "@/actions/db/races-actions"
import { getTransportInfoByCircuitAction } from "@/actions/db/transport-info-actions"
import { CircuitHubView } from "@/components/circuits/circuit-hub-view"
import { buildCircuitHub, circuitHubSeo } from "@/lib/circuit-hub-data"
import { circuitHubRobots } from "@/lib/circuit-hub-visibility"
import { pageSeo } from "@/lib/site-metadata"
import { slugify } from "@/lib/series"

interface PageProps {
  params: Promise<{ slug: string }>
}

/**
 * Circuits have no slug column, so resolve by slugifying the stored name.
 * Wrapped in React `cache` because both `generateMetadata` and the page body
 * need the hub. A failed read throws, so an outage is not served as a 404.
 */
const loadHub = cache(async (slug: string) => {
  const circuits = await getHubCircuitsAction()
  if (!circuits.isSuccess) throw new Error(circuits.message)
  const circuit = circuits.data.find(entry => slugify(entry.name) === slug)
  if (!circuit) return null

  const [races, grandstands, locations, transport] = await Promise.all([
    getRacesAction({ circuitId: circuit.id }),
    getGrandstandsByCircuitAction(circuit.id),
    getCircuitLocationsAction(circuit.id),
    getTransportInfoByCircuitAction(circuit.id)
  ])
  if (!races.isSuccess) throw new Error(races.message)

  return buildCircuitHub({
    circuit,
    races: races.data,
    grandstands: grandstands.isSuccess ? grandstands.data : [],
    locations: locations.isSuccess ? locations.data : [],
    transport: transport.isSuccess ? transport.data : [],
    now: new Date()
  })
})

export async function generateMetadata({
  params
}: PageProps): Promise<Metadata> {
  const { slug } = await params
  const hub = await loadHub(slug)
  if (!hub) return { title: "Circuit not found | PitLane Travel" }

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
  const hub = await loadHub(slug)
  if (!hub) return notFound()

  return <CircuitHubView hub={hub} />
}
