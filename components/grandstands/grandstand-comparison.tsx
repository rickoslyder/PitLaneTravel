"use client"

import { ChevronDown } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { GrandstandCard } from "@/components/grandstands/grandstand-card"
import type { GrandstandPhoto } from "@/lib/grandstand-media"
import { grandstandDiagram } from "@/data/grandstand-diagrams"
import { GrandstandLegend } from "@/components/grandstands/grandstand-legend"
import { fanLinesForStand } from "@/content/grandstand-fan-notes"
import {
  focusGrandstand,
  GrandstandCardFrame,
  useSeatingSync
} from "@/components/maps/seating-sync"
import type { PublicGrandstand } from "@/content/grandstand-card-overrides"
import { grandstandAnchorId } from "@/data/circuit-seating-maps/match"
import { seatViewForStand } from "@/data/seat-views"
import {
  bestForFilterOptions,
  comparisonCountLabel,
  coverFilterOptions,
  EMPTY_GRANDSTAND_FILTERS,
  filterGrandstands,
  priceFilterOptions,
  type GrandstandFilters
} from "@/lib/grandstand-comparison"
import {
  formatBestFor,
  formatPriceTier,
  formatViewRating,
  GRANDSTAND_SECTIONS_HEADING
} from "@/lib/grandstand-copy"
import {
  ROOF_CELL_LABEL,
  SCREEN_CELL_LABEL,
  roofStatus,
  screenStatus
} from "@/lib/grandstand-flags"
import { slugify } from "@/lib/series"
import { cn } from "@/lib/utils"
import { GuideTableScroll } from "@/components/guides/guide-table-scroll"

function cell(value: string): string {
  return value || "—"
}

const MOBILE_ROW_GRID: Record<2 | 3 | 4, string> = {
  2: "max-md:grid-cols-2",
  3: "max-md:grid-cols-3",
  4: "max-md:grid-cols-4"
}

const MOBILE_ROW_SPAN: Record<2 | 3 | 4, string> = {
  2: "max-md:col-span-2",
  3: "max-md:col-span-3",
  4: "max-md:col-span-4"
}

const FILTER_GRID_COLS: Record<1 | 2 | 3, string> = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3"
}

/**
 * One cell of the comparison. Below `md` each row is a stacked block, so the
 * cell carries its own visible label; the column header names it otherwise.
 */
function Cell({
  label,
  className,
  children
}: {
  label?: string
  className?: string
  children: ReactNode
}) {
  return (
    <td role="cell" className={cn("md:px-3 md:py-2", className)}>
      {label ? (
        <span
          aria-hidden="true"
          className="text-muted-foreground block md:hidden"
        >
          {label}
        </span>
      ) : null}
      {children}
    </td>
  )
}

