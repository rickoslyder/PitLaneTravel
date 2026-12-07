import { getTravelHub, type TravelHubSlug } from "@/lib/travel-hubs"

export type TravelHubLink = {
  href: string
  label: string
}

export type TravelHubAirportCell = {
  name: string
  code: string | null
  href: string | null
  note: string | null
}

export type TravelHubTableRow = {
  slug: string
  name: string
  where: string
  seriesLabel: string
  officialLinks: TravelHubLink[]
  circuitLinks: TravelHubLink[]
  airports: TravelHubAirportCell[]
  stayLabel: string | null
  stayHref: string | null
  transportLabel: string | null
  transportHref: string | null
  notes: string[]
  seeGuide: boolean
  rawFactCell: string
}

const ROW_RE = /<tr id="([a-z0-9]+(?:-[a-z0-9]+)*)">([\s\S]*?)<\/tr>/g
const CELL_RE = /<td>([\s\S]*?)<\/td>/g
const LINK_RE = /<a href="([^"]+)">([\s\S]*?)<\/a>/g
const CODE_RE = /\(([A-Z]{3})\)/

function stripTags(value: string): string {
  return value
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function linksIn(html: string): TravelHubLink[] {
  const links: TravelHubLink[] = []
  for (const match of html.matchAll(LINK_RE)) {
    const href = match[1]
    const label = stripTags(match[2])
    if (!href || !label) continue
    links.push({ href, label })
  }
  return links
}

function isCircuitHref(href: string): boolean {
  return href.startsWith("/circuits/")
}

function isSeeGuide(label: string): boolean {
  return /^see circuit guide$/i.test(label)
}

const TITLE_ABBREVIATIONS = /\b(?:Mt|St|Ft|Mr|Mrs|Ms|Dr|Lt|Pt)\.$/i

/** Split a Writer airport cell on semicolons or sentence breaks, keeping Mt./St./Ft. intact. */
export function splitAirportCell(html: string): string[] {
  const rough = html
    .split(/;|(?<=\.)\s+(?=[A-Z<])/)
    .map(chunk => chunk.trim())
    .filter(Boolean)
  const chunks: string[] = []
  for (const part of rough) {
    const previous = chunks[chunks.length - 1]
    if (
      previous &&
      TITLE_ABBREVIATIONS.test(previous.replace(/<[^>]+>/g, " ").trim())
    ) {
      chunks[chunks.length - 1] = `${previous} ${part}`
    } else {
      chunks.push(part)
    }
  }
  return chunks
}

/**
 * Le Mans-Arnage is business aviation only and must not appear as a
 * fly-in airport on the travel hubs.
 */
function isBusinessAviationOnly(name: string, code: string | null): boolean {
  if (code === "LME") return true
  return /arnage/i.test(name) && /business aviation/i.test(name)
}

export function parseAirportCell(html: string): {
  airports: TravelHubAirportCell[]
  notes: string[]
} {
  const text = stripTags(html)
  if (!text || isSeeGuide(text)) {
    return { airports: [], notes: [] }
  }

  const chunks = splitAirportCell(html)

  const airports: TravelHubAirportCell[] = []
  const notes: string[] = []
  const seen = new Set<string>()

  for (const chunk of chunks) {
    const chunkText = stripTags(chunk)
    if (!chunkText) continue
    const link = linksIn(chunk)[0]
    const codeMatch = CODE_RE.exec(chunkText)
    const code = codeMatch?.[1] ?? null
    const name = (
      link?.label ?? chunkText.replace(/\s*\([A-Z]{3}\)\s*$/, "").trim()
    )
      .replace(/\s*\([A-Z]{3}\)\s*$/, "")
      .trim()
    if (isBusinessAviationOnly(name, code) || code === "LME") {
      notes.push(chunkText.replace(/\.\s*$/, ""))
      continue
    }
    if (!code && !link && !/airport/i.test(name)) {
      notes.push(chunkText.replace(/\.\s*$/, ""))
      continue
    }
    const key = code ?? name.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    airports.push({
      name: name || chunkText,
      code,
      href: link && !isCircuitHref(link.href) ? link.href : null,
      note: null
    })
  }

  return { airports, notes }
}

function parseStayOrTransport(html: string): {
  label: string | null
  href: string | null
} {
  const text = stripTags(html)
  if (!text || isSeeGuide(text)) {
    return { label: null, href: null }
  }
  const official = linksIn(html).find(link => !isCircuitHref(link.href))
  return {
    label: official?.label ?? text,
    href: official?.href ?? null
  }
}

function parseRow(
  slug: string,
  cells: string[],
  kind: TravelHubSlug
): TravelHubTableRow | null {
  if (cells.length < 5) return null
  const [nameCell, whereCell, seriesCell, factCell, ...rest] = cells
  const nameLink = linksIn(nameCell)[0]
  const name = nameLink?.label ?? stripTags(nameCell)
  if (!name) return null

  const officialLinks = [factCell, ...rest]
    .flatMap(linksIn)
    .filter(link => link.href.startsWith("https://"))

  const circuitLinks = [factCell, ...rest]
    .flatMap(linksIn)
    .filter(link => isCircuitHref(link.href) && !isSeeGuide(link.label))

  const { airports, notes } =
    kind === "flights"
      ? parseAirportCell(factCell)
      : { airports: [] as TravelHubAirportCell[], notes: [] }

  const stay =
    kind === "hotels"
      ? parseStayOrTransport(factCell)
      : { label: null, href: null }
  const transport =
    kind === "transport"
      ? parseStayOrTransport(factCell)
      : { label: null, href: null }

  return {
    slug,
    name,
    where: stripTags(whereCell),
    seriesLabel: stripTags(seriesCell),
    officialLinks,
    circuitLinks,
    airports,
    stayLabel: stay.label,
    stayHref: stay.href,
    transportLabel: transport.label,
    transportHref: transport.href,
    notes,
    seeGuide: isSeeGuide(stripTags(factCell)),
    rawFactCell: [...notes, stripTags(factCell)].filter(Boolean).join(" ")
  }
}

export function parseTravelHubTable(kind: TravelHubSlug): TravelHubTableRow[] {
  const hub = getTravelHub(kind)
  const section = hub.sections.find(item => item.id === "all-circuits")
  if (!section) {
    throw new Error(`${kind} is missing the all-circuits table`)
  }
  const rows: TravelHubTableRow[] = []
  const seen = new Set<string>()
  for (const match of section.body.matchAll(ROW_RE)) {
    const slug = match[1]
    if (seen.has(slug)) {
      throw new Error(`${kind} repeats table row ${slug}`)
    }
    seen.add(slug)
    const cells = [...match[2].matchAll(CELL_RE)].map(cell => cell[1])
    const row = parseRow(slug, cells, kind)
    if (!row) {
      throw new Error(`${kind} has an unreadable table row ${slug}`)
    }
    rows.push(row)
  }
  if (rows.length === 0) {
    throw new Error(`${kind} has no circuit rows`)
  }
  return rows
}
