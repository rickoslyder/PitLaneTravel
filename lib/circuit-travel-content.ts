import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { z } from "zod"
import { parseCardTable } from "@/lib/circuit-card-table"
import { spellOutMiles, withMiles } from "@/lib/format-distance"

export const CIRCUIT_TRAVEL_CONTENT_DIR = path.join(
  process.cwd(),
  "content",
  "circuit-hubs"
)

export const CIRCUIT_TRAVEL_SECTION_IDS = [
  "getting-there",
  "getting-around-on-race-weekend",
  "where-to-stay"
] as const

export type CircuitTravelSectionId = (typeof CIRCUIT_TRAVEL_SECTION_IDS)[number]

const airportSchema = z.object({
  name: z.string().min(1),
  code: z
    .string()
    .regex(/^[A-Z]{3}$/)
    .nullable()
    .optional(),
  distance: z.string().min(1).nullable(),
  note: z.string().min(1).nullable().optional(),
  distanceSource: z.enum(["editorial", "stored", "pending", "official"]),
  overridesStoredDistance: z.boolean().optional()
})

const stayAreaSchema = z.object({
  name: z.string().min(1),
  summary: z.string()
})

const cardItemSchema = z.object({
  label: z.string().min(1).optional(),
  text: z.string().min(1)
})

const cardSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  intro: z.string().min(1).nullable().optional(),
  items: z.array(cardItemSchema).nullable().optional(),
  body: z.string().min(1).nullable().optional(),
  kind: z.enum(["airports"]).optional(),
  table: z
    .object({
      columns: z.array(z.string()).min(1),
      rows: z.array(z.array(z.string()))
    })
    .optional()
})

const noticeSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
  href: z.string().min(1).nullable().optional(),
  hrefLabel: z.string().min(1).nullable().optional()
})

const sectionSchema = z.object({
  id: z.enum(CIRCUIT_TRAVEL_SECTION_IDS),
  label: z.string().min(1),
  intro: z.string().min(1).nullable().optional(),
  notice: noticeSchema.nullable().optional(),
  cards: z.array(cardSchema)
})

/** Says which event the copy is about, where more than one series races. */
const scopeSchema = z.object({
  label: z.string().min(1),
  note: z.string().min(1),
  href: z.string().regex(/^\/races\/[a-z0-9-]+$/),
  hrefLabel: z.string().min(1)
})

const imageSlotSchema = z.object({
  id: z.enum([
    "getting-there",
    "overview",
    "getting-around-on-race-weekend",
    "where-to-stay"
  ]),
  alt: z.string().min(1),
  src: z.string().min(1).nullable().optional()
})

const contentSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    sources: z.array(z.string().url()).min(1),
    keyFacts: z.object({
      nearestAirports: z.array(airportSchema),
      transitOptions: z.array(z.string().min(1)),
      stayAreas: z.array(stayAreaSchema)
    }),
    sections: z.array(sectionSchema).min(1),
    imageSlots: z.array(imageSlotSchema),
    packagesHref: z
      .string()
      .regex(/^\/packages#[a-z0-9-]+$/)
      .optional(),
    scope: scopeSchema.optional()
  })
  .strict()

export type CircuitTravelAirport = z.infer<typeof airportSchema>
export type CircuitTravelStayArea = z.infer<typeof stayAreaSchema>
export type CircuitTravelCard = z.infer<typeof cardSchema>
export type CircuitTravelNotice = z.infer<typeof noticeSchema>
export type CircuitTravelSection = z.infer<typeof sectionSchema>
export type CircuitTravelImageSlot = z.infer<typeof imageSlotSchema>
export type CircuitTravelContent = z.infer<typeof contentSchema>
export type CircuitTravelKeyFacts = CircuitTravelContent["keyFacts"]

/** Airport rows already stored or curated for a circuit, used to fill pending distances and extra airports. */
export type StoredAirportInput = {
  name: string
  code?: string | null
  distance: string | null
}

const cache = new Map<string, CircuitTravelContent>()
let slugList: string[] | null = null
let allLoaded = false

function assertPublishable(content: CircuitTravelContent, filename: string) {
  if (!content.sources.every(href => href.startsWith("https://"))) {
    throw new Error(`${filename} has a non-https source`)
  }
  const packed = JSON.stringify(content)
  if (/\bHOLD\b/.test(packed) || /\bTODO\b/.test(packed)) {
    throw new Error(`${filename} contains HOLD or TODO and cannot be published`)
  }
  const internalResearchPath = ["/", "workspace", "/"].join("")
  if (packed.includes(internalResearchPath)) {
    throw new Error(
      `${filename} contains an internal path and cannot be published`
    )
  }
}

