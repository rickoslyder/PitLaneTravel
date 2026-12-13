"use client"

import { ChevronDown } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { GrandstandCard } from "@/components/grandstands/grandstand-card"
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

const COLUMNS = [
  "Name",
  "View",
  "Covered",
  "Big screen",
  "Price",
  "Best for"
] as const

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
  children
}: {
  circuitName: string
  circuitSlug?: string
  grandstands: PublicGrandstand[]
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

  const appliedFilterCount = [
    filters.cover,
    filters.price,
    filters.bestFor
  ].filter(value => value !== "").length

  function setFilter(key: keyof GrandstandFilters, value: string) {
    const next = { ...filters, [key]: value }
    onFiltersChange?.(next)
    if (controlledFilters === undefined) setUncontrolledFilters(next)
  }

  return (
    <section className="min-w-0 space-y-8" data-grandstand-comparison="">
      <div className="space-y-4">
        <button
          type="button"
          className="border-input bg-card text-foreground flex min-h-11 w-full items-center justify-between rounded-md border px-3 text-left font-medium sm:hidden"
          aria-expanded={filtersOpen}
          aria-controls="grandstand-filters"
          onClick={() => setFiltersOpen(open => !open)}
        >
          <span>
            Filter stands
            {appliedFilterCount > 0 ? ` · ${appliedFilterCount} applied` : null}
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
            "max-w-reading grid grid-cols-1 gap-3 sm:grid-cols-3",
            !filtersOpen && "max-sm:hidden"
          )}
        >
          <FilterSelect
            id="grandstand-filter-cover"
            label="Cover"
            value={filters.cover}
            options={coverOptions}
            onChange={value => setFilter("cover", value)}
          />
          <FilterSelect
            id="grandstand-filter-price"
            label="Price"
            value={filters.price}
            options={priceOptions}
            onChange={value => setFilter("price", value)}
          />
          <FilterSelect
            id="grandstand-filter-best-for"
            label="Best for"
            value={filters.bestFor}
            options={bestForOptions}
            onChange={value => setFilter("bestFor", value)}
          />
        </div>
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
                  {COLUMNS.map(column => (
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
                      colSpan={COLUMNS.length}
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
                          "border-b last:border-b-0 max-md:grid max-md:grid-cols-4 max-md:gap-x-2 max-md:gap-y-1 max-md:p-3",
                          active && "bg-muted"
                        )}
                      >
                        <th
                          role="rowheader"
                          scope="row"
                          className="text-left font-medium max-md:col-span-4 md:px-3 md:py-2"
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
                        <Cell label="View" className="md:whitespace-nowrap">
                          {cell(formatViewRating(grandstand.viewRating))}
                        </Cell>
                        <Cell label="Covered">
                          {ROOF_CELL_LABEL[roofStatus(grandstand)]}
                        </Cell>
                        <Cell label="Big screen">
                          {SCREEN_CELL_LABEL[screenStatus(grandstand)]}
                        </Cell>
                        <Cell label="Price" className="md:whitespace-nowrap">
                          {cell(formatPriceTier(grandstand.priceTier))}
                        </Cell>
                        {/* The note starts with "Best", so it needs no label. */}
                        <Cell
                          className={cn(
                            "max-md:col-span-4",
                            !bestFor && "max-md:hidden"
                          )}
                        >
                          {cell(bestFor)}
                        </Cell>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </GuideTableScroll>
        <GrandstandLegend />
      </div>
      {children}
      {visible.length > 0 ? (
        <div data-grandstand-sections="" className="max-w-reading space-y-6">
          <h2 className="text-h2 font-semibold">
            {GRANDSTAND_SECTIONS_HEADING}
          </h2>
          {visible.map(grandstand => (
            <GrandstandCardFrame key={grandstand.id} slug={grandstand.slug}>
              <GrandstandCard
                grandstand={grandstand}
                fanLines={
                  circuitSlug
                    ? fanLinesForStand(circuitSlug, slugify(grandstand.name))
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
      ) : null}
    </section>
  )
}
