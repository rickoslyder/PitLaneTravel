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

/** Title sizes tried from the largest, and the room the text column has. */
const TITLE_SIZES_PX = [112, 96, 88, 76, 64] as const
const TITLE_COLUMN_PX = 620
/** Average width of a bold display letter, as a share of the font size. */
const TITLE_CHAR_EM = 0.56
const TITLE_MAX_LINES = 2
/** Above this the name is trimmed so it still fits on two lines. */
const MAX_NAME_LENGTH = 64
/** The circuit line is set at 38px in the same column. */
const META_LINE_MAX = 32

export interface ShareCardInput {
  raceName: string
  seriesName?: string | null
  dateLabel?: string | null
  circuitName?: string | null
  /** Added to a short name that carries no year, such as "Indianapolis 500 2027". */
  season?: number | null
}

export interface ShareCardCopy {
  eyebrow: string
  title: string
  titleSizePx: number
  meta: string
  /** The meta line as separate short lines: date, then circuit. */
  metaLines: string[]
  /** Open Graph and social title for the race page. */
  socialTitle: string
  /** Alt text for the card: race, date and circuit. */
  alt: string
}

/**
 * The short name of a race for share cards and social titles: no sponsor tail
 * ("presented by ...") and no "111th Running of the" prefix, with the season
 * added when the name has no year. A generic rule, not a list.
 */
export function shortRaceName(
  raceName: string,
  season?: number | null
): string {
  let name = raceName.trim()
  name = name.replace(/\s+(?:presented|powered|brought to you)\s+by\b.*$/i, "")
  name = name.replace(
    /^\d{1,3}(?:st|nd|rd|th)\s+(?:running\s+of\s+the\s+)?/i,
    ""
  )
  name = name.replace(/^(?:the\s+)?running\s+of\s+the\s+/i, "")
  name = name.trim()
  if (!name) name = raceName.trim()
  if (season && !/\b(19|20)\d{2}\b/.test(name)) name = `${name} ${season}`
  return name
}

export function raceShareTitle(
  raceName: string,
  season?: number | null
): string {
  return shortRaceName(raceName, season)
}

/** Lines a name takes in the text column at a size, wrapping on spaces. */
export function titleLineCount(name: string, sizePx: number): number {
  const perLine = Math.max(
    1,
    Math.floor(TITLE_COLUMN_PX / (sizePx * TITLE_CHAR_EM))
  )
  let lines = 1
  let current = 0
  for (const word of name.split(/\s+/)) {
    const need = current === 0 ? word.length : current + 1 + word.length
    if (need <= perLine) {
      current = need
    } else if (current === 0) {
      lines += Math.ceil(word.length / perLine) - 1
      current = word.length % perLine
    } else {
      lines += 1
      current = word.length
    }
  }
  return lines
}

function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text
}

export function shareCardCopy(input: ShareCardInput): ShareCardCopy {
  const name = shortRaceName(input.raceName, input.season)
  const series = input.seriesName?.trim()
  const eyebrow = (
    series ? `${series} · Race guide` : "Race guide"
  ).toUpperCase()
  const title = clip(name, MAX_NAME_LENGTH)
  const titleSizePx =
    TITLE_SIZES_PX.find(
      size => titleLineCount(title, size) <= TITLE_MAX_LINES
    ) ?? TITLE_SIZES_PX[TITLE_SIZES_PX.length - 1]
  const metaParts = [input.dateLabel?.trim(), input.circuitName?.trim()].filter(
    (part): part is string => Boolean(part)
  )
  const meta = metaParts.join(" · ")
  const altParts = [name, ...metaParts]
  return {
    eyebrow,
    title,
    titleSizePx,
    meta,
    metaLines: metaParts.map(part => clip(part, META_LINE_MAX)),
    socialTitle: raceShareTitle(input.raceName, input.season),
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
