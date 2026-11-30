import { WORLD_MAP, projectOnMap } from "@/lib/travel-hub-maps"
import { cn } from "@/lib/utils"

const LOCATOR_CAPTION = "We don't have a photo of this circuit yet."
const MAP_NAV_NOTE = "For location only. Not for navigation."
const MAP_CREDIT = "Map: Natural Earth (public domain)"
const MAP_CREDIT_HREF = "https://www.naturalearthdata.com/about/terms-of-use/"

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

export function LocatorThumb({
  name,
  label,
  latitude,
  longitude,
  className
}: {
  name: string
  label?: string | null
  latitude: number
  longitude: number
  className?: string
}) {
  const pinLabel = (label ?? name).trim()
  const alt = pinLabel
    ? `Map locating ${name}, ${pinLabel}`
    : `Map locating ${name}`

  return (
    <figure className={cn("min-w-0 max-w-4xl", className)}>
      <TravelMapSprite />
      <SpriteLocator
        pinLabel={pinLabel}
        latitude={latitude}
        longitude={longitude}
        alt={alt}
      />
      <figcaption className="text-muted-foreground text-small mt-1.5 leading-5">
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

function SpriteLocator({
  pinLabel,
  latitude,
  longitude,
  alt
}: {
  pinLabel: string
  latitude: number
  longitude: number
  alt: string
}) {
  const pin = projectOnMap(WORLD_MAP, longitude, latitude)
  const view = pin
    ? {
        x: Math.max(0, pin.x - 90),
        y: Math.max(0, pin.y - 60),
        w: 180,
        h: 120
      }
    : { x: 0, y: 0, w: WORLD_MAP.w, h: WORLD_MAP.h }
  const labelX = pin ? Math.min(view.x + view.w - 4, pin.x + view.w * 0.08) : 0
  const labelY = pin ? Math.max(view.y + 10, pin.y - view.h * 0.08) : 0

  return (
    <svg
      viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
      className="bg-muted aspect-video h-auto w-full rounded-lg"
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
        href="#circuit-world-land"
        className="fill-secondary stroke-border"
        strokeWidth="0.6"
      />
      {pin ? (
        <>
          <circle
            cx={pin.x}
            cy={pin.y}
            r={Math.max(3, view.w / 36)}
            className="fill-foreground"
          />
          {pinLabel ? (
            <text
              x={labelX}
              y={labelY}
              className="fill-foreground"
              fontSize={Math.max(7, view.w / 16)}
              fontWeight={600}
            >
              {pinLabel}
            </text>
          ) : null}
        </>
      ) : null}
    </svg>
  )
}
