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
    "The 2027 Grand Prix of Czechia is at Automotodrom Brno on July 16–18, 2027, on the [official MotoGP calendar](https://www.motogp.com/en/calendar/2027) and the [organiser's ticket page](https://www.motogpczechia.com/en/ticket-prices), checked December 14, 2026. [MotoGP published the series weekend schedule for 2027](https://www.motogp.com/en/news/2026/12/11/motogp-confirms-official-grand-prix-start-times-for-2027/1269961) on December 11, 2026, but a round's own timetable can differ.",
  [FRANCE_MOTOGP_2027_SLUG]:
    "The 2027 Grand Prix of France is at the Bugatti Circuit in Le Mans on May 14–16, 2027, on the [organiser's ticket site](https://www.gpfrancemoto.com/en/offers) and in [MotoGP's 2027 calendar announcement](https://www.motogp.com/en/news/2026/05/17/2027-motogp-calendar-revealed/1092589), checked December 14, 2026. [MotoGP published the series weekend schedule for 2027](https://www.motogp.com/en/news/2026/12/11/motogp-confirms-official-grand-prix-start-times-for-2027/1269961) on December 11, 2026, but the Le Mans timetable can differ.",
  [NETHERLANDS_MOTOGP_2027_SLUG]:
    "The 2027 Dutch TT is on June 25–27, 2027 at TT Circuit Assen, on the [official MotoGP calendar](https://www.motogp.com/en/calendar/2027), checked December 7, 2026. Under [MotoGP's 2027 weekend format](https://www.motogp.com/en/news/2026/10/07/motogp-introduces-new-weekend-format-from-2027/1174695), Friday has practice and Sprint qualifying, Saturday has practice, Grand Prix qualifying and the Sprint, and the Grand Prix is on Sunday. [MotoGP published the series weekend schedule for 2027](https://www.motogp.com/en/news/2026/12/11/motogp-confirms-official-grand-prix-start-times-for-2027/1269961) on December 11, 2026, but a round's own timetable can differ.",
  [GERMANY_MOTOGP_2027_SLUG]:
    "The 2027 Grand Prix of Germany is on July 9–11, 2027 on the [official MotoGP calendar](https://www.motogp.com/en/calendar/2027), checked December 7, 2026. [MotoGP published the series weekend schedule for 2027](https://www.motogp.com/en/news/2026/12/11/motogp-confirms-official-grand-prix-start-times-for-2027/1269961) on December 11, 2026, but a round's own timetable can differ.",
  "bahrain-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 15:00, qualifying at 19:00 and the race at 18:00, local time.",
  "saudi-arabian-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 20:00 and the race at 21:00, local time.",
  "australian-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 12:00, qualifying at 16:00 and the race at 15:00, local time.",
  "japanese-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 11:00, qualifying at 15:00 and the race at 15:00, local time.",
  "chinese-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 15:00, local time.",
  "miami-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 16:00, local time.",
  "canadian-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 12:00, qualifying at 16:00 and the race at 15:00, local time.",
  "monaco-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 12:00, qualifying at 16:00 and the race at 15:00, local time.",
  "portuguese-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 15:00, local time.",
  "british-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 12:00, qualifying at 16:00 and the race at 15:00, local time.",
  "austrian-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 15:00, local time.",
  "belgian-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 15:00, local time.",
  "hungarian-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 15:00, local time.",
  "italian-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 12:00, qualifying at 16:00 and the race at 15:00, local time.",
  "spanish-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 15:00, local time.",
  "azerbaijan-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 15:00, local time.",
  "turkish-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 15:00, local time. The race is subject to FIA circuit approval.",
  "singapore-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 21:00 and the race at 20:00, local time.",
  "united-states-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 16:00 and the race at 15:00, local time.",
  "mexico-city-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 15:00 and the race at 14:00, local time.",
  "brazilian-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 11:00, qualifying at 15:00 and the race at 14:00, local time.",
  "las-vegas-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: qualifying starts at 20:00 and the race at 20:00, local time.",
  "qatar-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 17:00, qualifying at 21:00 and the race at 19:00, local time.",
  "abu-dhabi-grand-prix-2027-f1-2027":
    "Provisional. Dates are from the 2027 Formula 1 calendar published on September 16, 2026 and can still change. Formula 1 published the 2027 start times on December 9, 2026: the Sprint starts at 14:00, qualifying at 18:00 and the race at 17:00, local time.",
  "grand-prix-of-aragon-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-argentina-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ. The race is subject to circuit approval.",
  "grand-prix-of-australia-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ. The race is subject to circuit approval.",
  "grand-prix-of-austria-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-brazil-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-catalunya-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-great-britain-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-indonesia-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-italy-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-japan-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-malaysia-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-portugal-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-qatar-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-san-marino-and-the-rimini-riviera-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-spain-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-thailand-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ.",
  "grand-prix-of-the-united-states-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ. The race is subject to a final contract.",
  "grand-prix-of-valencia-2027-motogp-2027":
    "Provisional. Dates are from the provisional 2027 MotoGP calendar published on September 25, 2026 and can still change. MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ."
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

/**
 * Track figures, transport and description for the race page panels.
 */
export function withRacePageOverrides(input: RaceWithDetails): RaceWithDetails {
  const race = withSeriesTransport(input)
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
