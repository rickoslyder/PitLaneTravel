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
  /** The MotoGP race lap record on the official circuit sheet, with its year. */
  lapRecord?: { time: string; rider: string; year: number }
  /** Where the figures come from when it is not the 2026 circuit sheet. */
  sourceUrl?: string
  /** The date the figures were checked at `sourceUrl` (yyyy-MM-dd). */
  checkedOn?: string
}

/**
 * MotoGP lap length, corners and race lap record from the 2026 "Circuit
 * Information" sheets
 * (resources.motogp.com/files/results/2026/<event>/CircuitInformation.pdf),
 * for 2027 rounds at the same circuit with no stored details. Phillip Island
 * corners are the 5 right and 7 left on its motogp.com event page. The Buenos
 * Aires entry is the redesigned layout on the official MotoGP ticket store page
 * for the 2027 Argentine Grand Prix, so it has no lap record. Keyed by circuit
 * slug, so a round that moved venue gets nothing from here.
 */
export const MOTOGP_TRACK_FACTS: Readonly<Record<string, MotoGpTrackFact>> = {
  "autodromo-internacional-ayrton-senna": {
    km: 3.835,
    turns: 14,
    lapRecord: { time: "1:18.654", rider: "Marco Bezzecchi", year: 2026 }
  },
  "autodromo-internacional-do-algarve": {
    km: 4.592,
    turns: 15,
    lapRecord: { time: "1:38.237", rider: "Pedro Acosta", year: 2025 }
  },
  "autodromo-internazionale-del-mugello": {
    km: 5.245,
    turns: 15,
    lapRecord: { time: "1:45.470", rider: "Francesco Bagnaia", year: 2026 }
  },
  "automotodrom-brno": {
    km: 5.403,
    turns: 14,
    lapRecord: { time: "1:53.122", rider: "Fabio Di Giannantonio", year: 2026 }
  },
  "bugatti-circuit": {
    km: 4.185,
    turns: 14,
    lapRecord: { time: "1:31.107", rider: "Enea Bastianini", year: 2024 }
  },
  "chang-international-circuit": {
    km: 4.554,
    turns: 12,
    lapRecord: { time: "1:30.487", rider: "Marco Bezzecchi", year: 2026 }
  },
  "circuit-ricardo-tormo": {
    km: 4.005,
    turns: 14,
    lapRecord: { time: "1:29.458", rider: "Raul Fernandez", year: 2026 }
  },
  "circuito-de-jerez-angel-nieto": {
    km: 4.423,
    turns: 13,
    lapRecord: { time: "1:37.081", rider: "Alex Marquez", year: 2026 }
  },
  "misano-world-circuit-marco-simoncelli": {
    km: 4.226,
    turns: 16,
    lapRecord: { time: "1:30.877", rider: "Francesco Bagnaia", year: 2024 }
  },
  "mobility-resort-motegi": {
    km: 4.801,
    turns: 14,
    lapRecord: { time: "1:43.041", rider: "Enea Bastianini", year: 2026 }
  },
  "motorland-aragon": {
    km: 5.077,
    turns: 17,
    lapRecord: { time: "1:46.705", rider: "Marc Marquez", year: 2025 }
  },
  "pertamina-mandalika-international-circuit": {
    km: 4.301,
    turns: 17,
    lapRecord: { time: "1:29.960", rider: "Marco Bezzecchi", year: 2026 }
  },
  "petronas-sepang-international-circuit": {
    km: 5.543,
    turns: 15,
    lapRecord: { time: "1:58.873", rider: "Alex Marquez", year: 2025 }
  },
  "phillip-island-grand-prix-circuit": {
    km: 4.448,
    turns: 12,
    lapRecord: { time: "1:27.765", rider: "Marc Marquez", year: 2024 }
  },
  sachsenring: {
    km: 3.671,
    turns: 13,
    lapRecord: { time: "1:20.667", rider: "Jorge Martin", year: 2024 }
  },
  "tt-circuit-assen": {
    km: 4.542,
    turns: 18,
    lapRecord: { time: "1:31.866", rider: "Francesco Bagnaia", year: 2024 }
  },
  "autodromo-oscar-y-juan-galvez": {
    km: 4.259,
    turns: 14,
    sourceUrl: "https://tickets.motogp.com/en/87469-argentina/"
  },
  // The motogp.com circuit-info tab for the 2026 Hungarian Grand Prix gives
  // 4.08 km, 7 right and 10 left corners. It lists no race lap record.
  "balaton-park-circuit": {
    km: 4.08,
    turns: 17,
    sourceUrl:
      "https://www.motogp.com/en/calendar/2026/event/hungria/a37708ab-914c-433f-83d4-e55d1b95ccc3?tab=circuit-info",
    checkedOn: "2026-12-15"
  },
  // The proposed 2027 street layout as published by the South Australian
  // Government (30 August 2026): 4.13 km, 15 corners. The series' February 2026
  // announcement said about 4.195 km and 18 corners; the later figures are
  // used. No MotoGP race has been run here, so there is no lap record.
  "adelaide-street-circuit": {
    km: 4.13,
    turns: 15,
    sourceUrl: "https://tourism.sa.gov.au/news-articles/new-adelaide-circuit-unveiled",
    checkedOn: "2026-12-15"
  }
}

