/**
 * The sticky jump-nav reading line, in pixels.
 *
 * A percentage root margin resolves against the viewport width, not its
 * height, so the line is always worked out in pixels and rebuilt on resize.
 */

/** How far below the sticky bars a section counts as being read. */
const READING_LINE_SHARE = 0.25

/** Distance from the top of the viewport to the reading line. */
export function readingLine(innerHeight: number, offset: number): number {
  return Math.round(offset + READING_LINE_SHARE * (innerHeight - offset))
}

/** An IntersectionObserver root margin that leaves a one pixel band. */
export function readingRootMargin(innerHeight: number, offset: number): string {
  const readY = readingLine(innerHeight, offset)
  const bottom = Math.max(0, innerHeight - readY - 1)
  return `-${readY}px 0px -${bottom}px 0px`
}

/**
 * The section being read: the last one whose top has passed the reading
 * line. Above the first section the first one is active. At the bottom of
 * the document the last one is, even when it is too short to reach the line.
 */
export function activeSectionId(input: {
  sections: readonly { id: string; top: number }[]
  readY: number
  atBottom?: boolean
}): string | null {
  const { sections, readY, atBottom } = input
  if (sections.length === 0) return null
  if (atBottom) return sections[sections.length - 1].id
  let active = sections[0].id
  for (const section of sections) {
    if (section.top <= readY) active = section.id
    else break
  }
  return active
}

/** True when the page is scrolled to its end, within two pixels. */
export function isAtDocumentBottom(input: {
  scrollY: number
  innerHeight: number
  scrollHeight: number
}): boolean {
  return input.scrollY + input.innerHeight >= input.scrollHeight - 2
}

/** The width of the fade over each overflowing end of the chip row. */
export const CHIP_ROW_FADE = 40

/**
 * Where to scroll the chip row so the whole active chip is readable, clear of
 * the edge fades. A chip that already is leaves the row alone, so it never
 * twitches while read. The first chip resets to 0. The browser clamps a target
 * past either end of the row.
 */
export function chipRowScrollTarget(input: {
  scrollLeft: number
  rowWidth: number
  chipLeft: number
  chipWidth: number
  isFirst: boolean
  padding?: number
}): number | null {
  const { scrollLeft, rowWidth, chipLeft, chipWidth, isFirst } = input
  const padding = input.padding ?? CHIP_ROW_FADE
  if (isFirst) return scrollLeft === 0 ? null : 0
  const chipRight = chipLeft + chipWidth
  // At the very start of the row there is no left fade to clear.
  const clearLeft = scrollLeft > 0 ? scrollLeft + padding : 0
  if (chipLeft < clearLeft) return Math.max(0, chipLeft - padding)
  if (chipRight > scrollLeft + rowWidth - padding) {
    const target = Math.max(0, chipRight - rowWidth + padding)
    return target === scrollLeft ? null : target
  }
  return null
}

/** Which edges of the chip row overflow, for the 28px edge fades. */
export function chipRowFades(input: {
  scrollLeft: number
  clientWidth: number
  scrollWidth: number
}): { start: boolean; end: boolean } {
  const { scrollLeft, clientWidth, scrollWidth } = input
  return {
    start: scrollLeft > 1,
    end: scrollLeft + clientWidth < scrollWidth - 1
  }
}

/** The height the sticky bars take: nav, plus the site header when it shows. */
export function stickyOffset(input: {
  navHeight: number
  headerHeight: number
  headerHidden: boolean
}): number {
  return input.navHeight + (input.headerHidden ? 0 : input.headerHeight)
}

/**
 * The site header hides on a phone while reading down and returns on the way
 * up. Small movements and the top of the page leave it as it is.
 */
export function nextHeaderHidden(input: {
  previousY: number
  currentY: number
  hidden: boolean
  isPhone: boolean
  threshold?: number
}): boolean {
  const { previousY, currentY, hidden, isPhone } = input
  if (!isPhone) return false
  const threshold = input.threshold ?? 8
  if (currentY <= 64) return false
  const delta = currentY - previousY
  if (Math.abs(delta) < threshold) return hidden
  return delta > 0
}
