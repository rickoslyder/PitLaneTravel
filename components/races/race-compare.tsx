"use client"

import { useState } from "react"
import Link from "next/link"
import { formatRaceCalendarDate } from "@/lib/race-datetime"
import { X, Plus } from "lucide-react"
import { RaceWithCircuitAndSeries } from "@/types/database"
import { Button } from "@/components/ui/button"
import { captureAnalyticsEvent } from "@/lib/analytics/capture"
import { raceAnalyticsContext } from "@/lib/analytics/race-context"
import {
  COMPARE_MAX,
  COMPARE_ROW_LABELS,
  type CompareRowLabel
} from "@/lib/race-compare-rows"

export function RaceCompare({ races }: { races: RaceWithCircuitAndSeries[] }) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [picking, setPicking] = useState(false)

  const selected = selectedIds
    .map(id => races.find(r => r.id === id))
    .filter(Boolean) as RaceWithCircuitAndSeries[]

  const add = (id: string) => {
    const race = races.find(r => r.id === id)
    if (race && selectedIds.length < COMPARE_MAX) {
      const { race_slug, series } = raceAnalyticsContext(race)
      captureAnalyticsEvent({
        event: "race compared",
        race_slug,
        series,
        compare_count: selectedIds.length + 1
      })
    }
    setSelectedIds(prev => (prev.length < COMPARE_MAX ? [...prev, id] : prev))
    setPicking(false)
  }
  const remove = (id: string) =>
    setSelectedIds(prev => prev.filter(x => x !== id))

  const available = races.filter(r => !selectedIds.includes(r.id))

  const renderers: Record<
    CompareRowLabel,
    (r: RaceWithCircuitAndSeries) => React.ReactNode
  > = {
    Series: r => r.series?.name ?? "Formula 1",
    Date: r =>
      formatRaceCalendarDate(
        r.date,
        {
          day: "numeric",
          month: "short",
          year: "numeric"
        },
        r.circuit?.timezone_id
      ),
    Circuit: r => r.circuit?.name ?? "—",
    Location: r =>
      `${r.circuit?.location ?? ""}${r.country ? `, ${r.country}` : ""}`,
    Round: r => (r.status === "cancelled" ? "—" : `Round ${r.round}`),
    "Sprint weekend": r => (r.is_sprint_weekend ? "Yes" : "No"),
    Status: r =>
      r.status
        .split("_")
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ")
  }
  const rows = COMPARE_ROW_LABELS.map(label => ({
    label,
    render: renderers[label]
  }))

  return (
    <div className="space-y-4">
      {picking && (
        <div className="rounded-lg border p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-medium">Add a race</h3>
            <Button variant="ghost" size="sm" onClick={() => setPicking(false)}>
              Cancel
            </Button>
          </div>
          <div className="max-h-64 space-y-1 overflow-y-auto">
            {available.map(r => (
              <button
                key={r.id}
                onClick={() => add(r.id)}
                className="hover:bg-muted flex w-full items-center justify-between rounded px-3 py-2 text-left text-sm"
              >
                <span>{r.name}</span>
                <span className="text-muted-foreground">
                  {formatRaceCalendarDate(
                    r.date,
                    {
                      day: "numeric",
                      month: "short"
                    },
                    r.circuit?.timezone_id
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {selected.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center">
          <p className="text-muted-foreground">
            No races selected yet. Add two or three to compare them.
          </p>
          <Button className="mt-4" onClick={() => setPicking(true)}>
            <Plus className="mr-2 size-4" /> Add a race
          </Button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className="w-32" />
                {selected.map(r => (
                  <th
                    key={r.id}
                    className="min-w-48 border-b p-3 text-left align-top"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold">{r.name}</span>
                      <button
                        onClick={() => remove(r.id)}
                        aria-label="Remove"
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                  </th>
                ))}
                {selected.length < COMPARE_MAX && (
                  <th className="p-3 align-top">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPicking(true)}
                    >
                      <Plus className="mr-1 size-4" /> Add
                    </Button>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.label} className="border-b">
                  <td className="text-muted-foreground p-3 font-medium">
                    {row.label}
                  </td>
                  {selected.map(r => (
                    <td key={r.id} className="p-3">
                      {row.render(r)}
                    </td>
                  ))}
                  {selected.length < COMPARE_MAX && <td />}
                </tr>
              ))}
              <tr>
                <td className="p-3" />
                {selected.map(r => (
                  <td key={r.id} className="p-3">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/races/${r.slug || r.id}`}>View race</Link>
                    </Button>
                  </td>
                ))}
                {selected.length < COMPARE_MAX && <td />}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
