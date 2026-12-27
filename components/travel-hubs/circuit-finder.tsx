"use client"

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent
} from "react"
import { LayoutGrid, List, Search } from "lucide-react"
import { CircuitCard } from "@/components/travel-hubs/circuit-card"
import { TravelMapSprite } from "@/components/travel/locator-thumb"
import { CircuitTable } from "@/components/travel-hubs/circuit-table"
import { PinMaps } from "@/components/travel-hubs/pin-map"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger
} from "@/components/ui/sheet"
import type { TravelHubCircuitRecord } from "@/lib/travel-hub-circuits"
import { TRAVEL_HUB_REGIONS } from "@/lib/region-for-country"
import { TRAVEL_HUB_SERIES } from "@/lib/travel-hub-series"
import type { TravelHubSlug } from "@/lib/travel-hubs"
import { europePinsOverlapOnWorld } from "@/lib/travel-hub-maps"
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

type FilterDraft = {
  series: string
  region: string
  notesOnly: boolean
  query: string
  view: View
}

const CHIP_CLASS =
  "text-small ring-border focus-visible:ring-foreground shrink-0 rounded-full px-3 py-1 font-medium ring-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
const CHIP_ON = "bg-foreground text-background ring-foreground"

/**
 * The phone filters, in a bottom sheet. Choices are held here and take effect
 * on Apply; Close, Escape and a tap outside leave the page as it was.
 */
