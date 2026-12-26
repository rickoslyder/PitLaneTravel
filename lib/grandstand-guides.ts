/**
 * The circuits that have a grandstand guide, from one place.
 *
 * The guide index (/circuits/grandstands), each guide page
 * (/circuits/<slug>/grandstands) and the sitemap all answer "which circuits
 * have a guide?". They used to repeat the two reads and the merge, which left
 * nothing but convention to keep the three lists equal. A sitemap URL that the
 * page cannot resolve is a 404 that crawlers find, so all three call this.
 */
import { getCircuitsAction } from "@/actions/db/circuits-actions"
import { getCircuitsWithGrandstandsAction } from "@/actions/db/grandstands-actions"
import { requireLoaded } from "@/lib/data-loader-error"
import {
  mergeSeedGrandstands,
  type CircuitWithGrandstands
} from "@/lib/grandstand-seed-fallback"
import { slugify } from "@/lib/series"

/**
 * Circuits with stored stands, plus seed-backed circuits that exist but have
 * no stored stand yet (Chang International Circuit). A failed read throws: it
 * must not turn into an empty index, a short sitemap or a 404 for a real
 * circuit.
 */
export async function loadGrandstandGuideCircuits(): Promise<
  CircuitWithGrandstands[]
> {
  const [withStands, allCircuits] = await Promise.all([
    getCircuitsWithGrandstandsAction(),
    getCircuitsAction()
  ])
  return mergeSeedGrandstands(
    requireLoaded("getCircuitsWithGrandstandsAction", withStands),
    requireLoaded("getCircuitsAction", allCircuits)
  )
}

/** Circuits have no slug column; the guide URL slugifies the stored name. */
export function grandstandGuideSlug(circuit: { name: string }): string {
  return slugify(circuit.name)
}

/** The circuit a guide URL resolves to, or null (the page answers 404). */
export function findGrandstandGuide(
  circuits: readonly CircuitWithGrandstands[],
  slug: string
): CircuitWithGrandstands | null {
  return circuits.find(c => grandstandGuideSlug(c) === slug) ?? null
}

/** Every slug whose guide page resolves, once each, in list order. */
export function grandstandGuideSlugs(
  circuits: readonly CircuitWithGrandstands[]
): string[] {
  return [...new Set(circuits.map(grandstandGuideSlug))]
}
