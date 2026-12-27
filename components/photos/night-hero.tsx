import { PhotoAttribution } from "@/components/photos/photo-attribution"
import type { NightHeroPhoto } from "@/data/circuit-photos"
import "@/styles/night-hero.css"

/**
 * A night photograph behind light text: the phone crop under 768px, the wide
 * one from there up, with a dark scrim over either.
 */
export function NightHeroImage({
  photo,
  onError
}: {
  photo: NightHeroPhoto
  onError?: () => void
}) {
  return (
    <>
      <picture className="contents">
        <source
          media="(max-width: 767px)"
          srcSet={photo.mobile.src}
          width={photo.mobile.width}
          height={photo.mobile.height}
        />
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
          className="absolute inset-0 size-full object-cover"
        />
      </picture>
      <div aria-hidden="true" className="night-hero-scrim absolute inset-0" />
    </>
  )
}

/** The credit button in the corner of the photograph. */
export function NightHeroCredit({ photo }: { photo: NightHeroPhoto }) {
  return (
    <PhotoAttribution data-night-hero-credit="" corner="top-right">
      <p dangerouslySetInnerHTML={{ __html: photo.creditHtml }} />
    </PhotoAttribution>
  )
}