function FilterSheetBody({
  circuits,
  initial,
  onApply,
  onClose
}: {
  circuits: readonly TravelHubCircuitRecord[]
  initial: FilterDraft
  onApply: (draft: FilterDraft) => void
  onClose: () => void
}) {
  const [draft, setDraft] = useState(initial)
  const update = (change: Partial<FilterDraft>) =>
    setDraft(current => ({ ...current, ...change }))
  const matches = filterCircuits(circuits, {
    ...draft,
    query: draft.query.trim().toLowerCase()
  }).length
  const active =
    draft.series !== "all" ||
    draft.region !== "all" ||
    draft.notesOnly ||
    draft.query.trim().length > 0

  return (
    <>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="sr-only" htmlFor="sheet-region-filter">
            {TRAVEL_HUB_UI.allRegions}
          </label>
          <select
            id="sheet-region-filter"
            value={draft.region}
            onChange={event => update({ region: event.target.value })}
            className="border-input bg-background text-small focus-visible:ring-foreground h-11 rounded-md border px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          >
            <option value="all">{TRAVEL_HUB_UI.allRegions}</option>
            {TRAVEL_HUB_REGIONS.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <label className="text-small inline-flex h-11 shrink-0 items-center gap-2 font-medium">
            <input
              type="checkbox"
              className="accent-brand-text size-4"
              checked={draft.notesOnly}
              onChange={event => update({ notesOnly: event.target.checked })}
            />
            {TRAVEL_HUB_UI.withTravelNotes}
          </label>
        </div>
        <div
          className="flex min-w-0 flex-wrap gap-2"
          role="group"
          aria-label={TRAVEL_HUB_UI.allSeries}
        >
          <button
            type="button"
            aria-pressed={draft.series === "all"}
            onClick={() => update({ series: "all" })}
            className={cn(CHIP_CLASS, draft.series === "all" && CHIP_ON)}
          >
            {TRAVEL_HUB_UI.allSeries}
          </button>
          {TRAVEL_HUB_SERIES.map(item => (
            <button
              key={item.slug}
              type="button"
              aria-pressed={draft.series === item.slug}
              onClick={() =>
                update({
                  series: draft.series === item.slug ? "all" : item.slug
                })
              }
              className={cn(CHIP_CLASS, draft.series === item.slug && CHIP_ON)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="border-border bg-card inline-flex rounded-md border">
          <ViewButtons view={draft.view} onView={view => update({ view })} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <p
            role="status"
            aria-live="polite"
            className="text-small font-medium"
          >
            {TRAVEL_HUB_UI.showingCount(matches, circuits.length)}
          </p>
          {active ? (
            <button
              type="button"
              onClick={() =>
                update({
                  series: "all",
                  region: "all",
                  notesOnly: false,
                  query: ""
                })
              }
              className="text-small focus-visible:ring-foreground font-medium underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            >
              {TRAVEL_HUB_UI.clearFilters}
            </button>
          ) : null}
        </div>
      </div>
      <div className="border-border flex gap-3 border-t p-4">
        <button
          type="button"
          onClick={onClose}
          className="text-small border-input bg-background focus-visible:ring-foreground h-11 flex-1 rounded-md border font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        >
          {TRAVEL_HUB_UI.close}
        </button>
        <button
          type="button"
          onClick={() => onApply(draft)}
          className="bg-foreground text-small text-background focus-visible:ring-foreground h-11 flex-1 rounded-md font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        >
          {TRAVEL_HUB_UI.applyFilters}
        </button>
      </div>
    </>
  )
}

function ViewButtons({
  view,
  onView
}: {
  view: View
  onView: (view: View) => void
}) {
  return (
    <>
      <button
        type="button"
        aria-pressed={view === "cards"}
        onClick={() => onView("cards")}
        className={cn(
          "text-small focus-visible:ring-foreground inline-flex h-11 items-center gap-1.5 px-3 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 lg:h-9",
          view === "cards" && "bg-muted"
        )}
      >
        <LayoutGrid className="size-4" aria-hidden="true" />
        Cards
      </button>
      <button
        type="button"
        aria-pressed={view === "table"}
        onClick={() => onView("table")}
        className={cn(
          "text-small focus-visible:ring-foreground inline-flex h-11 items-center gap-1.5 px-3 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 lg:h-9",
          view === "table" && "bg-muted"
        )}
      >
        <List className="size-4" aria-hidden="true" />
        Table
      </button>
    </>
  )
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
  const [mapScope, setMapScope] = useState<"world" | "europe">("world")
  const [mapScopeLocked, setMapScopeLocked] = useState(false)
  const [mapOpen, setMapOpen] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const toolbarRef = useRef<HTMLDivElement>(null)
  const stackRef = useRef<HTMLDivElement>(null)
  const pendingReveal = useRef<string | null>(null)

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

  const filterCount =
    (series !== "all" ? 1 : 0) +
    (region !== "all" ? 1 : 0) +
    (notesOnly ? 1 : 0)
  const filtersActive = filterCount > 0 || normalisedQuery.length > 0
  const cardLimit = showAll || filtersActive ? circuits.length : INITIAL_CARDS

  function clearFilters() {
    setSeries("all")
    setRegion("all")
    setNotesOnly(false)
    setQuery("")
    setShowAll(false)
  }

  function revealCircuit(slug: string) {
    pendingReveal.current = slug
    setView("cards")
    setSeries("all")
    setRegion("all")
    setNotesOnly(false)
    setQuery("")
    setShowAll(true)
    setHighlight(slug)
    setPickerOpen(false)
    if (typeof window !== "undefined") {
      const next = `#${slug}`
      if (window.location.hash !== next) {
        window.history.replaceState(window.history.state, "", next)
      }
    }
  }

  useLayoutEffect(() => {
    const slug = pendingReveal.current
    if (!slug) return
    const card = document.getElementById(slug)
    if (!card || card.hidden) return
    pendingReveal.current = null
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    card.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start"
    })
    const link = card.querySelector("h3 a") as HTMLAnchorElement | null
    link?.focus({ preventScroll: true })
    const details = card.querySelector("details")
    if (details) details.open = true
  }, [showAll, highlight, view, series, region, notesOnly, query])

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

  // The sheet belongs to the phone layout only.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)")
    const close = () => {
      if (desktop.matches) setFiltersOpen(false)
    }
    desktop.addEventListener("change", close)
    return () => desktop.removeEventListener("change", close)
  }, [])

  useEffect(() => {
    if (mapScopeLocked) return
    if (region === "Europe") setMapScope("europe")
    if (region !== "Europe" && region !== "all") setMapScope("world")
  }, [region, mapScopeLocked])

  useEffect(() => {
    if (mapScopeLocked) return
    if (region !== "all" && region !== "Europe") return
    const visible = circuits.filter(circuit => visibleSet.has(circuit.slug))
    if (europePinsOverlapOnWorld(visible)) setMapScope("europe")
  }, [circuits, mapScopeLocked, region, visibleSet])

  useEffect(() => {
    const slim = toolbarRef.current
    const stack = stackRef.current
    if (!slim) return
    const apply = () => {
      const desktop = window.matchMedia("(min-width: 1024px)").matches
      const el = desktop && stack ? stack : slim
      const height = Math.ceil(el.getBoundingClientRect().height)
      document.documentElement.style.setProperty(
        "--finder-toolbar-height",
        `${height}px`
      )
    }
    const observer = new ResizeObserver(apply)
    observer.observe(slim)
    if (stack) observer.observe(stack)
    window.addEventListener("resize", apply)
    apply()
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", apply)
      document.documentElement.style.removeProperty("--finder-toolbar-height")
    }
  }, [])

  return (
    <section className="space-y-5">
      <TravelMapSprite />
      <div
        id="by-series"
        ref={stackRef}
        className="bg-card/95 -mx-gutter border-border px-gutter top-[var(--site-header-height)] z-20 border-y backdrop-blur max-lg:contents lg:sticky"
      >
        <div
          ref={toolbarRef}
          className="bg-card/95 max-lg:-mx-gutter max-lg:border-border max-lg:px-gutter sticky top-[var(--site-header-height)] z-20 border-y py-2 backdrop-blur lg:static lg:flex lg:flex-nowrap lg:items-center lg:gap-3 lg:border-0 lg:bg-transparent lg:px-0 lg:py-2 lg:backdrop-blur-none"
        >
          <div className="flex items-center gap-2 lg:w-48 lg:shrink-0">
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
                    <li className="text-muted-foreground text-small px-3 py-2">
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
            <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  className="text-small border-input bg-background inline-flex h-11 shrink-0 items-center rounded-md border px-3 font-medium lg:hidden"
                >
                  {TRAVEL_HUB_UI.filtersButton(filterCount)}
                </button>
              </SheetTrigger>
              <SheetContent
                side="bottom"
                className="flex max-h-[85dvh] flex-col gap-3 rounded-t-xl p-0 lg:hidden"
              >
                <div className="px-4 pr-12 pt-4">
                  <SheetTitle>{TRAVEL_HUB_UI.filtersTitle}</SheetTitle>
                  <SheetDescription>
                    {TRAVEL_HUB_UI.filtersHint}
                  </SheetDescription>
                </div>
                <FilterSheetBody
                  circuits={circuits}
                  initial={{ series, region, notesOnly, query, view }}
                  onApply={draft => {
                    setSeries(draft.series)
                    setRegion(draft.region)
                    setNotesOnly(draft.notesOnly)
                    setView(draft.view)
                    if (draft.query !== query) {
                      setQuery(draft.query)
                      setShowAll(false)
                    }
                    setFiltersOpen(false)
                  }}
                  onClose={() => setFiltersOpen(false)}
                />
              </SheetContent>
            </Sheet>
          </div>
          <div
            id="circuit-filters"
            className="space-y-3 pb-3 max-lg:hidden lg:flex lg:min-w-0 lg:flex-1 lg:flex-wrap lg:items-center lg:gap-2 lg:space-y-0 lg:pb-0"
          >
            <div className="flex flex-col gap-3 lg:shrink-0 lg:flex-row lg:items-center lg:gap-2">
              <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap">
                <label className="sr-only" htmlFor="region-filter">
                  {TRAVEL_HUB_UI.allRegions}
                </label>
                <select
                  id="region-filter"
                  value={region}
                  onChange={event => setRegion(event.target.value)}
                  className="border-input bg-background text-small focus-visible:ring-foreground h-11 rounded-md border px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 lg:h-9"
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
                    className="accent-brand-text size-4"
                    checked={notesOnly}
                    onChange={event => setNotesOnly(event.target.checked)}
                  />
                  {TRAVEL_HUB_UI.withTravelNotes}
                </label>
                <div className="border-border bg-card ml-auto flex rounded-md border lg:ml-0">
                  <ViewButtons view={view} onView={setView} />
                </div>
              </div>
            </div>
            <div className="hidden lg:block lg:shrink-0">
              <label className="sr-only" htmlFor="series-filter">
                {TRAVEL_HUB_UI.allSeries}
              </label>
              <select
                id="series-filter"
                value={series}
                onChange={event => setSeries(event.target.value)}
                className="border-input bg-background text-small focus-visible:ring-foreground h-9 rounded-md border px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              >
                <option value="all">{TRAVEL_HUB_UI.allSeries}</option>
                {TRAVEL_HUB_SERIES.map(item => (
                  <option key={item.slug} value={item.slug}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
              <p
                role="status"
                aria-live="polite"
                className="text-small font-medium"
              >
                {TRAVEL_HUB_UI.showingCount(filtered.length, circuits.length)}
                {notesReady < circuits.length
                  ? ` · ${TRAVEL_HUB_UI.notesCount(notesReady, circuits.length)}`
                  : null}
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
        </div>
      </div>

      <div className="space-y-6">
        <div className="lg:hidden">
          <button
            type="button"
            className="text-small border-border bg-card inline-flex h-11 items-center rounded-md border px-3 font-medium"
            aria-expanded={mapOpen}
            onClick={() => setMapOpen(open => !open)}
          >
            {mapOpen ? "Hide map" : "Show map"}
          </button>
        </div>
        <div className={cn("min-w-0", !mapOpen && "max-lg:hidden")}>
          <PinMaps
            circuits={circuits}
            visible={visibleSet}
            region={region}
            mapScope={mapScope}
            onMapScope={scope => {
              setMapScopeLocked(true)
              setMapScope(scope)
            }}
            onSelectCircuit={revealCircuit}
            onSelectRegion={item => {
              setRegion(item)
              if (item === "Europe") setMapScope("europe")
              if (item !== "Europe" && item !== "all") setMapScope("world")
            }}
          />
        </div>
        <div className="min-w-0 space-y-4">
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
      </div>
    </section>
  )
}
