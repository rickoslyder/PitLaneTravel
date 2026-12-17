"use client"

import { useState, type ReactNode } from "react"
import { Check, ChevronDown, Hourglass } from "lucide-react"
import { StatusChip } from "@/components/races/ticket-status-chip"
import type {
  IndyCarCurrency,
  IndyCarSeating,
  IndyCarStandRow,
  IndyCarZone
} from "@/content/indycar-venues/types"
import type { InlineMap } from "@/data/indycar-venue-maps"
import { MoreDisclosure } from "@/components/races/guide/more-disclosure"
import { cn } from "@/lib/utils"
import { indyCarBlankPrice, indyCarPrice } from "./indycar-format"
import { IndyCarInlineMap, IndyCarMapCredit } from "./indycar-map"
import "@/styles/indycar-venue.css"

/** "7 stands · from US$123", or "2 stands · all sold out". */
export function indyCarZoneSummary(
  stands: readonly IndyCarStandRow[],
  currency: IndyCarCurrency
): string {
  const count = `${stands.length} stand${stands.length === 1 ? "" : "s"}`
  if (stands.length === 0) return count
  const lows = stands
    .filter(stand => stand.status === "on_sale")
    .flatMap(stand => stand.prices[0]?.low ?? [])
  if (lows.length > 0) {
    return `${count} · from ${indyCarPrice(Math.min(...lows), currency)}`
  }
  return stands.every(stand => stand.status === "sold_out")
    ? `${count} · all sold out`
    : `${count} · no price yet`
}

/** Zone buttons in view before "Show all N zones". */
const VISIBLE_ZONES = 4

const NUMBER =
  "bg-brand text-brand-foreground inline-flex size-6 shrink-0 items-center justify-center rounded-full text-sm font-bold"

