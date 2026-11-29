"use client"

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react"
import { LayoutGrid, List, Search } from "lucide-react"
import { CircuitCard } from "@/components/travel-hubs/circuit-card"
import { CircuitTable } from "@/components/travel-hubs/circuit-table"
import { PinMaps } from "@/components/travel-hubs/pin-map"
import type { TravelHubCircuitRecord } from "@/lib/travel-hub-circuits"
import { TRAVEL_HUB_REGIONS } from "@/lib/region-for-country"
import { TRAVEL_HUB_SERIES } from "@/lib/travel-hub-series"
import type { TravelHubSlug } from "@/lib/travel-hubs"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"
import { cn } from "@/lib/utils"

const INITIAL_CARDS = 12

const SERIES_HASH: Record<string, string> = {
  "formula-1": "f1",
  motogp: "motogp",
  wec: "wec",
  "formula-e": "formula-e",
  indycar: "indycar"
}

type View = "cards" | "table"

function matchesQuery(circuit: TravelHubCircuitRecord, query: string): boolean {
  if (!query) return true
  const haystack =
    `${circuit.name} ${circuit.where} ${circuit.seriesLabel}`.toLowerCase()
  return haystack.includes(query)
}

function filterCircuits(
  circuits: readonly TravelHubCircuitRecord[],
  state: {
    series: string
    region: string
    notesOnly: boolean
    query: string
  }
): TravelHubCircuitRecord[] {
  return circuits.filter(circuit => {
    if (
      state.series !== "all" &&
      !circuit.series.some(item => item.slug === state.series)
    ) {
      return false
    }
    if (state.region !== "all" && circuit.region !== state.region) {
      return false
    }
    if (state.notesOnly && !circuit.hasNotes) return false
    if (!matchesQuery(circuit, state.query)) return false
    return true
  })
}

