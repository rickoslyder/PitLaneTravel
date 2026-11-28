import { slugify } from "@/lib/series"

/** Hubs cover circuits with a Formula 1 race from this season onwards. */
export const FIRST_HUB_SEASON = 2026

export const HUB_SERIES_SLUG = "f1"

/** Circuits have no slug column: the public id is the slugified stored name. */
export function circuitHubPath(name: string): string {
  return `/circuits/${slugify(name)}`
}
