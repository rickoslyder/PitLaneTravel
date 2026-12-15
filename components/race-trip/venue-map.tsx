import { projectOnUsaMap, USA_MAP } from "@/lib/usa-map"
import type { CircuitType } from "@/data/indycar-circuit-types"
import "@/styles/race-trip.css"

export interface VenueMapPin {
  id: string
  name: string
  /** "Daytona Beach, Florida". */
  place: string
  latitude: number
  longitude: number
  circuitType: CircuitType
  /** Number of races at the venue this season. */
  races: number
}

const PIN_FILL: Record<CircuitType, string> = {
  oval: "var(--brand)",
  road: "var(--rt-road)",
  street: "var(--rt-street)"
}

const TYPE_LABEL: Record<CircuitType, string> = {
  oval: "Oval",
  road: "Road course",
  street: "Street circuit"
}

/**
 * A national map with one pin per venue. Pins sit at the centre of the venue's
 * ZIP code area or city, so the map shows where in the country a venue is and
 * nothing finer. Each pin is a link to the venue's card on the page.
 */
export function VenueMap({
  pins,
  caption
}: {
  pins: readonly VenueMapPin[]
  caption: string
}) {
  const placed = pins.flatMap(pin => {
    const point = projectOnUsaMap(pin.longitude, pin.latitude)
    return point ? [{ pin, ...point }] : []
  })
  return (
    <figure className="bg-card min-w-0 space-y-3 rounded-lg border p-3 sm:p-5">
      <div className="relative">
        <svg
          viewBox={`0 0 ${USA_MAP.w} ${USA_MAP.h}`}
          role="img"
          aria-label={caption}
          className="rt-map block h-auto w-full"
        >
          <path
            d={USA_MAP.d}
            fill="hsl(var(--muted))"
            stroke="hsl(var(--border))"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {placed.map(({ pin, x, y }) => (
            <g key={pin.id} aria-hidden="true">
              <circle
                cx={x}
                cy={y}
                r={pin.races > 1 ? 11 : 8.5}
                fill={PIN_FILL[pin.circuitType]}
              />
              {pin.races > 1 ? (
                <text
                  x={x}
                  y={y + 4}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill="white"
                >
                  {pin.races}
                </text>
              ) : null}
            </g>
          ))}
        </svg>
        {/* The links sit over the pins as HTML, so each has a 24 pixel hit
            area on any screen width, whatever size the map is drawn at. */}
        {placed.map(({ pin, x, y }) => (
          <a
            key={pin.id}
            href={`#venue-${pin.id}`}
            data-venue={pin.id}
            title={`${pin.name}, ${pin.place}`}
            aria-label={`${pin.name}, ${pin.place}. ${TYPE_LABEL[pin.circuitType]}, ${pin.races} race${pin.races === 1 ? "" : "s"}`}
            className="focus-visible:ring-foreground hover:ring-foreground absolute block size-6 -translate-x-1/2 -translate-y-1/2 rounded-full hover:ring-2 focus-visible:outline-none focus-visible:ring-2"
            style={{
              left: `${(x / USA_MAP.w) * 100}%`,
              top: `${(y / USA_MAP.h) * 100}%`
            }}
          />
        ))}
      </div>
      <figcaption className="text-muted-foreground flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm">
        <span className="flex flex-wrap gap-x-4 gap-y-1">
          {(Object.keys(TYPE_LABEL) as CircuitType[]).map(type => (
            <span key={type} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block size-3 rounded-full"
                style={{ backgroundColor: PIN_FILL[type] }}
              />
              {TYPE_LABEL[type]}
            </span>
          ))}
          <span>A number is the count of races there.</span>
        </span>
        <span className="attribution">
          Map: Natural Earth (public domain). Pins mark the venue&apos;s ZIP
          code or city centre, US Census Bureau. For location only.
        </span>
      </figcaption>
    </figure>
  )
}
