/**
 * Small candidates for a local image, served by the Next image optimiser.
 * Some stored photos start at 768 px wide, which is far more than a phone
 * thumbnail or a 343 px figure needs. These widths are all in the optimiser's
 * default size list, so the optimiser accepts them as written.
 */
export const OPTIMIZED_IMAGE_QUALITY = 75

export function optimizedImageUrl(
  src: string,
  width: number,
  quality = OPTIMIZED_IMAGE_QUALITY
): string {
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality}`
}

/** A `srcset` string of optimiser candidates, one `Nw` entry per width. */
export function optimizedImageSrcSet(
  src: string,
  widths: readonly number[]
): string {
  return widths
    .map(width => `${optimizedImageUrl(src, width)} ${width}w`)
    .join(", ")
}

/**
 * Put the optimiser candidates in front of a photo's stored `srcset`. The
 * stored entries stay, so wide screens keep picking the same files.
 */
export function withSmallCandidates(
  src: string,
  storedSrcSet: string,
  widths: readonly number[]
): string {
  return [optimizedImageSrcSet(src, widths), storedSrcSet]
    .filter(Boolean)
    .join(", ")
}
