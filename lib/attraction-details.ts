import {
  ATTRACTION_DETAIL_FILES,
  type RawAttractionDetail,
  type RawAttractionDetailFile
} from "@/content/attraction-details"
import { slugify } from "@/lib/series"

/** What the activity cards show. Every field is optional; nothing is invented. */
export interface AttractionDetails {
  address?: string
  /** Nearest metro, for example "East Nanjing Road Station, Lines 2 and 10". */
  transit?: string
  hoursAndTickets?: string
  source?: { label: string; url: string }
}

function clean(value: string | null | undefined): string | undefined {
  const text = value?.trim()
  return text ? text : undefined
}

function formatLines(lines: readonly string[]): string {
  if (lines.length === 1) return `Line ${lines[0]}`
  return `Lines ${lines.slice(0, -1).join(", ")} and ${lines[lines.length - 1]}`
}

export function formatTransit(
  metro: RawAttractionDetail["metro"]
): string | undefined {
  const lines = (metro?.lines ?? []).map(line => line.trim()).filter(Boolean)
  const station = clean(metro?.station)
  if (station && lines.length) return `${station}, ${formatLines(lines)}`
  if (station) return station
  if (lines.length) return `Metro ${formatLines(lines)}`
  return undefined
}

/** Only absolute https links are published as sources. */
function safeSource(
  source: RawAttractionDetail["source"]
): AttractionDetails["source"] {
  const url = clean(source?.url)
  const label = clean(source?.label)
  if (!url || !label) return undefined
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== "https:") return undefined
    return { label, url: parsed.toString() }
  } catch {
    return undefined
  }
}

export function normalizeAttractionDetail(
  raw: RawAttractionDetail | null | undefined
): AttractionDetails | null {
  if (!raw) return null
  const details: AttractionDetails = {}
  const address = clean(raw.address)
  const transit = formatTransit(raw.metro)
  const hours = clean(raw.hours_and_tickets)
  const source = safeSource(raw.source)
  if (address) details.address = address
  if (transit) details.transit = transit
  if (hours) details.hoursAndTickets = hours
  if (source) details.source = source
  return Object.keys(details).length ? details : null
}

export function attractionDetailsFor(
  circuitName: string | null | undefined,
  attractionId: string,
  files: Record<string, RawAttractionDetailFile> = ATTRACTION_DETAIL_FILES
): AttractionDetails | null {
  if (!circuitName) return null
  const file = files[slugify(circuitName)]
  return normalizeAttractionDetail(file?.attractions?.[attractionId])
}

/**
 * Attach versioned details to attraction rows at read time. Rows without an
 * entry come back unchanged, so no database change is needed.
 */
export function withAttractionDetails<T extends { id: string }>(
  circuitName: string | null | undefined,
  attractions: readonly T[] | null | undefined,
  files?: Record<string, RawAttractionDetailFile>
): Array<T & { details?: AttractionDetails }> {
  return (attractions ?? []).map(attraction => {
    const details = attractionDetailsFor(circuitName, attraction.id, files)
    return details ? { ...attraction, details } : { ...attraction }
  })
}
