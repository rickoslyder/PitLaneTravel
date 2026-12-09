/**
 * Table of contents for a guide, read from the same markdown the page
 * renders. The ids match the ones the markdown renderer gives each heading,
 * so a contents link always lands on its heading.
 */

export type GuideHeading = {
  id: string
  text: string
  level: 2 | 3
}

/** Same rule the markdown renderer uses for a heading's `id`. */
export function guideHeadingAnchor(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
}

/** A heading's visible words: links, emphasis and code marks removed. */
function plainHeadingText(raw: string): string {
  return raw
    .replace(/!\[[^\]]*]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)]\([^)]*\)/g, "$1")
    .replace(/[*_`]/g, "")
    .trim()
}

/**
 * Every H2 and H3 in the markdown, in page order. Code fences are skipped.
 * When two headings share an id, the contents list keeps the first: a link to
 * that id always lands on it.
 */
export function extractGuideHeadings(markdown: string): GuideHeading[] {
  const headings: GuideHeading[] = []
  const seen = new Set<string>()
  let inFence = false
  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence
      continue
    }
    if (inFence) continue
    const match = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line)
    if (!match) continue
    const text = plainHeadingText(match[2])
    const id = guideHeadingAnchor(text)
    if (!text || !id || seen.has(id)) continue
    seen.add(id)
    headings.push({ id, text, level: match[1].length === 2 ? 2 : 3 })
  }
  return headings
}
