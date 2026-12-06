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
 * Sentence-cases a heading fragment so region names start with a capital.
 */
export function shortPageLabel(title: string, shortLabel?: string): string {
  const trimmed = title.trim()
  const colon = trimmed.indexOf(":")
  if (colon >= 0) return sentenceCaseLabel(trimmed.slice(0, colon))
  const short = shortLabel?.trim()
  if (short) return sentenceCaseLabel(short)
  return sentenceCaseLabel(trimmed)
}

export function sentenceCaseLabel(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return trimmed
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
}

/**
 * Builds a unique region name from the page label and the heading
 * above the table. Join with a colon, or with an en dash when the
 * heading already contains a colon, so the name never has two colons.
 */
export function regionLabelForTable(
  pageLabel?: string,
  heading?: string
): string {
  if (!heading) return pageLabel?.trim() || "Table"
  let suffix = heading.replace(/^The quick answer:\s*/i, "").trim()
  suffix = suffix.replace(/\s*\(checked\s+[^)]+\)\s*$/i, "").trim()
  if (/^key dates and official sources$/i.test(suffix)) {
    suffix = "dates and sources"
  }
  suffix = sentenceCaseLabel(suffix)
  const prefix = pageLabel?.trim() ?? ""
  if (!prefix) return suffix
  if (suffix.toLowerCase() === prefix.toLowerCase()) return prefix
  if (suffix.includes(":")) return `${prefix} – ${suffix}`
  return `${prefix}: ${suffix}`
}
