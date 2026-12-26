import { PhotoAttribution } from "@/components/photos/photo-attribution"
import { OpenStreetMapDataCredit } from "@/components/maps/track-map-figure"
import type { RaceHeroMap } from "@/data/race-hero-maps"
import type { RaceCardPhotoHero } from "@/data/race-card-photos"

const FILL = "absolute inset-0 size-full object-cover"
const PHONE = "(max-width: 767px)"

/**
 * A map illustration filling the hero: the tall file under 768px, the wide one
 * from there up, drawn once per theme. Both images are lazy, so the theme that
 * is not on screen downloads nothing.
 */
export function RaceHeroMapImages({
  map,
  onError
}: {
  map: RaceHeroMap
  onError: () => void
}) {
  return (
    <>
      {(["light", "dark"] as const).map(theme => (
        <picture
          key={theme}
          className={
            theme === "light" ? "block dark:hidden" : "hidden dark:block"
          }
          data-race-hero-map-theme={theme}
        >
          <source
            media={PHONE}
            srcSet={map.tall[theme].src}
            width={map.tall[theme].width}
            height={map.tall[theme].height}
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized files, one per crop and theme */}
          <img
            src={map.wide[theme].src}
            width={map.wide[theme].width}
            height={map.wide[theme].height}
            alt={map.alt}
            loading="lazy"
            fetchPriority="high"
            decoding="async"
            onError={onError}
            className={FILL}
          />
        </picture>
      ))}
    </>
  )
}

/** A race-card photograph with its own phone crop and larger file. */
export function RaceHeroPhotoImages({
  src,
  alt,
  hero,
  onError
}: {
  src: string
  alt: string
  hero: RaceCardPhotoHero
  onError: () => void
}) {
  return (
    <picture className="contents">
      <source
        media={PHONE}
        srcSet={hero.mobile.src}
        width={hero.mobile.width}
        height={hero.mobile.height}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized files with their own srcset */}
      <img
        src={src}
        srcSet={`${src} ${hero.width}w, ${hero.large.src} ${hero.large.width}w`}
        sizes="100vw"
        width={hero.width}
        height={hero.height}
        alt={alt}
        fetchPriority="high"
        decoding="async"
        onError={onError}
        className={FILL}
      />
    </picture>
  )
}

/** The OpenStreetMap credit shown on a hero. */
export function RaceHeroMapCredit({
  credit
}: {
  credit: {
    licence: string
    licenceUrl: string
    holder?: string
    holderUrl?: string
  }
}) {
  return (
    <PhotoAttribution label="Map credit">
      <OpenStreetMapDataCredit
        licence={credit.licence}
        licenceUrl={credit.licenceUrl}
        holder={credit.holder}
        holderUrl={credit.holderUrl}
      />
    </PhotoAttribution>
  )
}

/** The line under the hero that says what the picture is. */
export function RaceHeroCaption({ children }: { children: string }) {
  return (
    <p className="attribution px-4 pt-1 sm:px-0" data-race-hero-caption="">
      {children}
    </p>
  )
}