/** Reads HTML tables out of card bodies, and refuses any other markup. */
function readCardTables(
  content: CircuitTravelContent,
  filename: string
): CircuitTravelContent {
  const sections = content.sections.map(section => ({
    ...section,
    cards: section.cards.map(card => {
      const parsed = card.body ? parseCardTable(card.body) : null
      const read = parsed
        ? { ...card, body: parsed.text, table: parsed.table }
        : card
      if (/<\/?[a-z]/i.test(JSON.stringify(read))) {
        throw new Error(`${filename} has markup that would print as text`)
      }
      return read
    })
  }))
  return { ...content, sections }
}

export function parseCircuitTravelContent(
  source: string,
  filename: string
): CircuitTravelContent {
  let raw: unknown
  try {
    raw = JSON.parse(source)
  } catch {
    throw new Error(`${filename} is not valid JSON`)
  }
  const parsed = contentSchema.safeParse(raw)
  if (!parsed.success) {
    throw new Error(`${filename} has invalid circuit travel content`)
  }
  const expectedSlug = filename.replace(/\.json$/, "")
  if (parsed.data.slug !== expectedSlug) {
    throw new Error(`${filename} slug does not match the filename`)
  }
  assertPublishable(parsed.data, filename)
  // Published travel copy spells out miles ("14 mi" → "14 miles") wherever it
  // is shown: circuit hubs and the race pages that reuse this content.
  return spellOutMilesInCopy(readCardTables(parsed.data, filename))
}

/**
 * Walks published travel content and spells out the "mi" abbreviation in every
 * text field. Distances are otherwise unchanged. URLs, image paths and slugs
 * are left alone.
 */
function spellOutMilesInCopy<T>(value: T, key?: string): T {
  if (typeof value === "string") {
    if (key && NON_COPY_KEYS.has(key)) return value
    return spellOutMiles(value) as T
  }
  if (Array.isArray(value)) {
    return value.map(item => spellOutMilesInCopy(item, key)) as T
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value)) {
      out[k] = spellOutMilesInCopy(v, k)
    }
    return out as T
  }
  return value
}

const NON_COPY_KEYS = new Set([
  "slug",
  "href",
  "packagesHref",
  "url",
  "src",
  "srcSet",
  "image",
  "sources"
])

function loadFile(filename: string): CircuitTravelContent {
  const source = readFileSync(
    path.join(CIRCUIT_TRAVEL_CONTENT_DIR, filename),
    "utf8"
  )
  const content = parseCircuitTravelContent(source, filename)
  cache.set(content.slug, content)
  return content
}

function loadAll(): Map<string, CircuitTravelContent> {
  if (allLoaded) return cache
  const files = readdirSync(CIRCUIT_TRAVEL_CONTENT_DIR).filter(name =>
    name.endsWith(".json")
  )
  if (
    files.some(
      name => name.endsWith(".notes.json") || name.includes("manifest")
    )
  ) {
    throw new Error(
      "Notes or manifest files must not be published as circuit travel content"
    )
  }
  for (const filename of files) {
    const slug = filename.replace(/\.json$/, "")
    if (!cache.has(slug)) loadFile(filename)
  }
  slugList = [...cache.keys()].sort()
  allLoaded = true
  return cache
}

/** Every published circuit slug that has travel content. */
export function listCircuitTravelContentSlugs(): string[] {
  if (slugList) return slugList
  slugList = readdirSync(CIRCUIT_TRAVEL_CONTENT_DIR)
    .filter(name => name.endsWith(".json") && !name.endsWith(".notes.json"))
    .map(name => name.replace(/\.json$/, ""))
    .sort()
  return slugList
}

export function hasCircuitTravelContent(slug: string): boolean {
  if (cache.has(slug)) return true
  return listCircuitTravelContentSlugs().includes(slug)
}

/**
 * Load the structured travel copy for a circuit: key facts (airports,
 * transit options, stay areas), the three sections, image slots and
 * official sources. Returns null when that circuit has no published
 * content file. This is the API race-page Information tabs should call.
 */
