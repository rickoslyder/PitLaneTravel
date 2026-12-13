/*
 * Runtime seed fallback for circuits that exist in `circuits` but have no
 * grandstand rows yet. The guide index, the per-circuit guide page and the
 * sitemap inner-join `grandstands`, so a circuit with zero rows simply drops
 * out and its /grandstands URL 404s. This attaches repo-seeded stands for an
 * exact circuit name when the database has none, without writing anything.
 */

import grandstandsSeed from "@/data/seeds/grandstands.json"
import type { SelectCircuit } from "@/db/schema/circuits-schema"
import type { SelectGrandstand } from "@/db/schema/grandstands-schema"
import { slugify } from "@/lib/series"

export interface CircuitWithGrandstands extends SelectCircuit {
  grandstands: SelectGrandstand[]
}

interface SeedStand {
  name: string
  slug?: string
  description?: string
  viewRating?: number
  covered?: boolean
  hasBigScreen?: boolean
  priceTier?: string
  bestFor?: string
  pros?: string[]
  cons?: string[]
  viewsOf?: string[]
  sunExposure?: string
  imageUrl?: string
}

const SEED_CIRCUITS = grandstandsSeed.circuits as Record<string, SeedStand[]>

/** Stable timestamp so seed-backed rows do not mint a new date per request. */
const SEED_STAND_DATE = new Date(0)

/** Deterministic id for a seed-backed stand, stable per circuit slug + stand slug. */
export function seedGrandstandId(
  circuitSlug: string,
  standSlug: string
): string {
  return `seed-grandstand:${circuitSlug}:${standSlug}`
}

function standSlug(circuitName: string, stand: SeedStand): string {
  return stand.slug ?? slugify(stand.name)
}

/**
 * Seed stands for a circuit, mapped onto `SelectGrandstand`. Seeded attributes
 * pass through while unset fields stay null instead of guessing.
 */
export function seedGrandstandsForCircuit(
  circuit: SelectCircuit
): SelectGrandstand[] {
  const stands = SEED_CIRCUITS[circuit.name]
  if (!stands || stands.length === 0) return []
  const circuitSlug = slugify(circuit.name)
  return stands.map(stand => {
    const slug = standSlug(circuit.name, stand)
    return {
      id: seedGrandstandId(circuitSlug, slug),
      circuitId: circuit.id,
      name: stand.name,
      slug,
      description: stand.description ?? null,
      viewRating: stand.viewRating ?? null,
      covered: stand.covered ?? false,
      hasBigScreen: stand.hasBigScreen ?? false,
      priceTier: stand.priceTier ?? null,
      typicalPrice: null,
      priceCurrency: null,
      bestFor: stand.bestFor ?? null,
      pros: stand.pros ?? null,
      cons: stand.cons ?? null,
      viewsOf: stand.viewsOf ?? null,
      sunExposure: stand.sunExposure ?? null,
      imageUrl: stand.imageUrl ?? null,
      createdAt: SEED_STAND_DATE,
      updatedAt: SEED_STAND_DATE
    }
  })
}

/**
 * Attach seed stands to circuits that exist but have no database grandstand
 * rows. Circuits that already have stored stands are left untouched.
 */
export function mergeSeedGrandstands(
  circuitsWithGrandstands: readonly CircuitWithGrandstands[],
  allCircuits: readonly SelectCircuit[]
): CircuitWithGrandstands[] {
  const withStands = new Map(
    circuitsWithGrandstands.map(circuit => [circuit.id, circuit])
  )
  const merged = [...circuitsWithGrandstands]
  for (const circuit of allCircuits) {
    if (withStands.has(circuit.id)) continue
    const stands = seedGrandstandsForCircuit(circuit)
    if (stands.length === 0) continue
    merged.push({ ...circuit, grandstands: stands })
  }
  return merged
}
