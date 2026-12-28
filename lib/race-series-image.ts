/**
 * Which photo a race card may show.
 *
 * `circuits.image_url` is mostly Formula 1 photography of that venue. Every
 * series that shares the circuit used to inherit it, so a MotoGP or Formula E
 * card could show an F1 car. Each photograph now carries a `seriesScope`: a
 * card falls back to the stored one only when the scope takes in its series,
 * and a URL with no registry entry counts as Formula 1 only.
 *
 * Licensed photos for other series are added in `RACE_SERIES_IMAGE_OVERRIDES`
 * (one event by race slug, or every season of a series at a circuit). A
 * per-race `raceImageUrl` wins over both when a caller has one. Nothing here
 * reads a new database column, so the cards work before any later migration.
 */

import {
  RACE_CARD_MAPS,
  RACE_CARD_PHOTOS,
  type RaceCardPhotoHero
} from "@/data/race-card-photos"
import {
  circuitTypeForName,
  type CircuitType
} from "@/data/indycar-circuit-types"
import { nascarVenuePhotos } from "@/data/nascar/venue-photos"
import { creditNotesCrop } from "@/lib/credit-crop"
import { formatRaceCalendarDate } from "@/lib/race-datetime"
import {
  photoAllowsSeries,
  type PhotoSeriesScope
} from "@/lib/photo-series-scope"
import { isMissingRaceImage } from "@/lib/race-image"
import { slugify } from "@/lib/series"

export { creditNotesCrop }

/** Series whose venue photo lives on `circuits.image_url`. */
export const CIRCUIT_PHOTO_SERIES_SLUG = "f1"

export type RaceImageCredit = {
  author: string
  licence: string
  licenceUrl: string
  /** The file page: Wikimedia Commons, or the site named in `sourceName`. */
  commonsUrl: string
  /** The photo site, when the file page is not on Wikimedia Commons. */
  sourceName?: string
  /** Links the photographer's name, where the credit asks for it. */
  authorUrl?: string
  /** A publication date to cite instead of a licence, where the source asks. */
  creditDate?: string
  /**
   * Set when the card shows a map drawing from OpenStreetMap data rather than
   * a photograph. `author` is then the data holder and `commonsUrl` its
   * copyright page, and the credit reads "Map data ©", never "Photo:".
   */
  kind?: "map"
}

/** The public credit for a photograph hosted on this site. */
export function raceCardPhotoCredit(photo: RaceImageCredit): RaceImageCredit {
  return {
    author: photo.author,
    licence: photo.licence,
    licenceUrl: photo.licenceUrl,
    commonsUrl: photo.commonsUrl,
    ...(photo.sourceName ? { sourceName: photo.sourceName } : {}),
    ...(photo.authorUrl ? { authorUrl: photo.authorUrl } : {}),
    ...(photo.creditDate ? { creditDate: photo.creditDate } : {}),
    ...(photo.kind ? { kind: photo.kind } : {})
  }
}

export type RaceSeriesImageOverride = {
  /** Public image URL. Local files are served from this site. */
  imageUrl: string
  /** One event. Checked before a series-and-circuit entry. */
  raceSlug?: string
  /** Championship slug, for example "motogp" or "formula-e". */
  seriesSlug?: string
  /** Circuit name. Required together with seriesSlug. */
  circuitName?: string
  /** What the photograph shows. Used instead of the card caption. */
  alt?: string
  credit?: RaceImageCredit
  hero?: RaceCardPhotoHero
}

/**
 * Licensed photographs for races that must not use the Formula 1 venue photo.
 * One row per race. The files live on this site.
 */
export const RACE_SERIES_IMAGE_OVERRIDES: readonly RaceSeriesImageOverride[] = [
  ...RACE_CARD_PHOTOS.flatMap(photo => {
    const credit = raceCardPhotoCredit(photo)
    return photo.races.map(race => ({
      raceSlug: race.slug,
      imageUrl: photo.src,
      alt: photo.alt,
      credit,
      ...(photo.hero ? { hero: photo.hero } : {})
    }))
  }),
  // Locator maps, for races with no free-licence photograph of the venue.
  ...RACE_CARD_MAPS.flatMap(map => {
    const credit: RaceImageCredit = {
      author: map.credit.holder,
      licence: map.credit.licence,
      licenceUrl: map.credit.licenceUrl,
      commonsUrl: map.credit.holderUrl,
      sourceName: "OpenStreetMap",
      kind: "map"
    }
    return map.races.map(race => ({
      raceSlug: race.slug,
      imageUrl: map.src,
      alt: map.alt,
      credit
    }))
  }),
  // NASCAR shows the venue photograph its hub and race pages already use.
  ...nascarVenuePhotos().map(({ venueSlug, photo }) => ({
    seriesSlug: "nascar",
    circuitName: venueSlug,
    imageUrl: photo.src,
    alt: photo.alt,
    credit: raceCardPhotoCredit(photo)
  }))
]

/**
 * Which series each stored venue photograph may appear on, by the URL held in
 * `circuits.image_url`. A URL with no entry counts as Formula 1 photography.
 */