function FilterSelect({
  id,
  label,
  value,
  options,
  onChange
}: {
  id: string
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="text-muted-foreground text-small font-medium"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={event => onChange(event.target.value)}
        className="border-input bg-card text-foreground text-body mt-1 h-11 w-full rounded-md border px-3"
      >
        {options.map(option => (
          <option key={option.value || "any"} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}

export function GrandstandComparison({
  circuitName,
  circuitSlug,
  grandstands,
  filters: controlledFilters,
  onFiltersChange,
  standPhotos,
  children
}: {
  circuitName: string
  circuitSlug?: string
  grandstands: PublicGrandstand[]
  /** Licensed photographs of single stands, by stand slug. */
  standPhotos?: Record<string, GrandstandPhoto>
  filters?: GrandstandFilters
  onFiltersChange?: (filters: GrandstandFilters) => void
  /** Shown between the comparison and the stand sections. */
  children?: ReactNode
}) {
  const sync = useSeatingSync()
  const [uncontrolledFilters, setUncontrolledFilters] =
    useState<GrandstandFilters>(EMPTY_GRANDSTAND_FILTERS)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const filters = controlledFilters ?? uncontrolledFilters
  const visible = useMemo(
    () => filterGrandstands(grandstands, filters),
    [grandstands, filters]
  )
  const coverOptions = useMemo(
    () => coverFilterOptions(grandstands),
    [grandstands]
  )
  const priceOptions = useMemo(
    () => priceFilterOptions(grandstands),
    [grandstands]
  )
  const bestForOptions = useMemo(
    () => bestForFilterOptions(grandstands),
    [grandstands]
  )
  const hasView = useMemo(
    () => grandstands.some(stand => formatViewRating(stand.viewRating) !== ""),
    [grandstands]
  )
  const hasPrice = useMemo(
    () => grandstands.some(stand => formatPriceTier(stand.priceTier) !== ""),
    [grandstands]
  )
  const hasBestFor = useMemo(
    () => grandstands.some(stand => formatBestFor(stand.bestFor) !== ""),
    [grandstands]
  )
  const columns = useMemo(
    () => [
      "Name",
      ...(hasView ? ["View"] : []),
      "Covered",
      "Big screen",
      ...(hasPrice ? ["Price"] : []),
      ...(hasBestFor ? ["Best for"] : [])
    ],
    [hasView, hasPrice, hasBestFor]
  )
  const mobileFactColumns = (2 + (hasView ? 1 : 0) + (hasPrice ? 1 : 0)) as
    | 2
    | 3
    | 4

  const showCoverFilter = coverOptions.length > 1
  const showPriceFilter = hasPrice && priceOptions.length > 1
  const showBestForFilter = hasBestFor && bestForOptions.length > 1
  const visibleFilterCount = [
    showCoverFilter,
    showPriceFilter,
    showBestForFilter
  ].filter(Boolean).length

  const appliedFilterCount = [
    showCoverFilter ? filters.cover : "",
    showPriceFilter ? filters.price : "",
    showBestForFilter ? filters.bestFor : ""
  ].filter(value => value !== "").length

  function setFilter(key: keyof GrandstandFilters, value: string) {
    const next = { ...filters, [key]: value }
    onFiltersChange?.(next)
    if (controlledFilters === undefined) setUncontrolledFilters(next)
  }

  return (
    <section className="min-w-0 space-y-8" data-grandstand-comparison="">
      <div className="space-y-4">
        {visibleFilterCount > 0 ? (
          <>
            <button
              type="button"
              className="border-input bg-card text-foreground flex min-h-11 w-full items-center justify-between rounded-md border px-3 text-left font-medium sm:hidden"
              aria-expanded={filtersOpen}
              aria-controls="grandstand-filters"
              onClick={() => setFiltersOpen(open => !open)}
            >
              <span>
                Filter stands
                {appliedFilterCount > 0
                  ? ` · ${appliedFilterCount} applied`
                  : null}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "size-4 shrink-0 transition-transform",
                  filtersOpen && "rotate-180"
                )}
              />
            </button>
            <div
              id="grandstand-filters"
              className={cn(
                "max-w-reading grid grid-cols-1 gap-3",
                FILTER_GRID_COLS[visibleFilterCount as 1 | 2 | 3],
                !filtersOpen && "max-sm:hidden"
              )}
            >
              {showCoverFilter ? (
                <FilterSelect
                  id="grandstand-filter-cover"
                  label="Cover"
                  value={filters.cover}
                  options={coverOptions}
                  onChange={value => setFilter("cover", value)}
                />
              ) : null}
              {showPriceFilter ? (
                <FilterSelect
                  id="grandstand-filter-price"
                  label="Price"
                  value={filters.price}
                  options={priceOptions}
                  onChange={value => setFilter("price", value)}
                />
              ) : null}
              {showBestForFilter ? (
                <FilterSelect
                  id="grandstand-filter-best-for"
                  label="Best for"
                  value={filters.bestFor}
                  options={bestForOptions}
                  onChange={value => setFilter("bestFor", value)}
                />
              ) : null}
            </div>
          </>
        ) : null}
        <p
          aria-live="polite"
          aria-atomic="true"
          data-comparison-count=""
          className="text-muted-foreground text-small"
        >
          {comparisonCountLabel(visible.length, grandstands.length)}
        </p>
        <GuideTableScroll label={`Grandstands at ${circuitName}`}>
          <div className="bg-card rounded-lg border">
            {/* Explicit roles keep the table semantics when `md` styles are off. */}
            <table
              role="table"
              className="text-small w-full border-collapse text-left max-md:block"
            >
              <caption className="text-foreground text-h3 caption-top p-3 text-left font-semibold max-md:block">
                Grandstands at {circuitName}
              </caption>
              <thead role="rowgroup" className="max-md:sr-only">
                <tr role="row" className="border-y">
                  {columns.map(column => (
                    <th
                      key={column}
                      role="columnheader"
                      scope="col"
                      className="whitespace-nowrap px-3 py-2 font-medium"
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody role="rowgroup" className="max-md:block max-md:border-t">
                {visible.length === 0 ? (
                  <tr role="row" className="max-md:block">
                    <td
                      role="cell"
                      colSpan={columns.length}
                      className="text-muted-foreground px-3 py-4 max-md:block"
                    >
                      No grandstands match these filters.
                    </td>
                  </tr>
                ) : (
                  visible.map(grandstand => {
                    const active = sync?.activeSlug === grandstand.slug
                    const bestFor = formatBestFor(grandstand.bestFor)
                    return (
                      <tr
                        key={grandstand.id}
                        role="row"
                        data-active={active ? "true" : "false"}
                        className={cn(
                          "border-b last:border-b-0 max-md:grid max-md:gap-x-2 max-md:gap-y-1 max-md:p-3",
                          MOBILE_ROW_GRID[mobileFactColumns],
                          active && "bg-muted"
                        )}
                      >
                        <th
                          role="rowheader"
                          scope="row"
                          className={cn(
                            "text-left font-medium md:px-3 md:py-2",
                            MOBILE_ROW_SPAN[mobileFactColumns]
                          )}
                        >
                          <a
                            href={`#${grandstandAnchorId(grandstand.slug)}`}
                            className="text-foreground decoration-muted-foreground focus-visible:ring-brand inline-block py-px underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2"
                            onClick={event => {
                              sync?.selectSlug(grandstand.slug)
                              focusGrandstand(grandstand.slug)
                              event.preventDefault()
                            }}
                          >
                            {grandstand.name}
                          </a>
                        </th>
                        {hasView ? (
                          <Cell label="View" className="md:whitespace-nowrap">
                            {cell(formatViewRating(grandstand.viewRating))}
                          </Cell>
                        ) : null}
                        <Cell label="Covered">
                          {ROOF_CELL_LABEL[roofStatus(grandstand)]}
                        </Cell>
                        <Cell label="Big screen">
                          {SCREEN_CELL_LABEL[screenStatus(grandstand)]}
                        </Cell>
                        {hasPrice ? (
                          <Cell label="Price" className="md:whitespace-nowrap">
                            {cell(formatPriceTier(grandstand.priceTier))}
                          </Cell>
                        ) : null}
                        {hasBestFor ? (
                          /* The note starts with "Best", so it needs no label. */
                          <Cell
                            className={cn(
                              MOBILE_ROW_SPAN[mobileFactColumns],
                              !bestFor && "max-md:hidden"
                            )}
                          >
                            {cell(bestFor)}
                          </Cell>
                        ) : null}
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </GuideTableScroll>
        <GrandstandLegend showPrice={hasPrice} showView={hasView} />
      </div>
      {children}
      {visible.length > 0 ? (
        <div data-grandstand-sections="" className="space-y-6">
          <h2 className="text-h2 font-semibold">
            {GRANDSTAND_SECTIONS_HEADING}
          </h2>
          <div className="grid min-w-0 gap-6 lg:grid-cols-2 lg:items-start">
            {visible.map(grandstand => (
              <GrandstandCardFrame key={grandstand.id} slug={grandstand.slug}>
                <GrandstandCard
                  grandstand={grandstand}
                  photo={standPhotos?.[grandstand.slug] ?? null}
                  fanLines={
                    circuitSlug
                      ? fanLinesForStand(
                          circuitSlug,
                          grandstand.slug || slugify(grandstand.name)
                        )
                      : []
                  }
                  diagram={
                    circuitSlug
                      ? grandstandDiagram(circuitSlug, grandstand.slug)
                      : null
                  }
                  seatView={
                    circuitSlug
                      ? seatViewForStand(circuitSlug, grandstand.slug)
                      : null
                  }
                />
              </GrandstandCardFrame>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  )
}
