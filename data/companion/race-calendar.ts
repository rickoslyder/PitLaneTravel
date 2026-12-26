import { CIRCUIT_HUB_COUNTRY_CODES } from "@/data/companion/circuit-countries"
import {
  BAG_POLICY_REVIEW_BY,
  F1_CALENDAR_2027,
  FIAWEC_CALENDAR_2027,
  FORMULA_E_CALENDAR_2027,
  INDYCAR_SCHEDULE_2027,
  MOTOGP_CALENDAR_2027,
  MOTOGP_CALENDAR_ANNOUNCEMENT_2027,
  NASCAR_SCHEDULE_2027,
  PACKING_VERIFIED_AT
} from "@/data/companion/packing-sources"
import { INDYCAR_2027_WEEKENDS } from "@/data/indycar-2027-weekends"
import type { Source } from "@/lib/companion/provenance"
import { nascarPointsWeekends } from "@/lib/nascar/weekends"
import type { RaceCalendarEntry } from "@/lib/companion/schemas"

/**
 * The 2027 season, one row per race, with the circuit it runs at. Dates are
 * the race weekend as each series' own calendar publishes it. The race slug is
 * the slug of the site's race page. NASCAR and IndyCar rows are built from the
 * site's own verified weekend data so the two cannot drift.
 *
 * Where a series calendar names only the host city or country, the circuit is
 * the venue the site's circuit hub already carries for that race.
 */

/** [race slug, event, circuit slug, first day, last day] */
type Row = [string, string, string, string, string]

const F1_ROWS: Row[] = [
  [
    "bahrain-grand-prix-2027-f1-2027",
    "Bahrain Grand Prix",
    "bahrain-international-circuit",
    "2027-03-12",
    "2027-03-14"
  ],
  [
    "saudi-arabian-grand-prix-2027-f1-2027",
    "Saudi Arabian Grand Prix",
    "jeddah-corniche-circuit",
    "2027-03-19",
    "2027-03-21"
  ],
  [
    "australian-grand-prix-2027-f1-2027",
    "Australian Grand Prix",
    "albert-park-circuit",
    "2027-04-02",
    "2027-04-04"
  ],
  [
    "japanese-grand-prix-2027-f1-2027",
    "Japanese Grand Prix",
    "suzuka-international-racing-course",
    "2027-04-09",
    "2027-04-11"
  ],
  [
    "chinese-grand-prix-2027-f1-2027",
    "Chinese Grand Prix",
    "shanghai-international-circuit",
    "2027-04-16",
    "2027-04-18"
  ],
  [
    "miami-grand-prix-2027-f1-2027",
    "Miami Grand Prix",
    "miami-international-autodrome",
    "2027-04-30",
    "2027-05-02"
  ],
  [
    "canadian-grand-prix-2027-f1-2027",
    "Canadian Grand Prix",
    "circuit-gilles-villeneuve",
    "2027-05-21",
    "2027-05-23"
  ],
  [
    "monaco-grand-prix-2027-f1-2027",
    "Monaco Grand Prix",
    "circuit-de-monaco",
    "2027-06-04",
    "2027-06-06"
  ],
  [
    "portuguese-grand-prix-2027-f1-2027",
    "Portuguese Grand Prix",
    "autodromo-internacional-do-algarve",
    "2027-06-18",
    "2027-06-20"
  ],
  [
    "british-grand-prix-2027-f1-2027",
    "British Grand Prix",
    "silverstone-circuit",
    "2027-07-02",
    "2027-07-04"
  ],
  [
    "austrian-grand-prix-2027-f1-2027",
    "Austrian Grand Prix",
    "red-bull-ring",
    "2027-07-09",
    "2027-07-11"
  ],
  [
    "belgian-grand-prix-2027-f1-2027",
    "Belgian Grand Prix",
    "circuit-de-spa-francorchamps",
    "2027-07-23",
    "2027-07-25"
  ],
  [
    "hungarian-grand-prix-2027-f1-2027",
    "Hungarian Grand Prix",
    "hungaroring",
    "2027-07-30",
    "2027-08-01"
  ],
  [
    "italian-grand-prix-2027-f1-2027",
    "Italian Grand Prix",
    "autodromo-nazionale-monza",
    "2027-09-03",
    "2027-09-05"
  ],
  [
    "spanish-grand-prix-2027-f1-2027",
    "Spanish Grand Prix",
    "madring",
    "2027-09-10",
    "2027-09-12"
  ],
  [
    "azerbaijan-grand-prix-2027-f1-2027",
    "Azerbaijan Grand Prix",
    "baku-city-circuit",
    "2027-09-24",
    "2027-09-26"
  ],
  [
    "turkish-grand-prix-2027-f1-2027",
    "Turkish Grand Prix",
    "istanbul-park",
    "2027-10-01",
    "2027-10-03"
  ],
  [
    "singapore-grand-prix-2027-f1-2027",
    "Singapore Grand Prix",
    "marina-bay-street-circuit",
    "2027-10-08",
    "2027-10-10"
  ],
  [
    "united-states-grand-prix-2027-f1-2027",
    "United States Grand Prix",
    "circuit-of-the-americas",
    "2027-10-22",
    "2027-10-24"
  ],
  [
    "mexico-city-grand-prix-2027-f1-2027",
    "Mexico City Grand Prix",
    "autodromo-hermanos-rodriguez",
    "2027-10-29",
    "2027-10-31"
  ],
  [
    "brazilian-grand-prix-2027-f1-2027",
    "São Paulo Grand Prix",
    "autodromo-jose-carlos-pace",
    "2027-11-05",
    "2027-11-07"
  ],
  [
    "las-vegas-grand-prix-2027-f1-2027",
    "Las Vegas Grand Prix",
    "las-vegas-strip-circuit",
    "2027-11-18",
    "2027-11-20"
  ],
  [
    "qatar-grand-prix-2027-f1-2027",
    "Qatar Grand Prix",
    "lusail-international-circuit",
    "2027-12-03",
    "2027-12-05"
  ],
  [
    "abu-dhabi-grand-prix-2027-f1-2027",
    "Abu Dhabi Grand Prix",
    "yas-marina-circuit",
    "2027-12-10",
    "2027-12-12"
  ]
]

