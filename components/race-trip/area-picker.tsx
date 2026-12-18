"use client"

import { useMemo, useState } from "react"
import { Eye, Hourglass, Tag } from "lucide-react"
import { notAnnouncedYet } from "@/lib/dated-check"
import { cn } from "@/lib/utils"
import { AvailabilityChip, type Availability } from "./availability-chip"
import "@/styles/race-trip.css"

export interface PickerPosition {
  id: string
  label: string
  note?: string | null
}

export interface PickerArea {
  id: string
  name: string
  positionId: string
  availability: Availability
  availabilityNote?: string | null
  facts: readonly string[]
  includes?: string | null
  /** The venue's own words on the view. */
  viewText?: string | null
  /** 1 to 5, only from a published source. */
  viewRating?: number | null
  /** 1 (lowest) to 4, only from a published price list. */
  priceTier?: number | null
  priceText?: string | null
}

/**
 * Where the schematic oval draws each named position. The drawing is not to
 * scale and does not claim a track's shape; it only shows which part of an
 * oval a name such as "Turn 3" means. Cars run anti-clockwise.
 */
const OVAL_SPOTS: Record<string, { x: number; y: number; short: string }> = {
  frontstretch: { x: 200, y: 196, short: "Front" },
  "turn-1": { x: 330, y: 168, short: "T1" },
  "turn-2": { x: 330, y: 72, short: "T2" },
  backstretch: { x: 200, y: 44, short: "Back" },
  "turn-3": { x: 70, y: 72, short: "T3" },
  "turn-4": { x: 70, y: 168, short: "T4" }
}

function summary(areas: readonly PickerArea[]): string {
  const count = `${areas.length} area${areas.length === 1 ? "" : "s"}`
  if (areas.length === 0) return "Nothing listed"
  const sold = areas.filter(a => a.availability === "sold_out").length
  const open = areas.filter(
    a => a.availability === "on_sale" || a.availability === "limited"
  ).length
  if (open === 0 && sold === areas.length) return `${count} · all sold out`
  return open === areas.length
    ? `${count} · on sale`
    : `${count} · ${open} open`
}

function RatingDots({ value, label }: { value: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={label}>
      <Eye aria-hidden="true" className="size-4" />
      <span aria-hidden="true">
        {"●".repeat(value) + "○".repeat(5 - value)}
      </span>
    </span>
  )
}

/**
 * Pick a part of the track, see what is on offer there. Each area carries the
 * venue's own facts and words on the view. A view rating or a price tier shows
 * only where a published source gives one; otherwise the card says so.
 */
