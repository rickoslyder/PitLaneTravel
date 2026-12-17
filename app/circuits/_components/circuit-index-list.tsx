import Link from "next/link"
import { ArrowRight, CalendarDays, MapPin, Search, X } from "lucide-react"
import { SeriesBadge } from "@/components/series/series-badge"
import { SERIES_BY_SLUG } from "@/config/series"
import {
  circuitIndexHref,
  circuitIndexPendingGuidesCopy,
  circuitIndexView,
  type CircuitIndexEntry
} from "@/lib/circuit-index"
import { grandstandComparedPhrase } from "@/lib/grandstand-copy"
import {
  TRAVEL_HUB_REGIONS,
  type TravelHubRegion
} from "@/lib/region-for-country"
import { seriesDisplayName } from "@/lib/series"
import "@/styles/circuit-hub.css"

interface CircuitIndexListProps {
  entries: readonly CircuitIndexEntry[]
  seriesEntries: readonly CircuitIndexEntry[]
  series?: string
  selectedRegion?: TravelHubRegion | null
  onSelectRegion?: (region: TravelHubRegion | null) => void
  searchQuery?: string
  onSearchChange?: (query: string) => void
}

function matchesSearch(entry: CircuitIndexEntry, query: string): boolean {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return true
  const haystack = [
    entry.name,
    entry.place,
    entry.country,
    entry.region ?? "",
    ...entry.series.map(item => item.name)
  ]
    .join(" ")
    .toLowerCase()
  return haystack.includes(normalized)
}

