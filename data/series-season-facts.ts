/**
 * The 2027 season at a glance for each series the site covers, and the venue
 * cards shown on the series hubs.
 *
 * Every fact here was read on the series' own calendar page on
 * `SERIES_FACTS_CHECKED_ON`; each season names that page in `sources`. Dates
 * are ISO `yyyy-MM-dd` and are formatted month-first when shown. A venue's
 * dates are either the race weekend or, where the series' own calendar lists
 * only the race day, that day (`dateKind`). A card appears only for a venue
 * that has a credited photograph on the site (`lib/hub-photos.ts`).
 *
 * Re-read the calendar pages and change `SERIES_FACTS_CHECKED_ON` together
 * with any fact that moved.
 */

export const SERIES_FACTS_CHECKED_ON = "2026-12-15"

export type SeasonSource = {
  /** The official page, named as a reader would know it. */
  name: string
  url: string
}

export type SeasonFact = {
  label: string
  value: string
  /** One short line of context under the value. */
  note?: string
}

export type SeasonVenue = {
  circuitSlug: string
  /** The venue as the series' calendar names it. */
  venue: string
  place: string
  event: string
  /** The round number on the series' calendar, where it numbers its rounds. */
  round?: number
  /** Replaces "Round {round}", such as "Races 8–9" for a double-header. */
  roundLabel?: string
  start: string
  end: string
  /** Whether `start`/`end` bound the race weekend or are just the race day. */
  dateKind: "weekend" | "race-day"
}

export type SeriesSeason = {
  slug: string
  season: 2027
  /** The unit the series counts in: F1 and MotoGP rounds, Formula E races. */
  countNoun: "rounds" | "races"
  count: number
  /** The first and last event, for the series index cards. */
  opener: { event: string; start: string; end: string }
  finale: { event: string; start: string; end: string }
  facts: readonly SeasonFact[]
  sources: readonly SeasonSource[]
  checkedOn: string
  /** The first venue is the photograph that opens the series page. */
  venues: readonly SeasonVenue[]
}

const weekend = (venue: Omit<SeasonVenue, "dateKind">): SeasonVenue => ({
  ...venue,
  dateKind: "weekend"
})

const raceDay = (
  venue: Omit<SeasonVenue, "dateKind" | "end">
): SeasonVenue => ({ ...venue, end: venue.start, dateKind: "race-day" })

const F1_SEASON: SeriesSeason = {
  slug: "f1",
  season: 2027,
  countNoun: "rounds",
  count: 24,
  opener: {
    event: "Bahrain Grand Prix",
    start: "2027-03-12",
    end: "2027-03-14"
  },
  finale: {
    event: "Abu Dhabi Grand Prix",
    start: "2027-12-10",
    end: "2027-12-12"
  },
  facts: [
    { label: "Rounds", value: "24", note: "Numbered 1 to 24 on the calendar" },
    {
      label: "Opens",
      value: "Bahrain, March 12–14, 2027",
      note: "Pre-season testing in Bahrain, February 24–27"
    },
    {
      label: "Closes",
      value: "Abu Dhabi, December 10–12, 2027",
      note: "Qatar is the round before, December 3–5"
    },
    {
      label: "Final stretch",
      value: "Las Vegas, Qatar, Abu Dhabi",
      note: "Rounds 22 to 24, from November 18 to December 12"
    }
  ],
  sources: [
    {
      name: "Formula 1, 2027 race calendar",
      url: "https://www.formula1.com/en/racing/2027"
    }
  ],
  checkedOn: SERIES_FACTS_CHECKED_ON,
  venues: [
    weekend({
      circuitSlug: "silverstone-circuit",
      venue: "Silverstone Circuit",
      place: "Silverstone, Great Britain",
      event: "British Grand Prix",
      round: 10,
      start: "2027-07-02",
      end: "2027-07-04"
    }),
    weekend({
      circuitSlug: "circuit-de-monaco",
      venue: "Circuit de Monaco",
      place: "Monaco",
      event: "Monaco Grand Prix",
      round: 8,
      start: "2027-06-04",
      end: "2027-06-06"
    }),
    weekend({
      circuitSlug: "circuit-de-spa-francorchamps",
      venue: "Circuit de Spa-Francorchamps",
      place: "Stavelot, Belgium",
      event: "Belgian Grand Prix",
      round: 12,
      start: "2027-07-23",
      end: "2027-07-25"
    }),
    weekend({
      circuitSlug: "autodromo-nazionale-monza",
      venue: "Autodromo Nazionale Monza",
      place: "Monza, Italy",
      event: "Italian Grand Prix",
      round: 14,
      start: "2027-09-03",
      end: "2027-09-05"
    }),
    weekend({
      circuitSlug: "marina-bay-street-circuit",
      venue: "Marina Bay Street Circuit",
      place: "Singapore",
      event: "Singapore Grand Prix",
      round: 18,
      start: "2027-10-08",
      end: "2027-10-10"
    }),
    weekend({
      circuitSlug: "circuit-of-the-americas",
      venue: "Circuit of The Americas",
      place: "Austin, United States",
      event: "United States Grand Prix",
      round: 19,
      start: "2027-10-22",
      end: "2027-10-24"
    }),
    weekend({
      circuitSlug: "autodromo-hermanos-rodriguez",
      venue: "Autódromo Hermanos Rodríguez",
      place: "Mexico City, Mexico",
      event: "Mexico City Grand Prix",
      round: 20,
      start: "2027-10-29",
      end: "2027-10-31"
    }),
    weekend({
      circuitSlug: "autodromo-jose-carlos-pace",
      venue: "Autódromo José Carlos Pace",
      place: "São Paulo, Brazil",
      event: "São Paulo Grand Prix",
      round: 21,
      start: "2027-11-05",
      end: "2027-11-07"
    }),
    weekend({
      circuitSlug: "yas-marina-circuit",
      venue: "Yas Marina Circuit",
      place: "Abu Dhabi, United Arab Emirates",
      event: "Abu Dhabi Grand Prix",
      round: 24,
      start: "2027-12-10",
      end: "2027-12-12"
    })
  ]
}

