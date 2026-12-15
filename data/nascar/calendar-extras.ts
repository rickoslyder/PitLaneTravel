/**
 * Extra checked facts about the 2027 Cup calendar that the schedule snapshot
 * in data/nascar/feed-2027.ts does not carry. The calendar itself (dates,
 * rounds, race names, venues, laps and miles) lives only in the snapshot;
 * this file holds the Chase playoff tag per round, which the snapshot omits,
 * and the official schedule announcement the snapshot was cross-checked
 * against. Everything here was read on December 15, 2026 from the official
 * schedule feed and announcement.
 */

/** Rounds of the Chase playoff races, from the feed's playoff_round field. */
export const NASCAR_2027_PLAYOFF_ROUNDS: readonly number[] = [
  27, 28, 29, 30, 31, 32, 33, 34, 35, 36
]

/** The official schedule announcement the dates were cross-checked against. */
export const NASCAR_2027_ANNOUNCEMENT = {
  url: "https://www.nascar.com/news-media/2026/08/26/2027-nascar-schedule-confirmed-dates-tracks-for-all-three-national-series/",
  checkedOn: "2026-12-15"
} as const