export function CircuitFinder({
  kind,
  circuits
}: {
  kind: TravelHubSlug
  circuits: TravelHubCircuitRecord[]
}) {
  const [series, setSeries] = useState("all")
  const [region, setRegion] = useState("all")
  const [notesOnly, setNotesOnly] = useState(false)
  const [query, setQuery] = useState("")
  const [view, setView] = useState<View>("cards")
  const [showAll, setShowAll] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [highlight, setHighlight] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const normalisedQuery = query.trim().toLowerCase()
  const filtered = useMemo(
    () =>
      filterCircuits(circuits, {
        series,
        region,
        notesOnly,
        query: normalisedQuery
      }),
    [circuits, series, region, notesOnly, normalisedQuery]
  )
  const visibleSet = useMemo(
    () => new Set(filtered.map(circuit => circuit.slug)),
    [filtered]
  )
  const pickerOptions = useMemo(() => {
    if (!normalisedQuery) return circuits
    return circuits.filter(circuit => matchesQuery(circuit, normalisedQuery))
  }, [circuits, normalisedQuery])

  const filtersActive =
    series !== "all" ||
    region !== "all" ||
    notesOnly ||
    normalisedQuery.length > 0
  const cardLimit = showAll || filtersActive ? circuits.length : INITIAL_CARDS

  function clearFilters() {
    setSeries("all")
    setRegion("all")
    setNotesOnly(false)
    setQuery("")
    setShowAll(false)
  }

  function revealCircuit(slug: string) {
    setShowAll(true)
    setHighlight(slug)
    const card = document.getElementById(slug)
    if (card) {
      card.hidden = false
      card.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start"
      })
      const link = card.querySelector("h3 a") as HTMLAnchorElement | null
      link?.focus()
      const details = card.querySelector("details")
      if (details) details.open = true
    }
  }

  useEffect(() => {
    function applyHash(hash: string) {
      const id = hash.replace(/^#/, "")
      if (!id) return
      const seriesSlug = SERIES_HASH[id]
      if (seriesSlug) {
        setSeries(seriesSlug)
        setShowAll(true)
        return
      }
      if (circuits.some(circuit => circuit.slug === id)) {
        setView("cards")
        revealCircuit(id)
      }
    }
    applyHash(window.location.hash)
    const onHash = () => applyHash(window.location.hash)
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [circuits])

  function onPickerKey(event: KeyboardEvent<HTMLInputElement>) {
    if (!pickerOpen && ["ArrowDown", "ArrowUp"].includes(event.key)) {
      setPickerOpen(true)
    }
    if (event.key === "ArrowDown") {
      event.preventDefault()
      setActiveIndex(index =>
        Math.min(index + 1, Math.max(pickerOptions.length - 1, 0))
      )
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setActiveIndex(index => Math.max(index - 1, 0))
    } else if (event.key === "Enter") {
      const option = pickerOptions[activeIndex]
      if (option) {
        event.preventDefault()
        setQuery("")
        setPickerOpen(false)
        revealCircuit(option.slug)
      }
    } else if (event.key === "Escape") {
      setPickerOpen(false)
    }
  }

  const activeOption = pickerOptions[activeIndex]
  const hiddenSlugs = new Set(
    circuits
      .filter(circuit => !visibleSet.has(circuit.slug))
      .map(circuit => circuit.slug)
  )
  const notesReady = circuits.filter(circuit => circuit.hasNotes).length

  return (
    <section className="space-y-5">
      <div
        id="by-series"
        className="bg-card/95 -mx-gutter border-border px-gutter sticky top-[var(--site-header-height)] z-20 space-y-3 border-y py-3 backdrop-blur"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id="circuit-picker"
              type="text"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={pickerOpen}
              aria-controls="picker-list"
              aria-activedescendant={
                pickerOpen && activeOption
                  ? `opt-${activeOption.slug}`
                  : undefined
              }
              placeholder={TRAVEL_HUB_UI.findCircuit}
              value={query}
              onChange={event => {
                setQuery(event.target.value)
                setPickerOpen(true)
                setActiveIndex(0)
              }}
              onFocus={() => setPickerOpen(true)}
              onBlur={() => {
                window.setTimeout(() => setPickerOpen(false), 120)
              }}
              onKeyDown={onPickerKey}
              className="border-input bg-background text-small focus-visible:ring-foreground h-11 w-full rounded-md border py-2 pl-9 pr-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            />
            {pickerOpen ? (
              <ul
                id="picker-list"
                ref={listRef}
                role="listbox"
                aria-label="Circuits"
                className="border-border bg-card absolute inset-x-0 top-12 z-40 max-h-80 overflow-auto rounded-md border py-1 shadow-lg"
              >
                {pickerOptions.length === 0 ? (
                  <li
                    className="text-muted-foreground text-small px-3 py-2"
                    aria-disabled="true"
                  >
                    {TRAVEL_HUB_UI.noPickerMatches(query.trim())}
                  </li>
                ) : (
                  pickerOptions.map((circuit, index) => (
                    <li
                      key={circuit.slug}
                      id={`opt-${circuit.slug}`}
                      role="option"
                      aria-selected={index === activeIndex}
                      className={cn(
                        "text-small flex cursor-pointer items-center justify-between gap-3 px-3 py-2",
                        index === activeIndex && "bg-copper-100"
                      )}
                      onMouseDown={event => {
                        event.preventDefault()
                        setQuery("")
                        setPickerOpen(false)
                        revealCircuit(circuit.slug)
                      }}
                    >
                      <span>
                        <span className="block font-medium">
                          {circuit.name}
                        </span>
                        <span className="text-muted-foreground">
                          {circuit.where}
                        </span>
                      </span>
                      <span className="text-muted-foreground shrink-0">
                        {circuit.seriesLabel}
                      </span>
                    </li>
                  ))
                )}
              </ul>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="region-filter">
              {TRAVEL_HUB_UI.allRegions}
            </label>
            <select
              id="region-filter"
              value={region}
              onChange={event => setRegion(event.target.value)}
              className="border-input bg-background text-small focus-visible:ring-foreground h-11 rounded-md border px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            >
              <option value="all">{TRAVEL_HUB_UI.allRegions}</option>
              {TRAVEL_HUB_REGIONS.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <label className="text-small inline-flex shrink-0 items-center gap-2 font-medium">
              <input
                type="checkbox"
                className="size-4 accent-[#8B5A2E]"
                checked={notesOnly}
                onChange={event => setNotesOnly(event.target.checked)}
              />
              {TRAVEL_HUB_UI.withTravelNotes}
            </label>
            <div className="border-border bg-card ml-auto flex rounded-md border">
              <button
                type="button"
                aria-pressed={view === "cards"}
                onClick={() => setView("cards")}
                className={cn(
                  "text-small focus-visible:ring-foreground inline-flex h-11 items-center gap-1.5 px-3 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                  view === "cards" && "bg-muted"
                )}
              >
                <LayoutGrid className="size-4" aria-hidden="true" />
                Cards
              </button>
              <button
                type="button"
                aria-pressed={view === "table"}
                onClick={() => setView("table")}
                className={cn(
                  "text-small focus-visible:ring-foreground inline-flex h-11 items-center gap-1.5 px-3 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                  view === "table" && "bg-muted"
                )}
              >
                <List className="size-4" aria-hidden="true" />
                Table
              </button>
            </div>
          </div>
        </div>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label={TRAVEL_HUB_UI.allSeries}
        >
          <button
            type="button"
            id="all-series"
            aria-pressed={series === "all"}
            onClick={() => setSeries("all")}
            className={cn(
              "text-small ring-border focus-visible:ring-foreground rounded-full px-3 py-1 font-medium ring-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
              series === "all" &&
                "bg-foreground text-background ring-foreground"
            )}
          >
            {TRAVEL_HUB_UI.allSeries}
          </button>
          {TRAVEL_HUB_SERIES.map(item => (
            <button
              key={item.slug}
              type="button"
              id={item.id}
              aria-pressed={series === item.slug}
              onClick={() =>
                setSeries(current =>
                  current === item.slug ? "all" : item.slug
                )
              }
              className={cn(
                "text-small ring-border focus-visible:ring-foreground rounded-full px-3 py-1 font-medium ring-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                series === item.slug &&
                  "bg-foreground text-background ring-foreground"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <p
            role="status"
            aria-live="polite"
            className="text-small font-medium"
          >
            {TRAVEL_HUB_UI.showingCount(filtered.length, circuits.length)}
            {" · "}
            {TRAVEL_HUB_UI.notesCount(notesReady, circuits.length)}
          </p>
          {filtersActive ? (
            <button
              type="button"
              onClick={clearFilters}
              className="text-small focus-visible:ring-foreground font-medium underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            >
              {TRAVEL_HUB_UI.clearFilters}
            </button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,22rem)]">
        <div className="min-w-0 space-y-4">
          <div
            className="flex flex-wrap gap-2"
            aria-label={TRAVEL_HUB_UI.jumpToRegion}
          >
            <span className="text-small text-muted-foreground self-center">
              {TRAVEL_HUB_UI.jumpToRegion}
            </span>
            {TRAVEL_HUB_REGIONS.map(item => (
              <button
                key={item}
                type="button"
                aria-pressed={region === item}
                onClick={() =>
                  setRegion(current => (current === item ? "all" : item))
                }
                className={cn(
                  "text-small ring-border focus-visible:ring-foreground rounded-full px-3 py-1 font-medium ring-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
                  region === item &&
                    "bg-foreground text-background ring-foreground"
                )}
              >
                {item}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="border-muted-foreground/30 rounded-lg border border-dashed px-4 py-6 text-center">
              <p className="font-medium">{TRAVEL_HUB_UI.noFilterMatches}</p>
              <button
                type="button"
                onClick={clearFilters}
                className="text-small mt-2 font-medium underline underline-offset-2"
              >
                {TRAVEL_HUB_UI.clearFilters}
              </button>
            </div>
          ) : null}

          <div
            className={cn(
              "grid gap-4 sm:grid-cols-2 xl:grid-cols-3",
              view === "table" && "hidden"
            )}
          >
            {circuits.map((circuit, index) => {
              const isFilteredOut = !visibleSet.has(circuit.slug)
              const isCollapsed =
                !filtersActive && !showAll && index >= cardLimit
              return (
                <CircuitCard
                  key={circuit.slug}
                  circuit={circuit}
                  kind={kind}
                  hidden={isFilteredOut || isCollapsed}
                  highlighted={highlight === circuit.slug}
                />
              )
            })}
          </div>
          {view === "cards" &&
          !filtersActive &&
          !showAll &&
          circuits.length > INITIAL_CARDS ? (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="bg-foreground text-small text-background focus-visible:ring-foreground rounded-full px-4 py-2 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              >
                {TRAVEL_HUB_UI.showAll(circuits.length)}
              </button>
            </div>
          ) : null}

          <CircuitTable
            kind={kind}
            circuits={circuits}
            hiddenSlugs={hiddenSlugs}
            hidden={view !== "table"}
          />
        </div>
        <div className="min-w-0 lg:sticky lg:top-[calc(var(--site-header-height)+var(--finder-toolbar-height)+0.5rem)] lg:self-start">
          <PinMaps circuits={circuits} visible={visibleSet} region={region} />
        </div>
      </div>
    </section>
  )
}