const FORMULA_E_SEASON: SeriesSeason = {
  slug: "formula-e",
  season: 2027,
  countNoun: "races",
  count: 21,
  opener: { event: "Mexico City", start: "2027-01-16", end: "2027-01-16" },
  finale: { event: "Tokyo", start: "2027-07-25", end: "2027-07-25" },
  facts: [
    {
      label: "Races",
      value: "21",
      note: "At 13 host cities, counted from the calendar"
    },
    {
      label: "Opens",
      value: "Mexico City, January 16, 2027",
      note: "Autódromo Hermanos Rodríguez"
    },
    {
      label: "Closes",
      value: "Tokyo, July 25, 2027",
      note: "Races 20 and 21, July 24 and 25"
    },
    {
      label: "Double-headers",
      value: "8 of the 13 host cities hold two races",
      note: "Jeddah, Monaco, Berlin, Great Britain, Netherlands, Madrid, Shanghai and Tokyo"
    }
  ],
  sources: [
    {
      name: "Formula E, 2027 season calendar",
      url: "https://www.fiaformulae.com/en/calendar"
    }
  ],
  checkedOn: SERIES_FACTS_CHECKED_ON,
  venues: [
    raceDay({
      circuitSlug: "autodromo-hermanos-rodriguez",
      venue: "Autódromo Hermanos Rodríguez",
      place: "Mexico City, Mexico",
      event: "Mexico City E-Prix",
      roundLabel: "Race 1",
      start: "2027-01-16"
    }),
    raceDay({
      circuitSlug: "circuit-of-the-americas",
      venue: "Circuit of The Americas",
      place: "Austin, United States",
      event: "Austin E-Prix",
      roundLabel: "Race 2",
      start: "2027-02-06"
    }),
    weekend({
      circuitSlug: "circuit-de-monaco",
      venue: "Circuit de Monaco",
      place: "Monaco",
      event: "Monaco E-Prix",
      roundLabel: "Races 8–9",
      start: "2027-05-01",
      end: "2027-05-02"
    }),
    weekend({
      circuitSlug: "brands-hatch",
      venue: "Brands Hatch",
      place: "Brands Hatch, Great Britain",
      event: "Great Britain E-Prix",
      roundLabel: "Races 12–13",
      start: "2027-05-29",
      end: "2027-05-30"
    }),
    weekend({
      circuitSlug: "circuit-zandvoort",
      venue: "Circuit Zandvoort",
      place: "Zandvoort, Netherlands",
      event: "Netherlands E-Prix",
      roundLabel: "Races 14–15",
      start: "2027-06-18",
      end: "2027-06-19"
    })
  ]
}

