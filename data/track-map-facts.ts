/**
 * Official length and turn figures for circuits whose Track Map slot shows a
 * facts card instead of a licensed drawing. Each entry cites an official
 * source (series, organiser or circuit). A figure is listed only when it is
 * published; a circuit with no entry, or an entry without a field, simply
 * omits that row rather than guessing.
 */

export type TrackMapFactEntry = {
  slug: string
  /** Published circuit length in kilometres. */
  lengthKm?: number
  /** Published number of turns. */
  turns?: number
  /** Official source for the length (and turns, unless `turnsSourceUrl`). */
  sourceUrl: string
  /** Official source for the turn count when it differs from `sourceUrl`. */
  turnsSourceUrl?: string
}

export const TRACK_MAP_FACTS: readonly TrackMapFactEntry[] = [
  {
    slug: "sanya-street-circuit-haitang-bay-circuit",
    lengthKm: 2.52,
    turns: 12,
    sourceUrl:
      "https://www.fia.com/news/abb-fia-formula-e-world-championship-returns-sanya-opening-round-asian-triple-header"
  },
  {
    slug: "streets-of-arlington",
    lengthKm: 4.4,
    turns: 14,
    sourceUrl: "https://www.indycar.com/Schedule/2027/Arlington",
    turnsSourceUrl: "https://www.arlington.org/gparlington/"
  },
  {
    slug: "streets-of-long-beach",
    lengthKm: 3.2,
    turns: 11,
    sourceUrl: "https://www.indycar.com/Schedule/2027/Long-Beach"
  },
  {
    slug: "streets-of-markham",
    lengthKm: 3.52,
    turns: 12,
    sourceUrl: "https://www.indycar.com/Schedule/2027/Markham"
  },
  {
    slug: "streets-of-washington-temporary-circuit-around-the-national-mall",
    lengthKm: 2.736,
    sourceUrl: "https://www.indycar.com/Schedule/2026/Washington-DC"
  },
  {
    slug: "tempelhof-airport-street-circuit",
    lengthKm: 2.374,
    turns: 15,
    sourceUrl:
      "https://www.fiaformulae.com/en/news/races/track-map-what-does-the-berlin-e-prix-circuit-look-like"
  },
  {
    slug: "tokyo-street-circuit",
    lengthKm: 2.575,
    turns: 18,
    sourceUrl:
      "https://www.fiaformulae.com/en/news/races/track-map-what-does-the-tokyo-e-prix-look-like"
  }
]

const BY_SLUG = new Map(TRACK_MAP_FACTS.map(entry => [entry.slug, entry]))

export function trackMapFactForSlug(
  slug: string | null | undefined
): TrackMapFactEntry | null {
  if (!slug) return null
  return BY_SLUG.get(slug) ?? null
}
