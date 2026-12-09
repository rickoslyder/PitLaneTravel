import { circuitPhotoSrc, findCircuitPhoto } from "@/data/circuit-photos"
import type { GuidePhotoRef } from "@/lib/guide-presentation"

export type ResolvedGuidePhoto = {
  src: string
  width: number
  height: number
  alt: string
  /** The site's usual credit line: author, source and licence, linked. */
  creditHtml: string
}

/**
 * Looks up a photograph the site already holds and credits. Returns null for a
 * photograph that is not in the circuit photo list, so a guide never shows an
 * image without its credit.
 */
export function resolveGuidePhoto(
  ref: GuidePhotoRef
): ResolvedGuidePhoto | null {
  const photo = findCircuitPhoto(ref.circuitSlug, ref.slot)
  if (!photo) return null
  const size =
    photo.sizes.find(entry => entry.width === 1200) ??
    photo.sizes[photo.sizes.length - 1]
  return {
    src: circuitPhotoSrc(photo, size.width),
    width: size.width,
    height: size.height,
    alt: ref.alt,
    creditHtml: photo.creditHtml
  }
}
