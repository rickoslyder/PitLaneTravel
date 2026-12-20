import grandstandsSeed from "@/data/seeds/grandstands.json"
import { slugify } from "@/lib/series"

const GRANDSTAND_GUIDE_SLUGS = new Set(
  Object.keys(grandstandsSeed.circuits).map(name => slugify(name))
)

export function hasGrandstandGuide(slug: string): boolean {
  return GRANDSTAND_GUIDE_SLUGS.has(slug)
}
