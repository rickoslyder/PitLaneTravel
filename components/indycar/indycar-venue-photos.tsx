import { PhotoAttribution } from "@/components/photos/photo-attribution"
import type { IndyCarVenue } from "@/content/indycar-venues/types"
import {
  INDYCAR_OVERVIEW_MOBILE_SRC,
  INDYCAR_VENUE_PHOTOS
} from "@/data/indycar-venue-photos"
import { hasItems } from "./indycar-format"
import { IndyCarPhotoFigure } from "./indycar-photo"
import { IndyCarVenueArt } from "./indycar-venue-art"

/**
 * The IndyCar block's own photographs on a circuit page: the venue's hero and
 * its overview. Without a cleared photograph, the place shows the track
 * outline or the series card.
 */
export function IndyCarVenuePhotos({ venue }: { venue: IndyCarVenue }) {
  const cleared = INDYCAR_VENUE_PHOTOS[venue.slug]
  const hero = cleared?.hero
  const heroMobile = cleared?.["hero-mobile"]
  const overview = cleared?.overview
  const own = hasItems(venue.photos) ? venue.photos : null
  return (
    <ul data-indycar-photos="" className="grid gap-3 md:grid-cols-2">
      <li data-indycar-place="hero" className="min-w-0">
        {hero ? (
          <IndyCarPhotoFigure
            photo={hero}
            // The phone file is used only when it is a crop of this photograph,
            // so the caption and credit always match the picture shown.
            mobileSrc={
              heroMobile?.commonsUrl === hero.commonsUrl ? heroMobile.src : null
            }
          />
        ) : (
          <IndyCarVenueArt venue={venue} shape="photo" />
        )}
      </li>
      <li data-indycar-place="overview" className="min-w-0">
        {overview ? (
          <IndyCarPhotoFigure
            photo={overview}
            mobileSrc={INDYCAR_OVERVIEW_MOBILE_SRC[venue.slug]}
          />
        ) : (
          <IndyCarVenueArt venue={venue} shape="photo" />
        )}
      </li>
      {own?.map(photo => (
        <li key={photo.src} className="min-w-0">
          <figure className="min-w-0">
            <div className="relative">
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
              <PhotoAttribution html={photo.creditHtml} />
            </div>
          </figure>
        </li>
      ))}
    </ul>
  )
}
