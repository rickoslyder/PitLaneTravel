import type { PhotoSeriesScope } from "@/lib/photo-series-scope"

export type CircuitPhotoSlot =
  | "photo-hero"
  | "photo-overview"
  | "photo-overview-mobile"
  | "photo-getting-there"
  | `photo-stand-${string}`

export type CircuitPhotoSize = {
  width: number
  height: number
  /** File name in the circuit's folder, in place of `<slot>-<width>.webp`. */
  file?: string
}

export type CircuitPhoto = {
  circuitSlug: string
  slot: CircuitPhotoSlot
  /** Available widths, smallest first. Height is for the same width. */
  sizes: readonly CircuitPhotoSize[]
  author: string
  /** Wikimedia Commons, Flickr or Pexels file page. */
  sourcePageUrl: string
  credit: string
  creditHtml: string
  licence: string
  licenceUrl: string
  /** The championships this photograph may be shown for. */
  seriesScope: PhotoSeriesScope
  /** The day the licence was read on the file page, as yyyy-mm-dd. */
  licenceCheckedOn?: string
  /** Describes this photograph. Without it, the page writes a generic one. */
  alt?: string
  /** A short caption shown above the credit, for photographs that need one. */
  caption?: string
  /** Lists a photograph other than a hero on the image credits page. */
  creditPage?: boolean
  /** Shot at night: the page darkens it and sets light text over it. */
  night?: boolean
  /** An upright crop for phones. */
  mobile?: Required<CircuitPhotoSize>
  /** Race pages that use this photograph as their hero too. */
  racePages?: readonly { slug: string; name: string }[]
}

/** A night photograph ready to sit behind a page title. */
export type NightHeroPhoto = {
  src: string
  srcSet: string
  width: number
  height: number
  alt: string
  creditHtml: string
  mobile: { src: string; width: number; height: number }
}
