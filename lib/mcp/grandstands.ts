import {
  grandstandCardOverride,
  withGrandstandOverrides,
  type GrandstandSource
} from "@/content/grandstand-card-overrides"
import grandstandsSeed from "@/data/seeds/grandstands.json"
import type { SelectCircuit } from "@/db/schema/circuits-schema"
import {
  EMPTY_GRANDSTAND_FILTERS,
  filterGrandstands,
  type GrandstandFilters
} from "@/lib/grandstand-comparison"
import {
  formatBestFor,
  formatPriceTier,
  formatSunExposure,
  formatViewRating
} from "@/lib/grandstand-copy"
import {
  ROOF_COVER_LABEL,
  roofStatus,
  type RoofStatus
} from "@/lib/grandstand-flags"
import {
  OFFICIAL_FACTS_CHECKED,
  officialCircuitFacts,
  type OfficialStandFacts
} from "@/lib/grandstand-official-facts"
import { seedGrandstandsForCircuit } from "@/lib/grandstand-seed-fallback"
import { slugify } from "@/lib/series"

/**
 * Grandstand records for the MCP comparison tool. Stands come from the same
 * repo seed, checked card overrides and official-page facts the circuit
 * grandstand pages use, with no database read. Cover, screen and price follow
 * the page: a fact an official page leaves out reads "not confirmed".
 */

/**
 * Day the seat-guide notes behind `data/seeds/grandstands.json` were last
 * checked. The file states it in its own note; a test keeps the two in step.
 */
export const GRANDSTAND_GUIDE_CHECKED_ON = "2026-06-15"

export const GRANDSTAND_GUIDE_NOTE: string = grandstandsSeed._note

export type CoverBasis =
  | "official_page"
  | "checked_override"
  | "seat_guide_notes"
  | "not_confirmed"

export type McpGrandstand = {
  slug: string
  name: string
  /** Roof: yes, no, partly or unconfirmed. */
  roof: RoofStatus
  roof_label: string
  cover_basis: CoverBasis
  big_screen: "yes" | "no" | "unconfirmed"
  sun: string | null
  /** Score out of 5 for the view from this stand. */
  view_rating: number | null
  /** Relative band at this circuit. Not a ticket price. */
  price_band: string | null
  best_for: string | null
  views_of: string[]
  pros: string[]
  cons: string[]
  note: string | null
  official: {
    name: string | null
    location: string | null
    lowest_price: string | null
    sources: GrandstandSource[]
  } | null
}

export type GrandstandGuide = {
  circuit_slug: string
  /** Stands that pass the filters, in the guide's order. */
  stands: McpGrandstand[]
  /** Stands at the circuit before any filter. */
  total_stands: number
  /** True when the circuit's official seating pages were read. */
  has_official_facts: boolean
  seating_map: { label: string; url: string } | null
  seller: { name: string; url: string } | null
  facts_checked_on: string
  guide_checked_on: string
}

const SEED_CIRCUITS = Object.keys(grandstandsSeed.circuits)

/** Circuits with a grandstand guide, by page slug. */
export function grandstandCircuitSlugs(): string[] {
  return SEED_CIRCUITS.map(name => slugify(name)).sort()
}

function seedNameFor(circuitSlug: string): string | null {
  return SEED_CIRCUITS.find(name => slugify(name) === circuitSlug) ?? null
}

function priceText(official: OfficialStandFacts | null): string | null {
  const price = official?.price
  if (!price) return null
  const edition = price.year ? ` for ${price.year}` : ""
  return `${price.from ? "from " : ""}${price.amount} ${price.currency} (${price.ticket}${edition}, as the seller lists it, not converted)`
}

function coverBasis(
  circuitSlug: string,
  standSlug: string,
  official: OfficialStandFacts | undefined,
  roof: RoofStatus
): CoverBasis {
  if (grandstandCardOverride(circuitSlug, standSlug)?.roof) {
    return "checked_override"
  }
  if (official) return official.cover ? "official_page" : "not_confirmed"
  return roof === "unconfirmed" ? "not_confirmed" : "seat_guide_notes"
}

function dedupeSources(sources: GrandstandSource[]): GrandstandSource[] {
  const seen = new Set<string>()
  return sources.filter(source => {
    if (seen.has(source.url)) return false
    seen.add(source.url)
    return true
  })
}

/**
 * The stands at a circuit as the public grandstand page shows them, filtered
 * with the same matcher the comparison table uses.
 */
export function getGrandstandGuide(
  circuitSlug: string,
  filters: GrandstandFilters = EMPTY_GRANDSTAND_FILTERS
): GrandstandGuide | null {
  const name = seedNameFor(circuitSlug)
  if (!name) return null
  // The seed reader only needs the circuit's name and a stable id.
  const stub = { id: circuitSlug, name } as SelectCircuit
  const allStands = withGrandstandOverrides(
    circuitSlug,
    seedGrandstandsForCircuit(stub)
  )
  const stands = filterGrandstands(allStands, filters)
  const officialCircuit = officialCircuitFacts(circuitSlug)
  const rows = stands.map<McpGrandstand>(stand => {
    const roof = roofStatus(stand)
    const official = stand.official
    const sources = dedupeSources([
      ...(stand.sources ?? []),
      ...[official?.location, official?.cover, official?.screen]
        .filter((fact): fact is NonNullable<typeof fact> => Boolean(fact))
        .map(fact => ({ label: fact.sourceLabel, url: fact.sourceUrl })),
      ...(official?.price
        ? [{ label: official.price.sourceLabel, url: official.price.sourceUrl }]
        : [])
    ])
    return {
      slug: stand.slug,
      name: stand.name,
      roof,
      roof_label: ROOF_COVER_LABEL[roof],
      cover_basis: coverBasis(circuitSlug, stand.slug, official, roof),
      big_screen: stand.screen ?? (stand.hasBigScreen ? "yes" : "no"),
      sun: formatSunExposure(stand.sunExposure) || null,
      view_rating: stand.viewRating,
      price_band: formatPriceTier(stand.priceTier) || null,
      best_for: formatBestFor(stand.bestFor) || null,
      views_of: stand.viewsOf ?? [],
      pros: stand.pros ?? [],
      cons: stand.cons ?? [],
      note: stand.note ?? null,
      official: official
        ? {
            name: official.officialName ?? null,
            location: official.location?.value ?? null,
            lowest_price: priceText(official),
            sources
          }
        : null
    }
  })
  return {
    circuit_slug: circuitSlug,
    stands: rows,
    total_stands: allStands.length,
    has_official_facts: officialCircuit !== null,
    seating_map: officialCircuit?.seatingMap ?? null,
    seller: officialCircuit?.seller ?? null,
    facts_checked_on: OFFICIAL_FACTS_CHECKED,
    guide_checked_on: GRANDSTAND_GUIDE_CHECKED_ON
  }
}
