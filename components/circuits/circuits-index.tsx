"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  circuitIndexHref,
  circuitIndexPendingGuidesCopy,
  circuitIndexView,
  type CircuitIndexEntry
} from "@/lib/circuit-index"
import { grandstandComparedPhrase } from "@/lib/grandstand-copy"

export function CircuitsIndexBody({
  entries,
  seriesEntries,
  series
}: {
  entries: CircuitIndexEntry[]
  seriesEntries: CircuitIndexEntry[]
  series?: string | null
}) {
  const {
    filters,
    selected,
    entries: circuits
  } = circuitIndexView(entries, series ?? undefined, seriesEntries)
  const pendingGuides = selected
    ? circuitIndexPendingGuidesCopy(selected)
    : null
  const options = [
    { slug: null, name: "All series" },
    ...filters.map(({ slug, name }) => ({ slug, name }))
  ]

  return (
    <>
      {filters.length > 1 ? (
        <nav aria-label="Filter by series" className="pb-4">
          <ul className="flex flex-wrap gap-x-6">
            {options.map(option => (
              <li key={option.slug ?? "all"}>
                <Link
                  href={circuitIndexHref(option.slug)}
                  aria-current={
                    option.slug === (selected?.slug ?? null)
                      ? "page"
                      : undefined
                  }
                  className="inline-flex min-h-11 items-center underline underline-offset-4 aria-[current=page]:font-semibold aria-[current=page]:no-underline"
                >
                  {option.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {circuits.length > 0 ? (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {circuits.map(circuit => (
            <li key={circuit.slug} className="bg-card rounded-lg border p-5">
              <h2 className="font-semibold">
                {circuit.hubPath ? (
                  <Link
                    href={circuit.hubPath}
                    className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                  >
                    {circuit.name}
                  </Link>
                ) : (
                  circuit.name
                )}
              </h2>
              <p className="text-muted-foreground text-sm">{circuit.place}</p>
              {circuit.series.length > 0 ? (
                <p className="text-sm">
                  {circuit.series.map(item => item.name).join(" · ")}
                </p>
              ) : null}
              {circuit.grandstands ? (
                <Link
                  href={circuit.grandstands.path}
                  className="mt-3 inline-flex min-h-11 items-center text-sm underline underline-offset-4"
                >
                  {circuit.grandstands.count} Formula 1{" "}
                  {grandstandComparedPhrase(circuit.grandstands.count)}
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      ) : pendingGuides ? (
        <p className="text-muted-foreground">
          {pendingGuides.message}{" "}
          <Link
            href={pendingGuides.calendarHref}
            className="text-foreground underline"
          >
            {pendingGuides.calendarLabel}
          </Link>
        </p>
      ) : (
        <p className="text-muted-foreground">
          <Link href="/races" className="text-foreground underline">
            Browse the race calendar
          </Link>{" "}
          to find a circuit.
        </p>
      )}
    </>
  )
}

export function CircuitsIndex({
  entries,
  seriesEntries
}: {
  entries: CircuitIndexEntry[]
  seriesEntries: CircuitIndexEntry[]
}) {
  const searchParams = useSearchParams()
  const series = searchParams.get("series")
  return (
    <CircuitsIndexBody
      entries={entries}
      seriesEntries={seriesEntries}
      series={series}
    />
  )
}
