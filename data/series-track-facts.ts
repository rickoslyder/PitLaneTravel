/**
 * Published lap figures for circuits with no stored circuit details, copied
 * from the site's own sourced content so a race page can show them as facts.
 * Only kilometres are stored; miles are converted by lib/format-distance when
 * shown. `lib/circuit-facts.test.ts` checks each figure against that content.
 */

export interface IndyCarTrackFact {
  /** Kilometres as the venue guide writes them. */
  km: string
  /** Omitted when the venue guide gives no count. */
  turns?: number
}

/** The 2027 IndyCar venue guides (content/indycar-venues). Keyed by circuit slug. */
export const INDYCAR_TRACK_FACTS: Readonly<Record<string, IndyCarTrackFact>> = {
  "barber-motorsports-park": { km: "3.7", turns: 17 },
  "circuit-de-barcelona-catalunya": { km: "4.657" },
  "indianapolis-motor-speedway": { km: "4", turns: 4 },
  "indianapolis-motor-speedway-road-course": { km: "3.925", turns: 14 },
  "kansas-speedway": { km: "2.4" },
  "mid-ohio-sports-car-course": { km: "3.634", turns: 13 },
  "milwaukee-mile": { km: "1.63" },
  "phoenix-raceway": { km: "1.6" },
  "portland-international-raceway": { km: "3.17", turns: 12 },
  "road-america": { km: "6.460", turns: 14 },
  "streets-of-arlington": { km: "4.4", turns: 14 },
  "streets-of-detroit": { km: "2.647", turns: 9 },
  "streets-of-long-beach": { km: "3.2", turns: 11 },
  "streets-of-markham": { km: "3.52", turns: 12 },
  "streets-of-st-petersburg": { km: "2.9", turns: 14 },
  "weathertech-raceway-laguna-seca": { km: "3.602", turns: 11 },
  "world-wide-technology-raceway-gateway": { km: "2.0" }
}

/**
 * WEC lap lengths in kilometres from the published 2026 race facts
 * (content/race-facts, sourced to fiawec.com). Keyed by circuit slug.
 */
export const WEC_LAP_LENGTH_KM: Readonly<Record<string, number>> = {
  "circuit-de-la-sarthe": 13.626,
  "fuji-speedway": 4.563
}
