/**
 * Checked facts and wording for individual race pages, applied in code where
 * the stored row is stale or describes another series. No database writes.
 * Client-safe: no server-only imports.
 */

import { slugify } from "@/lib/series"
import { transportRowsForSeries } from "@/lib/series-travel-content"
import type { RaceWithDetails } from "@/types/race"

export const SPA_WEC_2027_SLUG =
  "totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027"
export const GERMANY_MOTOGP_2027_SLUG = "grand-prix-of-germany-2027-motogp-2027"
export const BAHRAIN_IN_MALAYSIA_2026_SLUG =
  "bahrain-grand-prix-in-malaysia-2026-f1-2026"
export const BAHRAIN_SAKHIR_2026_SLUG = "bahrain-grand-prix-2026-f1-2026"

const SPA_WEC_2027_SOURCE =
  "https://www.fiawec.com/en/race/totalenergies-6-hours-of-spa-francorchamps-2027"

export interface RaceAtAGlance {
  raceStart: string
  sessionsNote: string
  lengthKm: number
  turns: number
  sourceName: string
  sourceUrl: string
}

const AT_A_GLANCE: Record<string, RaceAtAGlance> = {
  [SPA_WEC_2027_SLUG]: {
    raceStart: "Saturday, May 15, 2027, 2:00 PM local time",
    sessionsNote:
      "Thursday and Friday session times have not been published yet.",
    lengthKm: 7.004,
    turns: 20,
    sourceName: "FIA WEC",
    sourceUrl: SPA_WEC_2027_SOURCE
  }
}

export function raceAtAGlance(
  slug: string | null | undefined
): RaceAtAGlance | null {
  return slug ? (AT_A_GLANCE[slug] ?? null) : null
}

const PUBLIC_NAMES: Record<string, string> = {
  [BAHRAIN_IN_MALAYSIA_2026_SLUG]: "Bahrain Grand Prix in Malaysia 2026"
}

/** The race name for the page title and heading. */
export function withPublicRaceName<
  T extends { slug?: string | null; name: string }
>(race: T): T {
  const name = race.slug ? PUBLIC_NAMES[race.slug] : undefined
  return name ? { ...race, name } : race
}

export const CZECHIA_MOTOGP_2027_SLUG = "grand-prix-of-czechia-2027-motogp-2027"
export const FRANCE_MOTOGP_2027_SLUG = "grand-prix-of-france-2027-motogp-2027"
export const NETHERLANDS_MOTOGP_2027_SLUG =
  "grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027"

/** First day of a weekend whose stored row holds only the race date. */
const WEEKEND_STARTS: Record<string, string> = {
  [NETHERLANDS_MOTOGP_2027_SLUG]: "2027-06-25T12:00:00.000Z",
  [CZECHIA_MOTOGP_2027_SLUG]: "2027-07-16T12:00:00.000Z",
  [FRANCE_MOTOGP_2027_SLUG]: "2027-05-14T12:00:00.000Z"
}

/** The official weekend range, until the stored row has one of its own. */
export function withCheckedWeekend<
  T extends {
    slug?: string | null
    date: string
    weekend_start?: string | null
    weekend_end?: string | null
  }
>(race: T): T {
  const start = race.slug ? WEEKEND_STARTS[race.slug] : undefined
  if (!start || race.weekend_start) return race
  return {
    ...race,
    weekend_start: start,
    weekend_end: race.weekend_end ?? race.date
  }
}

const DESCRIPTIONS: Record<string, string> = {
  [CZECHIA_MOTOGP_2027_SLUG]:
    "The 2027 Grand Prix of Czechia is at Automotodrom Brno on July 16–18, 2027, on the [official MotoGP calendar](https://www.motogp.com/en/calendar/2027) and the [organiser's ticket page](https://www.motogpczechia.com/en/ticket-prices), checked December 14, 2026. The organiser hasn't published 2027 session times yet.",
  [FRANCE_MOTOGP_2027_SLUG]:
    "The 2027 Grand Prix of France is at the Bugatti Circuit in Le Mans on May 14–16, 2027, on the [organiser's ticket site](https://www.gpfrancemoto.com/en/offers) and in [MotoGP's 2027 calendar announcement](https://www.motogp.com/en/news/2026/05/17/2027-motogp-calendar-revealed/1092589), checked December 14, 2026. The organiser hasn't published a Le Mans session timetable yet.",
  [NETHERLANDS_MOTOGP_2027_SLUG]:
    "The 2027 Dutch TT is on June 25–27, 2027 at TT Circuit Assen, on the [official MotoGP calendar](https://www.motogp.com/en/calendar/2027), checked December 7, 2026. Under [MotoGP's 2027 weekend format](https://www.motogp.com/en/news/2026/10/07/motogp-introduces-new-weekend-format-from-2027/1174695), Friday has practice and Sprint qualifying, Saturday has practice, Grand Prix qualifying and the Sprint, and the Grand Prix is on Sunday. Session times have not been announced yet.",
  [GERMANY_MOTOGP_2027_SLUG]:
    "The 2027 Grand Prix of Germany is on July 9–11, 2027 on the [official MotoGP calendar](https://www.motogp.com/en/calendar/2027), checked December 7, 2026. Session times have not been announced yet."
}

/**
 * The checked description, so every part of the page (the hero and the data
 * sent to the browser as well as the About text) agrees with the page copy.
 */
export function withCheckedDescription<
  T extends { slug?: string | null; description?: string | null }
>(race: T): T {
  const description = race.slug ? DESCRIPTIONS[race.slug] : undefined
  return description ? { ...race, description } : race
}

function withSeriesTransport(race: RaceWithDetails): RaceWithDetails {
  const circuit = race.circuit
  if (!circuit) return race
  const transport = transportRowsForSeries(circuit.transport_info, {
    circuitSlug: slugify(circuit.name),
    seriesSlug: race.series?.slug,
    season: race.season
  })
  if (transport === circuit.transport_info) return race
  return { ...race, circuit: { ...circuit, transport_info: transport } }
}

/** Pages that no longer exist. A link to one is dropped; its text stays. */
const DEAD_LINK_URLS: readonly string[] = [
  "https://www.grandprix.com.au/fan-zone/news/facts-about-albert-park-f1-circuit-changes"
]

/** The description with links to removed pages turned into plain text. */
export function withoutDeadLinks<T extends string | null | undefined>(
  text: T
): T {
  if (!text) return text
  return DEAD_LINK_URLS.reduce<string>((current, url) => {
    const escaped = url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    return current
      .replace(new RegExp(`\\[([^\\]]+)\\]\\(${escaped}\\)`, "g"), "$1")
      .replace(new RegExp(`<a href="${escaped}"[^>]*>([^<]*)</a>`, "g"), "$1")
  }, text) as T
}

/**
 * Track figures, transport and description for the race page panels.
 */
export function withRacePageOverrides(input: RaceWithDetails): RaceWithDetails {
  const withTransport = withSeriesTransport(input)
  const race = withTransport.description
    ? {
        ...withTransport,
        description: withoutDeadLinks(withTransport.description)
      }
    : withTransport
  const glance = raceAtAGlance(race.slug)
  const named = withCheckedDescription(race)
  if (!glance || !named.circuit) return named

  const details = named.circuit.details
  return {
    ...named,
    circuit: {
      ...named.circuit,
      details: details
        ? {
            ...details,
            length: glance.lengthKm,
            corners: glance.turns,
            drs_zones: 0
          }
        : details
    }
  }
}
