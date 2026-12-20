import {
  CHANGE_TYPE_LABELS,
  CHANGE_TYPE_SLUGS,
  SERIES_LABELS,
  SERIES_SLUGS,
  formatTopicKey,
  parseTopicKey,
  type ChangeTypeSlug,
  type SeriesSlug
} from "./topic-keys"

export interface CircuitOption {
  key: string
  slug: string
  label: string
  place: string
  seriesSlugs: SeriesSlug[]
  seriesLabels: string[]
}

export interface SeriesOption {
  slug: SeriesSlug
  key: string
  chipLabel: string
  fullLabel: string
}

export interface ChangeTypeOption {
  slug: ChangeTypeSlug
  key: string
  label: string
  description: string
}

export const PREFERENCES_CONSENT_VERSION = "nl-preferences-v1"

export const PREFERENCES_CONSENT_STATEMENT =
  "Save my PitLane Travel newsletter preferences. I can update these or unsubscribe at any time."

export const UNSUBSCRIBE_CONSENT_STATEMENT =
  "Unsubscribe from all PitLane Travel newsletter emails."

export const NEUTRAL_INVALID_TOKEN_MESSAGE =
  "This link is not valid or is no longer active. If you're subscribed to PitLane Travel updates, use the preferences link at the bottom of your most recent email."

export const SIGNUP_DISABLED_MESSAGE =
  "Newsletter preferences are not available yet."

const SERIES_CHIP_LABELS: Record<SeriesSlug, string> = {
  f1: "Formula 1",
  motogp: "MotoGP",
  "formula-e": "Formula E",
  indycar: "IndyCar",
  wec: "WEC",
  nascar: "NASCAR"
}

const CHANGE_TYPE_DESCRIPTIONS: Record<ChangeTypeSlug, string> = {
  "date-moved": "Race or session dates changed on the official calendar",
  cancelled:
    "A race or event officially cancelled or removed from the calendar",
  "on-sale": "General sale opened, or an announced on-sale date reached",
  "sale-ending":
    "Presale, early-bird or registration window closing, or tickets close to selling out",
  grandstands: "New or changed grandstands, seating areas or viewing zones",
  transport: "Shuttles, parking, public transport, camping and gates",
  "hospitality-price":
    "Hospitality packages released, or their prices or price windows changing"
}

export const SERIES_OPTIONS: readonly SeriesOption[] = SERIES_SLUGS.map(
  slug => ({
    slug,
    key: formatTopicKey("series", slug),
    chipLabel: SERIES_CHIP_LABELS[slug],
    fullLabel: SERIES_LABELS[slug]
  })
)

export const CHANGE_TYPE_OPTIONS: readonly ChangeTypeOption[] =
  CHANGE_TYPE_SLUGS.map(slug => ({
    slug,
    key: formatTopicKey("type", slug),
    label: CHANGE_TYPE_LABELS[slug],
    description: CHANGE_TYPE_DESCRIPTIONS[slug]
  }))

const SERIES_SLUG_SET: ReadonlySet<string> = new Set(SERIES_SLUGS)
const CHANGE_TYPE_SLUG_SET: ReadonlySet<string> = new Set(CHANGE_TYPE_SLUGS)

export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
}

export function filterCircuitOptions(
  circuits: readonly CircuitOption[],
  query: string
): CircuitOption[] {
  const normalized = normalizeSearchText(query)
  if (!normalized) return [...circuits]

  const tokens = normalized.split(/\s+/).filter(Boolean)
  return circuits.filter(circuit => {
    const haystack = normalizeSearchText(
      [
        circuit.label,
        circuit.place,
        circuit.slug.replace(/-/g, " "),
        ...circuit.seriesLabels,
        ...circuit.seriesSlugs
      ].join(" ")
    )
    return tokens.every(token => haystack.includes(token))
  })
}

export function humanizeCircuitKey(key: string): string {
  const parsed = parseTopicKey(key)
  if (!parsed || parsed.kind !== "circuit") return key
  return parsed.slug
    .split("-")
    .map(part => (part ? `${part[0].toUpperCase()}${part.slice(1)}` : part))
    .join(" ")
}

export interface SplitTopicKeysResult {
  seriesSlugs: SeriesSlug[]
  circuitKeys: string[]
  changeTypeSlugs: ChangeTypeSlug[]
  hasExplicitChangeTypes: boolean
}

export function splitTopicKeys(
  topicKeys: readonly string[]
): SplitTopicKeysResult {
  const seriesSet = new Set<SeriesSlug>()
  const circuitSet = new Set<string>()
  const typeSet = new Set<ChangeTypeSlug>()

  for (const key of topicKeys) {
    const parsed = parseTopicKey(key)
    if (!parsed) continue
    if (parsed.kind === "series" && SERIES_SLUG_SET.has(parsed.slug)) {
      seriesSet.add(parsed.slug as SeriesSlug)
    } else if (parsed.kind === "circuit") {
      circuitSet.add(formatTopicKey("circuit", parsed.slug))
    } else if (
      parsed.kind === "type" &&
      CHANGE_TYPE_SLUG_SET.has(parsed.slug)
    ) {
      typeSet.add(parsed.slug as ChangeTypeSlug)
    }
  }

  const seriesSlugs = SERIES_SLUGS.filter(slug => seriesSet.has(slug))
  const circuitKeys = [...circuitSet].sort()
  const explicitTypes = CHANGE_TYPE_SLUGS.filter(slug => typeSet.has(slug))

  return {
    seriesSlugs,
    circuitKeys,
    changeTypeSlugs:
      explicitTypes.length > 0 ? explicitTypes : [...CHANGE_TYPE_SLUGS],
    hasExplicitChangeTypes: explicitTypes.length > 0
  }
}

