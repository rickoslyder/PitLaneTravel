import borderData from "@/data/travel-hub-maps/borders.json"
import cityData from "@/data/travel-hub-maps/cities.json"
import { airportCoordinates, curatedAirportMeta } from "@/lib/airport-transfer"
import { formatTravelMapDistance } from "@/lib/brand-format"
import { placeLocatorLabels } from "@/lib/locator-labels"
import {
  EUROPE_MAP,
  WORLD_MAP,
  projectOnMap,
  type TravelHubMapOutline
} from "@/lib/travel-hub-maps"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"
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

type City = { name: string; longitude: number; latitude: number }

const BORDER_RINGS = (borderData as { rings: [number, number][][] }).rings
const CITIES = cityData as City[]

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
  const padX = Math.max(55, (maxX - minX) * 0.7, 100)
  const padY = Math.max(45, (maxY - minY) * 0.7, 80)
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

function pathForRing(
  map: TravelHubMapOutline,
  ring: [number, number][],
  view: { x: number; y: number; w: number; h: number }
): string | null {
  const parts: string[] = []
  let drawing = false
  let anyInView = false
  for (const [longitude, latitude] of ring) {
    const point = projectOnMap(map, longitude, latitude)
    if (!point) {
      drawing = false
      continue
    }
    const inView =
      point.x >= view.x - view.w * 0.1 &&
      point.x <= view.x + view.w * 1.1 &&
      point.y >= view.y - view.h * 0.1 &&
      point.y <= view.y + view.h * 1.1
    if (inView) anyInView = true
    if (!drawing) {
      parts.push(`M${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
      drawing = true
    } else {
      parts.push(`L${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    }
  }
  if (!anyInView || parts.length < 2) return null
  return parts.join(" ")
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
    const coords = airportCoordinates(airport.code ?? null)
    const lat = airport.latitude ?? meta?.latitude ?? coords?.latitude ?? null
    const lon =
      airport.longitude ?? meta?.longitude ?? coords?.longitude ?? null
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

  const view = crop(map, plotted)
  const landId =
    map === EUROPE_MAP
      ? "travel-europe-locator-land"
      : "travel-world-locator-land"
  const fontSize = Math.max(7.5, Math.min(14, view.w / 28))
  const labels = placeLocatorLabels(
    plotted.map(point => ({
      x: point.x,
      y: point.y,
      text: [
        point.code ?? (point.kind === "circuit" ? point.name : null),
        point.distance ? formatTravelMapDistance(point.distance) : null
      ]
        .filter(Boolean)
        .join(" · ")
    })),
    {
      fontSize,
      pinR: Math.max(2.6, view.w / 100),
      view
    }
  )
  const borderPaths = BORDER_RINGS.map(ring =>
    pathForRing(map, ring, view)
  ).filter((path): path is string => path != null)
  const cities = CITIES.flatMap(city => {
    const point = projectOnMap(map, city.longitude, city.latitude)
    if (!point) return []
    if (
      point.x < view.x ||
      point.x > view.x + view.w ||
      point.y < view.y ||
      point.y > view.y + view.h
    ) {
      return []
    }
    const tooClose = plotted.some(
      pin => Math.hypot(pin.x - point.x, pin.y - point.y) < fontSize * 2.2
    )
    if (tooClose) return []
    return [{ ...city, ...point }]
  })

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
        <use href={`#${landId}`} className="fill-copper-100" />
        {borderPaths.map((d, index) => (
          <path
            key={`border-${index}`}
            d={d}
            className="stroke-copper-800/55 fill-none"
            strokeWidth={Math.max(0.45, view.w / 420)}
          />
        ))}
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
        {cities.map(city => (
          <g key={city.name}>
            <circle
              cx={city.x}
              cy={city.y}
              r={Math.max(1.1, view.w / 220)}
              className="fill-foreground/55"
            />
            <text
              x={city.x + 3}
              y={city.y - 2}
              className="fill-foreground/70"
              fontSize={Math.max(6.5, view.w / 36)}
            >
              {city.name}
            </text>
          </g>
        ))}
        {plotted.map((point, index) => {
          const pinR =
            point.kind === "circuit"
              ? Math.max(3.2, view.w / 90)
              : Math.max(2.6, view.w / 110)
          const label = labels[index]
          return (
            <g key={`${point.kind}-${point.code ?? point.name}`}>
              {label?.leader ? (
                <line
                  x1={label.leader.x1}
                  y1={label.leader.y1}
                  x2={label.leader.x2}
                  y2={label.leader.y2}
                  className="stroke-foreground/40"
                  strokeWidth={Math.max(0.4, view.w / 400)}
                />
              ) : null}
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
              {label ? (
                <text
                  x={label.x}
                  y={label.y}
                  textAnchor={label.anchor}
                  className="fill-foreground"
                  fontSize={fontSize}
                  fontWeight={600}
                >
                  {label.text}
                </text>
              ) : null}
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
