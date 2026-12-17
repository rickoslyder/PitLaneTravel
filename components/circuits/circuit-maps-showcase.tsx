import { Compass, MapPin } from "lucide-react"
import { LocatorMap } from "@/components/circuits/locator-thumb"
import { TrackMapCredit } from "@/components/maps/track-map-figure"
import { trackMapForSlug } from "@/data/track-maps"
import { cn } from "@/lib/utils"

/**
 * Prominent visual showcase for a circuit's licensed track layout SVG and
 * regional Natural Earth location map.
 *
 * Uses CSS mask-image for the licensed SVG track drawing so it adapts
 * cleanly to light and dark copper tokens without adding extra <img> or
 * <figcaption> elements to the circuit photograph inventory.
 */
export function CircuitMapsShowcase({
  slug,
  name,
  place,
  geo,
  showTrackMap = true,
  showLocationMap = true,
  layout = "stack"
}: {
  slug: string
  name: string
  place: string
  geo: { latitude: number; longitude: number } | null
  showTrackMap?: boolean
  showLocationMap?: boolean
  /** "stack" fits beside Key facts; "dual" places track + location side by side. */
  layout?: "stack" | "dual"
}) {
  const trackMap = showTrackMap ? trackMapForSlug(slug) : null
  const hasLocation = showLocationMap && geo !== null

  if (!trackMap && !hasLocation) return null

  return (
    <div
      className={cn(
        "ch-maps-stack",
        layout === "dual" && trackMap && hasLocation && "ch-maps-stack-dual"
      )}
    >
      {trackMap ? (
        <div className="ch-visual-card" data-hub-track-layout="">
          <div className="ch-visual-card-header">
            <span className="inline-flex items-center gap-1.5">
              <Compass
                aria-hidden="true"
                className="text-brand-text size-4 shrink-0"
              />
              Circuit layout
            </span>
          </div>
          <div className="ch-track-map-stage">
            <div
              role="img"
              aria-label={`${name} track map`}
              data-track-map-src={trackMap.src}
              className="ch-track-map-mask"
              style={{
                WebkitMaskImage: `url("${trackMap.src}")`,
                maskImage: `url("${trackMap.src}")`
              }}
            />
          </div>
          <div className="border-t px-4 py-2">
            <TrackMapCredit map={trackMap} />
          </div>
        </div>
      ) : null}

      {hasLocation && geo ? (
        <div className="ch-visual-card" data-hub-location-map="">
          <div className="ch-visual-card-header">
            <span className="inline-flex items-center gap-1.5">
              <MapPin
                aria-hidden="true"
                className="text-brand-text size-4 shrink-0"
              />
              Location
            </span>
            {place ? (
              <span className="text-muted-foreground truncate text-sm font-normal">
                {place}
              </span>
            ) : null}
          </div>
          <div className="pb-2">
            <LocatorMap
              name={place || name}
              latitude={geo.latitude}
              longitude={geo.longitude}
            />
          </div>
        </div>
      ) : null}
    </div>
  )
}
