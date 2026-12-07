/**
 * Label placement for the airport locator maps. Every length here is in CSS
 * pixels.
 *
 * A locator is laid out once per design width. On the page each pin sits at a
 * percentage position while labels, pins and strokes keep their pixel sizes,
 * so a map shown wider than its design width only moves the pins apart, by a
 * scale between 1 and `maxScale`. Every collision test is run at both ends of
 * that range. The tests are linear in the scale, so a pair that is clear at
 * both ends is clear at every width in between.
 */

export const LABEL_FRAME_PADDING = 4
/** Clear space kept between two labels. Covers the 1.5 px text halo. */
export const LABEL_GAP = 2
/** Distances from the pin edge tried for a label that sits beside its pin. */
const PIN_OFFSETS = [6, 8, 10] as const
const LINE_HEIGHT = 1.25
/** First baseline, in font sizes below the top of the label box. */
const BASELINE = 0.98
/** Allowance for font rendering differences on top of the measured widths. */
const WIDTH_MARGIN = 1.04

/**
 * Advance widths of Inter, the site font, in thousandths of an em, for
 * characters 32 to 126 followed by the extras below.
 */
const EXTRA_CHARS = "·–—’"
const WIDTHS_REGULAR = [
  281, 288, 466, 633, 642, 982, 644, 300, 365, 365, 501, 662, 288, 460, 288,
  360, 631, 407, 610, 618, 646, 593, 620, 566, 619, 620, 288, 302, 662, 662,
  662, 511, 966, 690, 654, 730, 722, 601, 590, 746, 743, 269, 571, 672, 565,
  903, 753, 765, 639, 765, 644, 642, 646, 744, 690, 985, 682, 679, 629, 365,
  360, 365, 471, 456, 323, 562, 612, 571, 612, 583, 370, 613, 591, 242, 242,
  549, 242, 876, 591, 600, 612, 612, 376, 528, 327, 591, 562, 818, 546, 562,
  552, 426, 333, 426, 662, 288, 500, 1000, 261
]
const WIDTHS_SEMIBOLD = [
  252, 321, 523, 644, 650, 1004, 663, 326, 373, 373, 540, 673, 319, 465, 319,
  379, 660, 423, 623, 636, 666, 612, 640, 576, 640, 640, 319, 329, 673, 673,
  673, 543, 999, 728, 659, 737, 722, 605, 588, 749, 746, 277, 580, 703, 565,
  922, 759, 769, 645, 773, 652, 650, 660, 736, 728, 1020, 720, 713, 652, 373,
  379, 373, 481, 469, 351, 574, 624, 583, 624, 591, 389, 625, 612, 262, 262,
  569, 262, 900, 612, 609, 624, 624, 397, 549, 353, 612, 587, 839, 569, 588,
  566, 455, 359, 455, 673, 319, 500, 1000, 294
]

export type LabelWeight = 400 | 600

export function labelTextWidth(
  text: string,
  fontSize: number,
  weight: LabelWeight = 600
): number {
  const table = weight === 600 ? WIDTHS_SEMIBOLD : WIDTHS_REGULAR
  let units = 0
  for (const char of text.normalize("NFD").replace(/[̀-ͯ]/g, "")) {
    const code = char.charCodeAt(0)
    const extra = EXTRA_CHARS.indexOf(char)
    const index =
      code >= 32 && code <= 126 ? code - 32 : extra >= 0 ? 95 + extra : -1
    units += index >= 0 ? table[index]! : 1000
  }
  return (units / 1000) * fontSize * WIDTH_MARGIN
}

/** A rectangle relative to its pin. */
export type LabelBox = { x: number; y: number; w: number; h: number }

export type LocatorLabelPin = {
  id: string
  /** Pin centre at the design width. */
  x: number
  y: number
  r: number
  /**
   * Ways to set the label, preferred first. Each is the same text broken
   * into a different number of lines. Empty for a pin with no label.
   */
  texts: readonly (readonly string[])[]
  weight?: LabelWeight
  /** Lower values win a tie when two labels are equally hard to place. */
  rank?: number
}

