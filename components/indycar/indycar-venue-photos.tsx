import type { IndyCarVenue } from "@/content/indycar-venues/types"
import {
  INDYCAR_OVERVIEW_MOBILE_SRC,
  INDYCAR_VENUE_PHOTOS
} from "@/data/indycar-venue-photos"
import { hasItems } from "./indycar-format"
import { IndyCarPhotoFigure } from "./indycar-photo"

/**
 * The IndyCar block's own photographs on a circuit page. The venue's race-day
 * hero and its overview, where both are cleared for the circuit; a circuit
 * page without them keeps the pictures it already has above.
 */
export function IndyCarVenuePhotos({ venue }: { venue: IndyCarVenue }) {
  const cleared = INDYCAR_VENUE_PHOTOS[venue.slug]
  const set = cleared?.overview ? cleared : null
  const own = hasItems(venue.photos) ? venue.photos : null
  if (!set && !own) return null
  return (
    <ul data-indycar-photos="" className="grid gap-3 md:grid-cols-2">
      {set?.hero ? (
        <li className="min-w-0">
          <IndyCarPhotoFigure
            photo={set.hero}
            mobileSrc={set["hero-mobile"]?.src}
          />
        </li>
      ) : null}
      {set?.overview ? (
        <li className="min-w-0">
          <IndyCarPhotoFigure
            photo={set.overview}
            mobileSrc={INDYCAR_OVERVIEW_MOBILE_SRC[venue.slug]}
          />
        </li>
      ) : null}
      {own?.map(photo => (
        <li key={photo.src} className="min-w-0">
          <figure className="min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized files with their own srcset */}
            <img
              src={photo.src}
              srcSet={photo.srcSet}
              sizes="(min-width: 720px) 336px, 100vw"
              width={photo.width}
              height={photo.height}
              alt={photo.alt}
              loading="lazy"
              decoding="async"
              className="aspect-video h-auto w-full rounded-lg object-cover"
            />
            <figcaption
              className="attribution pt-1"
              dangerouslySetInnerHTML={{ __html: photo.creditHtml }}
            />
          </figure>
        </li>
      ))}
    </ul>
  )
}
