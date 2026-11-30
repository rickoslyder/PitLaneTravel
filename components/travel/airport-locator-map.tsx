/**
 * "Getting there" locator for a race page: the circuit, its airports and the
 * cities around them over a static basemap.
 *
 * Sizing. Strokes, pin radii and label fonts are real CSS pixels at every
 * width: the live SVG has no viewBox, so one user unit is one pixel, and pins
 * sit at percentage positions. One SVG is built per design width in
 * LOCATOR_VARIANTS (288, 343, 344, 480 and 600 px) and a container query
 * shows the one that matches the map's width. Fonts are 11 px on phones up to
 * 375 px wide and 12 px above that.
 *
 * Basemap. Land, lakes and borders come from a static SVG per circuit in
 * public/maps/locators/, referenced with <use> so the browser caches it and
 * the theme still colours it. See data/travel-hub-maps/README.md.
 */
import basemapData from "@/data/travel-hub-maps/locator-basemaps.json"
import borderData from "@/data/travel-hub-maps/borders.json"
import { airportCoordinates } from "@/lib/airport-coordinates"
import { curatedAirportMeta } from "@/lib/airport-transfer"
import {
  EARTH_KM_PER_DEG,
  LOCATOR_VARIANTS,
  kmPerDegreeLongitude,
  layoutLocator,
  projectLocatorKm,
  type LocatorAirport,
  type LocatorCropView,
  type LocatorInput,
  type LocatorLayout,
  type LocatorOrigin,
  type LocatorPin
} from "@/lib/locator-crop"
import { slugify } from "@/lib/series"
import { WORLD_MAP } from "@/lib/travel-hub-maps"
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

/** Origin and coverage, in kilometres, of one committed basemap file. */
export type LocatorBasemap = LocatorOrigin & {
  west: number
  north: number
  east: number
  south: number
}

const BASEMAPS = basemapData as Record<string, LocatorBasemap>
const BORDER_RINGS = (borderData as { rings: [number, number][][] }).rings
/**
 * Codes still on stored airport rows that the generated coordinate list now
 * files under a newer one. Palm Beach International went from PBI to DJT.
 */
const RENAMED_AIRPORT_CODES: Record<string, string> = { PBI: "DJT" }
/** Basemap files use units of 100 m. */
const UNITS_PER_KM = 10

export function locatorBasemap(circuitName: string) {
  const slug = slugify(circuitName)
  const basemap = BASEMAPS[slug]
  return basemap ? { ...basemap, href: `/maps/locators/${slug}.svg` } : null
}

export function basemapCovers(
  basemap: LocatorBasemap,
  view: LocatorCropView
): boolean {
  return (
    view.x >= basemap.west &&
    view.y >= basemap.north &&
    view.x + view.w <= basemap.east &&
    view.y + view.h <= basemap.south
  )
}

/** The airports that can be pinned, with their coordinates filled in. */
export function locatorInput(
  circuitName: string,
  latitude: number,
  longitude: number,
  airports: readonly LocatorAirportInput[]
): LocatorInput {
  return {
    circuitName,
    latitude,
    longitude,
    airports: airports.flatMap((airport): LocatorAirport[] => {
      const code = airport.code ?? null
      const meta = curatedAirportMeta(circuitName, code)
      const coords =
        airportCoordinates(code, airport.name) ??
        airportCoordinates(code ? RENAMED_AIRPORT_CODES[code] : null)
      const lat = airport.latitude ?? meta?.latitude ?? coords?.latitude ?? null
      const lon =
        airport.longitude ?? meta?.longitude ?? coords?.longitude ?? null
      if (lat == null || lon == null) return []
      return [
        {
          name: airport.name,
          code,
          distance: airport.distance ?? null,
          latitude: lat,
          longitude: lon
        }
      ]
    })
  }
}

export function locatorLayouts(input: LocatorInput): LocatorLayout[] {
  const origin = locatorBasemap(input.circuitName)
  return LOCATOR_VARIANTS.map(variant =>
    layoutLocator(input, variant, { origin })
  )
}

/**
 * Shows exactly one variant for the container's width. No quotes or ">" so
 * the text survives HTML escaping inside <style>.
 */
const VARIANT_CSS = [
  ".airport-locator{container-type:inline-size}",
  ".airport-locator [data-variant]{display:none}",
  ...LOCATOR_VARIANTS.map(variant => {
    const rule = `.airport-locator [data-variant=${variant.key}]{display:block}`
    if (variant.minWidth === 0) return rule
    return `@container (min-width:${variant.minWidth}px){.airport-locator [data-variant]{display:none}${rule}}`
  })
].join("")

/**
 * The 50m world outline, for a circuit that has no basemap file yet or whose
 * airports reach beyond it.
 */
function FallbackLand({ origin }: { origin: LocatorOrigin }) {
  const [west, east, , north] = WORLD_MAP.bbox
  const unitsPerDegree = WORLD_MAP.w / (east - west)
  const perLongitude = kmPerDegreeLongitude(origin.latitude) * UNITS_PER_KM
  const perLatitude = EARTH_KM_PER_DEG * UNITS_PER_KM
  const matrix = [
    perLongitude / unitsPerDegree,
    0,
    0,
    perLatitude / unitsPerDegree,
    (west - origin.longitude) * perLongitude,
    (origin.latitude - north) * perLatitude
  ]
  const borders = BORDER_RINGS.map(ring =>
    ring
      .map(([longitude, latitude], index) => {
        const point = projectLocatorKm(origin, longitude, latitude)
        return `${index ? "L" : "M"}${Math.round(point.x * UNITS_PER_KM)} ${Math.round(point.y * UNITS_PER_KM)}`
      })
      .join("")
  ).join("")
  return (
    <>
      <path
        d={WORLD_MAP.d}
        transform={`matrix(${matrix.join(" ")})`}
        className={LAND_CLASS}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={borders}
        fill="none"
        className={BORDER_CLASS}
        strokeWidth={0.75}
        vectorEffect="non-scaling-stroke"
      />
    </>
  )
}

