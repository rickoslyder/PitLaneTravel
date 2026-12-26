import { getHubCircuitsAction } from "@/actions/db/circuits-actions"
import { getRacesAction } from "@/actions/db/races-actions"
import type {
  LlmsCircuit,
  LlmsFullRace,
  LlmsGuideLink,
  LlmsUpcomingRace
} from "@/lib/agent/llms"
import { circuitHubPath } from "@/lib/circuit-hubs"
import { loadRaceCompanion } from "@/lib/companion/race-companion"
import { raceCompanionInputForRace } from "@/lib/companion/race-companion-input"
import { requireLoaded } from "@/lib/data-loader-error"
import { raceHasFinished } from "@/lib/finished-race"
import { listGuides } from "@/lib/guides"
import { nascarRepoRace, nascarRepoRaceSlugs } from "@/lib/nascar/repo-race"
import {
  publishedSubpages,
  raceHubSubpagePath,
  raceHubSubpageRegistry
} from "@/lib/race-hub-subpages"
import { publicRaceRecord } from "@/lib/race-page-lookup"

/**
 * Upcoming race pages from the stored calendar plus NASCAR races served from
 * the data files, using the same lookup and overrides as the race pages.
 */
export async function loadUpcomingRaces(
  now: Date
): Promise<LlmsUpcomingRace[]> {
  const stored = requireLoaded(
    "getRacesAction",
    await getRacesAction({ excludeCancelled: true })
  )
  const storedSlugs = new Set(
    stored.flatMap(race => (race.slug ? [race.slug] : []))
  )
  const repoRaces = nascarRepoRaceSlugs()
    .filter(slug => !storedSlugs.has(slug))
    .flatMap(slug => {
      const race = nascarRepoRace(slug)
      return race ? [race] : []
    })
  const races = [...stored, ...repoRaces].map(race => publicRaceRecord(race))
  return races
    .filter(
      (race): race is LlmsUpcomingRace =>
        Boolean(race.slug) &&
        race.status !== "cancelled" &&
        !raceHasFinished(race, now)
    )
    .sort(
      (a, b) =>
        new Date(a.date).getTime() - new Date(b.date).getTime() ||
        a.name.localeCompare(b.name, "en-GB")
    )
}

export async function loadLlmsCircuits(): Promise<LlmsCircuit[]> {
  const hubs = requireLoaded(
    "getHubCircuitsAction",
    await getHubCircuitsAction()
  )
  return hubs.map(hub => ({
    name: hub.name,
    path: circuitHubPath(hub.name),
    seriesNames: hub.series.map(series => series.name)
  }))
}

export function loadLlmsGuides(): LlmsGuideLink[] {
  return listGuides().map(guide => ({
    title: guide.title,
    path: `/guides/${guide.slug}`,
    description: guide.description,
    updatedAt: guide.updatedAt
  }))
}

export function loadLlmsSubpages(): LlmsGuideLink[] {
  return publishedSubpages(raceHubSubpageRegistry).map(page => ({
    title: page.title,
    path: raceHubSubpagePath(page.hubSlug, page.slug),
    description: page.description,
    updatedAt: page.updatedAt
  }))
}

export async function loadLlmsFullRaces(
  races: LlmsUpcomingRace[],
  now: Date
): Promise<LlmsFullRace[]> {
  const entries: LlmsFullRace[] = []
  for (const race of races) {
    const companion = await loadRaceCompanion(
      raceCompanionInputForRace(race, { now })
    )
    entries.push({ race, companion })
  }
  return entries
}