const MOTOGP_SEASON: SeriesSeason = {
  slug: "motogp",
  season: 2027,
  countNoun: "rounds",
  count: 22,
  opener: {
    event: "Thailand Grand Prix",
    start: "2027-03-05",
    end: "2027-03-07"
  },
  finale: {
    event: "Valencia Grand Prix",
    start: "2027-11-26",
    end: "2027-11-28"
  },
  facts: [
    {
      label: "Rounds",
      value: "22",
      note: "Across five continents, with a Sprint and a Grand Prix at each"
    },
    {
      label: "Opens",
      value: "Thailand, March 5–7, 2027",
      note: "Chang International Circuit, Buriram"
    },
    {
      label: "Closes",
      value: "Valencia, November 26–28, 2027",
      note: "Circuit Ricardo Tormo; Adelaide is the round before"
    },
    {
      label: "New for 2027",
      value: "850cc bikes and Pirelli tyres",
      note: "Plus a Friday afternoon qualifying session for the Sprint"
    }
  ],
  sources: [
    {
      name: "MotoGP, 2027 calendar and round list",
      url: "https://www.motogp.com/en/blog-articles/motogp-2027-calendar/1184232"
    },
    {
      name: "MotoGP, calendar",
      url: "https://www.motogp.com/en/calendar"
    }
  ],
  checkedOn: SERIES_FACTS_CHECKED_ON,
  venues: [
    weekend({
      circuitSlug: "tt-circuit-assen",
      venue: "TT Circuit Assen",
      place: "Assen, Netherlands",
      event: "Netherlands Grand Prix",
      round: 10,
      start: "2027-06-25",
      end: "2027-06-27"
    }),
    weekend({
      circuitSlug: "chang-international-circuit",
      venue: "Chang International Circuit",
      place: "Buriram, Thailand",
      event: "Thailand Grand Prix",
      round: 1,
      start: "2027-03-05",
      end: "2027-03-07"
    }),
    weekend({
      circuitSlug: "lusail-international-circuit",
      venue: "Lusail International Circuit",
      place: "Lusail, Qatar",
      event: "Qatar Grand Prix",
      round: 2,
      start: "2027-03-12",
      end: "2027-03-14"
    }),
    weekend({
      circuitSlug: "circuit-of-the-americas",
      venue: "Circuit of The Americas",
      place: "Austin, United States",
      event: "Grand Prix of the Americas",
      round: 5,
      start: "2027-04-23",
      end: "2027-04-25"
    }),
    weekend({
      circuitSlug: "silverstone-circuit",
      venue: "Silverstone Circuit",
      place: "Silverstone, Great Britain",
      event: "British Grand Prix",
      round: 13,
      start: "2027-08-13",
      end: "2027-08-15"
    }),
    weekend({
      circuitSlug: "red-bull-ring",
      venue: "Red Bull Ring",
      place: "Spielberg, Austria",
      event: "Austrian Grand Prix",
      round: 14,
      start: "2027-08-27",
      end: "2027-08-29"
    }),
    weekend({
      circuitSlug: "autodromo-internacional-do-algarve",
      venue: "Autódromo Internacional do Algarve",
      place: "Portimão, Portugal",
      event: "Portuguese Grand Prix",
      round: 17,
      start: "2027-10-01",
      end: "2027-10-03"
    }),
    weekend({
      circuitSlug: "mobility-resort-motegi",
      venue: "Mobility Resort Motegi",
      place: "Motegi, Japan",
      event: "Japanese Grand Prix",
      round: 18,
      start: "2027-10-15",
      end: "2027-10-17"
    }),
    weekend({
      circuitSlug: "petronas-sepang-international-circuit",
      venue: "Petronas Sepang International Circuit",
      place: "Sepang, Malaysia",
      event: "Malaysian Grand Prix",
      round: 19,
      start: "2027-10-22",
      end: "2027-10-24"
    })
  ]
}