export type LocatorLabelPlacement = {
  id: string
  lines: string[]
  /** Label rectangle, relative to the pin. */
  box: LabelBox
  /** Text anchor and baselines, relative to the pin. */
  textX: number
  baselines: number[]
  anchor: "start" | "middle" | "end"
  /** Leader line from the pin edge to the label, relative to the pin. */
  leader: { x1: number; y1: number; x2: number; y2: number } | null
  /** False when no clear position exists. The label is still drawn. */
  fits: boolean
}

export type LocatorLabelOptions = {
  width: number
  height: number
  fontSize: number
  /** Widest display scale the layout must stay clear at. */
  maxScale?: number
}

type Point = { x: number; y: number }
type Rect = Point & { box: LabelBox }

type Candidate = {
  lines: readonly string[]
  box: LabelBox
  anchor: LocatorLabelPlacement["anchor"]
  leader: LocatorLabelPlacement["leader"]
  score: number
}

/** True when two pin-relative rectangles stay apart at every display scale. */
export function rectsStayApart(
  a: Rect,
  b: Rect,
  scales: readonly number[],
  gap = 0
): boolean {
  const always = (test: (scale: number) => boolean) => scales.every(test)
  return (
    always(s => s * a.x + a.box.x + a.box.w + gap <= s * b.x + b.box.x) ||
    always(s => s * b.x + b.box.x + b.box.w + gap <= s * a.x + a.box.x) ||
    always(s => s * a.y + a.box.y + a.box.h + gap <= s * b.y + b.box.y) ||
    always(s => s * b.y + b.box.y + b.box.h + gap <= s * a.y + a.box.y)
  )
}

/** Liang–Barsky: does the segment cross the rectangle? */
function segmentHitsRect(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  left: number,
  top: number,
  right: number,
  bottom: number
): boolean {
  let enter = 0
  let leave = 1
  const dx = x2 - x1
  const dy = y2 - y1
  const edges: [number, number][] = [
    [-dx, x1 - left],
    [dx, right - x1],
    [-dy, y1 - top],
    [dy, bottom - y1]
  ]
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) return false
    } else {
      const t = q / p
      if (p < 0) enter = Math.max(enter, t)
      else leave = Math.min(leave, t)
      if (enter > leave) return false
    }
  }
  return true
}

function leaderHits(
  from: Point,
  leader: NonNullable<LocatorLabelPlacement["leader"]>,
  rect: Rect,
  scales: readonly number[]
): boolean {
  return scales.some(s => {
    const px = s * from.x
    const py = s * from.y
    const left = s * rect.x + rect.box.x
    const top = s * rect.y + rect.box.y
    return segmentHitsRect(
      px + leader.x1,
      py + leader.y1,
      px + leader.x2,
      py + leader.y2,
      left,
      top,
      left + rect.box.w,
      top + rect.box.h
    )
  })
}

type Placed = { pin: LocatorLabelPin; choice: Candidate }

function pinRect(pin: LocatorLabelPin, grow = 0): Rect {
  const r = pin.r + grow
  return { x: pin.x, y: pin.y, box: { x: -r, y: -r, w: r * 2, h: r * 2 } }
}

function insideFrame(
  pin: Point,
  box: LabelBox,
  options: LocatorLabelOptions
): boolean {
  const pad = LABEL_FRAME_PADDING
  return (
    pin.x + box.x >= pad &&
    pin.y + box.y >= pad &&
    pin.x + box.x + box.w <= options.width - pad &&
    pin.y + box.y + box.h <= options.height - pad
  )
}

function labelSize(
  lines: readonly string[],
  fontSize: number,
  weight: LabelWeight
) {
  return {
    w: Math.ceil(
      Math.max(...lines.map(line => labelTextWidth(line, fontSize, weight)))
    ),
    h: Math.ceil(lines.length * fontSize * LINE_HEIGHT)
  }
}