export function CircuitIndexList({
  entries,
  seriesEntries,
  series,
  selectedRegion = null,
  onSelectRegion,
  searchQuery = "",
  onSearchChange
}: CircuitIndexListProps) {
  const {
    filters,
    selected,
    entries: seriesCircuits
  } = circuitIndexView(entries, series, seriesEntries)
  const pendingGuides = selected
    ? circuitIndexPendingGuidesCopy(selected)
    : null
  const options = [
    { slug: null, name: "All series" },
    ...filters.map(({ slug, name }) => ({ slug, name }))
  ]

  const availableRegions = TRAVEL_HUB_REGIONS.filter(region =>
    seriesCircuits.some(circuit => circuit.region === region)
  )
  const activeRegion =
    selectedRegion && availableRegions.includes(selectedRegion)
      ? selectedRegion
      : null

  const circuits = seriesCircuits.filter(circuit => {
    if (activeRegion && circuit.region !== activeRegion) return false
    if (searchQuery && !matchesSearch(circuit, searchQuery)) return false
    return true
  })

  const hasClientFilter = Boolean(activeRegion || searchQuery.trim())

  return (
    <>
      <div className="ch-filter-panel">
        {filters.length > 1 ? (
          <nav aria-label="Filter by series">
            <ul className="ch-filter-row m-0 list-none p-0">
              {options.map(option => (
                <li key={option.slug ?? "all"}>
                  <Link
                    href={circuitIndexHref(option.slug)}
                    aria-current={
                      option.slug === (selected?.slug ?? null)
                        ? "page"
                        : undefined
                    }
                    className="ch-filter-pill"
                  >
                    {option.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        {onSelectRegion || onSearchChange ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
            {onSelectRegion && availableRegions.length > 1 ? (
              <div
                role="group"
                aria-label="Filter by region"
                className="ch-filter-row"
              >
                <button
                  type="button"
                  aria-pressed={activeRegion === null}
                  onClick={() => onSelectRegion(null)}
                  className="ch-filter-pill"
                >
                  All regions
                </button>
                {availableRegions.map(region => (
                  <button
                    key={region}
                    type="button"
                    aria-pressed={activeRegion === region}
                    onClick={() =>
                      onSelectRegion(activeRegion === region ? null : region)
                    }
                    className="ch-filter-pill"
                  >
                    {region}
                  </button>
                ))}
              </div>
            ) : null}

            {onSearchChange ? (
              <div className="ch-search-box">
                <label htmlFor="circuit-index-search" className="sr-only">
                  Search circuits by name, city or country
                </label>
                <Search
                  aria-hidden="true"
                  className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2"
                />
                <input
                  id="circuit-index-search"
                  type="search"
                  value={searchQuery}
                  onChange={event => onSearchChange(event.target.value)}
                  placeholder="Search circuit, city or country"
                  className="ch-search-input"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    aria-label="Clear circuit search"
                    className="text-muted-foreground hover:text-foreground absolute right-2 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded"
                  >
                    <X aria-hidden="true" className="size-4" />
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        {seriesCircuits.length > 0 ? (
          <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-sm">
            <p className="m-0">
              Showing{" "}
              <span className="text-foreground font-semibold">
                {circuits.length}
              </span>{" "}
              of {seriesCircuits.length}{" "}
              {seriesCircuits.length === 1 ? "circuit" : "circuits"}
              {selected ? ` for ${selected.name}` : ""}
              {activeRegion ? ` in ${activeRegion}` : ""}
            </p>
            {hasClientFilter && onSelectRegion && onSearchChange ? (
              <button
                type="button"
                onClick={() => {
                  onSelectRegion(null)
                  onSearchChange("")
                }}
                className="text-brand-text font-medium underline underline-offset-4"
              >
                Reset filters
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {circuits.length > 0 ? (
        <ul className="ch-index-grid">
          {circuits.map(circuit => {
            const nextRace = selected
              ? (circuit.nextRaceBySeries[selected.slug] ?? circuit.nextRace)
              : circuit.nextRace

            return (
              <li key={circuit.slug} className="min-w-0">
                <article className="ch-circuit-card">
                  <div className="ch-circuit-card-media">
                    {circuit.photo ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized credited WebP photos */}
                        <img
                          src={circuit.photo.src}
                          srcSet={circuit.photo.srcSet}
                          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                          width={circuit.photo.width}
                          height={circuit.photo.height}
                          alt={circuit.photo.alt}
                          loading="lazy"
                          decoding="async"
                          className="ch-circuit-card-img"
                        />
                        <div
                          className="ch-circuit-card-scrim"
                          aria-hidden="true"
                        />
                      </>
                    ) : circuit.trackMapSrc ? (
                      <div className="flex size-full items-center justify-center p-8">
                        <div
                          aria-hidden="true"
                          className="ch-track-map-mask"
                          style={{
                            WebkitMaskImage: `url("${circuit.trackMapSrc}")`,
                            maskImage: `url("${circuit.trackMapSrc}")`
                          }}
                        />
                      </div>
                    ) : (
                      <div className="text-brand-text flex size-full items-center justify-center">
                        <MapPin
                          aria-hidden="true"
                          className="size-10 opacity-35"
                        />
                      </div>
                    )}

                    <div className="ch-circuit-card-badges">
                      <div className="flex flex-wrap gap-1">
                        {circuit.series.map(item => (
                          <SeriesBadge
                            key={item.slug}
                            label={
                              seriesDisplayName({
                                slug: item.slug,
                                name: item.name
                              }) ?? item.name
                            }
                            accentColor={SERIES_BY_SLUG[item.slug]?.accentColor}
                          />
                        ))}
                      </div>
                      {circuit.region ? (
                        <span className="ch-region-chip">{circuit.region}</span>
                      ) : null}
                    </div>
                  </div>

                  {circuit.photo ? (
                    <p
                      className="attribution border-b px-3 py-1.5"
                      dangerouslySetInnerHTML={{
                        __html: circuit.photo.creditHtml
                      }}
                    />
                  ) : circuit.trackMapSrc ? (
                    <p className="attribution border-b px-3 py-1.5">
                      Track layout:{" "}
                      <a
                        href="https://www.openstreetmap.org/copyright"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        OpenStreetMap contributors
                      </a>
                      ,{" "}
                      <a
                        href="https://opendatacommons.org/licenses/odbl/"
                        target="_blank"
                        rel="license noopener noreferrer"
                      >
                        ODbL
                      </a>
                    </p>
                  ) : null}

                  <div className="ch-circuit-card-body">
                    <div>
                      <h2 className="text-h3 text-foreground font-semibold leading-snug">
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
                      <p className="text-muted-foreground flex items-center gap-1.5 text-sm">
                        {circuit.flag ? (
                          <span aria-hidden="true">{circuit.flag}</span>
                        ) : (
                          <MapPin
                            aria-hidden="true"
                            className="size-3.5 shrink-0"
                          />
                        )}
                        <span className="min-w-0 break-words">
                          {circuit.place}
                        </span>
                      </p>
                    </div>

                    {nextRace ? (
                      <div className="ch-circuit-next-race">
                        <CalendarDays
                          aria-hidden="true"
                          className="text-brand-text mt-0.5 size-4 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-foreground font-semibold">
                            {nextRace.dates}
                          </p>
                          <p className="text-muted-foreground truncate text-sm">
                            {nextRace.title}
                          </p>
                        </div>
                      </div>
                    ) : null}

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                      {circuit.grandstands ? (
                        <Link
                          href={circuit.grandstands.path}
                          className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center text-sm underline underline-offset-4"
                        >
                          {circuit.grandstands.count} Formula 1{" "}
                          {grandstandComparedPhrase(circuit.grandstands.count)}
                        </Link>
                      ) : (
                        <span className="text-muted-foreground text-sm">
                          {circuit.series.map(item => item.name).join(" · ")}
                        </span>
                      )}

                      {circuit.hubPath ? (
                        <Link
                          href={circuit.hubPath}
                          aria-label={`Open ${circuit.name} circuit guide`}
                          className="text-brand-text inline-flex min-h-11 items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline"
                        >
                          Guide
                          <ArrowRight
                            aria-hidden="true"
                            className="size-3.5 shrink-0"
                          />
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      ) : hasClientFilter && onSelectRegion && onSearchChange ? (
        <div className="ch-surface-card items-start">
          <p className="text-foreground font-semibold">
            No circuits match your current filter.
          </p>
          <p className="text-muted-foreground text-sm">
            Try clearing the search term or switching back to all regions.
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectRegion(null)
              onSearchChange("")
            }}
            className="ch-btn-secondary"
          >
            Show all circuits
          </button>
        </div>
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
