"use client"

import { useState } from "react"
import Image from "next/image"
import {
  TRAVEL_HUB_REGIONS,
  regionFromLocation
} from "@/lib/region-for-country"
import Link from "next/link"
import {
  circuitIndexHref,
  circuitIndexPendingGuidesCopy,
  circuitIndexView,
  type CircuitIndexEntry
} from "@/lib/circuit-index"
import { grandstandComparedPhrase } from "@/lib/grandstand-copy"

export type CircuitDetails = Record<
  string,
  { image: string | null; alt: string; date: string | null }
>

interface CircuitIndexListProps {
  details: CircuitDetails
  entries: readonly CircuitIndexEntry[]
  seriesEntries: readonly CircuitIndexEntry[]
  series?: string
}

export function CircuitIndexList({
  details,
  entries,
  seriesEntries,
  series
}: CircuitIndexListProps) {
  const {
    filters,
    selected,
    entries: candidates
  } = circuitIndexView(entries, series, seriesEntries)
  const [query, setQuery] = useState("")
  const [region, setRegion] = useState("")
  const circuits = candidates.filter(
    circuit =>
      (!region || regionFromLocation(circuit.place) === region) &&
      `${circuit.name} ${circuit.place}`
        .toLowerCase()
        .includes(query.trim().toLowerCase())
  )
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
          <ul className="flex flex-wrap gap-2">
            {options.map(option => (
              <li key={option.slug ?? "all"}>
                <Link
                  href={circuitIndexHref(option.slug)}
                  aria-current={
                    option.slug === (selected?.slug ?? null)
                      ? "page"
                      : undefined
                  }
                  className="hover:bg-muted aria-[current=page]:bg-foreground aria-[current=page]:text-background inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold"
                >
                  {option.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <input
          className="bg-card min-h-12 min-w-0 flex-auto rounded-lg border px-4"
          type="search"
          aria-label="Search circuits"
          placeholder="Search by circuit, city or country"
          value={query}
          onChange={event => setQuery(event.target.value)}
        />
        <select
          className="bg-card min-h-12 rounded-lg border px-4"
          aria-label="Filter by region"
          value={region}
          onChange={event => setRegion(event.target.value)}
        >
          <option value="">All regions</option>
          {TRAVEL_HUB_REGIONS.map(name => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <span role="status">{circuits.length} circuits</span>
      </div>
      {circuits.length > 0 ? (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {circuits.map(circuit => (
            <li
              key={circuit.slug}
              className="bg-card group relative overflow-hidden rounded-xl border"
            >
              {details[circuit.slug]?.image ? (
                <div className="relative aspect-[2/1]">
                  <Image
                    src={details[circuit.slug].image!}
                    alt={details[circuit.slug].alt}
                    fill
                    sizes="(min-width:1024px) 400px, (min-width:640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
              ) : null}
              <div className="p-5">
                <h2 className="text-xl font-semibold">
                  {circuit.hubPath ? (
                    <Link
                      href={circuit.hubPath}
                      className="inline-flex min-h-11 items-center underline-offset-4 after:absolute after:inset-0 hover:underline"
                    >
                      {circuit.name}
                    </Link>
                  ) : (
                    circuit.name
                  )}
                </h2>
                <p className="text-muted-foreground text-sm">{circuit.place}</p>
                {circuit.series.length > 0 ? (
                  <p className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                    {circuit.series.map(item => (
                      <span
                        key={item.slug}
                        className="bg-muted rounded-full px-3 py-1"
                      >
                        {item.name}
                      </span>
                    ))}
                  </p>
                ) : null}
                {details[circuit.slug]?.date && (
                  <p className="mt-4 text-sm">
                    Next race · {details[circuit.slug].date}
                  </p>
                )}
                {circuit.grandstands ? (
                  <Link
                    href={circuit.grandstands.path}
                    className="relative mt-3 inline-flex min-h-11 items-center text-sm underline underline-offset-4"
                  >
                    {circuit.grandstands.count} Formula 1{" "}
                    {grandstandComparedPhrase(circuit.grandstands.count)}
                  </Link>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : candidates.length ? (
        <button
          className="min-h-11 underline"
          onClick={() => {
            setRegion("")
            setQuery("")
          }}
        >
          No matches. Clear search and region
        </button>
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
