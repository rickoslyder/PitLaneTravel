/**
 * Credited venue photographs for the hub and utility pages.
 *
 * A hub card names a venue and gets that venue's own photograph from the
 * registries the circuit pages already use, with the same author, licence and
 * file page. A venue with no credited photograph returns null, so a card
 * never shows a lookalike.
 */

import {
  circuitPhotoSrc,
  findCircuitPhoto,
  type CircuitPhoto,
  type CircuitPhotoSlot
} from "@/data/circuit-photos"
import { INDYCAR_VENUE_PHOTOS } from "@/data/indycar-venue-photos"
import { circuitCreditName } from "@/lib/image-credits"

export type HubPhoto = {
  circuitSlug: string
  venue: string
  src: string
  width: number
  height: number
  alt: string
  author: string
  licence: string
  licenceUrl: string
  /** The file page the photograph was taken from. */
  sourceUrl: string
  /** The site that hosts the file page, such as "Wikimedia Commons". */
  sourceName: string
}

/** The widest file up to `target` px, or the smallest one that is wider. */
function pickSize(
  sizes: CircuitPhoto["sizes"],
  target: number
): CircuitPhoto["sizes"][number] {
  const sorted = [...sizes].sort((a, b) => a.width - b.width)
  const fits = sorted.filter(size => size.width <= target)
  return fits.length > 0 ? fits[fits.length - 1] : sorted[0]
}

export function photoSourceName(url: string): string {
  let host: string
  try {
    host = new URL(url).hostname.toLowerCase()
  } catch {
    return "the source"
  }
  if (host.endsWith("wikimedia.org")) return "Wikimedia Commons"
  if (host.endsWith("flickr.com")) return "Flickr"
  if (host.endsWith("pexels.com")) return "Pexels"
  if (host.endsWith("unsplash.com")) return "Unsplash"
  if (host.endsWith("pixabay.com")) return "Pixabay"
  return host.replace(/^www\./, "")
}

/**
 * Venues whose hero photograph is an action shot of riders or cars. A hub card
 * shows the venue itself, so these use the venue photograph filed under the
 * given slot instead.
 */
const HUB_VENUE_SLOT: Readonly<Record<string, CircuitPhotoSlot>> = {
  // Hero: MotoGP riders at speed. Overview: the main grandstand.
  "tt-circuit-assen": "photo-overview",
  // Hero: the 2012 MotoGP start under floodlights. Overview: the roofed grandstand and pit lane.
  "lusail-international-circuit": "photo-overview",
  // Hero: the grid lined up at the start-finish straight. Overview: the aerial view of Hard Rock Stadium.
  "miami-international-autodrome": "photo-overview"
}

/**
 * The venue's credited photograph, in the file nearest 1200 px wide. It is the
 * hero photograph, or the venue shot named in HUB_VENUE_SLOT. Circuit hub
 * photographs come first, then the IndyCar venue photographs.
 */
export function hubPhoto(circuitSlug: string): HubPhoto | null {
  const venue = circuitCreditName(circuitSlug)
  const preferredSlot = HUB_VENUE_SLOT[circuitSlug]
  const hero =
    (preferredSlot ? findCircuitPhoto(circuitSlug, preferredSlot) : null) ??
    findCircuitPhoto(circuitSlug, "photo-hero")
  if (hero) {
    const size = pickSize(hero.sizes, 1200)
    return {
      circuitSlug,
      venue,
      src: circuitPhotoSrc(hero, size.width),
      width: size.width,
      height: size.height,
      alt: hero.alt ?? `${venue}, photographed from the track side`,
      author: hero.author,
      licence: hero.licence,
      licenceUrl: hero.licenceUrl,
      sourceUrl: hero.sourcePageUrl,
      sourceName: photoSourceName(hero.sourcePageUrl)
    }
  }
  const indy = INDYCAR_VENUE_PHOTOS[circuitSlug]
  const image = indy?.hero ?? indy?.overview
  if (image) {
    return {
      circuitSlug,
      venue,
      src: image.src,
      width: image.width,
      height: image.height,
      alt: image.alt,
      author: image.author,
      licence: image.licence,
      licenceUrl: image.licenceUrl,
      sourceUrl: image.commonsUrl,
      sourceName: photoSourceName(image.commonsUrl)
    }
  }
  return null
}