/** The eight compass positions, nearest and most readable first. */
const COMPASS: { dx: -1 | 0 | 1; dy: -1 | 0 | 1; cost: number }[] = [
  { dx: 1, dy: 0, cost: 0 }, // E
  { dx: -1, dy: 0, cost: 0.5 }, // W
  { dx: 1, dy: -1, cost: 1 }, // NE
  { dx: -1, dy: -1, cost: 1.5 }, // NW
  { dx: 1, dy: 1, cost: 2 }, // SE
  { dx: -1, dy: 1, cost: 2.5 }, // SW
  { dx: 0, dy: -1, cost: 3 }, // N
  { dx: 0, dy: 1, cost: 3.5 } // S
]

function anchorFor(dx: number): LocatorLabelPlacement["anchor"] {
  return dx > 0 ? "start" : dx < 0 ? "end" : "middle"
}

/** Distance from a pin to the nearest point of a pin-relative rectangle. */
function reachTo(pin: Point, rect: Rect): number {
  const left = rect.x + rect.box.x
  const top = rect.y + rect.box.y
  return Math.hypot(
    pin.x - Math.max(left, Math.min(pin.x, left + rect.box.w)),
    pin.y - Math.max(top, Math.min(pin.y, top + rect.box.h))
  )
}

/** Added to a position that reads as belonging to a different pin. */
const AMBIGUOUS_COST = 45

function besideCandidates(
  pin: LocatorLabelPin,
  pins: readonly LocatorLabelPin[],
  fontSize: number
): Candidate[] {
  const list: Candidate[] = []
  pin.texts.forEach((lines, variant) => {
    const { w, h } = labelSize(lines, fontSize, pin.weight ?? 600)
    for (const offset of PIN_OFFSETS) {
      for (const { dx, dy, cost } of COMPASS) {
        const reach =
          (pin.r + offset) * (dx !== 0 && dy !== 0 ? Math.SQRT1_2 : 1)
        const x = dx > 0 ? reach : dx < 0 ? -reach - w : -w / 2
        const y = dy > 0 ? reach : dy < 0 ? -reach - h : -h / 2
        const box = { x, y, w, h }
        const rect = { x: pin.x, y: pin.y, box }
        const own = reachTo(pin, rect)
        const ambiguous = pins.some(
          other =>
            other !== pin &&
            other.texts.length > 0 &&
            reachTo(other, rect) < own
        )
        list.push({
          lines,
          box,
          anchor: anchorFor(dx),
          leader: null,
          score:
            variant * 20 +
            (offset - PIN_OFFSETS[0]) +
            cost +
            (ambiguous ? AMBIGUOUS_COST : 0)
        })
      }
    }
  })
  return list.sort((a, b) => a.score - b.score)
}

function isClear(
  pin: LocatorLabelPin,
  candidate: Candidate,
  pins: readonly LocatorLabelPin[],
  placed: readonly Placed[],
  options: LocatorLabelOptions,
  scales: readonly number[]
): boolean {
  if (!insideFrame(pin, candidate.box, options)) return false
  const rect: Rect = { x: pin.x, y: pin.y, box: candidate.box }
  for (const other of placed) {
    const otherRect: Rect = {
      x: other.pin.x,
      y: other.pin.y,
      box: other.choice.box
    }
    if (!rectsStayApart(rect, otherRect, scales, LABEL_GAP)) return false
    if (
      other.choice.leader &&
      leaderHits(other.pin, other.choice.leader, rect, scales)
    ) {
      return false
    }
  }
  for (const other of pins) {
    if (other === pin) continue
    if (!rectsStayApart(rect, pinRect(other), scales, 1)) return false
  }
  return true
}

/**
 * The closest free spot for a label that cannot sit beside its pin, joined to
 * the pin by a leader line.
 */