const INDYCAR_SEASON: SeriesSeason = {
  slug: "indycar",
  season: 2027,
  countNoun: "races",
  count: 18,
  opener: {
    event: "Streets of St. Petersburg",
    start: "2027-03-07",
    end: "2027-03-07"
  },
  finale: {
    event: "WeatherTech Raceway Laguna Seca",
    start: "2027-09-05",
    end: "2027-09-05"
  },
  facts: [
    {
      label: "Races",
      value: "18",
      note: "At 17 venues, with two at the Milwaukee Mile. Barcelona and Markham are outside the United States"
    },
    {
      label: "Opens",
      value: "St. Petersburg, March 7, 2027",
      note: "Race day, as the series lists it"
    },
    {
      label: "Indianapolis 500",
      value: "May 30, 2027",
      note: "The 111th Running, at Indianapolis Motor Speedway"
    },
    {
      label: "Closes",
      value: "Laguna Seca, September 5, 2027",
      note: "Preceded by the two Milwaukee Mile races, August 28 and 29"
    }
  ],
  sources: [
    {
      name: "INDYCAR, 2027 schedule",
      url: "https://www.indycar.com/Schedule"
    }
  ],
  checkedOn: SERIES_FACTS_CHECKED_ON,
  venues: [
    raceDay({
      circuitSlug: "indianapolis-motor-speedway",
      venue: "Indianapolis Motor Speedway",
      place: "Indianapolis, Indiana",
      event: "111th Running of the Indianapolis 500",
      start: "2027-05-30"
    }),
    raceDay({
      circuitSlug: "streets-of-st-petersburg",
      venue: "Streets of St. Petersburg",
      place: "St. Petersburg, Florida",
      event: "Season opener",
      start: "2027-03-07"
    }),
    raceDay({
      circuitSlug: "phoenix-raceway",
      venue: "Phoenix Raceway",
      place: "Avondale, Arizona",
      event: "Phoenix",
      start: "2027-03-13"
    }),
    raceDay({
      circuitSlug: "streets-of-long-beach",
      venue: "Streets of Long Beach",
      place: "Long Beach, California",
      event: "Grand Prix of Long Beach",
      start: "2027-04-18"
    }),
    raceDay({
      circuitSlug: "streets-of-detroit",
      venue: "Streets of Detroit",
      place: "Detroit, Michigan",
      event: "Grand Prix of Detroit",
      start: "2027-06-06"
    }),
    raceDay({
      circuitSlug: "road-america",
      venue: "Road America",
      place: "Elkhart Lake, Wisconsin",
      event: "Road America",
      start: "2027-06-27"
    }),
    raceDay({
      circuitSlug: "mid-ohio-sports-car-course",
      venue: "Mid-Ohio Sports Car Course",
      place: "Lexington, Ohio",
      event: "Mid-Ohio",
      start: "2027-07-04"
    }),
    raceDay({
      circuitSlug: "portland-international-raceway",
      venue: "Portland International Raceway",
      place: "Portland, Oregon",
      event: "Portland",
      start: "2027-08-01"
    }),
    raceDay({
      circuitSlug: "weathertech-raceway-laguna-seca",
      venue: "WeatherTech Raceway Laguna Seca",
      place: "Monterey, California",
      event: "Season finale",
      start: "2027-09-05"
    })
  ]
}

const WEC_SEASON: SeriesSeason = {
  slug: "wec",
  season: 2027,
  countNoun: "rounds",
  count: 9,
  opener: { event: "Qatar 1812km", start: "2027-03-27", end: "2027-03-27" },
  finale: {
    event: "8 Hours of Bahrain",
    start: "2027-11-06",
    end: "2027-11-06"
  },
  facts: [
    {
      label: "Rounds",
      value: "9",
      note: "Qatar, Italy, Great Britain, Belgium, France, Brazil, USA, Japan and Bahrain"
    },
    {
      label: "Opens",
      value: "Qatar 1812km, March 27, 2027",
      note: "Race day, as the series lists it"
    },
    {
      label: "24 Hours of Le Mans",
      value: "Round 5, June 12, 2027",
      note: "The series lists the day the race starts"
    },
    {
      label: "Closes",
      value: "Bahrain, November 6, 2027",
      note: "Preceded by COTA on September 12 and Fuji on September 26"
    }
  ],
  sources: [
    {
      name: "FIA World Endurance Championship, 2027 season",
      url: "https://www.fiawec.com/en/season/2027"
    }
  ],
  checkedOn: SERIES_FACTS_CHECKED_ON,
  venues: [
    raceDay({
      circuitSlug: "circuit-de-la-sarthe",
      venue: "Circuit de la Sarthe",
      place: "Le Mans, France",
      event: "24 Hours of Le Mans",
      round: 5,
      start: "2027-06-12"
    }),
    raceDay({
      circuitSlug: "lusail-international-circuit",
      venue: "Lusail International Circuit",
      place: "Lusail, Qatar",
      event: "Qatar 1812km",
      round: 1,
      start: "2027-03-27"
    }),
    raceDay({
      circuitSlug: "autodromo-enzo-e-dino-ferrari",
      venue: "Autodromo Enzo e Dino Ferrari",
      place: "Imola, Italy",
      event: "6 Hours of Imola",
      round: 2,
      start: "2027-04-11"
    }),
    raceDay({
      circuitSlug: "silverstone-circuit",
      venue: "Silverstone Circuit",
      place: "Silverstone, Great Britain",
      event: "6 Hours of Silverstone",
      round: 3,
      start: "2027-04-25"
    }),
    raceDay({
      circuitSlug: "circuit-de-spa-francorchamps",
      venue: "Circuit de Spa-Francorchamps",
      place: "Stavelot, Belgium",
      event: "6 Hours of Spa-Francorchamps",
      round: 4,
      start: "2027-05-15"
    }),
    raceDay({
      circuitSlug: "autodromo-jose-carlos-pace",
      venue: "Autódromo José Carlos Pace",
      place: "São Paulo, Brazil",
      event: "6 Hours of São Paulo",
      round: 6,
      start: "2027-07-11"
    }),
    raceDay({
      circuitSlug: "circuit-of-the-americas",
      venue: "Circuit of The Americas",
      place: "Austin, United States",
      event: "Lone Star Le Mans",
      round: 7,
      start: "2027-09-12"
    }),
    raceDay({
      circuitSlug: "fuji-speedway",
      venue: "Fuji Speedway",
      place: "Oyama, Japan",
      event: "6 Hours of Fuji",
      round: 8,
      start: "2027-09-26"
    }),
    raceDay({
      circuitSlug: "bahrain-international-circuit",
      venue: "Bahrain International Circuit",
      place: "Sakhir, Bahrain",
      event: "8 Hours of Bahrain",
      round: 9,
      start: "2027-11-06"
    })
  ]
}

