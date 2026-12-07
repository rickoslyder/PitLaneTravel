/**
 * Published lap figures for circuits with no stored circuit details, copied
 * from the site's own sourced content so a race page can show them as facts.
 * `lib/circuit-facts.test.ts` checks each figure against that content.
 */

export interface IndyCarTrackFact {
  /** Kilometres as the venue guide writes them. */
  km: string
  /** Miles as the venue guide writes them, unit included. */
  miles: string
  /** Omitted when the venue guide gives no count. */
  turns?: number
}

/** The 2027 IndyCar venue guides (content/indycar-venues). Keyed by circuit slug. */
export const INDYCAR_TRACK_FACTS: Readonly<Record<string, IndyCarTrackFact>> = {
  "barber-motorsports-park": { km: "3.7", miles: "2.3 miles", turns: 17 },
  "circuit-de-barcelona-catalunya": { km: "4.657", miles: "2.894 miles" },
  "indianapolis-motor-speedway": { km: "4", miles: "2.5 miles", turns: 4 },
  "indianapolis-motor-speedway-road-course": {
    km: "3.925",
    miles: "2.439 miles",
    turns: 14
  },
  "kansas-speedway": { km: "2.4", miles: "1.5 miles" },
  "mid-ohio-sports-car-course": {
    km: "3.634",
    miles: "2.258 miles",
    turns: 13
  },
  "milwaukee-mile": { km: "1.63", miles: "1.015 miles" },
  "phoenix-raceway": { km: "1.6", miles: "1 mile" },
  "portland-international-raceway": {
    km: "3.17",
    miles: "1.967 miles",
    turns: 12
  },
  "road-america": { km: "6.460", miles: "4.014 miles", turns: 14 },
  "streets-of-arlington": { km: "4.4", miles: "2.73 miles", turns: 14 },
  "streets-of-detroit": { km: "2.647", miles: "1.645 miles", turns: 9 },
  "streets-of-long-beach": { km: "3.2", miles: "1.968 miles", turns: 11 },
  "streets-of-markham": { km: "3.52", miles: "2.19 miles", turns: 12 },
  "streets-of-st-petersburg": { km: "2.9", miles: "1.8 miles", turns: 14 },
  "weathertech-raceway-laguna-seca": {
    km: "3.602",
    miles: "2.238 miles",
    turns: 11
  },
  "world-wide-technology-raceway-gateway": { km: "2.0", miles: "1.25 miles" }
}

/**
 * WEC lap lengths in kilometres from the published 2026 race facts
 * (content/race-facts, sourced to fiawec.com). Keyed by circuit slug.
 */
export const WEC_LAP_LENGTH_KM: Readonly<Record<string, number>> = {
  "circuit-de-la-sarthe": 13.626,
  "fuji-speedway": 4.563
}
