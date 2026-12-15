"use client"

import Image from "next/image"
import Link from "next/link"
import {
  BookOpen,
  CalendarDays,
  ExternalLink,
  MapPin,
  Search
} from "lucide-react"
import { RacePhotoCredit } from "@/components/races/race-photo-credit"
import { SeriesBadge } from "@/components/series/series-badge"
import { SERIES_BY_SLUG } from "@/config/series"
import {
  circuitIndexHref,
  circuitIndexPendingGuidesCopy,
  circuitIndexView,
  type CircuitIndexEntry
} from "@/lib/circuit-index"
import type { CircuitIndexCard } from "@/lib/circuit-index-cards"
import { CIRCUIT_REGIONS, type CircuitRegionSlug } from "@/lib/circuit-regions"
import { grandstandComparedPhrase } from "@/lib/grandstand-copy"
import { TrackMapArt, TrackMapCredit } from "@/components/maps/track-map-figure"
import "@/styles/circuit-hub.css"

export type CircuitIndexSort = "name" | "next-race"

interface CircuitIndexListProps {
  entries: readonly CircuitIndexEntry[]
  seriesEntries: readonly CircuitIndexEntry[]
  series?: string
  /** Photograph, region and next race for each circuit, keyed by slug. */
  cards?: Readonly<Record<string, CircuitIndexCard>>
  query?: string
  region?: CircuitRegionSlug | null
  sort?: CircuitIndexSort
  /** Set once the page is interactive. Without them the controls are inert. */
  onQueryChange?: (value: string) => void
  onRegionChange?: (value: CircuitRegionSlug | null) => void
  onSortChange?: (value: CircuitIndexSort) => void
}

/** A card is at most about 395px wide on a desktop and the full row on a phone. */
const CARD_SIZES = "(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"

/** The first desktop row loads straight away. Every later card waits for the scroll. */
const EAGER_CARDS = 3

function fold(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
}

