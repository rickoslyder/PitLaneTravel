import {
  isCircuitHubStub,
  type CircuitHubTravelInput
} from "@/lib/circuit-hub-data"
import type { SelectCircuitLocation } from "@/db/schema"
import type { TransportInfoRow } from "@/lib/transport-info"

export type { CircuitHubTravelInput }
export {
  circuitHubHasGettingThere,
  circuitHubHasTravelSection,
  isCircuitHubStub
} from "@/lib/circuit-hub-data"

export type CircuitTravelBundle = {
  locations: SelectCircuitLocation[]
  transport: TransportInfoRow[]
}

type TravelRow = TransportInfoRow & { circuitId: string }

/**
 * Group stored airports and transport notes by circuit, for list and sitemap
 * filtering. Hubs with no rows still go through the stub check: curated
 * airport data can fill Getting there without a database location.
 */
export function groupCircuitTravel(
  locations: readonly SelectCircuitLocation[],
  transport: readonly TravelRow[]
): Map<string, CircuitTravelBundle> {
  const byId = new Map<string, CircuitTravelBundle>()
  const bundleFor = (circuitId: string) => {
    const existing = byId.get(circuitId)
    if (existing) return existing
    const created: CircuitTravelBundle = { locations: [], transport: [] }
    byId.set(circuitId, created)
    return created
  }
  for (const location of locations) {
    bundleFor(location.circuitId).locations.push(location)
  }
  for (const row of transport) {
    bundleFor(row.circuitId).transport.push(row)
  }
  return byId
}

const EMPTY_TRAVEL: CircuitTravelBundle = { locations: [], transport: [] }

export type ListedHubInput = {
  id: string
  name: string
  series?: CircuitHubTravelInput["series"]
}

/**
 * Hubs that belong in public indexes and the sitemap. A stub (no Getting
 * there section) is omitted until travel data is added; the URL itself stays.
 */
export function listedHubCircuits<T extends ListedHubInput>(
  hubs: readonly T[],
  travel: ReadonlyMap<string, CircuitTravelBundle>
): T[] {
  return hubs.filter(hub => {
    const bundle = travel.get(hub.id) ?? EMPTY_TRAVEL
    return !isCircuitHubStub({
      circuit: { id: hub.id, name: hub.name },
      locations: bundle.locations,
      transport: bundle.transport,
      series: hub.series
    })
  })
}

/**
 * Robots for a built hub. Stubs are noindex, follow; filled hubs keep the
 * default indexable metadata and are left unchanged.
 */
export function circuitHubRobots(hub: {
  sections: readonly { id: string }[]
}): { index: false; follow: true } | undefined {
  if (hub.sections.some(section => section.id === "getting-there")) {
    return undefined
  }
  return { index: false, follow: true }
}