function leaderCandidate(
  pin: LocatorLabelPin,
  pins: readonly LocatorLabelPin[],
  placed: readonly Placed[],
  options: LocatorLabelOptions,
  scales: readonly number[],
  allowCrossing: boolean
): Candidate | null {
  const sizes = pin.texts.map(lines => ({
    lines,
    ...labelSize(lines, options.fontSize, pin.weight ?? 600)
  }))
  const limit = Math.hypot(options.width, options.height)
  const start = pin.r + PIN_OFFSETS[PIN_OFFSETS.length - 1]! + 4
  for (let reach = start; reach <= limit; reach += 4) {
    for (const { lines, w, h } of sizes) {
      for (let step = 0; step < 24; step += 1) {
        const angle = (step * Math.PI) / 12
        // Rounded so the server and the browser agree to the last digit.
        const cos = Math.round(Math.cos(angle) * 1000) / 1000
        const sin = Math.round(Math.sin(angle) * 1000) / 1000
        const ax = cos * reach
        const ay = sin * reach
        const dx = cos > 0.3 ? 1 : cos < -0.3 ? -1 : 0
        const x = dx > 0 ? ax : dx < 0 ? ax - w : ax - w / 2
        const y = dx !== 0 ? ay - h / 2 : sin > 0 ? ay : ay - h
        const candidate: Candidate = {
          lines,
          box: { x, y, w, h },
          anchor: anchorFor(dx),
          leader: {
            x1: cos * pin.r,
            y1: sin * pin.r,
            x2: ax,
            y2: ay
          },
          score: reach
        }
        if (!isClear(pin, candidate, pins, placed, options, scales)) continue
        if (!allowCrossing) {
          const leader = candidate.leader!
          const crossesLabel = placed.some(other =>
            leaderHits(
              pin,
              leader,
              { x: other.pin.x, y: other.pin.y, box: other.choice.box },
              scales
            )
          )
          const crossesPin = pins.some(
            other =>
              other !== pin &&
              leaderHits(pin, leader, pinRect(other), scales.slice(0, 1))
          )
          if (crossesLabel || crossesPin) continue
        }
        return candidate
      }
    }
  }
  return null
}

/** Keeps a label that has no clear position inside the frame. */
function lastResort(
  pin: LocatorLabelPin,
  options: LocatorLabelOptions
): Candidate {
  const lines = pin.texts[pin.texts.length - 1]!
  const { w, h } = labelSize(lines, options.fontSize, pin.weight ?? 600)
  const pad = LABEL_FRAME_PADDING
  const x =
    Math.max(pad, Math.min(pin.x + pin.r + 6, options.width - pad - w)) - pin.x
  const y =
    Math.max(pad, Math.min(pin.y - h / 2, options.height - pad - h)) - pin.y
  return {
    lines,
    box: { x, y, w, h },
    anchor: "start",
    leader: null,
    score: Number.POSITIVE_INFINITY
  }
}

function toPlacement(
  pin: LocatorLabelPin,
  choice: Candidate,
  fits: boolean,
  fontSize: number
): LocatorLabelPlacement {
  const { box, anchor } = choice
  return {
    id: pin.id,
    lines: [...choice.lines],
    box,
    textX:
      anchor === "start"
        ? box.x
        : anchor === "end"
          ? box.x + box.w
          : box.x + box.w / 2,
    baselines: choice.lines.map(
      (_, index) => box.y + fontSize * (BASELINE + index * LINE_HEIGHT)
    ),
    anchor,
    leader: choice.leader,
    fits
  }
}

function attempt(
  pins: readonly LocatorLabelPin[],
  first: readonly string[],
  options: LocatorLabelOptions,
  scales: readonly number[]
): { placements: Map<string, LocatorLabelPlacement>; failed: string[] } {
  const placed: Placed[] = []
  const placements = new Map<string, LocatorLabelPlacement>()
  const failed: string[] = []
  const waiting = pins
    .filter(pin => pin.texts.length > 0)
    .map(pin => ({
      pin,
      beside: besideCandidates(pin, pins, options.fontSize)
    }))

  while (waiting.length > 0) {
    // Most constrained first. A clear position can only be lost as labels
    // go down, so each list is filtered in place.
    for (const entry of waiting) {
      entry.beside = entry.beside.filter(candidate =>
        isClear(entry.pin, candidate, pins, placed, options, scales)
      )
    }
    const priority = (id: string) => {
      const index = first.indexOf(id)
      return index < 0 ? first.length : index
    }
    waiting.sort(
      (a, b) =>
        priority(a.pin.id) - priority(b.pin.id) ||
        a.beside.length - b.beside.length ||
        (a.pin.rank ?? 0) - (b.pin.rank ?? 0) ||
        a.pin.id.localeCompare(b.pin.id)
    )
    const { pin, beside } = waiting.shift()!
    const found =
      beside[0] ??
      leaderCandidate(pin, pins, placed, options, scales, false) ??
      leaderCandidate(pin, pins, placed, options, scales, true)
    const choice = found ?? lastResort(pin, options)
    if (!found) failed.push(pin.id)
    placed.push({ pin, choice })
    placements.set(
      pin.id,
      toPlacement(pin, choice, Boolean(found), options.fontSize)
    )
  }
  return { placements, failed }
}

