import borderData from "@/data/travel-hub-maps/borders.json"
import cityData from "@/data/travel-hub-maps/cities.json"
import { airportCoordinates } from "@/lib/airport-coordinates"
import { curatedAirportMeta } from "@/lib/airport-transfer"
import { formatTravelMapDistance } from "@/lib/brand-format"
import { cropLocatorView } from "@/lib/locator-crop"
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

  const farthestAirportKm = plotted.reduce<number | null>((farthest, point) => {
    if (point.kind !== "airport" || !point.distance) return farthest
    const match = point.distance.match(/(\d+(?:\.\d+)?)\s?(km|mi|miles?)\b/i)
    if (!match) return farthest
    let km = Number(match[1])
    if (!Number.isFinite(km) || km <= 0) return farthest
    if (/^mi/i.test(match[2])) km = km * 1.609344
    return farthest == null ? km : Math.max(farthest, km)
  }, null)
  const view = cropLocatorView(
    map,
    [
      { x: circuitPoint.x, y: circuitPoint.y, latitude },
      ...plotted
        .filter(point => point.kind === "airport")
        .map(point => ({ x: point.x, y: point.y }))
    ],
    { farthestAirportKm }
  )
  const landId =
    map === EUROPE_MAP
      ? "travel-europe-locator-land"
      : "travel-world-locator-land"
  const fontSize = view.w / 32
  const pinRadius = Math.max(view.w / 110, view.w / 90)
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
      pinR: pinRadius,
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
    return [{ ...city, ...point }]
  })
  const cityLabels = placeLocatorLabels(
    [
      ...plotted.map((point, index) => ({
        x: point.x,
        y: point.y,
        text: labels[index]?.text ?? point.name
      })),
      ...cities.map(city => ({ x: city.x, y: city.y, text: city.name }))
    ],
    { fontSize, pinR: pinRadius, view }
  ).slice(plotted.length)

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
              className="stroke-brand-text/70"
              strokeWidth={Math.max(0.7, view.w / 280)}
              strokeDasharray="3 3"
            />
          ))}
        {cities.map((city, index) => {
          const label = cityLabels[index]
          return (
            <g key={city.name}>
              <circle
                cx={city.x}
                cy={city.y}
                r={Math.max(view.w / 280, view.w / 220)}
                className="fill-foreground/55"
              />
              {label ? (
                <text
                  x={label.x}
                  y={label.y}
                  textAnchor={label.anchor}
                  className="fill-foreground/70"
                  fontSize={fontSize}
                >
                  {label.text}
                </text>
              ) : null}
            </g>
          )
        })}
        {plotted.map((point, index) => {
          const pinR = point.kind === "circuit" ? view.w / 90 : view.w / 110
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
                    : "fill-brand-text"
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
