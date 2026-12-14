"use client"

import { useSearchParams } from "next/navigation"
import type { CircuitIndexEntry } from "@/lib/circuit-index"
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

  return (
    <CircuitIndexList
      entries={entries}
      seriesEntries={seriesEntries}
      series={series}
    />
  )
}
