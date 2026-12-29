import type {
  IndyCarAtAGlance,
  IndyCarContentSection,
  IndyCarIcon,
  IndyCarListItem,
  IndyCarParagraph,
  IndyCarTable,
  IndyCarText,
  IndyCarTravelMode
} from "./types"

/**
 * Readers that let a venue's template data quote its own guide, so a line is
 * written once. Each throws on a missing source, at import time and in tests.
 */

/** A fact's words, without its links. */
export function plainText(text: IndyCarText): string {
  return typeof text === "string"
    ? text
    : text
        .map(segment => (typeof segment === "string" ? segment : segment.text))
        .join("")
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

/** The led items of a section's lists whose lead-ins are named, in that order. */
export function ledItems(
  section: IndyCarContentSection,
  leads: readonly string[]
): IndyCarListItem[] {
  const items = section.blocks.flatMap(block =>
    "list" in block ? block.list.items : []
  )
  return leads.map(lead => {
    const item = items.find(
      candidate =>
        typeof candidate !== "string" &&
        !Array.isArray(candidate) &&
        candidate.lead === lead
    )
    if (!item) throw new Error(`No item "${lead}" in ${section.key}`)
    return item
  })
}

/** A table's rows as items: the first cell leads, and `column` is its text. */
export function tableItems(
  table: IndyCarTable,
  column: number
): IndyCarListItem[] {
  return table.rows.map(row => ({ lead: `${row[0]}:`, text: row[column] }))
}

/** The lowest figure in one cell of a section's table row, by its label. */
export function tablePrice(
  section: IndyCarContentSection,
  label: string,
  column = 1
): number | null {
  for (const block of section.blocks) {
    if (!("table" in block)) continue
    const row = block.table.rows.find(cells => cells[0] === label)
    if (row) return priceRange(row[column]).low
  }
  throw new Error(`No table row "${label}" in ${section.key}`)
}

/** A paragraph that is only a bold label. */
function isLabel(paragraph: IndyCarParagraph): boolean {
  return (
    typeof paragraph !== "string" &&
    !Array.isArray(paragraph) &&
    paragraph.text === ""
  )
}

/**
 * A section's paragraphs for under the travel cards. Without its lead when
 * `skipLead`, and without lines that are only a label.
 */
export function noteParagraphs(
  section: IndyCarContentSection,
  skipLead = false
): IndyCarParagraph[] {
  const first = section.blocks[0]
  const lead =
    skipLead && first && "paragraphs" in first ? first.paragraphs.length : 0
  return paragraphsOf(section)
    .slice(lead)
    .filter(paragraph => !isLabel(paragraph))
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
