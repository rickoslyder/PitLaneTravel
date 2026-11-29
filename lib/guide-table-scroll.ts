/**
 * Whether a scroll box overflows, and whether the fade should clear.
 * A 1px tolerance covers sub-pixel rounding.
 */
export function tableOverflowState(
  scrollWidth: number,
  clientWidth: number,
  scrollLeft: number
): { overflows: boolean; atEnd: boolean } {
  const overflows = scrollWidth > clientWidth + 1
  const atEnd = !overflows || scrollLeft + clientWidth >= scrollWidth - 1
  return { overflows, atEnd }
}

/**
 * Builds a unique region name from the page label and the heading
 * above the table, e.g. "Two races in one trip: dates and sources".
 */
export function regionLabelForTable(
  pageLabel: string,
  heading?: string
): string {
  if (!heading) return pageLabel
  let suffix = heading.replace(/^The quick answer:\s*/i, "").trim()
  suffix = suffix.replace(/\s*\(checked\s+[^)]+\)\s*$/i, "").trim()
  if (/^key dates and official sources$/i.test(suffix)) {
    suffix = "dates and sources"
  }
  if (/^How the five series compare as a trip$/i.test(suffix)) {
    suffix = "how the five series compare as a trip"
  }
  if (suffix.toLowerCase() === pageLabel.toLowerCase()) return pageLabel
  return `${pageLabel}: ${suffix}`
}
