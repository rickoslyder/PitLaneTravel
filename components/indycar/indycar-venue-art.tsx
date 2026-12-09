import { TrackMapArt, TrackMapCredit } from "@/components/maps/track-map-figure"
import { RaceImageFallback } from "@/components/races/race-image-fallback"
import type { IndyCarVenue } from "@/content/indycar-venues/types"
import { circuitTypeForSlug } from "@/data/indycar-circuit-types"
import { trackMapForSlug } from "@/data/track-maps"
import { countryFromPlace } from "@/lib/circuit-locator"
import { cn } from "@/lib/utils"
import "@/styles/indycar-venue.css"

/**
 * Fills a place the venue has no drawing or cleared photograph for: the
 * circuit outline from OpenStreetMap, or, without one, the series card with
 * the venue, its layout type, country and dates.
 */
export function IndyCarVenueArt({
  venue,
  shape = "outline",
  note,
  className
}: {
  venue: Pick<IndyCarVenue, "slug" | "name"> & {
    template?: IndyCarVenue["template"]
  }
  /** The box of a track drawing, or of a 16:9 photograph. */
  shape?: "outline" | "photo"
  /** A line under the outline, saying what it does not show. */
  note?: string
  className?: string
}) {
  const map = trackMapForSlug(venue.slug)
  const frame = shape === "photo" ? "aspect-video" : "indycar-art-outline"

  if (map?.source === "openstreetmap") {
    return (
      <div
        data-indycar-art="outline"
        className={cn("w-full min-w-0 space-y-1", className)}
      >
        <div
          className={cn(
            "bg-brand-tint relative w-full rounded-lg border",
            frame
          )}
        >
          <div className="absolute inset-3">
            <TrackMapArt src={map.src} alt={`Track outline of ${venue.name}`} />
          </div>
        </div>
        {note ? <p className="text-sm">{note}</p> : null}
        <TrackMapCredit map={map} />
      </div>
    )
  }

  return (
    <div
      data-indycar-art="card"
      className={cn(
        "flex w-full min-w-0 flex-col overflow-hidden rounded-lg",
        frame,
        className
      )}
    >
      <RaceImageFallback
        title={venue.name}
        series="IndyCar"
        country={countryFromPlace(venue.template?.placeText)}
        dateLabel={venue.template?.heroDateText}
        circuitType={circuitTypeForSlug(venue.slug)}
      />
    </div>
  )
}