/**
 * Place one label per pin so that none leaves the frame, covers a pin or
 * touches another label. Labels with the fewest free positions go first; a
 * label with no position beside its pin gets a leader line. Returns the
 * placements in pin order.
 */
export function placeLocatorLabels(
  pins: readonly LocatorLabelPin[],
  options: LocatorLabelOptions
): LocatorLabelPlacement[] {
  const maxScale = options.maxScale ?? 1
  const scales = maxScale > 1 ? [1, maxScale] : [1]
  let first: string[] = []
  let best = attempt(pins, first, options, scales)
  // A label that ran out of room goes to the front of the queue next time.
  for (let retry = 0; retry < 3 && best.failed.length > 0; retry += 1) {
    first = [...new Set([...best.failed, ...first])]
    const next = attempt(pins, first, options, scales)
    if (next.failed.length <= best.failed.length) best = next
  }
  return pins.flatMap(pin => {
    const placement = best.placements.get(pin.id)
    return placement ? [placement] : []
  })
}

/** Break words into at most `count` lines of roughly equal length. */
function balancedLines(text: string, count: number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  if (count <= 1 || words.length <= 1) return [words.join(" ")]
  let best: string[] = [words.join(" ")]
  let bestWidth = Number.POSITIVE_INFINITY
  const split = (start: number, left: number, lines: string[]) => {
    if (left === 1) {
      const all = [...lines, words.slice(start).join(" ")]
      const width = Math.max(...all.map(line => labelTextWidth(line, 100)))
      if (width < bestWidth) {
        best = all
        bestWidth = width
      }
      return
    }
    for (let end = start + 1; end <= words.length - left + 1; end += 1) {
      split(end, left - 1, [...lines, words.slice(start, end).join(" ")])
    }
  }
  split(0, Math.min(count, words.length), [])
  return best
}

function uniqueTexts(texts: string[][]): string[][] {
  const seen = new Set<string>()
  return texts.filter(lines => {
    const key = lines.join("\n")
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/** One, two or three lines for a name such as a circuit or a city. */
export function nameLabelTexts(name: string): string[][] {
  return uniqueTexts([1, 2, 3, 4].map(count => balancedLines(name, count)))
}

/** Longer than about 20 em: set narrower where the words allow. */
function isWide(lines: readonly string[]): boolean {
  return lines.some(line => labelTextWidth(line, 1) > 20)
}

/**
 * "NGO · about 77 km (48 miles)", or "LEJ · Leipzig about 150 km (93 miles)" once an
 * airport and its city share a label, followed by narrower settings of the
 * same words.
 */
export function airportLabelTexts({
  code,
  name,
  city,
  distance
}: {
  code: string | null
  name: string
  city?: string | null
  distance?: string | null
}): string[][] {
  const head = [code ?? name, city].filter(Boolean).join(" · ")
  if (!distance) return nameLabelTexts(head)
  const oneLine = `${head}${city ? " " : " · "}${distance}`
  const bracket = distance.match(/^(.*\S)\s+(\([^)]*\))$/)
  const tails = bracket
    ? [[distance], [bracket[1]!, bracket[2]!]]
    : [1, 2, 3].map(count => balancedLines(distance, count))
  const heads = code ? [[head]] : [[head], balancedLines(head, 2)]
  if (code && city) heads.push([code, city])
  return uniqueTexts([
    [oneLine],
    ...heads.flatMap(lines => tails.map(tail => [...lines, ...tail]))
  ]).sort(
    (a, b) => Number(isWide(a)) - Number(isWide(b)) || a.length - b.length
  )
}
