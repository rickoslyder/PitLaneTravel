/**
 * Track-map URL for a race page.
 * Licensed files live in data/track-maps.ts when that module is present.
 * formula1.com graphics are never used.
 */

const FORMULA1_HOST = /(^|\.)formula1\.com$/i

export type TrackMapCatalogue = Readonly<Record<string, string>>

export function isFormula1Graphic(url: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./i, "")
    return FORMULA1_HOST.test(host)
  } catch {
    return false
  }
}

function usableMapUrl(url: string | null | undefined): string | null {
  const trimmed = url?.trim()
  if (!trimmed) return null
  if (trimmed.includes("/api/redirect") || trimmed.includes("/go/")) return null
  if (isFormula1Graphic(trimmed)) return null
  return trimmed
}

/** Pull "Circuit name": "https://..." pairs out of a track-maps module. */
export function trackMapCatalogueFromSource(
  source: string
): Record<string, string> {
  const catalogue: Record<string, string> = {}
  const pattern = /["']([^"'\n]+)["']\s*:\s*["'](https?:\/\/[^"'\n]+)["']/g
  for (const match of source.matchAll(pattern)) {
    const name = match[1].trim()
    const url = usableMapUrl(match[2])
    if (!name || !url || name.startsWith("http")) continue
    catalogue[name] = url
  }
  return catalogue
}

function catalogueUrl(
  catalogue: TrackMapCatalogue | null | undefined,
  circuitName: string
): string | null {
  if (!catalogue) return null
  const direct = usableMapUrl(catalogue[circuitName])
  if (direct) return direct
  const key = Object.keys(catalogue).find(
    candidate => candidate.toLowerCase() === circuitName.toLowerCase()
  )
  return key ? usableMapUrl(catalogue[key]) : null
}

export function resolveTrackMapUrl(input: {
  circuitName?: string | null
  storedUrl?: string | null
  catalogue?: TrackMapCatalogue | null
}): string | null {
  const name = input.circuitName?.trim()
  if (name) {
    const licensed = catalogueUrl(input.catalogue, name)
    if (licensed) return licensed
  }
  return usableMapUrl(input.storedUrl)
}
