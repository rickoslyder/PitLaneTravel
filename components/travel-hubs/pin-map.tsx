"use client"

import type { TravelHubCircuitRecord } from "@/lib/travel-hub-circuits"
import { TRAVEL_HUB_REGIONS } from "@/lib/region-for-country"
import {
  EUROPE_MAP,
  WORLD_MAP,
  pinsForCircuits,
  separatePins,
  type TravelHubMapOutline
} from "@/lib/travel-hub-maps"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"
import { cn } from "@/lib/utils"

function PinMapSvg({
  map,
  circuits,
  visible,
  label,
  onSelectCircuit
}: {
  map: TravelHubMapOutline
  circuits: readonly TravelHubCircuitRecord[]
  visible: ReadonlySet<string>
  label: string
  onSelectCircuit?: (slug: string) => void
}) {
  const rawPins = pinsForCircuits(
    map,
    circuits.map(circuit => ({
      slug: circuit.slug,
      latitude: circuit.latitude,
      longitude: circuit.longitude
    }))
  )
  // The world map is too tight for repulsion: a 16-unit nudge walks whole
  // clusters into a false lattice. Keep geographic positions there.
  const pins =
    map === WORLD_MAP ? rawPins : separatePins(rawPins, 16, { maxOffset: 10 })
  const bySlug = new Map(circuits.map(circuit => [circuit.slug, circuit]))

  return (
    <svg
      viewBox={`0 0 ${map.w} ${map.h}`}
      className="h-auto w-full"
      role="group"
      aria-label={label}
    >
      <style>
        {`
          .travel-hub-pin { r: 8; }
          @media (max-width: 1023px) {
            .travel-hub-pin { r: 22; }
          }
        `}
      </style>
      <rect width={map.w} height={map.h} className="fill-muted" />
      <path
        d={map.d}
        className="fill-copper-100 stroke-border"
        strokeWidth="0.7"
      />
      {pins.map(pin => {
        const circuit = bySlug.get(pin.slug)
        if (!circuit) return null
        const isVisible = visible.has(circuit.slug)
        const status = circuit.hasNotes
          ? "travel notes ready"
          : "travel notes to come"
        return (
          <a
            key={circuit.slug}
            href={`#${circuit.slug}`}
            aria-label={`${circuit.name}, ${circuit.where}: ${status}`}
            tabIndex={isVisible ? 0 : -1}
            onClick={event => {
              if (!onSelectCircuit) return
              event.preventDefault()
              onSelectCircuit(circuit.slug)
            }}
            className={cn(
              "focus-visible:[&>circle]:stroke-foreground outline-none focus-visible:[&>circle]:stroke-2",
              !isVisible && "opacity-25"
            )}
          >
            <title>{circuit.name}</title>
            {circuit.hasNotes ? (
              <circle
                cx={pin.x}
                cy={pin.y}
                r="8"
                className="travel-hub-pin fill-brand-text"
              />
            ) : (
              <circle
                cx={pin.x}
                cy={pin.y}
                r="8"
                className="travel-hub-pin fill-card stroke-brand-text"
                strokeWidth="2.5"
              />
            )}
          </a>
        )
      })}
    </svg>
  )
}

export function PinMaps({
  circuits,
  visible,
  region,
  onSelectCircuit,
  onSelectRegion,
  mapScope,
  onMapScope
}: {
  circuits: readonly TravelHubCircuitRecord[]
  visible: ReadonlySet<string>
  region: string
  onSelectCircuit?: (slug: string) => void
  onSelectRegion?: (region: string) => void
  mapScope: "world" | "europe"
  onMapScope: (scope: "world" | "europe") => void
}) {
  const map = mapScope === "europe" ? EUROPE_MAP : WORLD_MAP
  const label =
    mapScope === "europe"
      ? "Europe map of race circuits"
      : "World map of race circuits"

  return (
    <div className="grid gap-4 lg:grid-cols-[2.4fr_1fr]">
      <div className="border-border bg-card min-w-0 overflow-hidden rounded-lg border p-2 sm:p-3">
        <div
          className="mb-2 flex flex-wrap gap-2"
          role="group"
          aria-label="Map extent"
        >
          <button
            type="button"
            aria-pressed={mapScope === "world"}
            onClick={() => onMapScope("world")}
            className={cn(
              "text-small ring-border rounded-full px-3 py-1 font-medium ring-1",
              mapScope === "world" &&
                "bg-foreground text-background ring-foreground"
            )}
          >
            World
          </button>
          <button
            type="button"
            aria-pressed={mapScope === "europe"}
            onClick={() => onMapScope("europe")}
            className={cn(
              "text-small ring-border rounded-full px-3 py-1 font-medium ring-1",
              mapScope === "europe" &&
                "bg-foreground text-background ring-foreground"
            )}
          >
            Europe
          </button>
        </div>
        <PinMapSvg
          map={map}
          circuits={circuits}
          visible={visible}
          label={label}
          onSelectCircuit={onSelectCircuit}
        />
        <p className="text-muted-foreground text-small mt-2 leading-5">
          {TRAVEL_HUB_UI.locatorCaption}{" "}
          <a
            href={TRAVEL_HUB_UI.mapCreditHref}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            {TRAVEL_HUB_UI.mapCredit}
          </a>
          {" · "}
          {TRAVEL_HUB_UI.solidPin}
          {" · "}
          {TRAVEL_HUB_UI.ringPin}
        </p>
      </div>
      <div>
        <p className="text-small font-semibold">{TRAVEL_HUB_UI.jumpToRegion}</p>
        <ul className="mt-2 space-y-1.5">
          {TRAVEL_HUB_REGIONS.map(item => {
            const inRegion = circuits.filter(circuit => circuit.region === item)
            const withNotes = inRegion.filter(circuit => circuit.hasNotes)
            const total = inRegion.length
            const ready = withNotes.length
            const width = total === 0 ? 0 : Math.round((ready / total) * 100)
            return (
              <li key={item}>
                <button
                  type="button"
                  aria-pressed={region === item}
                  onClick={() =>
                    onSelectRegion?.(region === item ? "all" : item)
                  }
                  className={cn(
                    "border-border bg-background hover:border-foreground w-full rounded-md border px-3 py-2 text-left",
                    region === item && "border-foreground bg-card"
                  )}
                >
                  <span className="text-small flex items-baseline justify-between">
                    <span className="font-semibold">{item}</span>
                    <span className="text-muted-foreground">
                      {TRAVEL_HUB_UI.notesCount(ready, total)}
                    </span>
                  </span>
                  <span
                    className="bg-secondary mt-1.5 block h-1.5 overflow-hidden rounded-full"
                    aria-hidden="true"
                  >
                    <span
                      className="bg-brand-text block h-full rounded-full"
                      style={{ width: `${width}%` }}
                    />
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
