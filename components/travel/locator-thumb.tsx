import { WORLD_MAP, projectOnMap } from "@/lib/travel-hub-maps"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"
import { cn } from "@/lib/utils"

export function TravelMapSprite() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="absolute size-0 overflow-hidden"
    >
      <defs>
        <path id="travel-world-land" d={WORLD_MAP.d} />
      </defs>
    </svg>
  )
}

export function LocatorThumb({
  name,
  label,
  latitude,
  longitude,
  src,
  className,
  caption = true
}: {
  name: string
  label?: string | null
  latitude: number | null
  longitude: number | null
  src?: string | null
  className?: string
  caption?: boolean
}) {
  const pinLabel = (label ?? name).trim()
  const alt = pinLabel
    ? `Map locating ${name}, ${pinLabel}`
    : `Map locating ${name}`

  return (
    <figure className={cn("min-w-0", className)}>
      {src ? (
        // Static Natural Earth locators are pre-labelled SVGs.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          width={480}
          height={270}
          loading="lazy"
          decoding="async"
          className="bg-muted aspect-square h-auto w-full rounded-lg object-cover sm:aspect-[16/9]"
        />
      ) : (
        <SpriteLocator
          name={name}
          pinLabel={pinLabel}
          latitude={latitude}
          longitude={longitude}
        />
      )}
      {caption ? (
        <figcaption className="text-muted-foreground text-small mt-1.5 leading-5">
          <a
            href={TRAVEL_HUB_UI.mapCreditHref}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            {TRAVEL_HUB_UI.mapCredit}
          </a>
          {" · "}
          {TRAVEL_HUB_UI.locatorCaption}
        </figcaption>
      ) : null}
    </figure>
  )
}

function SpriteLocator({
  name,
  pinLabel,
  latitude,
  longitude
}: {
  name: string
  pinLabel: string
  latitude: number | null
  longitude: number | null
}) {
  const pin =
    latitude != null && longitude != null
      ? projectOnMap(WORLD_MAP, longitude, latitude)
      : null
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
      className="bg-muted aspect-square h-auto w-full rounded-lg sm:aspect-[16/9]"
      role="img"
      aria-label={`Map locating ${name}${pinLabel ? `, ${pinLabel}` : ""}`}
    >
      <rect
        x={view.x}
        y={view.y}
        width={view.w}
        height={view.h}
        className="fill-muted"
      />
      <use
        href="#travel-world-land"
        className="fill-copper-100 stroke-border"
        strokeWidth="0.6"
      />
      {pin ? (
        <>
          <circle
            cx={pin.x}
            cy={pin.y}
            r={Math.max(3, view.w / 36)}
            className="fill-copper-700"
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
