/**
 * Splits guide markdown into the pieces the IndyCar templates lay out, so the
 * published copy stays in one place: the guide file. Nothing here rewrites
 * text. It only cuts it at headings, bold title lines, lists and tables.
 */

import { guideHeadingId } from "@/components/guides/guide-figures"

export interface MarkdownSection {
  /** Heading text with link syntax removed. */
  title: string
  /** The heading line's markdown, links kept. */
  heading: string
  id: string
  body: string
}

export function plainMarkdown(text: string): string {
  return text.replace(/\[([^\]]*)]\([^)]*\)/g, "$1").replace(/\*\*/g, "")
}

/** The text before the first heading of `level`, then one entry per heading. */
export function splitAtHeadings(
  source: string,
  level: 2 | 3
): { intro: string; sections: MarkdownSection[] } {
  const marker = new RegExp(`^${"#".repeat(level)} (.+)$`)
  const intro: string[] = []
  const sections: Array<MarkdownSection & { lines: string[] }> = []
  for (const line of source.split("\n")) {
    const match = marker.exec(line)
    if (match) {
      const heading = match[1].trim()
      const title = plainMarkdown(heading)
      sections.push({
        title,
        heading,
        id: guideHeadingId(title),
        body: "",
        lines: []
      })
      continue
    }
    const current = sections.at(-1)
    if (current) current.lines.push(line)
    else intro.push(line)
  }
  return {
    intro: intro.join("\n").trim(),
    sections: sections.map(({ lines, ...section }) => ({
      ...section,
      body: lines.join("\n").trim()
    }))
  }
}

export interface TitledBlock {
  title: string
  body: string
}

/** Cuts a section at lines that are only a bold title: `**Parking**`. */
export function splitTitledBlocks(body: string): {
  lead: string
  blocks: TitledBlock[]
} {
  const lead: string[] = []
  const blocks: Array<{ title: string; lines: string[] }> = []
  for (const line of body.split("\n")) {
    const match = /^\*\*([^*]+)\*\*$/.exec(line.trim())
    if (match) {
      blocks.push({ title: match[1].trim(), lines: [] })
      continue
    }
    const current = blocks.at(-1)
    if (current) current.lines.push(line)
    else lead.push(line)
  }
  return {
    lead: lead.join("\n").trim(),
    blocks: blocks.map(block => ({
      title: block.title,
      body: block.lines.join("\n").trim()
    }))
  }
}

/** The first bullet list in a block, with the text either side of it. */
export function splitList(body: string): {
  before: string
  items: string[]
  after: string
} {
  const lines = body.split("\n")
  const first = lines.findIndex(line => line.startsWith("- "))
  if (first < 0) return { before: body.trim(), items: [], after: "" }
  let last = first
  while (last + 1 < lines.length && lines[last + 1].startsWith("- ")) last += 1
  return {
    before: lines.slice(0, first).join("\n").trim(),
    items: lines.slice(first, last + 1).map(line => line.slice(2).trim()),
    after: lines
      .slice(last + 1)
      .join("\n")
      .trim()
  }
}

export function paragraphs(body: string): string[] {
  return body
    .split(/\n{2,}/)
    .map(block => block.trim())
    .filter(Boolean)
}

export function sentences(text: string): string[] {
  return text.split(/(?<=\.)\s+(?=[A-Z])/).filter(Boolean)
}

/** The first pipe table in a block, with the text either side of it. */
export function splitTable(body: string): {
  before: string
  header: string[]
  rows: string[][]
  after: string
} {
  const lines = body.split("\n")
  const first = lines.findIndex(line => line.startsWith("|"))
  if (first < 0) {
    return { before: body.trim(), header: [], rows: [], after: "" }
  }
  let last = first
  while (last + 1 < lines.length && lines[last + 1].startsWith("|")) last += 1
  const cells = (line: string) =>
    line
      .replace(/^\||\|$/g, "")
      .split("|")
      .map(cell => cell.trim())
  const [header, , ...rows] = lines.slice(first, last + 1).map(cells)
  return {
    before: lines.slice(0, first).join("\n").trim(),
    header,
    rows,
    after: lines
      .slice(last + 1)
      .join("\n")
      .trim()
  }
}

/** `**Question**` followed by its answer, as the FAQ sections write them. */
export function splitFaq(
  body: string
): Array<{ question: string; answer: string }> {
  return paragraphs(body).flatMap(block => {
    const [first, ...rest] = block.split("\n")
    const match = /^\*\*(.+)\*\*$/.exec(first.trim())
    return match ? [{ question: match[1], answer: rest.join("\n").trim() }] : []
  })
}
