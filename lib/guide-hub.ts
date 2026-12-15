import {
  GUIDE_SERIES_ORDER,
  guideHubEntry,
  type GuideSeries
} from "@/data/guide-hub"
import type { Guide } from "@/lib/guides"
import { hubPhoto, raceCardHubPhoto, type HubPhoto } from "@/lib/hub-photos"

export type HubGuide = {
  guide: Guide
  series: GuideSeries | null
  photo: HubPhoto | null
}

/** The venue photograph for a guide about one venue, or null. */
export function guideHubPhoto(slug: string): HubPhoto | null {
  const entry = guideHubEntry(slug)
  if (!entry?.circuitSlug) return null
  if (entry.raceCardSrc) {
    return raceCardHubPhoto(entry.raceCardSrc, entry.circuitSlug)
  }
  return hubPhoto(entry.circuitSlug)
}

export function toHubGuide(guide: Guide): HubGuide {
  return {
    guide,
    series: guideHubEntry(guide.slug)?.series ?? null,
    photo: guideHubPhoto(guide.slug)
  }
}

/** Guides grouped in the hub's series order, newest update first. */
export function groupGuidesBySeries(
  guides: readonly Guide[]
): { series: GuideSeries | null; items: HubGuide[] }[] {
  const items = guides
    .map(toHubGuide)
    .sort((a, b) => b.guide.updatedAt.localeCompare(a.guide.updatedAt))
  const groups = GUIDE_SERIES_ORDER.map(series => ({
    series: series as GuideSeries | null,
    items: items.filter(item => item.series === series)
  }))
  groups.push({
    series: null,
    items: items.filter(item => item.series === null)
  })
  return groups.filter(group => group.items.length > 0)
}

/** Guides for one series, newest update first. Multi-series guides are not included. */
export function guidesForSeries(
  guides: readonly Guide[],
  series: string
): HubGuide[] {
  return guides
    .map(toHubGuide)
    .filter(item => item.series === series)
    .sort((a, b) => b.guide.updatedAt.localeCompare(a.guide.updatedAt))
}
