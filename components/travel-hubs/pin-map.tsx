"use client"

import { useEffect, useRef, useState } from "react"
import type { TravelHubCircuitRecord } from "@/lib/travel-hub-circuits"
import { TRAVEL_HUB_REGIONS } from "@/lib/region-for-country"
import {
  EUROPE_MAP,
  WORLD_CLUSTER_PX,
  WORLD_MAP,
  clusterPins,
  pinsForCircuits,
  projectOnMap,
  type TravelHubMapOutline
} from "@/lib/travel-hub-maps"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"
import { cn } from "@/lib/utils"

/** Map width assumed until the page has measured it. */
const DEFAULT_MAP_PX = 800
/** World map sizes in CSS pixels. */
const PIN_PX = 7
const CLUSTER_PX = 11

function circuitLabel(circuit: TravelHubCircuitRecord): string {
  const status = circuit.hasNotes
    ? "travel notes ready"
    : "travel notes to come"
  return `${circuit.name}, ${circuit.where}: ${status}`
}

function PinMapSvg({
  map,
  circuits,
  visible,
  label,
  onSelectCircuit,
  openCluster,
  onToggleCluster
}: {
  map: TravelHubMapOutline
  circuits: readonly TravelHubCircuitRecord[]
  visible: ReadonlySet<string>
  label: string
  onSelectCircuit?: (slug: string) => void
  openCluster: string | null
  onToggleCluster: (cluster: OpenCluster, trigger: SVGGElement) => void
}) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [mapPx, setMapPx] = useState(DEFAULT_MAP_PX)
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const observer = new ResizeObserver(entries => {
      // A hidden map measures zero; keep the last real width.
      const width = entries[0]?.contentRect.width
      if (width) setMapPx(width)
    })
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])
  const rawPins = pinsForCircuits(
    map,
    circuits.map(circuit => ({
      slug: circuit.slug,
      latitude: circuit.latitude,
      longitude: circuit.longitude
    }))
  )
  // Both maps are too tight for repulsion: a 16-unit nudge walks whole
  // clusters into a false lattice. Pins that would collide share one counted
  // marker instead. On Europe this keeps coincident pins (Bugatti/Sarthe) and,
  // at narrow widths, the Imola/Mugello/Misano, UK and Spanish clusters
  // reachable instead of stacked.
  const isWorld = map === WORLD_MAP
  /** Map units per CSS pixel. */
  const unit = map.w / mapPx
  const clusters = clusterPins(rawPins, WORLD_CLUSTER_PX * unit)
  const pins = clusters.flatMap(cluster =>
    cluster.members.length === 1 ? cluster.members : []
  )
  const bySlug = new Map(circuits.map(circuit => [circuit.slug, circuit]))

  return (
    <svg
      ref={svgRef}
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
        const size = isWorld
          ? { r: PIN_PX * unit }
          : { r: 8, className: "travel-hub-pin" }
        return (
          <a
            key={circuit.slug}
            href={`#${circuit.slug}`}
            aria-label={circuitLabel(circuit)}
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
                r={size.r}
                className={cn(size.className, "fill-brand-text")}
              />
            ) : (
              <circle
                cx={pin.x}
                cy={pin.y}
                r={size.r}
                className={cn(size.className, "fill-card stroke-brand-text")}
                strokeWidth={isWorld ? 2 * unit : 2.5}
              />
            )}
            {isWorld ? (
              <circle
                cx={pin.x}
                cy={pin.y}
                r={(WORLD_CLUSTER_PX / 2) * unit}
                fill="transparent"
                stroke="none"
              />
            ) : null}
          </a>
        )
      })}
      {clusters
        .filter(cluster => cluster.members.length > 1)
        .map(cluster => {
          const slugs = cluster.members.map(member => member.slug)
          const key = slugs.join(" ")
          const names = slugs.map(slug => bySlug.get(slug)?.name ?? slug)
          const anyVisible = slugs.some(slug => visible.has(slug))
          const toggle = (trigger: SVGGElement) =>
            onToggleCluster({ key, slugs }, trigger)
          return (
            <g
              key={key}
              role="button"
              tabIndex={0}
              aria-expanded={openCluster === key}
              aria-label={`${names.length} circuits close together: ${names.join(", ")}`}
              data-pin-cluster={names.length}
              onClick={event => toggle(event.currentTarget)}
              onKeyDown={event => {
                if (event.key !== "Enter" && event.key !== " ") return
                event.preventDefault()
                toggle(event.currentTarget)
              }}
              className={cn(
                "focus-visible:[&>circle]:stroke-foreground cursor-pointer outline-none",
                !anyVisible && "opacity-25"
              )}
            >
              <title>{names.join(", ")}</title>
              <circle
                cx={cluster.x}
                cy={cluster.y}
                r={CLUSTER_PX * unit}
                className="fill-brand-text stroke-card"
                strokeWidth={1.5 * unit}
              />
              <text
                x={cluster.x}
                y={cluster.y}
                dy="0.35em"
                textAnchor="middle"
                fontSize={12 * unit}
                fontWeight={700}
                className="fill-background pointer-events-none"
              >
                {names.length}
              </text>
            </g>
          )
        })}
    </svg>
  )
}

