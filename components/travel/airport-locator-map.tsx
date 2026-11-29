import {
  EUROPE_MAP,
  WORLD_MAP,
  projectOnMap,
  type TravelHubMapOutline
} from "@/lib/travel-hub-maps"
import { curatedAirportMeta } from "@/lib/airport-transfer"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"
import { formatTravelMapDistance } from "@/lib/brand-format"
import { cn } from "@/lib/utils"

export type LocatorAirportInput = {
  name: string
  code?: string | null
  label?: string | null
  distance?: string | null
  latitude?: number | null
  longitude?: number | null
}

type Plotted = {
  name: string
  code: string | null
  label: string | null
  distance: string | null
  x: number
  y: number
  kind: "circuit" | "airport"
}

function pickMap(
  longitude: number,
  latitude: number,
  airports: readonly LocatorAirportInput[]
): TravelHubMapOutline {
  const points = [
    { longitude, latitude },
    ...airports.filter(item => item.longitude != null && item.latitude != null)
  ]
  const allOnEurope = points.every(
    point => projectOnMap(EUROPE_MAP, point.longitude!, point.latitude!) != null
  )
  return allOnEurope ? EUROPE_MAP : WORLD_MAP
}

function crop(
  map: TravelHubMapOutline,
  points: { x: number; y: number }[]
): { x: number; y: number; w: number; h: number } {
  const xs = points.map(point => point.x)
  const ys = points.map(point => point.y)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const padX = Math.max(40, (maxX - minX) * 0.55, 80)
  const padY = Math.max(30, (maxY - minY) * 0.55, 60)
  const x = Math.max(0, minX - padX)
  const y = Math.max(0, minY - padY)
  const w = Math.min(map.w - x, maxX + padX - x)
  const h = Math.min(map.h - y, maxY + padY - y)
  const aspect = 16 / 10
  if (w / h > aspect) {
    const nextH = w / aspect
    const extra = (nextH - h) / 2
    return {
      x,
      y: Math.max(0, y - extra),
      w,
      h: Math.min(map.h, nextH)
    }
  }
  const nextW = h * aspect
  const extra = (nextW - w) / 2
  return {
    x: Math.max(0, x - extra),
    y,
    w: Math.min(map.w, nextW),
    h
  }
}

export function AirportLocatorMap({
  circuitName,
  latitude,
  longitude,
  airports,
  className
}: {
  circuitName: string
  latitude: number | null
  longitude: number | null
  airports: readonly LocatorAirportInput[]
  className?: string
}) {
  if (latitude == null || longitude == null) return null
  const map = pickMap(longitude, latitude, airports)
  const circuitPoint = projectOnMap(map, longitude, latitude)
  if (!circuitPoint) return null

  const plotted: Plotted[] = [
    {
      name: circuitName,
      code: null,
      label: "Circuit",
      distance: null,
      x: circuitPoint.x,
      y: circuitPoint.y,
      kind: "circuit"
    }
  ]
  for (const airport of airports) {
    const meta = curatedAirportMeta(circuitName, airport.code ?? null)
    const lat = airport.latitude ?? meta?.latitude ?? null
    const lon = airport.longitude ?? meta?.longitude ?? null
    if (lat == null || lon == null) continue
    const point = projectOnMap(map, lon, lat)
    if (!point) continue
    plotted.push({
      name: airport.name,
      code: airport.code ?? null,
      label: airport.label ?? null,
      distance: airport.distance ?? null,
      x: point.x,
      y: point.y,
      kind: "airport"
    })
  }
  if (plotted.length < 2) return null

  const view = crop(map, plotted)
  const landId =
    map === EUROPE_MAP
      ? "travel-europe-locator-land"
      : "travel-world-locator-land"

  return (
    <figure className={cn("min-w-0", className)}>
      <svg
        viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
        className="bg-muted h-auto w-full rounded-lg"
        role="img"
        aria-label={`Airports for ${circuitName}`}
      >
        <defs>
          <path id={landId} d={map.d} />
        </defs>
        <rect
          x={view.x}
          y={view.y}
          width={view.w}
          height={view.h}
          className="fill-muted"
        />
        <use
          href={`#${landId}`}
          className="fill-copper-100 stroke-border"
          strokeWidth="0.5"
        />
        {plotted
          .filter(point => point.kind === "airport")
          .map(point => (
            <line
              key={`line-${point.code ?? point.name}`}
              x1={circuitPoint.x}
              y1={circuitPoint.y}
              x2={point.x}
              y2={point.y}
              className="stroke-copper-700/70"
              strokeWidth={Math.max(0.7, view.w / 280)}
              strokeDasharray="3 3"
            />
          ))}
        {plotted.map(point => {
          const pinR =
            point.kind === "circuit"
              ? Math.max(3.2, view.w / 90)
              : Math.max(2.6, view.w / 110)
          const caption = [
            point.code ?? (point.kind === "circuit" ? point.name : null),
            point.distance ? formatTravelMapDistance(point.distance) : null
          ]
            .filter(Boolean)
            .join(" · ")
          return (
            <g key={`${point.kind}-${point.code ?? point.name}`}>
              <circle
                cx={point.x}
                cy={point.y}
                r={pinR}
                className={
                  point.kind === "circuit"
                    ? "fill-foreground"
                    : "fill-copper-700"
                }
              />
              <text
                x={point.x + pinR + 2}
                y={point.y - pinR}
                className="fill-foreground"
                fontSize={Math.max(8, view.w / 28)}
                fontWeight={600}
              >
                {caption}
              </text>
            </g>
          )
        })}
      </svg>
      <figcaption className="text-muted-foreground text-small mt-1.5 leading-5">
        {TRAVEL_HUB_UI.dashedLinesCaption}{" "}
        <a
          href={TRAVEL_HUB_UI.mapCreditHref}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          {TRAVEL_HUB_UI.mapCredit}
        </a>
      </figcaption>
    </figure>
  )
}