export const STORED_IMAGE_SCOPES: ReadonlyMap<string, PhotoSeriesScope> =
  new Map(
    RACE_CARD_PHOTOS.flatMap(photo =>
      [photo.src, photo.circuitImageUrl].flatMap(url =>
        url ? [[url, photo.seriesScope] as const] : []
      )
    )
  )

const UNREGISTERED_STORED_IMAGE_SCOPE: PhotoSeriesScope = ["f1"]

/**
 * Credits for Formula 1 venue photos stored in `circuits.image_url`, keyed by
 * that URL. A card that falls through to the stored photo shows this credit.
 */
export const CIRCUIT_IMAGE_CREDITS: ReadonlyMap<
  string,
  { alt: string; credit: RaceImageCredit }
> = new Map(
  RACE_CARD_PHOTOS.flatMap(photo =>
    photo.circuitImageUrl
      ? [
          [
            photo.circuitImageUrl,
            {
              alt: photo.alt,
              credit: raceCardPhotoCredit(photo)
            }
          ] as const
        ]
      : []
  )
)

export type RaceCardImageSource = {
  id?: string
  name?: string | null
  slug?: string | null
  country?: string | null
  date?: string | null
  /**
   * Optional per-race photo. Not selected from the database today.
   * When a later change passes it, it wins over the circuit photo.
   */
  raceImageUrl?: string | null
  series?: {
    slug?: string | null
    short_name?: string | null
    accent_color?: string | null
  } | null
  circuit?: {
    name?: string | null
    country?: string | null
    image_url?: string | null
    timezone_id?: string | null
  } | null
}

export type RaceCardFallback = {
  title: string
  circuitName: string | null
  series: string | null
  accentColor: string | null
  country: string | null
  dateLabel: string | null
  /** Layout family from data, or null when none is on file. */
  circuitType: CircuitType | null
  alt: string
}

export type RaceCardImage = {
  src: string | null
  alt: string
  credit: RaceImageCredit | null
  /** Set when the race page hero has its own files and caption. */
  hero: RaceCardPhotoHero | null
  fallback: RaceCardFallback
}