const WEC_ROWS: Row[] = [
  [
    "qatar-1812km-2027-wec-2027",
    "Qatar 1812km",
    "lusail-international-circuit",
    "2027-03-25",
    "2027-03-27"
  ],
  [
    "6-hours-of-imola-2027-wec-2027",
    "6 Hours of Imola",
    "autodromo-enzo-e-dino-ferrari",
    "2027-04-09",
    "2027-04-11"
  ],
  [
    "6-hours-of-silverstone-2027-wec-2027",
    "6 Hours of Silverstone",
    "silverstone-circuit",
    "2027-04-23",
    "2027-04-25"
  ],
  [
    "totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027",
    "6 Hours of Spa-Francorchamps",
    "circuit-de-spa-francorchamps",
    "2027-05-13",
    "2027-05-15"
  ],
  [
    "24-hours-of-le-mans-2027-wec-2027",
    "24 Hours of Le Mans",
    "circuit-de-la-sarthe",
    "2027-06-09",
    "2027-06-13"
  ],
  [
    "rolex-6-hours-of-sao-paulo-2027-wec-2027",
    "6 Hours of São Paulo",
    "autodromo-jose-carlos-pace",
    "2027-07-09",
    "2027-07-11"
  ],
  [
    "lone-star-le-mans-2027-wec-2027",
    "Lone Star Le Mans",
    "circuit-of-the-americas",
    "2027-09-10",
    "2027-09-12"
  ],
  [
    "6-hours-of-fuji-2027-wec-2027",
    "6 Hours of Fuji",
    "fuji-speedway",
    "2027-09-24",
    "2027-09-26"
  ],
  [
    "bapco-energies-8-hours-of-bahrain-2027-wec-2027",
    "8 Hours of Bahrain",
    "bahrain-international-circuit",
    "2027-11-04",
    "2027-11-06"
  ]
]

