"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import type { CircuitIndexEntry } from "@/lib/circuit-index"
import type { CircuitIndexCard } from "@/lib/circuit-index-cards"
import type { CircuitRegionSlug } from "@/lib/circuit-regions"
import { CircuitIndexList, type CircuitIndexSort } from "./circuit-index-list"

interface CircuitIndexClientProps {
  entries: readonly CircuitIndexEntry[]
  seriesEntries: readonly CircuitIndexEntry[]
  cards?: Readonly<Record<string, CircuitIndexCard>>
}

export function CircuitIndexClient({
  entries,
  seriesEntries,
  cards
}: CircuitIndexClientProps) {
  const searchParams = useSearchParams()
  const series = searchParams.get("series") ?? undefined
  const [query, setQuery] = useState("")
  const [region, setRegion] = useState<CircuitRegionSlug | null>(null)
  const [sort, setSort] = useState<CircuitIndexSort>("name")

  return (
    <CircuitIndexList
      entries={entries}
      seriesEntries={seriesEntries}
      series={series}
      cards={cards}
      query={query}
      region={region}
      sort={sort}
      onQueryChange={setQuery}
      onRegionChange={setRegion}
      onSortChange={setSort}
    />
  )
}
