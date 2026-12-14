import {
  CIRCUIT_PHOTOS,
  circuitPhotoSrc,
  circuitPhotoSrcSet,
  type CircuitPhoto
} from "@/data/circuit-photos"
import { RACE_CARD_PHOTOS, type RaceCardPhoto } from "@/data/race-card-photos"
import {
  INDYCAR_VENUE_PHOTOS,
  type IndyCarPhotoImage
} from "@/data/indycar-venue-photos"
import { slugify } from "@/lib/series"

/**
 * A credited photograph for the hero of a finished race whose own page has no
 * picture. Same shape as an IndyCar venue photo, so the venue hero can show it
 * too. `sourceName` is set when the file page is not on Wikimedia Commons.
 */
export type CompletedHeroPhoto = IndyCarPhotoImage & {
  sourceName?: string
  /** A narrower file for phones, when the photograph has one. */
  mobile?: IndyCarPhotoImage
}

/**
 * Freedom-of-panorama limits apply in these countries: a photograph of a
 * modern building or stand needs a free licence on its own file page, so the
 * shared circuit photographs are not reused for them.
 */
const PANORAMA_LIMITED_COUNTRIES = new Set(["qatar", "bahrain", "france"])

function sourceNameFor(url: string): string | undefined {
  const host = new URL(url).hostname.replace(/^www\./, "")
  if (host === "commons.wikimedia.org") return undefined
  if (host.endsWith("flickr.com")) return "Flickr"
  if (host.endsWith("pexels.com")) return "Pexels"
  return host
}

function fromRaceCardPhoto(photo: RaceCardPhoto): CompletedHeroPhoto {
  const hero = photo.hero
  const base = {
    alt: photo.alt,
    caption: hero?.caption ?? photo.alt,
    author: photo.author,
    licence: photo.licence,
    licenceUrl: photo.licenceUrl,
    commonsUrl: photo.commonsUrl
  }
  const sourceName = photo.sourceName
  return {
    ...base,
    ...(sourceName ? { sourceName } : {}),
    src: hero?.large.src ?? photo.src,
    srcSet: hero
      ? `${photo.src} ${hero.width}w, ${hero.large.src} ${hero.large.width}w`
      : undefined,
    width: hero?.large.width ?? 1600,
    height: hero?.large.height ?? 900,
    ...(hero
      ? {
          mobile: {
            ...base,
            src: hero.mobile.src,
            width: hero.mobile.width,
            height: hero.mobile.height
          }
        }
      : {})
  }
}

function fromCircuitPhoto(
  photo: CircuitPhoto,
  circuitName: string
): CompletedHeroPhoto | null {
  const widest = photo.sizes[photo.sizes.length - 1]
  if (!widest) return null
  const sourceName = sourceNameFor(photo.sourcePageUrl)
  const base = {
    alt: photo.alt ?? `The ${circuitName} circuit`,
    caption: photo.caption ?? photo.alt ?? "",
    author: photo.author,
    licence: photo.licence,
    licenceUrl: photo.licenceUrl,
    commonsUrl: photo.sourcePageUrl
  }
  return {
    ...base,
    ...(sourceName ? { sourceName } : {}),
    src: circuitPhotoSrc(photo, widest.width),
    srcSet: circuitPhotoSrcSet(photo),
    width: widest.width,
    height: widest.height,
    ...(photo.mobile
      ? {
          mobile: {
            ...base,
            src: `/images/circuits/${photo.circuitSlug}/${photo.mobile.file}`,
            width: photo.mobile.width,
            height: photo.mobile.height
          }
        }
      : {})
  }
}

export type CompletedHeroInput = {
  slug?: string | null
  country?: string | null
  series?: { slug?: string | null } | null
  circuit?: { name?: string | null; country?: string | null } | null
}

/** A race, in any season or series, held at the same circuit as this one. */
export type CircuitRaceRef = {
  slug?: string | null
  seriesSlug?: string | null
}

function cardPhotoFor(
  refs: readonly CircuitRaceRef[],
  match: (ref: CircuitRaceRef) => boolean
): RaceCardPhoto | undefined {
  const slugs = new Set(
    refs.filter(match).flatMap(ref => (ref.slug ? [ref.slug] : []))
  )
  return RACE_CARD_PHOTOS.find(
    photo => !photo.anyVenue && photo.races.some(entry => slugs.has(entry.slug))
  )
}

/**
 * The photograph for a finished race's hero when it has none of its own.
 * `circuitRaces` lists the races at the same circuit (any season or series),
 * so a photo is only borrowed from a race that was run at this venue.
 *
 * Order: (1) a photograph filed for another season of this series at this
 * circuit, (2) the IndyCar venue photograph, or the circuit guide's hero
 * photograph, (3) a credited photograph of the series' car that names no
 * venue. A photograph of another series' cars is never borrowed. Every candidate carries a credit; none is
 * returned without one. Null leaves the hero on the circuit drawing.
 */
export function completedRaceHeroPhoto(
  race: CompletedHeroInput,
  circuitRaces: readonly CircuitRaceRef[] = []
): CompletedHeroPhoto | null {
  const slug = race.slug?.trim()
  if (!slug) return null
  const seriesSlug = race.series?.slug?.trim().toLowerCase() ?? null

  const sameSeries = cardPhotoFor(
    circuitRaces,
    ref => ref.slug !== slug && ref.seriesSlug === seriesSlug
  )
  if (sameSeries) return fromRaceCardPhoto(sameSeries)

  const country = (race.circuit?.country ?? race.country ?? "")
    .trim()
    .toLowerCase()
  const panoramaLimited = PANORAMA_LIMITED_COUNTRIES.has(country)
  const circuitName = race.circuit?.name?.trim()
  const circuitSlug = circuitName ? slugify(circuitName) : null

  if (circuitSlug && seriesSlug === "indycar") {
    const venue = INDYCAR_VENUE_PHOTOS[circuitSlug]
    const photo =
      venue?.hero ??
      venue?.overview ??
      venue?.["where-to-sit"] ??
      venue?.["getting-there"]
    if (photo) return { ...photo, mobile: venue?.["hero-mobile"] }
  }

  if (circuitSlug && !panoramaLimited) {
    const hero = CIRCUIT_PHOTOS.find(
      photo =>
        photo.circuitSlug === circuitSlug &&
        photo.slot === "photo-hero" &&
        !photo.night
    )
    const converted = hero ? fromCircuitPhoto(hero, circuitName ?? "") : null
    if (converted) return converted
  }

  if (seriesSlug) {
    const seriesPhoto = RACE_CARD_PHOTOS.find(
      photo =>
        photo.anyVenue &&
        photo.races.some(entry =>
          entry.slug.endsWith(`-${seriesSlug}-${entry.slug.slice(-4)}`)
        )
    )
    if (seriesPhoto) return fromRaceCardPhoto(seriesPhoto)
  }
  return null
}
