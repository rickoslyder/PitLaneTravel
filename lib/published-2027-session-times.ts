/**
 * Published 2027 session start times, used where a race page has no stored
 * session rows. Formula 1 published the sprint, qualifying and race local
 * start times for all 24 rounds of 2027 on December 9, 2026. MotoGP published
 * its series weekend schedule for 2027 on December 11, 2026; a round's own
 * timetable can differ.
 */

interface F1StartTimes {
  /** Local Sprint start, only on the 10 Sprint weekends. */
  sprint?: string
  qualifying: string
  race: string
}

const F1_2027_START_TIMES: Record<string, F1StartTimes> = {
  "bahrain-grand-prix-2027-f1-2027": {
    sprint: "15:00",
    qualifying: "19:00",
    race: "18:00"
  },
  "saudi-arabian-grand-prix-2027-f1-2027": {
    qualifying: "20:00",
    race: "21:00"
  },
  "australian-grand-prix-2027-f1-2027": {
    sprint: "12:00",
    qualifying: "16:00",
    race: "15:00"
  },
  "japanese-grand-prix-2027-f1-2027": {
    sprint: "11:00",
    qualifying: "15:00",
    race: "15:00"
  },
  "chinese-grand-prix-2027-f1-2027": { qualifying: "16:00", race: "15:00" },
  "miami-grand-prix-2027-f1-2027": { qualifying: "16:00", race: "16:00" },
  "canadian-grand-prix-2027-f1-2027": {
    sprint: "12:00",
    qualifying: "16:00",
    race: "15:00"
  },
  "monaco-grand-prix-2027-f1-2027": {
    sprint: "12:00",
    qualifying: "16:00",
    race: "15:00"
  },
  "portuguese-grand-prix-2027-f1-2027": { qualifying: "16:00", race: "15:00" },
  "british-grand-prix-2027-f1-2027": {
    sprint: "12:00",
    qualifying: "16:00",
    race: "15:00"
  },
  "austrian-grand-prix-2027-f1-2027": { qualifying: "16:00", race: "15:00" },
  "belgian-grand-prix-2027-f1-2027": { qualifying: "16:00", race: "15:00" },
  "hungarian-grand-prix-2027-f1-2027": { qualifying: "16:00", race: "15:00" },
  "italian-grand-prix-2027-f1-2027": {
    sprint: "12:00",
    qualifying: "16:00",
    race: "15:00"
  },
  "spanish-grand-prix-2027-f1-2027": { qualifying: "16:00", race: "15:00" },
  "azerbaijan-grand-prix-2027-f1-2027": { qualifying: "16:00", race: "15:00" },
  "turkish-grand-prix-2027-f1-2027": { qualifying: "16:00", race: "15:00" },
  "singapore-grand-prix-2027-f1-2027": { qualifying: "21:00", race: "20:00" },
  "united-states-grand-prix-2027-f1-2027": {
    qualifying: "16:00",
    race: "15:00"
  },
  "mexico-city-grand-prix-2027-f1-2027": { qualifying: "15:00", race: "14:00" },
  "brazilian-grand-prix-2027-f1-2027": {
    sprint: "11:00",
    qualifying: "15:00",
    race: "14:00"
  },
  "las-vegas-grand-prix-2027-f1-2027": { qualifying: "20:00", race: "20:00" },
  "qatar-grand-prix-2027-f1-2027": {
    sprint: "17:00",
    qualifying: "21:00",
    race: "19:00"
  },
  "abu-dhabi-grand-prix-2027-f1-2027": {
    sprint: "14:00",
    qualifying: "18:00",
    race: "17:00"
  }
}

export const MOTOGP_2027_SERIES_SCHEDULE_NOTE =
  "MotoGP published the series weekend schedule on December 11, 2026, but a round's own timetable can differ."

/** The 24 Formula 1 races of 2027 with published start times. */
export const F1_2027_PUBLISHED_SLUGS: readonly string[] =
  Object.keys(F1_2027_START_TIMES)

/** The published-times sentence for a 2027 F1 or MotoGP race, or null. */
export function published2027SessionTimesNote(
  slug: string | null | undefined
): string | null {
  if (!slug) return null
  const f1 = F1_2027_START_TIMES[slug]
  if (f1) {
    const parts = f1.sprint
      ? `the Sprint starts at ${f1.sprint}, qualifying at ${f1.qualifying} and the race at ${f1.race}`
      : `qualifying starts at ${f1.qualifying} and the race at ${f1.race}`
    return `Formula 1 published the 2027 start times on December 9, 2026: ${parts}, local time.`
  }
  if (slug.endsWith("-motogp-2027")) return MOTOGP_2027_SERIES_SCHEDULE_NOTE
  return null
}

export const NO_SESSION_TIMES_NOTE =
  "Session times aren't published yet. We add them when the organiser does."

/**
 * The sentence for the note under the weather block, where a session table
 * would sit on a race that has no session rows. Null when "The race weekend"
 * paragraph (lib/race-info-fill.ts) already ends with the published-times
 * note, so a page prints the note once.
 */
export function scheduleSessionTimesNote(
  slug: string | null | undefined,
  weekendParagraphs: readonly string[]
): string | null {
  const published = published2027SessionTimesNote(slug)
  if (
    published &&
    weekendParagraphs.some(paragraph => paragraph.includes(published))
  ) {
    return null
  }
  return published ?? NO_SESSION_TIMES_NOTE
}
