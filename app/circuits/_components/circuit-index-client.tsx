"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import type { CircuitIndexEntry } from "@/lib/circuit-index"
import type { TravelHubRegion } from "@/lib/region-for-country"
import { CircuitIndexList } from "./circuit-index-list"

interface CircuitIndexClientProps {
  entries: readonly CircuitIndexEntry[]
  seriesEntries: readonly CircuitIndexEntry[]
}

export function CircuitIndexClient({
  entries,
  seriesEntries
}: CircuitIndexClientProps) {
  const searchParams = useSearchParams()
  const series = searchParams.get("series") ?? undefined
  const [selectedRegion, setSelectedRegion] = useState<TravelHubRegion | null>(
    null
  )
  const [searchQuery, setSearchQuery] = useState("")

  return (
    <CircuitIndexList
      entries={entries}
      seriesEntries={seriesEntries}
      series={series}
      selectedRegion={selectedRegion}
      onSelectRegion={setSelectedRegion}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    />
  )
}
