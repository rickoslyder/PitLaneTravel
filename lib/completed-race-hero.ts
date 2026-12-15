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
  /** The circuit this photograph shows: always the race's own circuit. */
  circuitSlug?: string
  /** A narrower file for phones, when the photograph has one. */
  mobile?: IndyCarPhotoImage
}

/**
 * A photograph of a modern building or stand in France, Qatar or Bahrain needs
 * a free licence stated on its own file page, so a borrowed photograph must
 * carry one. Every credited photograph here does; this keeps it so.
 */
const FREE_LICENCE = /^(?:CC BY|CC0|Public domain)/i

function isFree(licence: string): boolean {
  return FREE_LICENCE.test(licence.trim())
}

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
 * photograph. A photograph of another venue or of another series' cars is
 * never borrowed: with none left, the hero keeps the circuit drawing. Every
 * candidate carries a free-licence credit, and `circuitSlug` on the result is
 * the race's own circuit.
 */
export function completedRaceHeroPhoto(
  race: CompletedHeroInput,
  circuitRaces: readonly CircuitRaceRef[] = []
): CompletedHeroPhoto | null {
  const slug = race.slug?.trim()
  if (!slug) return null
  const seriesSlug = race.series?.slug?.trim().toLowerCase() ?? null

  const circuitName = race.circuit?.name?.trim()
  const circuitSlug = circuitName ? slugify(circuitName) : null

  const sameSeries = cardPhotoFor(
    circuitRaces,
    ref => ref.slug !== slug && ref.seriesSlug === seriesSlug
  )
  if (sameSeries && circuitSlug && isFree(sameSeries.licence)) {
    return { ...fromRaceCardPhoto(sameSeries), circuitSlug }
  }

  if (circuitSlug && seriesSlug === "indycar") {
    const venue = INDYCAR_VENUE_PHOTOS[circuitSlug]
    const photo =
      venue?.hero ??
      venue?.overview ??
      venue?.["where-to-sit"] ??
      venue?.["getting-there"]
    if (photo && isFree(photo.licence)) {
      return { ...photo, circuitSlug, mobile: venue?.["hero-mobile"] }
    }
  }

  if (circuitSlug) {
    const hero = CIRCUIT_PHOTOS.find(
      photo =>
        photo.circuitSlug === circuitSlug &&
        photo.slot === "photo-hero" &&
        !photo.night &&
        isFree(photo.licence)
    )
    const converted = hero ? fromCircuitPhoto(hero, circuitName ?? "") : null
    if (converted) return { ...converted, circuitSlug: hero?.circuitSlug }
  }

  return null
}
