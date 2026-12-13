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
  /** An official oval length in miles, shown beside the conversion. */
  officialMiles?: string
}

/** The 2027 IndyCar venue guides (content/indycar-venues). Keyed by circuit slug. */
export const INDYCAR_TRACK_FACTS: Readonly<Record<string, IndyCarTrackFact>> = {
  "barber-motorsports-park": { km: "3.7", turns: 17 },
  "circuit-de-barcelona-catalunya": { km: "4.657" },
  "indianapolis-motor-speedway": { km: "4", turns: 4 },
  "indianapolis-motor-speedway-road-course": { km: "3.925", turns: 14 },
  "kansas-speedway": { km: "2.4" },
  "mid-ohio-sports-car-course": { km: "3.634", turns: 13 },
  "milwaukee-mile": { km: "1.63", officialMiles: "1.015" },
  "phoenix-raceway": { km: "1.6" },
  "portland-international-raceway": { km: "3.17", turns: 12 },
  "road-america": { km: "6.460", turns: 14 },
  "streets-of-arlington": { km: "4.4", turns: 14 },
  "streets-of-detroit": { km: "2.647", turns: 9 },
  "streets-of-long-beach": { km: "3.2", turns: 11 },
  "streets-of-markham": { km: "3.52", turns: 12 },
  "streets-of-st-petersburg": { km: "2.9", turns: 14 },
  "weathertech-raceway-laguna-seca": { km: "3.602", turns: 11 },
  "world-wide-technology-raceway-gateway": { km: "2.0", officialMiles: "1.25" }
}

/**
 * WEC lap lengths in kilometres from the published 2026 race facts
 * (content/race-facts, sourced to fiawec.com). Keyed by circuit slug.
 */
export const WEC_LAP_LENGTH_KM: Readonly<Record<string, number>> = {
  "circuit-de-la-sarthe": 13.626,
  "fuji-speedway": 4.563
}

export interface MotoGpTrackFact {
  km: number
  /** Right and left corners added together. */
  turns: number
}

/**
 * MotoGP lap length and corners from the 2026 "Circuit Information" sheets
 * (resources.motogp.com/files/results/2026/<event>/CircuitInformation.pdf),
 * for 2027 rounds at the same circuit with no stored details. Keyed by circuit
 * slug, so a round that moved venue gets nothing from here.
 */
export const MOTOGP_TRACK_FACTS: Readonly<Record<string, MotoGpTrackFact>> = {
  "autodromo-internacional-ayrton-senna": { km: 3.835, turns: 14 },
  "autodromo-internacional-do-algarve": { km: 4.592, turns: 15 },
  "autodromo-internazionale-del-mugello": { km: 5.245, turns: 15 },
  "automotodrom-brno": { km: 5.403, turns: 14 },
  "bugatti-circuit": { km: 4.185, turns: 14 },
  "chang-international-circuit": { km: 4.554, turns: 12 },
  "circuit-ricardo-tormo": { km: 4.005, turns: 14 },
  "circuito-de-jerez-angel-nieto": { km: 4.423, turns: 13 },
  "misano-world-circuit-marco-simoncelli": { km: 4.226, turns: 16 },
  "mobility-resort-motegi": { km: 4.801, turns: 14 },
  "motorland-aragon": { km: 5.077, turns: 17 },
  "pertamina-mandalika-international-circuit": { km: 4.301, turns: 17 },
  "petronas-sepang-international-circuit": { km: 5.543, turns: 15 },
  sachsenring: { km: 3.671, turns: 13 },
  "tt-circuit-assen": { km: 4.542, turns: 18 }
}

/** The first season the MotoGP table fills in for. */
export const MOTOGP_TRACK_FACTS_FROM_SEASON = 2027
