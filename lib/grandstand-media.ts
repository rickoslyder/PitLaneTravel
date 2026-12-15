/**
 * Credited photographs for the grandstand guides: the circuit's own venue
 * photograph for the page and hub cards, and a photograph of one stand when a
 * correctly licensed one of that exact stand is on file. Both come from the
 * circuit photo registry, so they carry their author, licence and file page
 * and appear on the image credits page. A stand without its own photograph
 * has none: no other stand's or circuit's picture stands in for it.
 */

import {
  circuitPhotoSrc,
  circuitPhotoSrcSet,
  findCircuitPhoto,
  type CircuitPhoto,
  type CircuitPhotoSlot
} from "@/data/circuit-photos"
import { houseCreditHtml } from "@/lib/circuit-photo-credit"

export type GrandstandPhoto = {
  src: string
  srcSet: string
  width: number
  height: number
  alt: string
  caption?: string
  /** The credit line, already in the site's order. */
  creditHtml: string
  licence: string
}

function isHttps(url: string | undefined): boolean {
  return typeof url === "string" && url.startsWith("https://")
}

function toPhoto(
  photo: CircuitPhoto | null,
  alt: string,
  preferredWidth: number
): GrandstandPhoto | null {
  if (!photo) return null
  if (!isHttps(photo.sourcePageUrl) || !isHttps(photo.licenceUrl)) return null
  const size =
    photo.sizes.find(entry => entry.width === preferredWidth) ?? photo.sizes[0]
  if (!size) return null
  const caption = photo.caption?.trim()
  return {
    src: circuitPhotoSrc(photo, size.width),
    srcSet: circuitPhotoSrcSet(photo),
    width: size.width,
    height: size.height,
    alt: photo.alt?.trim() || alt,
    ...(caption ? { caption } : {}),
    creditHtml: houseCreditHtml(photo.creditHtml),
    licence: photo.licence
  }
}

/** The venue photograph credited to this circuit, for the page hero. */
export function circuitVenuePhoto(
  circuitSlug: string,
  circuitName: string,
  preferredWidth = 1200
): GrandstandPhoto | null {
  return toPhoto(
    findCircuitPhoto(circuitSlug, "photo-hero"),
    `${circuitName} seen from the circuit grounds`,
    preferredWidth
  )
}

/** The photograph of this exact stand, when one is on file. */
export function standPhotoFor(
  circuitSlug: string,
  standSlug: string,
  standName: string,
  circuitName: string
): GrandstandPhoto | null {
  const slot: CircuitPhotoSlot = `photo-stand-${standSlug}`
  return toPhoto(
    findCircuitPhoto(circuitSlug, slot),
    `${standName} at ${circuitName}`,
    800
  )
}