function clean(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function sameKey(left: string | null | undefined, right: string): boolean {
  const value = clean(left)
  if (!value) return false
  return slugify(value) === slugify(right)
}

/** True when this championship may use the shared venue photo. */
export function seriesUsesCircuitPhoto(
  series: RaceCardImageSource["series"]
): boolean {
  const slug = clean(series?.slug)?.toLowerCase()
  if (slug) return slug === CIRCUIT_PHOTO_SERIES_SLUG
  const shortName = clean(series?.short_name)?.toLowerCase()
  return shortName === CIRCUIT_PHOTO_SERIES_SLUG
}

function usableImage(src: string | null | undefined): string | null {
  const trimmed = clean(src)
  if (!trimmed || isMissingRaceImage(trimmed)) return null
  return trimmed
}

function matchingOverride(
  source: RaceCardImageSource,
  overrides: readonly RaceSeriesImageOverride[]
): RaceSeriesImageOverride | null {
  const raceSlug = clean(source.slug)
  if (raceSlug) {
    const byRace = overrides.find(
      entry =>
        entry.raceSlug &&
        sameKey(entry.raceSlug, raceSlug) &&
        usableImage(entry.imageUrl)
    )
    if (byRace) return byRace
  }

  const seriesSlug = clean(source.series?.slug)
  const circuitName = clean(source.circuit?.name)
  if (!seriesSlug || !circuitName) return null
  return (
    overrides.find(
      entry =>
        !entry.raceSlug &&
        entry.seriesSlug &&
        entry.circuitName &&
        sameKey(entry.seriesSlug, seriesSlug) &&
        sameKey(entry.circuitName, circuitName) &&
        usableImage(entry.imageUrl)
    ) ?? null
  )
}

export function resolveRaceImage(
  source: RaceCardImageSource,
  overrides: readonly RaceSeriesImageOverride[] = RACE_SERIES_IMAGE_OVERRIDES
): string | null {
  const racePhoto = usableImage(source.raceImageUrl)
  if (racePhoto) return racePhoto
  const override = matchingOverride(source, overrides)
  if (override) return usableImage(override.imageUrl)
  return storedCircuitImage(source)
}

/**
 * The venue's stored photograph, when its series scope takes in this race. A
 * series other than Formula 1 also needs the photograph's credit on record.
 */
function storedCircuitImage(source: RaceCardImageSource): string | null {
  const stored = usableImage(source.circuit?.image_url)
  if (!stored) return null
  const scope =
    STORED_IMAGE_SCOPES.get(stored) ?? UNREGISTERED_STORED_IMAGE_SCOPE
  if (seriesUsesCircuitPhoto(source.series)) {
    return photoAllowsSeries(scope, CIRCUIT_PHOTO_SERIES_SLUG) ? stored : null
  }
  const series = clean(source.series?.slug) ?? clean(source.series?.short_name)
  if (!series || !CIRCUIT_IMAGE_CREDITS.has(stored)) return null
  return photoAllowsSeries(scope, series) ? stored : null
}

export function raceImageAlt(source: {
  name?: string | null
  country?: string | null
  dateLabel?: string | null
  series?: string | null
  circuitName?: string | null
}): string {
  const raceName = clean(source.name)
  const circuitName = clean(source.circuitName)
  const series = clean(source.series)
  const country = clean(source.country)
  const dateLabel = clean(source.dateLabel)
  const title = raceName || circuitName || "Race"
  const seriesAlreadyInTitle =
    series != null && title.toLowerCase().includes(series.toLowerCase())
  const headline =
    series && !seriesAlreadyInTitle ? `${series} ${title}` : title
  const at = circuitName && circuitName !== title ? ` at ${circuitName}` : ""
  const place = country ? `, ${country}` : ""
  const when = dateLabel ? `, ${dateLabel}` : ""
  return `${headline}${at}${place}${when}`
}

export function raceCardImage(
  source: RaceCardImageSource,
  overrides?: readonly RaceSeriesImageOverride[]
): RaceCardImage {
  const src = resolveRaceImage(source, overrides)
  const override = usableImage(source.raceImageUrl)
    ? null
    : matchingOverride(source, overrides ?? RACE_SERIES_IMAGE_OVERRIDES)
  const credited =
    override && src === usableImage(override.imageUrl)
      ? override
      : src && !usableImage(source.raceImageUrl)
        ? (CIRCUIT_IMAGE_CREDITS.get(src) ?? null)
        : null
  const circuitName = clean(source.circuit?.name)
  const series = clean(source.series?.short_name)
  const country = clean(source.country) || clean(source.circuit?.country)
  const dateLabel = source.date
    ? clean(
        formatRaceCalendarDate(
          source.date,
          undefined,
          source.circuit?.timezone_id
        )
      )
    : null
  const title = clean(source.name) || circuitName || "Race"
  const described = raceImageAlt({
    name: title,
    circuitName,
    series,
    country,
    dateLabel
  })
  const alt = credited?.alt?.trim() || described
  return {
    src,
    alt,
    credit: credited?.credit ?? null,
    hero:
      override && src === usableImage(override.imageUrl)
        ? (override.hero ?? null)
        : null,
    fallback: {
      title,
      circuitName: circuitName && circuitName !== title ? circuitName : null,
      series,
      accentColor: clean(source.series?.accent_color),
      country,
      dateLabel,
      circuitType: circuitTypeForName(circuitName),
      alt: described
    }
  }
}

/**
 * Hosted card photographs whose subject is cars, riders or drivers rather than
 * the venue. Everything not listed is a venue photograph. Surfaces that show
 * venue photos only (the home race shelf) leave these out.
 */
const RACE_ACTION_SHOTS: ReadonlySet<string> = new Set(
  [
    "bahrain-formula-1",
    "bahrain-wec-race-2022",
    "bahrain-wec-start-2022",
    "baku-formula-1",
    "barcelona-formula-1",
    "buriram-motogp",
    "catalunya-motogp",
    "assen-motogp",
    "chang-circuit-track-view-2018",
    "cota-motogp",
    "imola-formula-1",
    "interlagos-formula-1",
    "istanbul-park-formula-1",
    "las-vegas-formula-1",
    "lusail-motogp",
    "lusail-sunset-floodlights-2021",
    "mexico-city-formula-e",
    "monza-formula-1",
    "montreal-formula-1",
    "portimao-motogp",
    "red-bull-ring-formula-1",
    "red-bull-ring-motogp",
    "sepang-motogp-2014-pack",
    "shanghai-formula-1",
    "silverstone-formula-1",
    "silverstone-motogp",
    "spa-wec-hypercar-start-2024",
    "suzuka-formula-1",
    "yas-marina-formula-1-night"
  ].map(name => `/images/race-cards/${name}.webp`)
)

export type RaceCardPhotoKind = "venue" | "action" | "map"

const RACE_MAP_FILES: ReadonlySet<string> = new Set(
  RACE_CARD_MAPS.map(map => map.src)
)

export function raceCardPhotoKind(src: string): RaceCardPhotoKind {
  if (RACE_MAP_FILES.has(src)) return "map"
  return RACE_ACTION_SHOTS.has(src) ? "action" : "venue"
}

/** First card that can paint a series-correct photo. Designed cards are skipped. */
export function firstRaceIdWithImage(
  races: readonly RaceCardImageSource[]
): string | undefined {
  return races.find(race => race.id && resolveRaceImage(race))?.id
}

/**
 * A short caption for a hosted photograph that shows another series at the
 * same circuit. Formula 1 cards at Lusail show 2015 MotoGP action, so the
 * card says so rather than implying it is Formula 1.
 */
const RACE_PHOTO_CAPTIONS: Readonly<Record<string, string>> = {
  "/images/race-cards/lusail-motogp.webp": "2015 MotoGP action"
}

export function racePhotoCaption(
  source: RaceCardImageSource,
  overrides?: readonly RaceSeriesImageOverride[]
): string | null {
  if (!seriesUsesCircuitPhoto(source.series)) return null
  const src = resolveRaceImage(source, overrides)
  return src ? (RACE_PHOTO_CAPTIONS[src] ?? null) : null
}