/**
 * The count and the opener and finale are the 36 points races. The series page
 * has its own NASCAR hub, so these cards feed the series lists on other pages.
 */
const NASCAR_SEASON_FACTS: SeriesSeason = {
  slug: "nascar",
  season: 2027,
  countNoun: "races",
  count: 36,
  opener: {
    event: "Daytona 500",
    start: "2027-02-21",
    end: "2027-02-21"
  },
  finale: {
    event: "NASCAR Cup Series Championship Race",
    start: "2027-11-14",
    end: "2027-11-14"
  },
  facts: [
    {
      label: "Points races",
      value: "36",
      note: "The Clash and the All-Star Race are extra, without points"
    },
    {
      label: "Opens",
      value: "Daytona 500, February 21, 2027",
      note: "The Clash, also at Daytona, is on February 13"
    },
    {
      label: "Closes",
      value: "Homestead-Miami, November 14, 2027",
      note: "The championship race"
    },
    {
      label: "Venues",
      value: "27",
      note: "Ovals, road courses and a street circuit"
    }
  ],
  sources: [
    {
      name: "NASCAR, 2027 Cup Series schedule",
      url: "https://cf.nascar.com/cacher/2027/race_list_basic.json"
    }
  ],
  checkedOn: SERIES_FACTS_CHECKED_ON,
  venues: [
    raceDay({
      circuitSlug: "phoenix-raceway",
      venue: "Phoenix Raceway",
      place: "Avondale, Arizona",
      event: "Straight Talk Wireless 500",
      round: 4,
      start: "2027-03-14"
    }),
    raceDay({
      circuitSlug: "circuit-of-the-americas",
      venue: "Circuit of The Americas",
      place: "Austin, Texas",
      event: "NASCAR Cup Series Race at COTA",
      round: 3,
      start: "2027-03-07"
    }),
    raceDay({
      circuitSlug: "kansas-speedway",
      venue: "Kansas Speedway",
      place: "Kansas City, Kansas",
      event: "NASCAR Cup Series Race at Kansas",
      round: 11,
      start: "2027-05-09"
    }),
    raceDay({
      circuitSlug: "nashville-superspeedway",
      venue: "Nashville Superspeedway",
      place: "Lebanon, Tennessee",
      event: "Cracker Barrel 400",
      round: 14,
      start: "2027-06-06"
    }),
    raceDay({
      circuitSlug: "indianapolis-motor-speedway",
      venue: "Indianapolis Motor Speedway",
      place: "Speedway, Indiana",
      event: "NASCAR Cup Series Race at Indianapolis",
      round: 21,
      start: "2027-07-25"
    }),
    raceDay({
      circuitSlug: "world-wide-technology-raceway-gateway",
      venue: "World Wide Technology Raceway",
      place: "Madison, Illinois",
      event: "NASCAR Cup Series Race at WWTR",
      round: 24,
      start: "2027-08-22"
    })
  ]
}

export const SERIES_SEASONS: Readonly<Record<string, SeriesSeason>> = {
  f1: F1_SEASON,
  "formula-e": FORMULA_E_SEASON,
  motogp: MOTOGP_SEASON,
  indycar: INDYCAR_SEASON,
  wec: WEC_SEASON,
  nascar: NASCAR_SEASON_FACTS
}

export function seriesSeason(slug: string): SeriesSeason | null {
  return SERIES_SEASONS[slug] ?? null
}
