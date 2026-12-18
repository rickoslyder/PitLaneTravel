import { RacePhotoCredit } from "@/components/races/race-photo-credit"
import type { IndyCarPhotoImage } from "@/data/indycar-venue-photos"
import { cn } from "@/lib/utils"

/** A one-pixel image, so the size not on screen downloads nothing. */
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACw="

function Photo({
  photo,
  hideAt,
  className,
  onError
}: {
  photo: IndyCarPhotoImage
  /** Media query where this crop is not shown. */
  hideAt: string
  className: string
  onError: () => void
}) {
  return (
    <picture className="contents">
      <source media={hideAt} srcSet={BLANK} />
      <img
        src={photo.src}
        srcSet={photo.srcSet}
        sizes="(min-width: 1280px) 1232px, 100vw"
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        fetchPriority="high"
        decoding="async"
        onError={onError}
        className={cn("absolute inset-0 size-full object-cover", className)}
      />
    </picture>
  )
}

/** The phone crop under 768px, the wide one from there up. */
export function RaceVenueHeroImages({
  photo,
  mobilePhoto,
  onError
}: {
  photo: IndyCarPhotoImage
  mobilePhoto: IndyCarPhotoImage | null
  onError: () => void
}) {
  return (
    <>
      <Photo
        photo={mobilePhoto ?? photo}
        hideAt="(min-width: 768px)"
        className="md:hidden"
        onError={onError}
      />
      <Photo
        photo={photo}
        hideAt="(max-width: 767px)"
        className="hidden md:block"
        onError={onError}
      />
    </>
  )
}

function Credit({
  photo,
  className,
  expanded
}: {
  photo: IndyCarPhotoImage
  className: string
  expanded: boolean
}) {
  return (
    <div
      data-race-photo-credit-anchor=""
      data-race-credit-top=""
      data-race-venue-credit=""
      className={cn("max-w-full", className)}
    >
      <RacePhotoCredit
        expanded={expanded}
        credit={{
          author: photo.author,
          authorUrl: photo.commonsUrl,
          licence: photo.licence,
          licenceUrl: photo.licenceUrl,
          commonsUrl: photo.commonsUrl
        }}
      />
    </div>
  )
}

/** Each crop carries its own credit, top right. */
export function RaceVenueHeroCredits({
  photo,
  mobilePhoto,
  expanded = false
}: {
  photo: IndyCarPhotoImage
  mobilePhoto: IndyCarPhotoImage | null
  expanded?: boolean
}) {
  return (
    <>
      <Credit
        photo={mobilePhoto ?? photo}
        className="md:hidden"
        expanded={expanded}
      />
      <Credit photo={photo} className="hidden md:block" expanded={expanded} />
    </>
  )
}

/** The captions under the hero, matching the crop on screen. */
export function RaceVenueHeroCaption({
  photo,
  mobilePhoto
}: {
  photo: IndyCarPhotoImage
  mobilePhoto: IndyCarPhotoImage | null
}) {
  return (
    <p className="attribution px-4 pt-1 sm:px-0" data-race-hero-caption="">
      <span className="md:hidden">{(mobilePhoto ?? photo).caption}</span>
      <span className="hidden md:inline">{photo.caption}</span>
    </p>
  )
}
