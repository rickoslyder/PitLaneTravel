import type {
  IndyCarAtAGlance,
  IndyCarContentSection,
  IndyCarIcon,
  IndyCarParagraph,
  IndyCarText,
  IndyCarTravelMode
} from "./types"

/**
 * Readers that let a venue's template data quote its own guide, so a line is
 * written once. Each throws on a missing source, at import time and in tests.
 */

/** A fact's words, without its links. */
function plainText(text: IndyCarText): string {
  return typeof text === "string"
    ? text
    : text.map(segment => (typeof segment === "string" ? segment : segment.text)).join("")
}

export function factText(table: IndyCarAtAGlance, label: string): string {
  const row = table.rows.find(item => item.label === label)
  if (!row) throw new Error(`No at-a-glance row "${label}"`)
  return plainText(row.text)
}

export function paragraphsOf(
  section: IndyCarContentSection
): IndyCarParagraph[] {
  return section.blocks.flatMap(block =>
    "paragraphs" in block ? block.paragraphs : []
  )
}

/** A travel card from the titled list of a guide section. */
export function travelMode(
  section: IndyCarContentSection,
  icon: IndyCarIcon,
  title: string
): IndyCarTravelMode {
  for (const block of section.blocks) {
    if ("list" in block && block.list.title === title) {
      return {
        id: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        icon,
        title,
        items: block.list.items,
        sourceUrl: section.sourceUrl
      }
    }
  }
  throw new Error(`No list "${title}" in ${section.key}`)
}

/** The lowest and highest figure of a price as written, such as "US$86–112". */
export function priceRange(text: string): {
  low: number | null
  high: number | null
} {
  const match = /[$€](\d+)(?:–(\d+))?/.exec(text)
  if (!match) return { low: null, high: null }
  const low = Number(match[1])
  return { low, high: match[2] ? Number(match[2]) : low }
}
