/*
<ai_context>
Newsletter topic keys. Topics are stable, lowercase machine keys of the form
"<kind>:<slug>": series, circuit, type (change type) and race. Series, circuit
and change-type keys are the only ones a reader can save as a preference; race
keys tag items and link to race pages but are never a saved preference.

Circuit keys use the site's existing slugify so "circuit:<slug>" maps directly
to "/circuits/<slug>" with no lookup table. This module has no database access.
</ai_context>
*/

import { slugify } from "@/lib/series"

export const SERIES_SLUGS = [
  "f1",
  "motogp",
  "formula-e",
  "indycar",
  "wec",
  "nascar"
] as const
export type SeriesSlug = (typeof SERIES_SLUGS)[number]

export const CHANGE_TYPE_SLUGS = [
  "date-moved",
  "cancelled",
  "on-sale",
  "sale-ending",
  "grandstands",
  "transport",
  "hospitality-price"
] as const
export type ChangeTypeSlug = (typeof CHANGE_TYPE_SLUGS)[number]

export const SERIES_LABELS: Record<SeriesSlug, string> = {
  f1: "Formula 1",
  motogp: "MotoGP",
  "formula-e": "Formula E",
  indycar: "IndyCar",
  wec: "World Endurance Championship (WEC)",
  nascar: "NASCAR"
}

export const CHANGE_TYPE_LABELS: Record<ChangeTypeSlug, string> = {
  "date-moved": "Date moved",
  cancelled: "Cancelled",
  "on-sale": "Tickets on sale",
  "sale-ending": "Sale window ending",
  grandstands: "New grandstands and seating",
  transport: "Transport and fan facilities",
  "hospitality-price": "Hospitality price changes"
}

export type TopicKeyKind = "series" | "circuit" | "type" | "race"

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

const SERIES_SLUG_SET: ReadonlySet<string> = new Set(SERIES_SLUGS)
const CHANGE_TYPE_SLUG_SET: ReadonlySet<string> = new Set(CHANGE_TYPE_SLUGS)

/** Build a topic key from a kind and slug, e.g. ("series", "f1") -> "series:f1". */
export function formatTopicKey(kind: TopicKeyKind, slug: string): string {
  return `${kind}:${slug}`
}

/**
 * Split a topic key into its kind and slug. Returns null for anything that is
 * not a well-formed key (missing kind, unknown kind, or a slug that is not
 * lowercase and hyphenated). Does not validate that a series or change type is
 * one of the known set — use isValidPreferenceKey for that.
 */
export function parseTopicKey(
  key: string
): { kind: TopicKeyKind; slug: string } | null {
  const idx = key.indexOf(":")
  if (idx <= 0 || idx === key.length - 1) return null
  const kind = key.slice(0, idx)
  const slug = key.slice(idx + 1)
  if (
    kind !== "series" &&
    kind !== "circuit" &&
    kind !== "type" &&
    kind !== "race"
  ) {
    return null
  }
  if (!SLUG_PATTERN.test(slug)) return null
  return { kind: kind as TopicKeyKind, slug }
}

/**
 * True when a key is a valid saved preference: series, circuit or change type
 * only (never race), a known series/change-type slug where the kind demands it,
 * and a well-formed circuit slug (validated against the site's circuits in
 * application code, not here).
 */
export function isValidPreferenceKey(key: string): boolean {
  const parsed = parseTopicKey(key)
  if (!parsed) return false
  if (parsed.kind === "race") return false
  if (parsed.kind === "series") return SERIES_SLUG_SET.has(parsed.slug)
  if (parsed.kind === "type") return CHANGE_TYPE_SLUG_SET.has(parsed.slug)
  return true
}

/** Circuit key from a circuit name, e.g. "Circuit de Spa-Francorchamps" -> "circuit:circuit-de-spa-francorchamps". */
export function circuitKeyFromName(name: string): string {
  return formatTopicKey("circuit", slugify(name))
}

/**
 * Site path for a topic key, so a key maps to its page with no lookup table:
 * circuit -> /circuits/<slug>, race -> /races/<slug>, series -> /series/<slug>.
 * Change types have no page of their own, so they return null.
 */