const LAND_CLASS =
  "fill-copper-100 stroke-copper-700/50 dark:fill-copper-900/60 dark:stroke-copper-300/50"
const BORDER_CLASS = "stroke-copper-800/60 dark:stroke-copper-300/60"

function percent(value: number, total: number): string {
  return `${Math.round((value / total) * 1e5) / 1e3}%`
}

function LocatorSvg({
  layout,
  circuitName,
  latitude,
  longitude
}: {
  layout: LocatorLayout
  circuitName: string
  latitude: number
  longitude: number
}) {
  const { width, height, view, pins, variant } = layout
  const basemap = locatorBasemap(circuitName)
  const circuit = pins.find(pin => pin.kind === "circuit")!
  const at = (pin: LocatorPin) => ({
    x: percent(pin.x, width),
    y: percent(pin.y, height)
  })
  // Cities first, so airports and the circuit are drawn over them.
  const drawOrder = [...pins].sort(
    (a, b) => Number(a.kind !== "city") - Number(b.kind !== "city")
  )

  return (
    <div
      data-variant={variant.key}
      className="bg-muted relative overflow-hidden rounded-lg"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <svg
        className="absolute inset-0 size-full"
        aria-hidden="true"
        focusable="false"
      >
        <svg
          width="100%"
          height="100%"
          viewBox={[view.x, view.y, view.w, view.h]
            .map(value => Math.round(value * UNITS_PER_KM * 100) / 100)
            .join(" ")}
          preserveAspectRatio="none"
        >
          {basemap && basemapCovers(basemap, view) ? (
            <>
              <use
                href={`${basemap.href}#land`}
                className={LAND_CLASS}
                strokeWidth={1}
              />
              <use
                href={`${basemap.href}#borders`}
                className={BORDER_CLASS}
                strokeWidth={0.75}
              />
            </>
          ) : (
            <FallbackLand origin={basemap ?? { latitude, longitude }} />
          )}
        </svg>
        {pins
          .filter(pin => pin.kind === "airport")
          .map(pin => (
            <line
              key={pin.id}
              x1={at(circuit).x}
              y1={at(circuit).y}
              x2={at(pin).x}
              y2={at(pin).y}
              className="stroke-brand-text"
              strokeOpacity={0.7}
              strokeWidth={1}
              strokeDasharray="3 3"
            />
          ))}
        {drawOrder.map(pin =>
          pin.label?.leader ? (
            <svg key={pin.id} {...at(pin)} overflow="visible">
              <line
                {...pin.label.leader}
                className="stroke-foreground/60"
                strokeWidth={0.75}
              />
            </svg>
          ) : null
        )}
        {drawOrder.map(pin => (
          <svg key={pin.id} {...at(pin)} overflow="visible">
            <circle
              data-locator-pin={pin.kind}
              r={pin.r}
              className={
                pin.kind === "circuit"
                  ? "fill-foreground"
                  : pin.kind === "airport"
                    ? "fill-brand-text"
                    : "fill-foreground/60"
              }
            />
          </svg>
        ))}
        {drawOrder.map(pin =>
          pin.label ? (
            <svg key={pin.id} {...at(pin)} overflow="visible">
              <text
                data-locator-label={pin.kind}
                textAnchor={pin.label.anchor}
                fontSize={variant.fontSize}
                fontWeight={pin.kind === "city" ? 400 : 600}
                className={cn(
                  "stroke-card",
                  pin.kind === "city" ? "fill-foreground/80" : "fill-foreground"
                )}
                strokeWidth={3}
                strokeLinejoin="round"
                paintOrder="stroke"
              >
                {pin.label.lines.map((line, index) => (
                  <tspan
                    key={index}
                    x={pin.label!.textX}
                    y={pin.label!.baselines[index]}
                  >
                    {/* The space keeps the lines apart as plain text. */}
                    {index < pin.label!.lines.length - 1 ? `${line} ` : line}
                  </tspan>
                ))}
              </text>
            </svg>
          ) : null
        )}
      </svg>
    </div>
  )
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
  const input = locatorInput(circuitName, latitude, longitude, airports)

  return (
    <figure className={cn("min-w-0", className)}>
      <style>{VARIANT_CSS}</style>
      <div
        className="airport-locator"
        role="img"
        aria-label={`Airports for ${circuitName}`}
      >
        {locatorLayouts(input).map(layout => (
          <LocatorSvg
            key={layout.variant.key}
            layout={layout}
            circuitName={circuitName}
            latitude={latitude}
            longitude={longitude}
          />
        ))}
      </div>
      <figcaption className="text-muted-foreground text-small mt-1.5 leading-5">
        {TRAVEL_HUB_UI.dashedLinesCaption}{" "}
        <a
          href={TRAVEL_HUB_UI.mapCreditHref}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          {TRAVEL_HUB_UI.mapCredit}
        </a>{" "}
        ·{" "}
        <a
          href={TRAVEL_HUB_UI.airportCreditHref}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          {TRAVEL_HUB_UI.airportCredit}
        </a>
      </figcaption>
    </figure>
  )
}