/** The first season the MotoGP table fills in for. */
export const MOTOGP_TRACK_FACTS_FROM_SEASON = 2026

export interface F1TrackFact {
  km: number
  /** Omitted when neither the series nor the circuit publishes a count. */
  turns?: number
  /** The Formula 1 race lap record on formula1.com, with its year. */
  lapRecord?: { time: string; driver: string; year: number }
  /** The page the figures are copied from. */
  sourceUrl: string
  /** The date the figures were checked at `sourceUrl` (yyyy-MM-dd). */
  checkedOn: string
  /** Where the turn count comes from, when it is not `sourceUrl`. */
  turnsSourceUrl?: string
}

/**
 * Formula 1 length, corners and race lap record for circuits whose stored
 * details are empty. Only what an official page states is kept: formula1.com
 * does not give a corner count for Istanbul Park or Portimão, so those show
 * "Not listed yet" for corners. Keyed by circuit slug.
 */
export const F1_TRACK_FACTS: Readonly<Record<string, F1TrackFact>> = {
  madring: {
    km: 5.414,
    turns: 22,
    lapRecord: { time: "1:35.587", driver: "George Russell", year: 2026 },
    sourceUrl: "https://www.formula1.com/en/racing/2026/spain",
    checkedOn: "2026-12-15"
  },
  "istanbul-park": {
    km: 5.338,
    lapRecord: { time: "1:24.770", driver: "Juan Pablo Montoya", year: 2005 },
    sourceUrl: "https://www.formula1.com/en/racing/2027/turkey",
    checkedOn: "2026-12-15"
  },
  "autodromo-internacional-do-algarve": {
    km: 4.653,
    lapRecord: { time: "1:18.750", driver: "Lewis Hamilton", year: 2020 },
    sourceUrl: "https://www.formula1.com/en/racing/2027/portugal",
    checkedOn: "2026-12-15"
  },
  "petronas-sepang-international-circuit": {
    km: 5.543,
    turns: 15,
    sourceUrl: "https://www.sepangcircuit.com/",
    checkedOn: "2026-12-15"
  }
}

export interface FormulaETrackFact {
  km: number
  turns: number
  /** Where the Attack Mode zone sits, as the series writes it. Omitted when no official page gives it. */
  attackMode?: string
  /** The series or FIA page the figures are copied from. */
  sourceUrl: string
}

/**
 * Formula E lap length, turns and Attack Mode zone for the 2025-26 events,
 * copied from fiaformulae.com and fia.com. Only what those pages state is
 * stored: São Paulo and Sanya have no official Attack Mode location, and the
 * ExCeL London pages disagree on length and turns, so London has no entry.
 * Keyed by circuit slug. The 2027 layouts may differ, so a 2027 round shows
 * these as last season's figures.
 */
export const FORMULA_E_TRACK_FACTS: Readonly<
  Record<string, FormulaETrackFact>
> = {
  "tempelhof-airport-street-circuit": {
    km: 2.374,
    turns: 15,
    attackMode: "Turn 2",
    sourceUrl:
      "https://www.fiaformulae.com/en/news/races/track-map-what-does-the-berlin-e-prix-circuit-look-like"
  },
  "circuito-del-jarama": {
    km: 3.934,
    turns: 14,
    attackMode: "Turn 7",
    sourceUrl:
      "https://www.fiaformulae.com/en/news/races/track-map-what-does-the-madrid-e-prix-circuit-look-like"
  },
  "tokyo-street-circuit": {
    km: 2.575,
    turns: 18,
    attackMode: "Turn 4",
    sourceUrl:
      "https://www.fiaformulae.com/en/news/races/track-map-what-does-the-tokyo-e-prix-look-like"
  },
  "sanya-street-circuit-haitang-bay-circuit": {
    km: 2.52,
    turns: 12,
    sourceUrl:
      "https://www.fia.com/news/abb-fia-formula-e-world-championship-returns-sanya-opening-round-asian-triple-header"
  },
  "sao-paulo-street-circuit": {
    km: 2.933,
    turns: 11,
    sourceUrl:
      "https://www.fiaformulae.com/en/news/races/track-map-what-does-the-sao-paulo-e-prix-circuit-look-like"
  }
}

/** The first season the Formula E table fills in for. */
export const FORMULA_E_TRACK_FACTS_FROM_SEASON = 2026