export function pathForTopicKey(key: string): string | null {
  const parsed = parseTopicKey(key)
  if (!parsed) return null
  switch (parsed.kind) {
    case "series":
      return `/series/${parsed.slug}`
    case "circuit":
      return `/circuits/${parsed.slug}`
    case "race":
      return `/races/${parsed.slug}`
    case "type":
      return null
  }
}

/** The series, circuit and change-type tags an item carries (bare slugs). */
export interface NewsletterItemTags {
  series?: string | null
  circuit?: string | null
  type?: string | null
}

/**
 * Matching rule: an item reaches a reader when it matches at least one of the
 * reader's series OR circuit choices (or the reader chose everything, i.e. has
 * no series and no circuit preferences) AND its change type is one the reader
 * accepts (default: all types). Series and circuit are ORed, not ANDed.
 */
export function itemMatchesPreferences(
  item: NewsletterItemTags,
  prefs: ReadonlySet<string> | readonly string[]
): boolean {
  const prefSet = new Set(prefs)
  const seriesPrefs: string[] = []
  const circuitPrefs: string[] = []
  const typePrefs: string[] = []
  for (const key of prefSet) {
    if (key.startsWith("series:")) seriesPrefs.push(key)
    else if (key.startsWith("circuit:")) circuitPrefs.push(key)
    else if (key.startsWith("type:")) typePrefs.push(key)
  }

  const choseEverything = seriesPrefs.length === 0 && circuitPrefs.length === 0
  const seriesOrCircuitMatches =
    choseEverything ||
    (item.series != null &&
      seriesPrefs.includes(formatTopicKey("series", item.series))) ||
    (item.circuit != null &&
      circuitPrefs.includes(formatTopicKey("circuit", item.circuit)))

  const typeMatches =
    typePrefs.length === 0 ||
    (item.type != null && typePrefs.includes(formatTopicKey("type", item.type)))

  return seriesOrCircuitMatches && typeMatches
}

const SLUG_LOWERCASE_WORDS: ReadonlySet<string> = new Set([
  "de",
  "del",
  "della",
  "di",
  "do",
  "e",
  "la",
  "of",
  "the",
  "y"
])

export function humanizeSlug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word, index) => {
      if (index > 0 && SLUG_LOWERCASE_WORDS.has(word)) {
        return word
      }
      return word.charAt(0).toUpperCase() + word.slice(1)
    })
    .join(" ")
}

export function formatTopicLabel(
  key: string,
  circuitNamesBySlug?: ReadonlyMap<string, string>
): string | null {
  const parsed = parseTopicKey(key)
  if (!parsed) return null

  switch (parsed.kind) {
    case "series":
      return (SERIES_LABELS as Record<string, string>)[parsed.slug] ?? null
    case "type":
      return (CHANGE_TYPE_LABELS as Record<string, string>)[parsed.slug] ?? null
    case "circuit": {
      const exact = circuitNamesBySlug?.get(parsed.slug)?.trim()
      return exact || humanizeSlug(parsed.slug)
    }
    case "race":
      return null
  }
}

export function resolveTopicLabels(
  topicKeys: readonly string[],
  circuitNamesBySlug?: ReadonlyMap<string, string>
): string[] {
  const series: string[] = []
  const circuits: string[] = []
  const types: string[] = []
  const seen = new Set<string>()

  for (const key of topicKeys) {
    if (seen.has(key)) continue
    seen.add(key)
    const parsed = parseTopicKey(key)
    if (!parsed) continue
    const label = formatTopicLabel(key, circuitNamesBySlug)
    if (!label) continue
    if (parsed.kind === "series") {
      series.push(label)
    } else if (parsed.kind === "circuit") {
      circuits.push(label)
    } else if (parsed.kind === "type") {
      types.push(label)
    }
  }

  return [...series, ...circuits, ...types]
}

export const ALL_TOPICS_LABEL = "All series and circuits"

export function formatFrequencySummary(input: {
  frequencyInstant?: boolean
  frequencyWeekly?: boolean
}): string {
  const instant = input.frequencyInstant === true
  const weekly = input.frequencyWeekly === true
  if (instant && weekly) {
    return "Instant alerts and weekly digest (Thursdays)"
  }
  if (instant) {
    return "Instant alerts"
  }
  return "Weekly digest (Thursdays)"
}