/** Friday to Sunday; the announcement gives the Sunday race day. */
const MOTOGP_ROWS: Row[] = [
  [
    "grand-prix-of-thailand-2027-motogp-2027",
    "Grand Prix of Thailand",
    "chang-international-circuit",
    "2027-03-05",
    "2027-03-07"
  ],
  [
    "grand-prix-of-qatar-2027-motogp-2027",
    "Grand Prix of Qatar",
    "lusail-international-circuit",
    "2027-03-12",
    "2027-03-14"
  ],
  [
    "grand-prix-of-brazil-2027-motogp-2027",
    "Grand Prix of Brazil",
    "autodromo-internacional-ayrton-senna",
    "2027-04-02",
    "2027-04-04"
  ],
  [
    "grand-prix-of-argentina-2027-motogp-2027",
    "Grand Prix of Argentina",
    "autodromo-oscar-y-juan-galvez",
    "2027-04-09",
    "2027-04-11"
  ],
  [
    "grand-prix-of-the-united-states-2027-motogp-2027",
    "Grand Prix of the United States",
    "circuit-of-the-americas",
    "2027-04-23",
    "2027-04-25"
  ],
  [
    "grand-prix-of-spain-2027-motogp-2027",
    "Grand Prix of Spain",
    "circuito-de-jerez-angel-nieto",
    "2027-05-07",
    "2027-05-09"
  ],
  [
    "grand-prix-of-france-2027-motogp-2027",
    "Grand Prix of France",
    "bugatti-circuit",
    "2027-05-14",
    "2027-05-16"
  ],
  [
    "grand-prix-of-italy-2027-motogp-2027",
    "Grand Prix of Italy",
    "autodromo-internazionale-del-mugello",
    "2027-05-28",
    "2027-05-30"
  ],
  [
    "grand-prix-of-catalunya-2027-motogp-2027",
    "Grand Prix of Catalunya",
    "circuit-de-barcelona-catalunya",
    "2027-06-11",
    "2027-06-13"
  ],
  [
    "grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027",
    "Grand Prix of the Netherlands",
    "tt-circuit-assen",
    "2027-06-25",
    "2027-06-27"
  ],
  [
    "grand-prix-of-germany-2027-motogp-2027",
    "Grand Prix of Germany",
    "sachsenring",
    "2027-07-09",
    "2027-07-11"
  ],
  [
    "grand-prix-of-czechia-2027-motogp-2027",
    "Grand Prix of Czechia",
    "automotodrom-brno",
    "2027-07-16",
    "2027-07-18"
  ],
  [
    "grand-prix-of-great-britain-2027-motogp-2027",
    "Grand Prix of Great Britain",
    "silverstone-circuit",
    "2027-08-13",
    "2027-08-15"
  ],
  [
    "grand-prix-of-austria-2027-motogp-2027",
    "Grand Prix of Austria",
    "red-bull-ring",
    "2027-08-27",
    "2027-08-29"
  ],
  [
    "grand-prix-of-san-marino-and-the-rimini-riviera-2027-motogp-2027",
    "Grand Prix of San Marino",
    "misano-world-circuit-marco-simoncelli",
    "2027-09-10",
    "2027-09-12"
  ],
  [
    "grand-prix-of-aragon-2027-motogp-2027",
    "Grand Prix of Aragon",
    "motorland-aragon",
    "2027-09-17",
    "2027-09-19"
  ],
  [
    "grand-prix-of-portugal-2027-motogp-2027",
    "Grand Prix of Portugal",
    "autodromo-internacional-do-algarve",
    "2027-10-01",
    "2027-10-03"
  ],
  [
    "grand-prix-of-japan-2027-motogp-2027",
    "Grand Prix of Japan",
    "mobility-resort-motegi",
    "2027-10-15",
    "2027-10-17"
  ],
  [
    "grand-prix-of-malaysia-2027-motogp-2027",
    "Grand Prix of Malaysia",
    "petronas-sepang-international-circuit",
    "2027-10-22",
    "2027-10-24"
  ],
  [
    "grand-prix-of-indonesia-2027-motogp-2027",
    "Grand Prix of Indonesia",
    "pertamina-mandalika-international-circuit",
    "2027-10-29",
    "2027-10-31"
  ],
  [
    "grand-prix-of-australia-2027-motogp-2027",
    "Grand Prix of Australia",
    "adelaide-street-circuit",
    "2027-11-12",
    "2027-11-14"
  ],
  [
    "grand-prix-of-valencia-2027-motogp-2027",
    "Grand Prix of Valencia",
    "circuit-ricardo-tormo",
    "2027-11-26",
    "2027-11-28"
  ]
]