function StandTable({
  stands,
  zones,
  selected,
  caption,
  currency
}: {
  stands: readonly IndyCarStandRow[]
  zones: readonly IndyCarZone[]
  selected: string | null
  caption: string
  currency: IndyCarCurrency
}) {
  const firstWindow = stands.find(stand => stand.prices.length > 0)?.prices[0]
  const priceHeading = firstWindow ? `Price, ${firstWindow.label}` : "Price"
  const head = "px-3 py-2 text-left text-xs font-semibold uppercase"
  const cell = "px-3 py-2 align-top"
  return (
    <div className="bg-card min-w-0 overflow-hidden rounded-lg border">
      <table role="table" className="indycar-rt w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead role="rowgroup" className="bg-muted text-muted-foreground">
          <tr role="row">
            {["Stand", "Where", priceHeading, "Cover and seats", "Status"].map(
              heading => (
                <th
                  role="columnheader"
                  key={heading}
                  scope="col"
                  className={head}
                >
                  {heading}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {stands.map(stand => {
            const index = zones.findIndex(zone => zone.id === stand.zoneId)
            const [first, ...later] = stand.prices
            return (
              <tr
                role="row"
                key={stand.name}
                data-stand-zone={stand.zoneId ?? "unmapped"}
                data-position={stand.positionConfidence}
                hidden={selected !== null && stand.zoneId !== selected}
                className="border-t"
              >
                <th
                  role="rowheader"
                  scope="row"
                  className={cn(cell, "text-left font-semibold")}
                >
                  {stand.name}
                </th>
                <td role="cell" data-l="Where" className={cell}>
                  {index >= 0 ? (
                    <span className="inline-flex items-center gap-1.5">
                      <span aria-hidden="true" className={NUMBER}>
                        {index + 1}
                      </span>
                      {zones[index].label}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5">
                      <Hourglass
                        aria-hidden="true"
                        className="size-4 shrink-0"
                      />
                      Position not mapped yet
                    </span>
                  )}
                </td>
                <td
                  role="cell"
                  data-l={priceHeading}
                  className={cn(cell, "tabular-nums")}
                >
                  {first ? (
                    <>
                      <span className="font-semibold">{first.text}</span>
                      {later.map(price => (
                        <span
                          key={price.label}
                          className="text-muted-foreground block"
                        >
                          {price.label}: {price.text}
                        </span>
                      ))}
                    </>
                  ) : (
                    <span className="text-muted-foreground">
                      {stand.status === "sold_out"
                        ? "Not on sale"
                        : indyCarBlankPrice(null)}
                    </span>
                  )}
                </td>
                <td role="cell" data-l="Cover and seats" className={cell}>
                  {stand.cover ?? "Not listed yet"}
                </td>
                <td role="cell" data-l="Status" className={cell}>
                  <StatusChip
                    status={stand.status}
                    label={stand.status === "on_sale" ? "On sale" : "Sold out"}
                  />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <span className="sr-only">Prices are in {currency}.</span>
    </div>
  )
}

/**
 * Where to sit: our zone drawing, one toggle per zone, and the stand table the
 * toggles filter. A stand with no known position stays in the table, never on
 * the map.
 */
export function IndyCarSeatingPicker({
  slug,
  seating,
  maps,
  art,
  currency,
  tableTitle,
  checkedOn
}: {
  slug: string
  seating: IndyCarSeating
  maps: { desktop: InlineMap; mobile: InlineMap } | null
  /** Shown where the venue has no zone map. */
  art: ReactNode
  currency: IndyCarCurrency
  tableTitle: string
  checkedOn: string | null
}) {
  const [selected, setSelected] = useState<string | null>(null)
  // The stand table starts closed; choosing a zone opens it.
  const [tableOpen, setTableOpen] = useState(false)
  const byZone = seating.pick === "zone"
  const shown = seating.stands.filter(
    stand => selected === null || stand.zoneId === selected
  ).length

  const renderZone = (zone: IndyCarZone, index: number) => {
    const pressed = selected === zone.id
    return (
      <button
        key={zone.id}
        type="button"
        aria-pressed={pressed}
        onClick={() => {
          setSelected(pressed ? null : zone.id)
          if (!pressed) setTableOpen(true)
        }}
        className="indycar-toggle bg-card flex min-h-11 min-w-0 items-start gap-2.5 rounded-lg border p-2.5 text-left"
      >
        <span aria-hidden="true" className={NUMBER}>
          {index + 1}
        </span>
        <span className="min-w-0 break-words">
          <span className="block font-semibold">{zone.label}</span>
          <span className="block text-sm opacity-90">
            {byZone
              ? indyCarZoneSummary(
                  seating.stands.filter(stand => stand.zoneId === zone.id),
                  currency
                )
              : zone.note}
          </span>
        </span>
      </button>
    )
  }

  return (
    <div className="min-w-0 space-y-4" data-indycar-seating="">
      <div className="indycar-picker">
        <figure className="bg-card min-w-0 space-y-2 self-start rounded-lg border p-3">
          {maps ? (
            <>
              <IndyCarInlineMap
                map={maps.desktop}
                id={`${slug}-zones-desktop`}
                activeZone={selected}
                className="hidden md:block"
              />
              <IndyCarInlineMap
                map={maps.mobile}
                id={`${slug}-zones-mobile`}
                activeZone={selected}
                className="md:hidden"
              />
              <figcaption>
                <IndyCarMapCredit note={seating.mapNote} />
              </figcaption>
            </>
          ) : (
            art
          )}
        </figure>
        <div className="min-w-0 space-y-3">
          <p className="text-sm">
            <strong>{byZone ? "Pick a zone" : "Pick a view"}</strong>{" "}
            {byZone
              ? "to filter the stands. Tap again to show all."
              : maps
                ? "to highlight it on the map. Tap again to clear."
                : "to mark your choice. Tap again to clear."}
          </p>
          <div
            role="group"
            aria-label={byZone ? "Grandstand zones" : "Views"}
            className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2"
          >
            {seating.zones
              .slice(0, VISIBLE_ZONES)
              .map((zone, index) => renderZone(zone, index))}
          </div>
          {seating.zones.length > VISIBLE_ZONES ? (
            <MoreDisclosure
              label={byZone ? "zones" : "views"}
              count={seating.zones.length}
              name="zones"
            >
              <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
                {seating.zones
                  .slice(VISIBLE_ZONES)
                  .map((zone, index) =>
                    renderZone(zone, index + VISIBLE_ZONES)
                  )}
              </div>
            </MoreDisclosure>
          ) : null}
          {seating.callout ? (
            <p className="indycar-callout bg-muted rounded-r-lg p-3 text-sm">
              {seating.callout}
            </p>
          ) : null}
        </div>
      </div>
      {seating.stands.length > 0 ? (
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">
              {tableTitle}{" "}
              <span
                aria-live="polite"
                className="text-muted-foreground text-sm font-normal"
              >
                {selected === null
                  ? "All stands"
                  : `${shown} stand${shown === 1 ? "" : "s"} in this zone`}
              </span>
            </h3>
            {checkedOn ? (
              <p className="text-muted-foreground inline-flex items-center gap-1.5 text-sm">
                <Check aria-hidden="true" className="size-4" />
                Checked {checkedOn}
              </p>
            ) : null}
          </div>
          <details
            className="rg-more"
            data-more="stand-table"
            open={tableOpen}
            onToggle={event => setTableOpen(event.currentTarget.open)}
          >
            <summary>
              <span>
                Show all {seating.stands.length} stands, with prices and cover
              </span>
              <ChevronDown aria-hidden="true" />
            </summary>
            <div>
              <StandTable
                stands={seating.stands}
                zones={seating.zones}
                selected={selected}
                currency={currency}
                caption={`${tableTitle}: zone, price, cover and sale status`}
              />
            </div>
          </details>
        </div>
      ) : null}
    </div>
  )
}