export function combineTopicKeys(input: {
  seriesSlugs: readonly SeriesSlug[]
  circuitKeys: readonly string[]
  changeTypeSlugs: readonly ChangeTypeSlug[]
}): string[] {
  const seriesSet = new Set<SeriesSlug>(input.seriesSlugs)
  const circuitSet = new Set<string>(input.circuitKeys)
  const typeSet = new Set<ChangeTypeSlug>(input.changeTypeSlugs)

  const keys: string[] = []
  for (const slug of SERIES_SLUGS) {
    if (seriesSet.has(slug)) {
      keys.push(formatTopicKey("series", slug))
    }
  }
  for (const key of [...circuitSet].sort()) {
    keys.push(key)
  }

  const narrowedTypes = CHANGE_TYPE_SLUGS.filter(slug => typeSet.has(slug))
  if (
    narrowedTypes.length > 0 &&
    narrowedTypes.length < CHANGE_TYPE_SLUGS.length
  ) {
    for (const slug of narrowedTypes) {
      keys.push(formatTopicKey("type", slug))
    }
  }

  return keys
}

function joinWithConjunction(
  items: readonly string[],
  conjunction: "or" | "and"
): string {
  if (items.length === 0) return ""
  if (items.length === 1) return items[0]
  return `${items.slice(0, -1).join(", ")} ${conjunction} ${items.at(-1)}`
}

function formatCircuitListPhrase(labels: readonly string[]): string {
  const clean = [...new Set(labels.map(label => label.trim()).filter(Boolean))]
  if (clean.length <= 3) {
    return joinWithConjunction(clean, "or")
  }
  const visible = clean.slice(0, 3)
  const remaining = clean.length - visible.length
  const unit = remaining === 1 ? "circuit" : "circuits"
  return `${visible.join(", ")} and ${remaining} more ${unit}`
}

export interface PreferencesSummaryInput {
  frequencyInstant: boolean
  frequencyWeekly: boolean
  seriesSlugs: readonly SeriesSlug[]
  circuitLabels: readonly string[]
  changeTypeSlugs?: readonly ChangeTypeSlug[]
}

export interface PreferencesSummary {
  scopeLine: string
  changeTypesLine: string
  frequencyLine: string
  fullText: string
}

export function buildPreferencesSummary(
  input: PreferencesSummaryInput
): PreferencesSummary {
  const orderedSeries = SERIES_SLUGS.filter(slug =>
    input.seriesSlugs.includes(slug)
  )
  const circuitList = formatCircuitListPhrase(input.circuitLabels)

  const hasSeries = orderedSeries.length > 0
  const hasCircuits = circuitList.length > 0

  let scopeLine: string
  if (!hasSeries && !hasCircuits) {
    scopeLine = "You'll get updates for all six series and every circuit."
  } else if (hasSeries && !hasCircuits) {
    if (orderedSeries.length === SERIES_SLUGS.length) {
      scopeLine = "You'll get updates for any race across all six series."
    } else {
      const seriesPhrase = joinWithConjunction(
        orderedSeries.map(slug => SERIES_CHIP_LABELS[slug]),
        "or"
      )
      scopeLine = `You'll get updates for any ${seriesPhrase} race.`
    }
  } else if (!hasSeries && hasCircuits) {
    scopeLine = `You'll get updates for anything at ${circuitList}.`
  } else {
    const seriesLead =
      orderedSeries.length === SERIES_SLUGS.length
        ? "any race across all six series"
        : `any ${joinWithConjunction(
            orderedSeries.map(slug => SERIES_CHIP_LABELS[slug]),
            "or"
          )} race`
    scopeLine = `You'll get updates for ${seriesLead}, plus anything at ${circuitList}.`
  }

  const effectiveTypes = input.changeTypeSlugs ?? CHANGE_TYPE_SLUGS
  const orderedTypes = CHANGE_TYPE_SLUGS.filter(slug =>
    effectiveTypes.includes(slug)
  )

  let changeTypesLine: string
  if (orderedTypes.length === CHANGE_TYPE_SLUGS.length) {
    changeTypesLine = "All update types are included."
  } else if (orderedTypes.length === 0) {
    changeTypesLine =
      "Choose at least one update type to save, or unsubscribe below."
  } else {
    const typePhrase = joinWithConjunction(
      orderedTypes.map(slug => CHANGE_TYPE_LABELS[slug]),
      "and"
    )
    changeTypesLine = `Limited to: ${typePhrase}.`
  }

  let frequencyLine: string
  if (input.frequencyInstant && input.frequencyWeekly) {
    frequencyLine =
      "Delivered as instant alerts and in the Thursday weekly digest."
  } else if (input.frequencyWeekly) {
    frequencyLine = "Delivered in the Thursday weekly digest."
  } else if (input.frequencyInstant) {
    frequencyLine = "Delivered as instant alerts only (no weekly digest)."
  } else {
    frequencyLine =
      "Choose at least one email frequency to save, or unsubscribe below."
  }

  return {
    scopeLine,
    changeTypesLine,
    frequencyLine,
    fullText: `${scopeLine} ${changeTypesLine} ${frequencyLine}`
  }
}

export function maskEmailAddress(email: string): string {
  const trimmed = email.trim()
  const atIndex = trimmed.indexOf("@")
  if (atIndex <= 0 || atIndex === trimmed.length - 1) return ""
  const local = trimmed.slice(0, atIndex)
  const domain = trimmed.slice(atIndex + 1)
  if (local.length === 1) {
    return `*@${domain}`
  }
  return `${local[0]}***@${domain}`
}