/** Formula E races take place on one day each. */
const FORMULA_E_ROWS: Row[] = [
  [
    "mexico-city-e-prix-2027-formula-e-2027",
    "Mexico City E-Prix",
    "autodromo-hermanos-rodriguez",
    "2027-01-16",
    "2027-01-16"
  ],
  [
    "austin-e-prix-2027-formula-e-2027",
    "Austin E-Prix",
    "circuit-of-the-americas",
    "2027-02-06",
    "2027-02-06"
  ],
  [
    "miami-e-prix-2027-formula-e-2027",
    "Miami E-Prix",
    "miami-international-autodrome",
    "2027-02-20",
    "2027-02-20"
  ],
  [
    "sao-paulo-e-prix-2027-formula-e-2027",
    "São Paulo E-Prix",
    "sao-paulo-street-circuit",
    "2027-03-13",
    "2027-03-13"
  ],
  [
    "sanya-e-prix-2027-formula-e-2027",
    "Sanya E-Prix",
    "sanya-street-circuit-haitang-bay-circuit",
    "2027-04-03",
    "2027-04-03"
  ],
  [
    "jeddah-e-prix-2027-race-1-formula-e-2027",
    "Jeddah E-Prix, race 1",
    "jeddah-corniche-circuit",
    "2027-04-16",
    "2027-04-16"
  ],
  [
    "jeddah-e-prix-2027-race-2-formula-e-2027",
    "Jeddah E-Prix, race 2",
    "jeddah-corniche-circuit",
    "2027-04-17",
    "2027-04-17"
  ],
  [
    "monaco-e-prix-2027-race-1-formula-e-2027",
    "Monaco E-Prix, race 1",
    "circuit-de-monaco",
    "2027-05-01",
    "2027-05-01"
  ],
  [
    "monaco-e-prix-2027-race-2-formula-e-2027",
    "Monaco E-Prix, race 2",
    "circuit-de-monaco",
    "2027-05-02",
    "2027-05-02"
  ],
  [
    "berlin-e-prix-2027-race-1-formula-e-2027",
    "Berlin E-Prix, race 1",
    "tempelhof-airport-street-circuit",
    "2027-05-08",
    "2027-05-08"
  ],
  [
    "berlin-e-prix-2027-race-2-formula-e-2027",
    "Berlin E-Prix, race 2",
    "tempelhof-airport-street-circuit",
    "2027-05-09",
    "2027-05-09"
  ],
  [
    "london-e-prix-2027-race-1-formula-e-2027",
    "British E-Prix, race 1",
    "brands-hatch",
    "2027-05-29",
    "2027-05-29"
  ],
  [
    "london-e-prix-2027-race-2-formula-e-2027",
    "British E-Prix, race 2",
    "brands-hatch",
    "2027-05-30",
    "2027-05-30"
  ],
  [
    "zandvoort-e-prix-2027-race-1-formula-e-2027",
    "Zandvoort E-Prix, race 1",
    "circuit-zandvoort",
    "2027-06-18",
    "2027-06-18"
  ],
  [
    "zandvoort-e-prix-2027-race-2-formula-e-2027",
    "Zandvoort E-Prix, race 2",
    "circuit-zandvoort",
    "2027-06-19",
    "2027-06-19"
  ],
  [
    "madrid-e-prix-2027-race-1-formula-e-2027",
    "Madrid E-Prix, race 1",
    "circuito-del-jarama",
    "2027-06-26",
    "2027-06-26"
  ],
  [
    "madrid-e-prix-2027-race-2-formula-e-2027",
    "Madrid E-Prix, race 2",
    "circuito-del-jarama",
    "2027-06-27",
    "2027-06-27"
  ],
  [
    "shanghai-e-prix-2027-race-1-formula-e-2027",
    "Shanghai E-Prix, race 1",
    "shanghai-international-circuit",
    "2027-07-10",
    "2027-07-10"
  ],
  [
    "shanghai-e-prix-2027-race-2-formula-e-2027",
    "Shanghai E-Prix, race 2",
    "shanghai-international-circuit",
    "2027-07-11",
    "2027-07-11"
  ],
  [
    "tokyo-e-prix-2027-race-1-formula-e-2027",
    "Tokyo E-Prix, race 1",
    "tokyo-street-circuit",
    "2027-07-24",
    "2027-07-24"
  ],
  [
    "tokyo-e-prix-2027-race-2-formula-e-2027",
    "Tokyo E-Prix, race 2",
    "tokyo-street-circuit",
    "2027-07-25",
    "2027-07-25"
  ]
]

