"use client"

import { useMemo, useState, type ReactNode } from "react"
import { CircuitFansSay } from "@/components/grandstands/circuit-fans-say"
import { GrandstandComparison } from "@/components/grandstands/grandstand-comparison"
import { CircuitSeatingMap } from "@/components/maps/circuit-seating-map"
import type { PublicGrandstand } from "@/content/grandstand-card-overrides"
import type { CircuitFanNote } from "@/content/grandstand-fan-notes"
import { showCircuitSeatingMap } from "@/data/circuit-seating-maps/match"
import type { CircuitSeatingMapConfig } from "@/data/circuit-seating-maps/types"
import type { GrandstandPhoto } from "@/lib/grandstand-media"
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
  standPhotos,
  glance,
  tickets
}: {
  circuitName: string
  circuitSlug: string
  map: CircuitSeatingMapConfig | null
  trackMapUrl?: string | null
  grandstands: PublicGrandstand[]
  fanNotes?: readonly CircuitFanNote[] | null
  /** Licensed photographs of single stands, by stand slug. */
  standPhotos?: Record<string, GrandstandPhoto>
  /** The at-a-glance cards, shown right under the comparison table. */
  glance?: ReactNode
  tickets?: ReactNode
}) {
  const [filters, setFilters] = useState<GrandstandFilters>(
    EMPTY_GRANDSTAND_FILTERS
  )
  const visible = useMemo(
    () => filterGrandstands(grandstands, filters),
    [grandstands, filters]
  )

  const hasMap = showCircuitSeatingMap({ map, trackMapUrl, circuitSlug })
  const hasFanNotes = Boolean(fanNotes && fanNotes.length > 0)

  return (
    <GrandstandComparison
      circuitName={circuitName}
      circuitSlug={circuitSlug}
      grandstands={grandstands}
      standPhotos={standPhotos}
      filters={filters}
      onFiltersChange={setFilters}
    >
      {glance}
      {tickets}
      {/* With no seating map and no track map, the slot stays empty. */}
      {/* Map and fan notes sit side by side on wide screens. */}
      {hasMap || hasFanNotes ? (
        <div
          data-grandstand-media=""
          className="grid min-w-0 gap-6 lg:grid-cols-2 lg:items-start"
        >
          {hasMap ? (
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
          {hasFanNotes && fanNotes ? <CircuitFansSay notes={fanNotes} /> : null}
        </div>
      ) : null}
    </GrandstandComparison>
  )
}
