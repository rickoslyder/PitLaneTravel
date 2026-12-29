import type { CSSProperties } from "react"
import Link from "next/link"
import { CalendarDays, MapPin } from "lucide-react"
import { CircuitTypeGlyph } from "@/components/circuits/circuit-type-glyph"
import {
  CIRCUIT_TYPE_LABELS,
  type CircuitType
} from "@/data/indycar-circuit-types"
import { locatorGeometry, nextRaceChipText } from "@/lib/circuit-locator"
import { WORLD_MAP, projectOnMap } from "@/lib/travel-hub-maps"
import { cn } from "@/lib/utils"
import { WORLD_LAND_HREF } from "@/lib/world-map-frame"
import "@/styles/circuit-locator.css"

const LOCATOR_CAPTION = "We don't have a photo of this circuit yet."
const MAP_NAV_NOTE = "For location only. Not for navigation."
const MAP_CREDIT = "Map: Natural Earth (public domain)"
const MAP_CREDIT_HREF = "https://www.naturalearthdata.com/about/terms-of-use/"

const CHIP =
  "bg-card text-foreground inline-flex min-h-8 max-w-full items-center gap-1.5 rounded-full border px-3 py-1 text-sm"

function TravelMapSprite() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="absolute size-0 overflow-hidden"
    >
      <defs>
        <path id="circuit-world-land" d={WORLD_MAP.d} />
      </defs>
    </svg>
  )
}

export type LocatorNextRace = {
  title: string
  dates: string
  href: string
}

/**
 * The interim hero for a circuit with no photograph: a regional map with
 * the pin and a named label, and the at-a-glance facts beside it. The page
 * says plainly that no photo is on file yet.
 */
export function LocatorThumb({
  name,
  label,
  latitude,
  longitude,
  circuitType = null,
  flag = null,
  nextRace = null,
  className
}: {
  name: string
  label?: string | null
  latitude: number
  longitude: number
  circuitType?: CircuitType | null
  flag?: string | null
  nextRace?: LocatorNextRace | null
  className?: string
}) {
  const pinLabel = (label ?? name).trim()
  const alt = pinLabel
    ? `Map locating ${name}, ${pinLabel}`
    : `Map locating ${name}`

  return (
    <figure
      className={cn("min-w-0 max-w-4xl", className)}
      data-circuit-interim-hero=""
    >
      <TravelMapSprite />
      <div className="bg-muted/40 grid overflow-hidden rounded-lg border md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <SpriteLocator
          pinLabel={pinLabel}
          latitude={latitude}
          longitude={longitude}
          alt={alt}
        />
        <div className="flex min-w-0 flex-col justify-center gap-4 p-4 sm:p-5">
          <div className="text-brand-text flex items-center gap-3">
            <CircuitTypeGlyph type={circuitType} className="w-20 shrink-0" />
            {circuitType ? (
              <p className="text-foreground text-sm font-semibold">
                <span className="text-muted-foreground block text-xs font-medium">
                  Circuit type
                </span>
                {CIRCUIT_TYPE_LABELS[circuitType]}
              </p>
            ) : null}
          </div>
          <ul className="flex flex-wrap gap-2" aria-label="Circuit at a glance">
            {pinLabel ? (
              <li className="min-w-0 max-w-full">
                <span className={CHIP}>
                  {flag ? (
                    <span aria-hidden="true" data-country-flag="">
                      {flag}
                    </span>
                  ) : (
                    <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
                  )}
                  <span className="min-w-0 break-words">{pinLabel}</span>
                </span>
              </li>
            ) : null}
            {nextRace ? (
              <li className="min-w-0 max-w-full">
                <Link
                  href={nextRace.href}
                  className={cn(
                    CHIP,
                    // A modest radius: this chip wraps on a phone, and a
                    // full pill turns three lines into a blob.
                    "hover:bg-accent min-h-11 rounded-xl underline-offset-2 hover:underline"
                  )}
                >
                  <CalendarDays
                    aria-hidden="true"
                    className="size-3.5 shrink-0"
                  />
                  <span className="min-w-0 break-words">
                    {nextRaceChipText(nextRace.title, nextRace.dates)}
                  </span>
                </Link>
              </li>
            ) : null}
          </ul>
        </div>
      </div>
      <figcaption
        className="text-muted-foreground mt-1.5"
        style={{ fontSize: 11, lineHeight: "16px" }}
      >
        {LOCATOR_CAPTION} {MAP_NAV_NOTE}{" "}
        <a
          href={MAP_CREDIT_HREF}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          {MAP_CREDIT}
        </a>
      </figcaption>
    </figure>
  )
}

/**
 * The regional map on its own, captioned as a location map. With
 * `landFromFile` the land comes from a static file the browser caches, so the
 * page does not carry the 69 KB outline.
 */
export function LocatorMap({
  name,
  latitude,
  longitude,
  landFromFile = false
}: {
  name: string
  latitude: number
  longitude: number
  landFromFile?: boolean
}) {
  return (
    <div className="min-w-0" data-location-map="">
      {landFromFile ? null : <TravelMapSprite />}
      <SpriteLocator
        landHref={landFromFile ? WORLD_LAND_HREF : undefined}
        pinLabel={name}
        latitude={latitude}
        longitude={longitude}
        alt={`Location map showing ${name}`}
      />
      <p className="attribution px-4 pt-1.5">
        Location map. {MAP_NAV_NOTE}{" "}
        <a
          href={MAP_CREDIT_HREF}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          {MAP_CREDIT}
        </a>
      </p>
    </div>
  )
}

function SpriteLocator({
  pinLabel,
  latitude,
  longitude,
  alt,
  landHref = "#circuit-world-land"
}: {
  pinLabel: string
  latitude: number
  longitude: number
  alt: string
  landHref?: string
}) {
  const pin = projectOnMap(WORLD_MAP, longitude, latitude)
  const geometry = locatorGeometry(WORLD_MAP, pin)
  const { view } = geometry

  return (
    <div className="bg-muted relative aspect-video w-full overflow-hidden">
      <svg
        viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
        className="absolute inset-0 size-full"
        role="img"
        aria-label={alt}
      >
        <title>{alt}</title>
        <rect
          x={view.x}
          y={view.y}
          width={view.w}
          height={view.h}
          className="fill-muted"
        />
        <use
          href={landHref}
          // In dark mode the land fill and the sea share a token, so lift
          // both the land and its coastline.
          className="fill-secondary stroke-border dark:fill-border dark:stroke-muted-foreground"
          strokeWidth="0.5"
        />
        {pin ? (
          <>
            <circle
              cx={pin.x}
              cy={pin.y}
              r={Math.max(5, view.w / 28)}
              className="fill-brand"
              opacity="0.25"
            />
            <circle
              cx={pin.x}
              cy={pin.y}
              r={Math.max(2.2, view.w / 70)}
              className="fill-brand stroke-background"
              strokeWidth="0.8"
            />
          </>
        ) : null}
      </svg>
      {geometry.pin && pinLabel ? (
        <span
          data-locator-label=""
          data-side={geometry.labelSide}
          data-dock={geometry.pin.top > 60 ? "top" : "bottom"}
          className="locator-label bg-background/95 text-foreground rounded-md border px-2 py-1 text-xs font-semibold leading-4 shadow-sm"
          style={
            {
              "--pin-left": `${geometry.pin.left}%`,
              "--pin-top": `${Math.min(86, Math.max(14, geometry.pin.top))}%`
            } as CSSProperties
          }
        >
          {pinLabel}
        </span>
      ) : null}
    </div>
  )
}