export function getCircuitTravelContent(
  slug: string
): CircuitTravelContent | null {
  if (cache.has(slug)) return cache.get(slug) ?? null
  if (allLoaded) return null
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null
  const filename = `${slug}.json`
  const filepath = path.join(CIRCUIT_TRAVEL_CONTENT_DIR, filename)
  try {
    if (!existsSync(filepath)) return null
  } catch {
    return null
  }
  return loadFile(filename)
}

export function getCircuitTravelSection(
  slug: string,
  id: CircuitTravelSectionId
): CircuitTravelSection | null {
  const content = getCircuitTravelContent(slug)
  return content?.sections.find(section => section.id === id) ?? null
}

function codesOf(airport: { name: string; code?: string | null }): string[] {
  const codes: string[] = []
  if (airport.code) codes.push(airport.code.toUpperCase())
  const fromName = /\(([A-Z]{3})\)/.exec(airport.name)
  if (fromName) codes.push(fromName[1])
  return codes
}

function sameAirport(
  left: { name: string; code?: string | null },
  right: { name: string; code?: string | null }
): boolean {
  const leftCodes = codesOf(left)
  const rightCodes = codesOf(right)
  if (leftCodes.some(code => rightCodes.includes(code))) return true
  return left.name.trim().toLowerCase() === right.name.trim().toLowerCase()
}

/** Kilometres from a display distance such as "about 95 km" or "14 km away". */
export function airportDistanceKilometres(
  distance: string | null | undefined
): number | null {
  if (!distance) return null
  const match = /(\d+(?:\.\d+)?)\s*km\b/i.exec(distance)
  if (!match) return null
  const value = Number(match[1])
  return Number.isFinite(value) && value > 0 ? value : null
}

/** Capitalise the first letter, leaving the rest of the phrase as written. */
export function capitalizePhrase(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return trimmed
  const first = trimmed[0]
  if (first !== first.toLocaleLowerCase()) return trimmed
  return first.toLocaleUpperCase() + trimmed.slice(1)
}

/**
 * Display order for airport cards: shorter published kilometre figures
 * first, rows without a kilometre figure after them, original order otherwise.
 */
export function sortAirportsByDistance<T extends { distance?: string | null }>(
  airports: readonly T[]
): T[] {
  return airports
    .map((airport, index) => ({ airport, index }))
    .sort((left, right) => {
      const leftKm = airportDistanceKilometres(left.airport.distance)
      const rightKm = airportDistanceKilometres(right.airport.distance)
      if (leftKm == null && rightKm == null) return left.index - right.index
      if (leftKm == null) return 1
      if (rightKm == null) return -1
      if (leftKm !== rightKm) return leftKm - rightKm
      return left.index - right.index
    })
    .map(entry => entry.airport)
}

/**
 * Merge stored or curated airport rows into file content.
 *
 * - Editorial rows marked `overridesStoredDistance` keep their published
 *   phrase and never show a stored figure alongside it.
 * - Rows whose distance is pending take the stored distance, when there
 *   is one.
 * - Stored airports missing from the draft (Shanghai Wuxi and Nantong,
 *   Aragón Reus) are appended, using the stored distance.
 */

function withMilesIfPresent(
  distance: string | null | undefined
): string | null {
  if (!distance) return distance ?? null
  return withMiles(distance)
}

export function applyStoredAirports(
  content: CircuitTravelContent,
  airports: readonly StoredAirportInput[]
): CircuitTravelContent {
  const resolved: CircuitTravelAirport[] = content.keyFacts.nearestAirports.map(
    editorial => {
      const stored = airports.find(row => sameAirport(editorial, row))
      if (editorial.overridesStoredDistance) {
        return {
          ...editorial,
          distance: withMilesIfPresent(editorial.distance)
        }
      }
      if (
        stored?.distance &&
        (editorial.distanceSource === "pending" || editorial.distance == null)
      ) {
        return {
          ...editorial,
          distance: withMilesIfPresent(stored.distance),
          distanceSource: "stored"
        }
      }
      return {
        ...editorial,
        distance: withMilesIfPresent(editorial.distance)
      }
    }
  )

  for (const stored of airports) {
    if (resolved.some(row => sameAirport(row, stored))) continue
    resolved.push({
      name: stored.name,
      code: stored.code ?? null,
      distance: withMilesIfPresent(stored.distance),
      note: null,
      distanceSource: "stored"
    })
  }

  return {
    ...content,
    keyFacts: {
      ...content.keyFacts,
      nearestAirports: resolved
    }
  }
}
