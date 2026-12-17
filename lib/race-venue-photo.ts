/**
 * The photograph a race page opens with: one resolver for upcoming races,
 * finished races and the 2025 history pages.
 *
 * Every candidate is keyed by circuit slug (`slugify(circuit.name)`, the key
 * the circuit hubs use), never by a name, a country or a series alone, so a
 * race can only ever show a photograph of its own circuit. Order:
 *
 *  1. a photograph filed for this exact race, if it was taken at this circuit;
 *  2. a photograph of this series' cars at this circuit, filed for another
 *     season (Formula 1 keeps its own venue photographs, as before);
 *  3. the circuit hub's credited hero photograph;
 *  4. for IndyCar, the venue guide's credited photograph.
 *
 * A photograph of the same circuit may appear on any edition of a race held
 * there, and a circuit hub photograph on any race at that circuit (confirmed
 * by the site owner, 15 December 2026). A photograph is never used for a
 * different circuit.
 *
 * With none of those the page shows its designed no-photo state, never a
 * stock series picture. The credit line travels with the photograph.
 */

import {
  CIRCUIT_PHOTOS,
  circuitPhotoSrc,
  nightHeroPhoto,
  type CircuitPhoto,
  type NightHeroPhoto
} from "@/data/circuit-photos"
import { INDYCAR_VENUE_PHOTOS } from "@/data/indycar-venue-photos"
import { RACE_CARD_PHOTOS, type RaceCardPhoto } from "@/data/race-card-photos"
import { RACE_PHOTO_VENUES } from "@/data/race-photo-venues"
import {
  raceCardPhotoCredit,
  type RaceCardImage,
  type RaceImageCredit
} from "@/lib/race-series-image"
import { slugify } from "@/lib/series"

export type RaceVenuePhotoOrigin =
  | "race"
  | "series-at-circuit"
  | "circuit-hub"
  | "indycar-venue"

export type RaceVenuePhoto = {
  origin: RaceVenuePhotoOrigin
  /** The circuit the photograph shows. Equals the race's circuit slug. */
  circuitSlug: string
  src: string
  alt: string
  credit: RaceImageCredit
  /** Separate crops and a caption for the race page hero. */
  hero: RaceCardImage["hero"]
  /** Set for a night photograph, which the hero darkens and credits itself. */
  night: NightHeroPhoto | null
}

export type RaceVenueInput = {
  slug?: string | null
  series?: { slug?: string | null } | null
  circuit?: { name?: string | null } | null
}

/** The circuit hub slug for a race's circuit. */
export function raceCircuitSlug(race: RaceVenueInput): string | null {
  const name = race.circuit?.name?.trim()
  return name ? slugify(name) : null
}

function sourceNameFor(url: string): string | undefined {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "")
    if (host === "commons.wikimedia.org") return undefined
    if (host.endsWith("flickr.com")) return "Flickr"
    if (host.endsWith("pexels.com")) return "Pexels"
    return host
  } catch {
    return undefined
  }
}

function fromRaceCardPhoto(
  photo: RaceCardPhoto,
  origin: RaceVenuePhotoOrigin,
  circuitSlug: string
): RaceVenuePhoto {
  return {
    origin,
    circuitSlug,
    src: photo.src,
    alt: photo.alt,
    credit: raceCardPhotoCredit(photo),
    hero: photo.hero ?? null,
    night: null
  }
}

