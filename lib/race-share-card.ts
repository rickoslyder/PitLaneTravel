/**
 * Copy and geometry for the race-page share card (the 1200×630 image shown
 * when a race link is pasted into a chat or social post). Kept free of
 * rendering code so it can be unit tested.
 */

export const SHARE_CARD_SIZE = { width: 1200, height: 630 } as const

/** Share card palette: the page ink, the copper accent and paper text. */
export const SHARE_CARD_COLOURS = {
  ink: "#1C1916",
  copper: "#D9A273",
  paper: "#F6F1E7"
} as const

export const SHARE_CARD_BRAND_DOMAIN = "pitlanetravel.com"

/** Longest race name set at the full 112px size. */
const FULL_SIZE_NAME_LENGTH = 26
const FULL_SIZE_PX = 112
const COMPACT_SIZE_PX = 88
/** Above this the name is trimmed so it still fits on two lines. */
const MAX_NAME_LENGTH = 64

export interface ShareCardInput {
  raceName: string
  seriesName?: string | null
  dateLabel?: string | null
  circuitName?: string | null
}

export interface ShareCardCopy {
  eyebrow: string
  title: string
  titleSizePx: number
  meta: string
  /** Open Graph and social title for the race page. */
  socialTitle: string
  /** Alt text for the card: race, date and circuit. */
  alt: string
}

export function raceShareTitle(raceName: string): string {
  return `${raceName}: tickets, where to sit and travel guide`
}

export function shareCardCopy(input: ShareCardInput): ShareCardCopy {
  const name = input.raceName.trim()
  const series = input.seriesName?.trim()
  const eyebrow = (
    series ? `${series} · Race guide` : "Race guide"
  ).toUpperCase()
  const title =
    name.length > MAX_NAME_LENGTH
      ? `${name.slice(0, MAX_NAME_LENGTH - 1).trimEnd()}…`
      : name
  const metaParts = [input.dateLabel?.trim(), input.circuitName?.trim()].filter(
    (part): part is string => Boolean(part)
  )
  const meta = metaParts.join(" · ")
  const altParts = [name, ...metaParts]
  return {
    eyebrow,
    title,
    titleSizePx:
      name.length > FULL_SIZE_NAME_LENGTH ? COMPACT_SIZE_PX : FULL_SIZE_PX,
    meta,
    socialTitle: raceShareTitle(name),
    alt: `${altParts.join(", ")}: PitLane Travel race guide`
  }
}

/** Every drawn path of a stored track drawing, with the drawing's view box. */
export function trackOutlinePaths(svg: string): {
  viewBox: [number, number]
  paths: string[]
} | null {
  const box = /viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/.exec(svg)
  const paths = [...svg.matchAll(/<path\b[^>]*\sd="([^"]+)"/g)].map(m => m[1])
  if (!box || paths.length === 0) return null
  return { viewBox: [Number(box[1]), Number(box[2])], paths }
}

/** A plain loop drawn when a circuit has no drawing on file. */
export const FALLBACK_OUTLINE = {
  viewBox: [1920, 1080] as [number, number],
  paths: [
    "M520 760C300 700 280 420 520 340C700 280 820 400 1000 320C1200 230 1500 250 1620 430C1740 610 1500 800 1240 760C1040 730 900 840 760 840C640 840 580 790 520 760Z"
  ]
}