type OpenCluster = { key: string; slugs: string[] }

/** The circuits behind one counted marker. */
function ClusterList({
  cluster,
  circuits,
  visible,
  onSelectCircuit,
  onShowEurope,
  onClose
}: {
  cluster: OpenCluster
  circuits: readonly TravelHubCircuitRecord[]
  visible: ReadonlySet<string>
  onSelectCircuit?: (slug: string) => void
  onShowEurope?: () => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.focus({ preventScroll: true })
    ref.current?.scrollIntoView({ block: "nearest" })
  }, [cluster.key])
  const members = circuits
    .filter(circuit => cluster.slugs.includes(circuit.slug))
    .sort((a, b) => Number(visible.has(b.slug)) - Number(visible.has(a.slug)))
  const allInEurope = members.every(
    circuit =>
      circuit.longitude != null &&
      circuit.latitude != null &&
      projectOnMap(EUROPE_MAP, circuit.longitude, circuit.latitude) != null
  )

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="group"
      aria-label={`${members.length} circuits close together`}
      data-pin-cluster-list=""
      onKeyDown={event => {
        if (event.key === "Escape") onClose()
      }}
      className="border-border bg-background mt-2 rounded-md border p-3 outline-none"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-small font-semibold">
          {TRAVEL_HUB_UI.clusterTitle(members.length)}
        </p>
        <div className="flex gap-3">
          {allInEurope && onShowEurope ? (
            <button
              type="button"
              onClick={onShowEurope}
              className="text-small font-medium underline underline-offset-2"
            >
              {TRAVEL_HUB_UI.showOnEuropeMap}
            </button>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            className="text-small -my-2 inline-flex min-h-11 min-w-11 items-center justify-center px-2 font-medium underline underline-offset-2"
          >
            {TRAVEL_HUB_UI.close}
          </button>
        </div>
      </div>
      <ul className="mt-2 grid max-h-64 gap-1 overflow-auto sm:grid-cols-2">
        {members.map(circuit => (
          <li key={circuit.slug}>
            <a
              href={`#${circuit.slug}`}
              onClick={event => {
                onClose()
                if (!onSelectCircuit) return
                event.preventDefault()
                onSelectCircuit(circuit.slug)
              }}
              className="text-small hover:bg-muted block rounded px-2 py-1.5"
            >
              <span className="block font-medium">{circuit.name}</span>
              <span className="text-muted-foreground">
                {circuit.where}
                {visible.has(circuit.slug)
                  ? null
                  : ` · ${TRAVEL_HUB_UI.outsideFilters}`}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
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
  const [openCluster, setOpenCluster] = useState<OpenCluster | null>(null)
  const clusterTrigger = useRef<SVGGElement | null>(null)
  const shownCluster = openCluster
  const closeCluster = () => {
    setOpenCluster(null)
    clusterTrigger.current?.focus({ preventScroll: true })
  }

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
          openCluster={shownCluster?.key ?? null}
          onToggleCluster={(cluster, trigger) => {
            clusterTrigger.current = trigger
            setOpenCluster(current =>
              current?.key === cluster.key ? null : cluster
            )
          }}
        />
        {shownCluster ? (
          <ClusterList
            cluster={shownCluster}
            circuits={circuits}
            visible={visible}
            onSelectCircuit={onSelectCircuit}
            onShowEurope={
              mapScope === "world"
                ? () => {
                    setOpenCluster(null)
                    onMapScope("europe")
                  }
                : undefined
            }
            onClose={closeCluster}
          />
        ) : null}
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
