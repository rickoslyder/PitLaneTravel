"use client"

import { useMemo, useState, type ReactNode } from "react"
import { CircuitFansSay } from "@/components/grandstands/circuit-fans-say"
import { GrandstandComparison } from "@/components/grandstands/grandstand-comparison"
import { CircuitSeatingMap } from "@/components/maps/circuit-seating-map"
import type { PublicGrandstand } from "@/content/grandstand-card-overrides"
import type { CircuitFanNote } from "@/content/grandstand-fan-notes"
import { showCircuitSeatingMap } from "@/data/circuit-seating-maps/match"
import type { CircuitSeatingMapConfig } from "@/data/circuit-seating-maps/types"
import {
  EMPTY_GRANDSTAND_FILTERS,
  filterGrandstands,
  type GrandstandFilters
} from "@/lib/grandstand-comparison"

export function GrandstandGuide({
  circuitName,
  circuitSlug,
  map,
  trackMapUrl,
  grandstands,
  fanNotes = null,
  tickets
}: {
  circuitName: string
  circuitSlug: string
  map: CircuitSeatingMapConfig | null
  trackMapUrl?: string | null
  grandstands: PublicGrandstand[]
  fanNotes?: readonly CircuitFanNote[] | null
  tickets?: ReactNode
}) {
  const [filters, setFilters] = useState<GrandstandFilters>(
    EMPTY_GRANDSTAND_FILTERS
  )
  const visible = useMemo(
    () => filterGrandstands(grandstands, filters),
    [grandstands, filters]
  )

  return (
    <GrandstandComparison
      circuitName={circuitName}
      circuitSlug={circuitSlug}
      grandstands={grandstands}
      filters={filters}
      onFiltersChange={setFilters}
    >
      {tickets}
      {/* With no seating map and no track map, the slot stays empty. */}
      {showCircuitSeatingMap({ map, trackMapUrl, circuitSlug }) ? (
        <CircuitSeatingMap
          circuitName={circuitName}
          circuitSlug={circuitSlug}
          map={map}
          trackMapUrl={trackMapUrl}
          grandstands={visible.map(grandstand => ({
            slug: grandstand.slug,
            name: grandstand.name
          }))}
        />
      ) : null}
      {fanNotes && fanNotes.length > 0 ? (
        <CircuitFansSay notes={fanNotes} />
      ) : null}
    </GrandstandComparison>
  )
}