/** IndyCar race slug to circuit hub. Dates come from INDYCAR_2027_WEEKENDS. */
const INDYCAR_CIRCUITS: Record<string, [string, string]> = {
  "grand-prix-of-st-petersburg-2027-indycar-2027": [
    "Grand Prix of St. Petersburg",
    "streets-of-st-petersburg"
  ],
  "indycar-at-phoenix-2027-indycar-2027": [
    "IndyCar at Phoenix",
    "phoenix-raceway"
  ],
  "grand-prix-of-arlington-2027-indycar-2027": [
    "Grand Prix of Arlington",
    "streets-of-arlington"
  ],
  "indy-grand-prix-at-barber-2027-indycar-2027": [
    "Indy Grand Prix at Barber",
    "barber-motorsports-park"
  ],
  "grand-prix-of-long-beach-2027-indycar-2027": [
    "Grand Prix of Long Beach",
    "streets-of-long-beach"
  ],
  "indycar-at-kansas-speedway-2027-indycar-2027": [
    "IndyCar at Kansas Speedway",
    "kansas-speedway"
  ],
  "sonsio-grand-prix-2027-indycar-2027": [
    "Grand Prix of Indianapolis",
    "indianapolis-motor-speedway-road-course"
  ],
  "111th-running-of-the-indianapolis-500-2027-indycar-2027": [
    "Indianapolis 500",
    "indianapolis-motor-speedway"
  ],
  "detroit-grand-prix-2027-indycar-2027": [
    "Detroit Grand Prix",
    "streets-of-detroit"
  ],
  "indy-at-world-wide-technology-raceway-2027-indycar-2027": [
    "Indy at World Wide Technology Raceway",
    "world-wide-technology-raceway-gateway"
  ],
  "grand-prix-at-road-america-2027-indycar-2027": [
    "Grand Prix at Road America",
    "road-america"
  ],
  "indy-at-mid-ohio-2027-indycar-2027": [
    "Indy at Mid-Ohio",
    "mid-ohio-sports-car-course"
  ],
  "grand-prix-of-barcelona-2027-indycar-2027": [
    "Grand Prix of Barcelona",
    "circuit-de-barcelona-catalunya"
  ],
  "grand-prix-of-portland-2027-indycar-2027": [
    "Grand Prix of Portland",
    "portland-international-raceway"
  ],
  "indy-at-markham-2027-indycar-2027": [
    "Indy at Markham",
    "streets-of-markham"
  ],
  "milwaukee-mile-race-1-2027-indycar-2027": [
    "Milwaukee Mile, race 1",
    "milwaukee-mile"
  ],
  "milwaukee-mile-race-2-2027-indycar-2027": [
    "Milwaukee Mile, race 2",
    "milwaukee-mile"
  ],
  "grand-prix-of-monterey-2027-indycar-2027": [
    "Grand Prix of Monterey",
    "weathertech-raceway-laguna-seca"
  ]
}

const REVIEW_BY = BAG_POLICY_REVIEW_BY

function countryOf(circuitSlug: string): string {
  // NASCAR venues without a circuit hub are all in the United States.
  return CIRCUIT_HUB_COUNTRY_CODES[circuitSlug] ?? "US"
}

function entries(
  series: RaceCalendarEntry["series"],
  rows: Row[],
  sources: Source[]
): RaceCalendarEntry[] {
  return rows.map(([race_slug, event, circuit_slug, start, end]) => ({
    race_slug,
    series,
    event,
    circuit_slug,
    country_code: countryOf(circuit_slug),
    start,
    end,
    sources,
    verified_at: PACKING_VERIFIED_AT,
    review_by: REVIEW_BY
  }))
}

const indycarRows: Row[] = Object.entries(INDYCAR_CIRCUITS).map(
  ([slug, [event, circuit]]) => {
    const weekend = INDYCAR_2027_WEEKENDS[slug]
    if (!weekend?.weekendStart || !weekend.weekendEnd) {
      throw new Error(`IndyCar weekend dates missing for ${slug}`)
    }
    return [slug, event, circuit, weekend.weekendStart, weekend.weekendEnd]
  }
)

const nascarRows: Row[] = nascarPointsWeekends().map(weekend => [
  weekend.slug,
  weekend.displayName,
  weekend.venue.slug,
  weekend.start,
  weekend.end
])

export const raceCalendar: RaceCalendarEntry[] = [
  ...entries("f1", F1_ROWS, [F1_CALENDAR_2027]),
  ...entries("wec", WEC_ROWS, [FIAWEC_CALENDAR_2027]),
  ...entries("motogp", MOTOGP_ROWS, [
    MOTOGP_CALENDAR_2027,
    MOTOGP_CALENDAR_ANNOUNCEMENT_2027
  ]),
  ...entries("formula-e", FORMULA_E_ROWS, [FORMULA_E_CALENDAR_2027]),
  ...entries("indycar", indycarRows, [INDYCAR_SCHEDULE_2027]),
  ...entries("nascar", nascarRows, [NASCAR_SCHEDULE_2027])
]
