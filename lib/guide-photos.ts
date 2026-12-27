import {
  circuitPhotoSrc,
  circuitPhotoSrcSet,
  findCircuitPhoto,
  type CircuitPhoto
} from "@/data/circuit-photos"
import { INDYCAR_VENUE_PHOTOS } from "@/data/indycar-venue-photos"
import { RACE_CARD_PHOTOS } from "@/data/race-card-photos"
import { WHERE_TO_STAY_PHOTOS } from "@/data/guides/where-to-stay-f1-race-weekend-photos"
import { houseCreditHtml } from "@/lib/circuit-photo-credit"
import type { GuidePhotoRef } from "@/lib/guide-presentation"
import { creditNotesCrop } from "@/lib/race-series-image"

export type ResolvedGuidePhoto = {
  src: string
  /** Every width the site holds, for a hero. A card takes `src` alone. */
  srcSet?: string
  /** The size of `src`, where the site records it. */
  width?: number
  height?: number
  /** The site's own description of the photograph, else the guide's. */
  alt: string
  /** What the photograph shows, with its year, where the site records one. */
  caption?: string
  /** The site's usual credit line: author, source and licence, linked. */
  creditHtml: string
  author: string
  licence: string
  licenceUrl: string
  /** The file page: Wikimedia Commons, Flickr or Pexels. */
  sourcePageUrl: string
  /** Where that file page is, in the site's usual words. */
  sourceName: string
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function link(href: string, text: string, rel = "noopener noreferrer") {
  return `<a href="${escapeHtml(href)}" target="_blank" rel="${rel}">${escapeHtml(text)}</a>`
}

/** Where a file page is, in the site's usual words. */
function sourceNameFor(url: string): string {
  let host = ""
  try {
    host = new URL(url).hostname.toLowerCase()
  } catch {
    host = ""
  }
  if (host.endsWith("flickr.com")) return "Flickr"
  if (host.endsWith("pexels.com")) return "Pexels"
  return "Wikimedia Commons"
}

type FiledPhoto = {
  author: string
  licence: string
  licenceUrl: string
  /** The file page. */
  commonsUrl: string
  /** The photo site, when the file page is not on Wikimedia Commons. */
  sourceName?: string
  creditDate?: string
}

/**
 * "Photo: Author, Licence (cropped), via Source", the order the circuit hubs
 * use. A publication date the source asks for is cited in place of "cropped".
 */
function fileCreditHtml(photo: FiledPhoto): string {
  const source = sourceNameFor(photo.commonsUrl)
  const author = link(photo.commonsUrl, photo.author)
  const licence = link(
    photo.licenceUrl,
    photo.licence,
    "license noopener noreferrer"
  )
  if (photo.creditDate) {
    return `Photo: ${author}, ${licence}, ${escapeHtml(photo.creditDate)}, via ${link(photo.commonsUrl, source)}`
  }
  if (source === "Pexels") {
    return `Photo: ${author} / Pexels, ${licence}`
  }
  const cropped = creditNotesCrop(photo) ? " (cropped)" : ""
  return `Photo: ${author}, ${licence}${cropped}, via ${link(photo.commonsUrl, source)}`
}

function fromFiledPhoto(
  photo: FiledPhoto,
  image: {
    src: string
    srcSet?: string
    width?: number
    height?: number
    alt: string
    caption?: string
  }
): ResolvedGuidePhoto {
  return {
    ...image,
    creditHtml: fileCreditHtml(photo),
    author: photo.author,
    licence: photo.licence,
    licenceUrl: photo.licenceUrl,
    sourcePageUrl: photo.commonsUrl,
    sourceName: photo.sourceName ?? sourceNameFor(photo.commonsUrl)
  }
}

function fromCircuitPhoto(
  photo: CircuitPhoto,
  ref: GuidePhotoRef,
  use: "card" | "hero"
): ResolvedGuidePhoto {
  // A card is about 320px wide; the title photograph takes the widest file.
  const size =
    use === "card"
      ? (photo.sizes.find(entry => entry.width === 1200) ??
        photo.sizes[photo.sizes.length - 1])
      : photo.sizes[photo.sizes.length - 1]
  return {
    src: circuitPhotoSrc(photo, size.width),
    srcSet: use === "hero" ? circuitPhotoSrcSet(photo) : undefined,
    width: size.width,
    height: size.height,
    alt: photo.alt ?? ref.alt,
    caption: photo.caption,
    creditHtml: houseCreditHtml(photo.creditHtml),
    author: photo.author,
    licence: photo.licence,
    licenceUrl: photo.licenceUrl,
    sourcePageUrl: photo.sourcePageUrl,
    sourceName: sourceNameFor(photo.sourcePageUrl)
  }
}

/**
 * Looks up a photograph the site already holds and credits. Returns null for a
 * photograph that is not registered, so a guide never shows an image without
 * its credit.
 *
 * The circuit hub's photograph comes first, then the IndyCar venue's, then the
 * race card's. `raceCard` takes the race card's even when the hub has one.
 */
export function resolveGuidePhoto(
  ref: GuidePhotoRef,
  use: "card" | "hero" = "card"
): ResolvedGuidePhoto | null {
  if (ref.guidePhoto) {
    const photo = WHERE_TO_STAY_PHOTOS[ref.guidePhoto]
    if (!photo) return null
    return fromFiledPhoto(photo, {
      src: use === "hero" ? photo.src : photo.srcSet.split(" ")[0],
      srcSet: use === "hero" ? photo.srcSet : undefined,
      width: photo.width,
      height: photo.height,
      alt: photo.alt,
      caption: photo.caption
    })
  }
  if (ref.raceCard) {
    return raceCardPhoto(ref.raceSlug)
  }

  if (!ref.circuitSlug) return null
  const indycar = INDYCAR_VENUE_PHOTOS[ref.circuitSlug]
  if (!ref.slot && (ref.indycarSlot || indycar?.hero)) {
    const photo = indycar?.[ref.indycarSlot ?? "hero"]
    if (photo) {
      return fromFiledPhoto(photo, {
        src:
          use === "hero"
            ? photo.src
            : (photo.srcSet?.split(" ")[0] ?? photo.src),
        srcSet: use === "hero" ? photo.srcSet : undefined,
        width: photo.width,
        height: photo.height,
        alt: photo.alt,
        caption: photo.caption
      })
    }
  }

  const circuit = ref.slot
    ? findCircuitPhoto(ref.circuitSlug, ref.slot)
    : findCircuitPhoto(ref.circuitSlug, "photo-hero")
  if (circuit) return fromCircuitPhoto(circuit, ref, use)

  return raceCardPhoto(ref.raceSlug)
}

function raceCardPhoto(
  raceSlug: string | undefined
): ResolvedGuidePhoto | null {
  if (!raceSlug) return null
  const card = RACE_CARD_PHOTOS.find(
    photo => !photo.anyVenue && photo.races.some(race => race.slug === raceSlug)
  )
  if (!card) return null
  return fromFiledPhoto(card, {
    src: card.hero?.large.src ?? card.src,
    srcSet: card.hero
      ? `${card.src} ${card.hero.width}w, ${card.hero.large.src} ${card.hero.large.width}w`
      : undefined,
    width: card.hero?.large.width,
    height: card.hero?.large.height,
    alt: card.alt,
    caption: card.hero?.caption
  })
}