export function AreaPicker({
  positions,
  areas,
  showOval,
  checkedOn,
  kindLabel
}: {
  positions: readonly PickerPosition[]
  areas: readonly PickerArea[]
  /** Draw the schematic oval. Off for road and street venues. */
  showOval: boolean
  checkedOn: string
  /** What the areas are, for the prompt: "camping area". */
  kindLabel: string
}) {
  const [selected, setSelected] = useState<string | null>(null)
  const shown = useMemo(
    () =>
      areas.filter(area => selected === null || area.positionId === selected),
    [areas, selected]
  )
  const placed = positions.filter(position => position.id in OVAL_SPOTS)
  // A rating or price row is only drawn when some area has a published value.
  // Otherwise one line says so, instead of the same sentence on every card.
  const anyRated = areas.some(area => area.viewRating)
  const anyPriced = areas.some(area => area.priceText || area.priceTier)

  return (
    <div className="min-w-0 space-y-5" data-area-picker="">
      <div className="rt-split">
        <div className="min-w-0 space-y-3 lg:sticky lg:top-24 lg:self-start">
          {showOval ? (
            <figure className="bg-card min-w-0 space-y-2 rounded-lg border p-3">
              <svg
                viewBox="0 0 400 240"
                role="img"
                aria-label="Schematic oval with the track positions Front, Turn 1, Turn 2, Back, Turn 3 and Turn 4. Not to scale."
                className="rt-oval block h-auto w-full"
              >
                <rect
                  x="30"
                  y="28"
                  width="340"
                  height="184"
                  rx="92"
                  fill="none"
                  stroke="hsl(var(--border))"
                  strokeWidth="26"
                />
                <rect
                  x="30"
                  y="28"
                  width="340"
                  height="184"
                  rx="92"
                  fill="none"
                  stroke="hsl(var(--muted-foreground))"
                  strokeWidth="1.5"
                  strokeDasharray="6 8"
                />
                <text x="200" y="120" textAnchor="middle" fontSize="13">
                  Cars run anti-clockwise
                </text>
                <text
                  x="200"
                  y="138"
                  textAnchor="middle"
                  fontSize="11"
                  opacity="0.7"
                >
                  Schematic, not to scale
                </text>
                {placed.map(position => {
                  const spot = OVAL_SPOTS[position.id]
                  const on = selected === position.id
                  const count = areas.filter(
                    a => a.positionId === position.id
                  ).length
                  return (
                    <g
                      key={position.id}
                      data-position={position.id}
                      data-on={on ? "" : undefined}
                      role="button"
                      tabIndex={0}
                      aria-pressed={on}
                      aria-label={`${position.label}: ${count} ${kindLabel}${count === 1 ? "" : "s"}`}
                      onClick={() => setSelected(on ? null : position.id)}
                      onKeyDown={event => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault()
                          setSelected(on ? null : position.id)
                        }
                      }}
                    >
                      <circle
                        className="rt-hot"
                        cx={spot.x}
                        cy={spot.y}
                        r="22"
                      />
                      <text
                        x={spot.x}
                        y={spot.y + 4}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="700"
                      >
                        {spot.short}
                      </text>
                    </g>
                  )
                })}
              </svg>
              <figcaption className="text-muted-foreground text-sm">
                Tap a position to filter. The drawing shows only which part of
                an oval each name means.
              </figcaption>
            </figure>
          ) : null}
          <p className="text-sm">
            <strong>Pick a position</strong> to show its {kindLabel}s. Tap again
            to show all.
          </p>
          <div
            role="group"
            aria-label="Track positions"
            className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2"
          >
            {positions.map(position => {
              const pressed = selected === position.id
              const inPosition = areas.filter(a => a.positionId === position.id)
              return (
                <button
                  key={position.id}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => setSelected(pressed ? null : position.id)}
                  className="rt-toggle bg-card flex min-h-11 min-w-0 flex-col items-start rounded-lg border p-2.5 text-left"
                >
                  <span className="font-semibold">{position.label}</span>
                  <span className="text-sm opacity-90">
                    {summary(inPosition)}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
        <div className="min-w-0 space-y-3">
          {!anyRated || !anyPriced ? (
            <p
              data-area-unpublished=""
              className="bg-muted flex items-start gap-2 rounded-lg border border-dashed p-3 text-sm"
            >
              <Hourglass
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <span>
                {(
                  [
                    !anyRated ? "View ratings" : null,
                    !anyPriced ? "prices and price tiers" : null
                  ].filter(Boolean) as string[]
                ).join(" and ")}
                : {notAnnouncedYet(checkedOn)}
              </span>
            </p>
          ) : null}
          <p aria-live="polite" className="text-muted-foreground text-sm">
            {selected === null
              ? `All ${areas.length} ${kindLabel}s`
              : `${shown.length} ${kindLabel}${shown.length === 1 ? "" : "s"} at ${positions.find(p => p.id === selected)?.label ?? "this position"}`}
          </p>
          {shown.length === 0 ? (
            <p className="bg-muted flex items-center gap-2 rounded-lg border border-dashed p-4 text-sm">
              <Hourglass aria-hidden="true" className="size-4 shrink-0" />
              Nothing is listed here. {notAnnouncedYet(checkedOn)}
            </p>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {shown.map(area => (
                <li
                  key={area.id}
                  data-area={area.id}
                  className={cn(
                    "bg-card flex min-w-0 flex-col gap-2.5 rounded-lg border p-4",
                    area.availability === "sold_out" && "opacity-80"
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="min-w-0 break-words font-semibold">
                      {area.name}
                    </h3>
                    <AvailabilityChip availability={area.availability} />
                  </div>
                  {area.availabilityNote ? (
                    <p className="text-sm font-medium">
                      {area.availabilityNote}
                    </p>
                  ) : null}
                  <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wide">
                    {positions.find(p => p.id === area.positionId)?.label}
                  </p>
                  {area.viewText ? (
                    <p className="rt-callout bg-muted rounded-r-lg p-2.5 text-sm">
                      <span className="font-semibold">
                        The venue on the view:{" "}
                      </span>
                      {area.viewText}
                    </p>
                  ) : null}
                  <ul className="flex flex-wrap gap-1.5 text-xs">
                    {area.facts.map(fact => (
                      <li
                        key={fact}
                        className="bg-muted min-w-0 break-words rounded-full px-2.5 py-1"
                      >
                        {fact}
                      </li>
                    ))}
                  </ul>
                  {area.includes ? (
                    <p className="text-sm">
                      <span className="font-semibold">Includes: </span>
                      {area.includes}
                    </p>
                  ) : null}
                  {anyRated || anyPriced ? (
                    <dl className="mt-auto space-y-1 border-t pt-2 text-sm">
                      {anyRated ? (
                        <div className="flex gap-2">
                          <dt className="text-muted-foreground w-24 shrink-0">
                            View rating
                          </dt>
                          <dd>
                            {area.viewRating ? (
                              <RatingDots
                                value={area.viewRating}
                                label={`${area.viewRating} out of 5`}
                              />
                            ) : (
                              notAnnouncedYet(checkedOn)
                            )}
                          </dd>
                        </div>
                      ) : null}
                      {anyPriced ? (
                        <div className="flex gap-2">
                          <dt className="text-muted-foreground flex w-24 shrink-0 items-center gap-1">
                            <Tag aria-hidden="true" className="size-3.5" />
                            Price
                          </dt>
                          <dd className="min-w-0 break-words">
                            {area.priceText
                              ? area.priceText
                              : notAnnouncedYet(checkedOn)}
                            {area.priceTier ? (
                              <span className="text-muted-foreground">
                                {" "}
                                · tier {area.priceTier} of 4
                              </span>
                            ) : null}
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
