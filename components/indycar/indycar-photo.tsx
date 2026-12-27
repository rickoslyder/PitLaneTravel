import { PhotoAttribution } from "@/components/photos/photo-attribution"
import type { IndyCarPhotoImage } from "@/data/indycar-venue-photos"
import { creditNotesCrop } from "@/lib/race-series-image"
import "@/styles/indycar-venue.css"

const LINK = "underline underline-offset-2"

function External({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={LINK}>
      {children}
    </a>
  )
}

/**
 * "Photo: {author}, {licence} (cropped), via Wikimedia Commons", linked. CC BY
 * and BY-SA licences ask for the crop to be said; CC0 asks for nothing.
 */
export function IndyCarPhotoCreditLine({
  photo
}: {
  photo: IndyCarPhotoImage
}) {
  if (photo.creditDate) {
    return (
      <>
        Photo: <External href={photo.commonsUrl}>{photo.author}</External>,{" "}
        <External href={photo.licenceUrl}>{photo.licence}</External>,{" "}
        {photo.creditDate}, via{" "}
        <External href={photo.commonsUrl}>Wikimedia Commons</External>
      </>
    )
  }
  return (
    <>
      Photo: <External href={photo.commonsUrl}>{photo.author}</External>,{" "}
      <External href={photo.licenceUrl}>{photo.licence}</External>
      {creditNotesCrop(photo) ? " (cropped)" : null}, via{" "}
      <External href={photo.commonsUrl}>Wikimedia Commons</External>
    </>
  )
}

/** A photograph with its caption and credit button. */
export function IndyCarPhotoFigure({
  photo,
  mobileSrc,
  sizes = "(min-width: 768px) 50vw, 100vw",
  priority = false
}: {
  photo: IndyCarPhotoImage
  /** A 4:5 crop of the same photograph for phones. */
  mobileSrc?: string | null
  sizes?: string
  /** The page's largest first-screen image: loaded eagerly. */
  priority?: boolean
}) {
  return (
    <figure
      data-indycar-photo=""
      className="bg-card min-w-0 self-start overflow-hidden rounded-lg border"
    >
      <div className="relative">
        <picture>
          {mobileSrc ? (
            <source media="(max-width: 767px)" srcSet={mobileSrc} />
          ) : null}
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP files with their own srcset */}
          <img
            src={photo.src}
            srcSet={photo.srcSet}
            sizes={sizes}
            width={photo.width}
            height={photo.height}
            alt={photo.alt}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            decoding="async"
            className={
              mobileSrc
                ? "indycar-photo-art h-auto w-full object-cover"
                : "aspect-video h-auto w-full object-cover"
            }
          />
        </picture>
        <PhotoAttribution>
          <p>
            <IndyCarPhotoCreditLine photo={photo} />
          </p>
        </PhotoAttribution>
      </div>
      <figcaption className="p-3">
        <p className="break-words text-sm">{photo.caption}</p>
      </figcaption>
    </figure>
  )
}
