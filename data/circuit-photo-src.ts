/**
 * File paths for circuit photographs. Kept apart from data/circuit-photos.ts so
 * that code which needs one circuit's record does not load all of them.
 */

import type { CircuitPhoto } from "@/data/circuit-photos/types"

export function circuitPhotoSrc(
  photo: Pick<CircuitPhoto, "circuitSlug" | "slot"> &
    Partial<Pick<CircuitPhoto, "sizes">>,
  width: number
): string {
  const file =
    photo.sizes?.find(size => size.width === width)?.file ??
    `${photo.slot}-${width}.webp`
  return `/images/circuits/${photo.circuitSlug}/${file}`
}

export function circuitPhotoSrcSet(photo: CircuitPhoto): string {
  return photo.sizes
    .map(size => `${circuitPhotoSrc(photo, size.width)} ${size.width}w`)
    .join(", ")
}
