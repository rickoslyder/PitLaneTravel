import { WORLD_MAP, projectOnMap } from "@/lib/travel-hub-maps"
import { TRAVEL_HUB_UI } from "@/lib/travel-hub-ui-copy"
import { cn } from "@/lib/utils"

export function LocatorThumb({
  name,
  latitude,
  longitude,
  className,
  caption = true
}: {
  name: string
  latitude: number | null
  longitude: number | null
  className?: string
  caption?: boolean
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

  return (
    <figure className={cn("min-w-0", className)}>
      <svg
        viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
        className="bg-muted aspect-square h-auto w-full rounded-lg"
        role="img"
        aria-label={`Map locating ${name}`}
      >
        <rect
          x={view.x}
          y={view.y}
          width={view.w}
          height={view.h}
          className="fill-muted"
        />
        <path
          d={WORLD_MAP.d}
          className="fill-copper-100 stroke-border"
          strokeWidth="0.6"
        />
        {pin ? (
          <circle
            cx={pin.x}
            cy={pin.y}
            r={Math.max(2.5, view.w / 40)}
            className="fill-copper-700"
          />
        ) : null}
      </svg>
      {caption ? (
        <figcaption className="text-muted-foreground mt-1.5 text-[0.8125rem] leading-5">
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