function fromCircuitPhoto(
  photo: CircuitPhoto,
  circuitName: string
): RaceVenuePhoto | null {
  const widest = photo.sizes[photo.sizes.length - 1]
  if (!widest) return null
  const night = nightHeroPhoto(photo)
  const base =
    photo.sizes.find(size => size.width === 1200) ?? photo.sizes[0] ?? widest
  const mobile = photo.mobile
  const sourceName = sourceNameFor(photo.sourcePageUrl)
  const alt = photo.alt?.trim() || `The ${circuitName} circuit`
  return {
    origin: "circuit-hub",
    circuitSlug: photo.circuitSlug,
    src: circuitPhotoSrc(photo, base.width),
    alt,
    credit: {
      author: photo.author,
      licence: photo.licence,
      licenceUrl: photo.licenceUrl,
      commonsUrl: photo.sourcePageUrl,
      ...(sourceName ? { sourceName } : {})
    },
    hero: {
      width: base.width,
      height: base.height,
      large: {
        src: circuitPhotoSrc(photo, widest.width),
        width: widest.width,
        height: widest.height
      },
      mobile: mobile
        ? {
            src: `/images/circuits/${photo.circuitSlug}/${mobile.file}`,
            width: mobile.width,
            height: mobile.height
          }
        : {
            src: circuitPhotoSrc(photo, base.width),
            width: base.width,
            height: base.height
          },
      caption: photo.caption?.trim() ?? ""
    },
    night
  }
}

function seriesOf(race: RaceVenueInput): string | null {
  return race.series?.slug?.trim().toLowerCase() || null
}

function venueOf(photo: RaceCardPhoto) {
  return photo.anyVenue ? undefined : RACE_PHOTO_VENUES[photo.src]
}

/** The photograph a race page should open with, or null for none. */
export function resolveRaceVenuePhoto(
  race: RaceVenueInput
): RaceVenuePhoto | null {
  const circuitSlug = raceCircuitSlug(race)
  if (!circuitSlug) return null
  const slug = race.slug?.trim()
  const series = seriesOf(race)

  if (slug) {
    const own = RACE_CARD_PHOTOS.find(
      photo =>
        venueOf(photo)?.circuitSlug === circuitSlug &&
        photo.races.some(entry => entry.slug === slug)
    )
    if (own) return fromRaceCardPhoto(own, "race", circuitSlug)
  }

  if (series) {
    const sameSeries = RACE_CARD_PHOTOS.find(photo => {
      const venue = venueOf(photo)
      return venue?.circuitSlug === circuitSlug && venue.series.includes(series)
    })
    if (sameSeries) {
      return fromRaceCardPhoto(sameSeries, "series-at-circuit", circuitSlug)
    }
  }

  const hero = CIRCUIT_PHOTOS.find(
    photo => photo.circuitSlug === circuitSlug && photo.slot === "photo-hero"
  )
  const hub = hero
    ? fromCircuitPhoto(hero, race.circuit?.name?.trim() ?? circuitSlug)
    : null
  if (hub) return hub

  if (series === "indycar") {
    const venue = INDYCAR_VENUE_PHOTOS[circuitSlug]
    const photo =
      venue?.hero ??
      venue?.overview ??
      venue?.["where-to-sit"] ??
      venue?.["getting-there"]
    if (photo) {
      const sourceName = sourceNameFor(photo.commonsUrl)
      return {
        origin: "indycar-venue",
        circuitSlug,
        src: photo.src,
        alt: photo.alt,
        credit: {
          author: photo.author,
          licence: photo.licence,
          licenceUrl: photo.licenceUrl,
          commonsUrl: photo.commonsUrl,
          ...(sourceName ? { sourceName } : {}),
          ...(photo.creditDate ? { creditDate: photo.creditDate } : {})
        },
        hero: null,
        night: null
      }
    }
  }

  return null
}

/**
 * The race's image with the stored-circuit-image path replaced by the
 * resolver: a venue photograph, or none. The fallback fields (title, circuit
 * type) are kept so the no-photo state can still be designed.
 */
export function raceHeroImage(
  base: RaceCardImage,
  venue: RaceVenuePhoto | null
): RaceCardImage {
  if (!venue || venue.night) {
    return { ...base, src: null, credit: null, hero: null }
  }
  return {
    ...base,
    src: venue.src,
    alt: venue.alt,
    credit: venue.credit,
    hero: venue.hero
  }
}