function CircuitCard({
  circuit,
  card,
  eager
}: {
  circuit: CircuitIndexEntry
  card: CircuitIndexCard | undefined
  /** In the first row, so its photograph is not lazy. */
  eager: boolean
}) {
  const photo = card?.photo
  const trackMap = card?.trackMap ?? null
  const next = card?.nextRace
  return (
    <li>
      <article
        className="ci-card"
        data-linked={circuit.hubPath ? "" : undefined}
        data-circuit-card={circuit.slug}
      >
        <div className="ci-photo">
          {photo ? (
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes={CARD_SIZES}
              loading={eager ? "eager" : "lazy"}
              decoding="async"
            />
          ) : trackMap ? (
            <div className="ci-track">
              <TrackMapArt
                src={trackMap.src}
                alt={`${circuit.name} track map`}
              />
              {card?.flag ? (
                <span className="ci-track-flag" aria-hidden="true">
                  {card.flag}
                </span>
              ) : null}
            </div>
          ) : (
            <div className="ci-photo-empty" aria-hidden="true">
              {card?.flag ? (
                <span data-flag="">{card.flag}</span>
              ) : (
                <MapPin className="size-8" />
              )}
              <span className="text-sm">{card?.country ?? circuit.place}</span>
            </div>
          )}
          {circuit.series.length + (card?.otherSeries.length ?? 0) > 0 ? (
            <ul className="ci-badges" aria-label="Series racing here">
              {circuit.series.map(item => (
                <li key={item.slug} className="flex">
                  <SeriesBadge
                    label={SERIES_BY_SLUG[item.slug]?.shortName ?? item.name}
                    accentColor={SERIES_BY_SLUG[item.slug]?.accentColor}
                    className="shadow-sm"
                  />
                </li>
              ))}
              {card?.otherSeries.map(name => (
                <li key={name} className="flex">
                  <SeriesBadge label={name} className="shadow-sm" />
                </li>
              ))}
            </ul>
          ) : null}
          {photo ? (
            <div className="ci-credit">
              <RacePhotoCredit credit={photo.credit} />
            </div>
          ) : trackMap ? (
            <div className="ci-credit" data-kind="track">
              <TrackMapCredit map={trackMap} />
            </div>
          ) : null}
        </div>
        <div className="ci-body">
          <p className="ci-place">
            {card?.flag ? (
              <span aria-hidden="true">{card.flag}</span>
            ) : (
              <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
            )}
            <span className="min-w-0 break-words">{circuit.place}</span>
          </p>
          <h2 className="ci-name">
            {circuit.hubPath ? (
              <Link href={circuit.hubPath}>{circuit.name}</Link>
            ) : (
              circuit.name
            )}
          </h2>
          <div
            className="ci-next"
            data-next-race=""
            data-state={next ? (next.live ? "live" : "upcoming") : "undated"}
          >
            <p className="ci-next-label">
              <CalendarDays aria-hidden="true" />
              {next?.live ? "On now" : "Next race"}
            </p>
            {next ? (
              <>
                <p className="ci-next-dates">{next.dates}</p>
                <p className="ci-next-race">
                  {next.external ? (
                    <a
                      href={next.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {next.title}
                    </a>
                  ) : (
                    <Link href={next.href}>{next.title}</Link>
                  )}
                  {next.seriesName ? (
                    <span className="ci-next-series">{next.seriesName}</span>
                  ) : null}
                </p>
              </>
            ) : (
              <>
                <p className="ci-next-dates" data-undated="">
                  Dates not announced yet
                </p>
                {card?.calendars.length ? (
                  <ul className="ci-next-calendars">
                    {card.calendars.map(link => (
                      <li key={link.href}>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {link.label}
                          <ExternalLink aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </>
            )}
          </div>
          {circuit.grandstands ? (
            <p className="ci-guide">
              <BookOpen aria-hidden="true" />
              <span className="min-w-0">
                <span className="text-muted-foreground">
                  Featured in our guide:{" "}
                </span>
                <Link href={circuit.grandstands.path}>
                  Best grandstands at {circuit.name}
                </Link>
                <span className="ci-guide-note text-muted-foreground">
                  {circuit.grandstands.count} Formula 1{" "}
                  {grandstandComparedPhrase(circuit.grandstands.count)}
                </span>
              </span>
            </p>
          ) : null}
        </div>
      </article>
    </li>
  )
}

export function CircuitIndexList({
  entries,
  seriesEntries,
  series,
  cards,
  query = "",
  region = null,
  sort = "name",
  onQueryChange,
  onRegionChange,
  onSortChange
}: CircuitIndexListProps) {
  const {
    filters,
    selected,
    entries: inSeries
  } = circuitIndexView(entries, series, seriesEntries)
  const pendingGuides = selected
    ? circuitIndexPendingGuidesCopy(selected)
    : null
  const options = [
    { slug: null, name: "All series" },
    ...filters.map(({ slug, name }) => ({ slug, name }))
  ]

  const regionCount = (slug: CircuitRegionSlug) =>
    inSeries.filter(entry => cards?.[entry.slug]?.region === slug).length
  const regions = CIRCUIT_REGIONS.filter(item => regionCount(item.slug) > 0)
  const needle = fold(query.trim())
  const circuits = inSeries
    .filter(entry => !region || cards?.[entry.slug]?.region === region)
    .filter(
      entry =>
        !needle ||
        fold(
          [
            entry.name,
            entry.place,
            cards?.[entry.slug]?.nextRace?.title ?? "",
            ...entry.series.map(item => item.name)
          ].join(" ")
        ).includes(needle)
    )
  if (sort === "next-race") {
    const start = (entry: CircuitIndexEntry) =>
      cards?.[entry.slug]?.nextRaceStart ?? "9999"
    circuits.sort(
      (a, b) => start(a).localeCompare(start(b)) || a.name.localeCompare(b.name)
    )
  }
  const filtered = Boolean(needle) || region !== null
  const interactive = Boolean(onQueryChange)

  return (
    <>
      <div className="ci-filters" data-circuit-filters="">
        {filters.length > 1 ? (
          <div className="ci-row">
            <span className="ci-row-label" id="circuit-filter-series">
              Series
            </span>
            <nav aria-label="Filter by series" className="min-w-0">
              <ul className="ci-chips">
                {options.map(option => (
                  <li key={option.slug ?? "all"}>
                    <Link
                      href={circuitIndexHref(option.slug)}
                      aria-current={
                        option.slug === (selected?.slug ?? null)
                          ? "page"
                          : undefined
                      }
                      className="ci-chip"
                    >
                      {option.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        ) : null}
        {cards && regions.length > 1 ? (
          <div className="ci-row">
            <span className="ci-row-label" id="circuit-filter-region">
              Region
            </span>
            <ul
              className="ci-chips"
              role="group"
              aria-labelledby="circuit-filter-region"
            >
              {[{ slug: null, name: "All regions" }, ...regions].map(item => (
                <li key={item.slug ?? "all"}>
                  <button
                    type="button"
                    className="ci-chip"
                    aria-pressed={item.slug === region}
                    disabled={!interactive}
                    onClick={() => onRegionChange?.(item.slug)}
                  >
                    {item.name}
                    <span className="ci-chip-count">
                      {item.slug ? regionCount(item.slug) : inSeries.length}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {cards ? (
          <div className="ci-search">
            <label htmlFor="circuit-search" className="sr-only">
              Search circuits by name, city or country
            </label>
            <Search aria-hidden="true" />
            <input
              id="circuit-search"
              type="search"
              inputMode="search"
              autoComplete="off"
              placeholder="Search by circuit, city or country"
              value={query}
              readOnly={!interactive}
              onChange={event => onQueryChange?.(event.target.value)}
            />
          </div>
        ) : null}
      </div>

      {cards && inSeries.length > 0 ? (
        <div className="ci-meta">
          <p className="text-muted-foreground text-sm" aria-live="polite">
            {filtered
              ? `Showing ${circuits.length} of ${inSeries.length} ${inSeries.length === 1 ? "circuit" : "circuits"}`
              : `${inSeries.length} ${inSeries.length === 1 ? "circuit" : "circuits"}${selected ? ` with ${selected.name} races` : ""}`}
          </p>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Sort by</span>
            <select
              className="ci-sort"
              value={sort}
              disabled={!interactive}
              onChange={event =>
                onSortChange?.(event.target.value as CircuitIndexSort)
              }
            >
              <option value="name">Name, A to Z</option>
              <option value="next-race">Next race date</option>
            </select>
          </label>
        </div>
      ) : (
        <div className="pt-4" />
      )}

      {circuits.length > 0 ? (
        <ul className="ci-grid">
          {circuits.map((circuit, index) => (
            <CircuitCard
              key={circuit.slug}
              circuit={circuit}
              card={cards?.[circuit.slug]}
              eager={index < EAGER_CARDS}
            />
          ))}
        </ul>
      ) : filtered ? (
        <div className="ci-empty">
          <p className="font-semibold">No circuits match that search.</p>
          <p className="text-muted-foreground mt-1">
            Try a country or city, or clear the filters.
          </p>
          <button
            type="button"
            className="ch-action mt-4"
            onClick={() => {
              onQueryChange?.("")
              onRegionChange?.(null)
            }}
          >
            Clear search and region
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
