"use client"

import { useSearchParams } from "next/navigation"
import type { CircuitIndexEntry } from "@/lib/circuit-index"
import { CircuitIndexList, type CircuitDetails } from "./circuit-index-list"

interface CircuitIndexClientProps {
  details: CircuitDetails
  entries: readonly CircuitIndexEntry[]
  seriesEntries: readonly CircuitIndexEntry[]
}

export function CircuitIndexClient({
  details,
  entries,
  seriesEntries
}: CircuitIndexClientProps) {
  const searchParams = useSearchParams()
  const series = searchParams.get("series") ?? undefined

  return (
    <CircuitIndexList
      details={details}
      entries={entries}
      seriesEntries={seriesEntries}
      series={series}
    />
  )
}
