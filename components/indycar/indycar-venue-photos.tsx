import type { IndyCarVenue } from "@/content/indycar-venues/types"
import { hasItems } from "./indycar-format"

/**
 * Cleared photographs only. With none, nothing renders and the circuit page
 * keeps its own imageless fallback above. Credits use the shared 11px style.
 */
export function IndyCarVenuePhotos({ venue }: { venue: IndyCarVenue }) {
  const photos = hasItems(venue.photos) ? venue.photos : null
  if (!photos) return null
  return (
    <ul data-indycar-photos="" className="grid gap-3 sm:grid-cols-2">
      {photos.map(photo => (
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
