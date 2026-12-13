/**
 * Rounds that were called off after they were stored. Their pages are past the
 * race date, so without this they read as though the race ran, and still carry
 * the note written before the decision was announced.
 */

const WEC_2026_VENUE_CHANGE =
  "https://www.fiawec.com/en/news/fia-wec-and-fia-confirm-venues-for-final-two-rounds-of-2026/13698"

export const WEC_2026_MIDDLE_EAST_NOTE = `On July 28, 2026, FIA WEC cancelled its planned 2026 events in Qatar and Bahrain and moved the final two rounds to the 6 Hours of Barcelona (October 16–18) and the 6 Hours of Monza (November 6–8). Source: [FIA WEC](${WEC_2026_VENUE_CHANGE}).`

const REPLACED_ROUNDS = new Set([
  "qatar-1812km-2026-wec-2026",
  "bapco-energies-8-hours-of-bahrain-2026-wec-2026"
])

export function roundWasReplaced(slug: string | null | undefined): boolean {
  return Boolean(slug && REPLACED_ROUNDS.has(slug))
}

export function finishedRaceSentence(slug: string | null | undefined): string {
  return roundWasReplaced(slug)
    ? "This race did not take place."
    : "This race has finished."
}

/** The stored description, with the outdated provisional note brought up to date. */
export function replacedRoundDescription<T extends string | null | undefined>(
  slug: string | null | undefined,
  description: T
): T | string {
  if (!roundWasReplaced(slug) || !/provisional/i.test(description ?? "")) {
    return description
  }
  return WEC_2026_MIDDLE_EAST_NOTE
}
