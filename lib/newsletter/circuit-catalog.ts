import {
  CHANGE_TYPE_LABELS,
  parseTopicKey,
  SERIES_LABELS,
  type ChangeTypeSlug,
  type SeriesSlug
} from "./topic-keys"

export type SeriesTopicKey = `series:${SeriesSlug}`
export type CircuitTopicKey = `circuit:${string}`
export type ChangeTypeTopicKey = `type:${ChangeTypeSlug}`
export type TopicKey = SeriesTopicKey | CircuitTopicKey | ChangeTypeTopicKey

export const SERIES_CHIP_LABELS: Record<SeriesSlug, string> = {
  f1: "Formula 1",
  motogp: "MotoGP",
  "formula-e": "Formula E",
  indycar: "IndyCar",
  wec: "WEC",
  nascar: "NASCAR"
}

export interface CircuitTopicEntry {
  slug: string
  name: string
  series: readonly SeriesSlug[]
  raceSlugs: readonly string[]
}

export interface CircuitTopicOption {
  slug: string
  name: string
  series: readonly SeriesSlug[]
}

export const CIRCUIT_TOPIC_CATALOG: readonly CircuitTopicEntry[] = [
  {
    slug: "adelaide-street-circuit",
    name: "Adelaide Street Circuit",
    series: ["motogp"],
    raceSlugs: ["grand-prix-of-australia-2027-motogp-2027"]
  },
  {
    slug: "albert-park-circuit",
    name: "Albert Park Circuit",
    series: ["f1"],
    raceSlugs: [
      "australian-grand-prix-2027-f1-2027",
      "australian-grand-prix-2025",
      "australian-grand-prix-2026-f1-2026"
    ]
  },
  {
    slug: "autodromo-enzo-e-dino-ferrari",
    name: "Autodromo Enzo e Dino Ferrari",
    series: ["f1", "wec"],
    raceSlugs: [
      "6-hours-of-imola-2027-wec-2027",
      "6-hours-of-imola-2026-wec-2026",
      "imola-grand-prix-2025"
    ]
  },
  {
    slug: "autodromo-hermanos-rodriguez",
    name: "Autódromo Hermanos Rodríguez",
    series: ["f1", "formula-e"],
    raceSlugs: [
      "mexico-city-e-prix-2027-formula-e-2027",
      "mexico-city-grand-prix-2027-f1-2027",
      "mexico-city-e-prix-2026-formula-e-2026",
      "mexico-city-grand-prix-2026-f1-2026",
      "mexico-grand-prix-2025"
    ]
  },
  {
    slug: "autodromo-internacional-ayrton-senna",
    name: "Autódromo Internacional Ayrton Senna",
    series: ["motogp"],
    raceSlugs: [
      "grand-prix-of-brazil-2027-motogp-2027",
      "grand-prix-of-brazil-2026-motogp-2026"
    ]
  },
  {
    slug: "autodromo-internacional-do-algarve",
    name: "Autódromo Internacional do Algarve",
    series: ["f1", "motogp"],
    raceSlugs: [
      "grand-prix-of-portugal-2027-motogp-2027",
      "portuguese-grand-prix-2027-f1-2027",
      "grand-prix-of-portugal-2026-motogp-2026"
    ]
  },
  {
    slug: "autodromo-internazionale-del-mugello",
    name: "Autodromo Internazionale del Mugello",
    series: ["motogp"],
    raceSlugs: [
      "grand-prix-of-italy-2027-motogp-2027",
      "grand-prix-of-italy-2026-motogp-2026"
    ]
  },
  {
    slug: "autodromo-jose-carlos-pace",
    name: "Autódromo José Carlos Pace",
    series: ["f1", "wec"],
    raceSlugs: [
      "brazilian-grand-prix-2027-f1-2027",
      "rolex-6-hours-of-sao-paulo-2027-wec-2027",
      "brazil-grand-prix-2025",
      "brazilian-grand-prix-2026-f1-2026",
      "rolex-6-hours-of-sao-paulo-2026-wec-2026"
    ]
  },
  {
    slug: "autodromo-nazionale-monza",
    name: "Autodromo Nazionale Monza",
    series: ["f1"],
    raceSlugs: [
      "italian-grand-prix-2027-f1-2027",
      "italian-grand-prix-2026-f1-2026",
      "monza-grand-prix-2025"
    ]
  },
  {
    slug: "autodromo-oscar-y-juan-galvez",
    name: "Autódromo Oscar y Juan Gálvez",
    series: ["motogp"],
    raceSlugs: ["grand-prix-of-argentina-2027-motogp-2027"]
  },
  {
    slug: "automotodrom-brno",
    name: "Automotodrom Brno",
    series: ["motogp"],
    raceSlugs: [
      "grand-prix-of-czechia-2027-motogp-2027",
      "grand-prix-of-czechia-2026-motogp-2026"
    ]
  },
  {
    slug: "bahrain-international-circuit",
    name: "Bahrain International Circuit",
    series: ["f1", "wec"],
    raceSlugs: [
      "bahrain-grand-prix-2027-f1-2027",
      "bapco-energies-8-hours-of-bahrain-2027-wec-2027",
      "bahrain-grand-prix-2025",
      "bahrain-grand-prix-2026-f1-2026",
      "bapco-energies-8-hours-of-bahrain-2026-wec-2026"
    ]
  },
  {
    slug: "baku-city-circuit",
    name: "Baku City Circuit",
    series: ["f1"],
    raceSlugs: [
      "azerbaijan-grand-prix-2027-f1-2027",
      "azerbaijan-grand-prix-2025",
      "azerbaijan-grand-prix-2026-f1-2026"
    ]
  },
  {
    slug: "balaton-park-circuit",
    name: "Balaton Park Circuit",
    series: ["motogp"],
    raceSlugs: ["grand-prix-of-hungary-2026-motogp-2026"]
  },
  {
    slug: "barber-motorsports-park",
    name: "Barber Motorsports Park",
    series: ["indycar"],
    raceSlugs: [
      "indy-grand-prix-at-barber-2027-indycar-2027",
      "children-s-of-alabama-indy-grand-prix-2026-indycar-2026"
    ]
  },
  {
    slug: "brands-hatch",
    name: "Brands Hatch",
    series: ["formula-e"],
    raceSlugs: [
      "london-e-prix-2027-race-1-formula-e-2027",
      "london-e-prix-2027-race-2-formula-e-2027"
    ]
  },
  {
    slug: "bristol-motor-speedway",
    name: "Bristol Motor Speedway",
    series: ["nascar"],
    raceSlugs: [
      "bass-pro-shops-night-race-2027-nascar-2027",
      "food-city-500-2027-nascar-2027"
    ]
  },
  {
    slug: "bugatti-circuit",
    name: "Bugatti Circuit",
    series: ["motogp"],
    raceSlugs: [
      "grand-prix-of-france-2027-motogp-2027",
      "grand-prix-of-france-2026-motogp-2026"
    ]
  },
  {
    slug: "chang-international-circuit",
    name: "Chang International Circuit",
    series: ["motogp"],
    raceSlugs: [
      "grand-prix-of-thailand-2027-motogp-2027",
      "grand-prix-of-thailand-2026-motogp-2026"
    ]
  },
  {
    slug: "charlotte-motor-speedway",
    name: "Charlotte Motor Speedway",
    series: ["nascar"],
    raceSlugs: [
      "bank-of-america-400-2027-nascar-2027",
      "coca-cola-600-2027-nascar-2027"
    ]
  },
  {
    slug: "chicagoland-speedway",
    name: "Chicagoland Speedway",
    series: ["nascar"],
    raceSlugs: ["eero-400-2027-nascar-2027"]
  },
  {
    slug: "circuit-de-barcelona-catalunya",
    name: "Circuit de Barcelona-Catalunya",
    series: ["f1", "motogp", "indycar"],
    raceSlugs: [
      "grand-prix-of-barcelona-2027-indycar-2027",
      "grand-prix-of-catalunya-2027-motogp-2027",
      "barcelona-grand-prix-2026-f1-2026",
      "grand-prix-of-catalunya-2026-motogp-2026",
      "spanish-grand-prix-2025"
    ]
  },
  {
    slug: "circuit-de-la-sarthe",
    name: "Circuit de la Sarthe",
    series: ["wec"],
    raceSlugs: [
      "24-hours-of-le-mans-2027-wec-2027",
      "24-hours-of-le-mans-2026-wec-2026"
    ]
  },
  {
    slug: "circuit-de-monaco",
    name: "Circuit de Monaco",
    series: ["f1", "formula-e"],
    raceSlugs: [
      "monaco-e-prix-2027-race-1-formula-e-2027",
      "monaco-e-prix-2027-race-2-formula-e-2027",
      "monaco-grand-prix-2027-f1-2027",
      "monaco-e-prix-2026-race-1-formula-e-2026",
      "monaco-e-prix-2026-race-2-formula-e-2026",
      "monaco-grand-prix-2025",
      "monaco-grand-prix-2026-f1-2026"
    ]
  },
  {
    slug: "circuit-de-spa-francorchamps",
    name: "Circuit de Spa-Francorchamps",
    series: ["f1", "wec"],
    raceSlugs: [
      "belgian-grand-prix-2027-f1-2027",
      "totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027",
      "belgian-grand-prix-2025",
      "belgian-grand-prix-2026-f1-2026",
      "totalenergies-6-hours-of-spa-francorchamps-2026-wec-2026"
    ]
  },
  {
    slug: "circuit-gilles-villeneuve",
    name: "Circuit Gilles Villeneuve",
    series: ["f1"],
    raceSlugs: [
      "canadian-grand-prix-2027-f1-2027",
      "canada-grand-prix-2025",
      "canadian-grand-prix-2026-f1-2026"
    ]
  },
  {
    slug: "circuit-of-the-americas",
    name: "Circuit of The Americas",
    series: ["f1", "motogp", "formula-e", "wec", "nascar"],
    raceSlugs: [
      "austin-e-prix-2027-formula-e-2027",
      "austin-grand-prix-2025",
      "duramax-texas-grand-prix-2027-nascar-2027",
      "grand-prix-of-the-united-states-2026-motogp-2026",
      "grand-prix-of-the-united-states-2027-motogp-2027",
      "lone-star-le-mans-2026-wec-2026",
      "lone-star-le-mans-2027-wec-2027",
      "united-states-grand-prix-2026-f1-2026",
      "united-states-grand-prix-2027-f1-2027"
    ]
  },
  {
    slug: "circuit-ricardo-tormo",
    name: "Circuit Ricardo Tormo",
    series: ["motogp"],
    raceSlugs: [
      "grand-prix-of-valencia-2027-motogp-2027",
      "grand-prix-of-valencia-2026-motogp-2026"
    ]
  },
  {
    slug: "circuit-zandvoort",
    name: "Circuit Zandvoort",
    series: ["f1", "formula-e"],
    raceSlugs: [
      "zandvoort-e-prix-2027-race-1-formula-e-2027",
      "zandvoort-e-prix-2027-race-2-formula-e-2027",
      "dutch-grand-prix-2025",
      "dutch-grand-prix-2026-f1-2026"
    ]
  },
  {
    slug: "circuito-de-jerez-angel-nieto",
    name: "Circuito de Jerez - Ángel Nieto",
    series: ["motogp"],
    raceSlugs: [
      "grand-prix-of-spain-2027-motogp-2027",
      "grand-prix-of-spain-2026-motogp-2026"
    ]
  },
  {
    slug: "circuito-del-jarama",
    name: "Circuito del Jarama",
    series: ["formula-e"],
    raceSlugs: [
      "madrid-e-prix-2027-race-1-formula-e-2027",
      "madrid-e-prix-2027-race-2-formula-e-2027",
      "madrid-e-prix-2026-formula-e-2026"
    ]
  },
  {
    slug: "darlington-raceway",
    name: "Darlington Raceway",
    series: ["nascar"],
    raceSlugs: [
      "cook-out-southern-500-2027-nascar-2027",
      "goodyear-400-2027-nascar-2027"
    ]
  },
  {
    slug: "daytona-international-speedway",
    name: "Daytona International Speedway",
    series: ["nascar"],
    raceSlugs: [
      "coke-zero-sugar-400-2027-nascar-2027",
      "daytona-500-2027-nascar-2027",
      "wheatley-vodka-clash-2027-nascar-2027"
    ]
  },
  {
    slug: "dover-motor-speedway",
    name: "Dover Motor Speedway",
    series: ["nascar"],
    raceSlugs: ["ecosave-400-2027-nascar-2027"]
  },
  {
    slug: "echopark-speedway",
    name: "EchoPark Speedway",
    series: ["nascar"],
    raceSlugs: [
      "autotrader-400-2027-nascar-2027",
      "dollar-tree-400-2027-nascar-2027"
    ]
  },
  {
    slug: "excel-london-circuit",
    name: "ExCeL London Circuit",
    series: ["formula-e"],
    raceSlugs: [
      "london-e-prix-2026-race-1-formula-e-2026",
      "london-e-prix-2026-race-2-formula-e-2026"
    ]
  },
  {
    slug: "fuji-speedway",
    name: "Fuji Speedway",
    series: ["wec"],
    raceSlugs: [
      "6-hours-of-fuji-2027-wec-2027",
      "6-hours-of-fuji-2026-wec-2026"
    ]
  },
  {
    slug: "homestead-miami-speedway",
    name: "Homestead-Miami Speedway",
    series: ["nascar"],
    raceSlugs: ["nascar-cup-series-championship-race-2027-nascar-2027"]
  },
  {
    slug: "hungaroring",
    name: "Hungaroring",
    series: ["f1"],
    raceSlugs: [
      "hungarian-grand-prix-2027-f1-2027",
      "hungarian-grand-prix-2025",
      "hungarian-grand-prix-2026-f1-2026"
    ]
  },
  {
    slug: "indianapolis-motor-speedway",
    name: "Indianapolis Motor Speedway",
    series: ["indycar", "nascar"],
    raceSlugs: [
      "110th-running-of-the-indianapolis-500-2026-indycar-2026",
      "111th-running-of-the-indianapolis-500-2027-indycar-2027",
      "brickyard-400-2027-nascar-2027"
    ]
  },
  {
    slug: "indianapolis-motor-speedway-road-course",
    name: "Indianapolis Motor Speedway Road Course",
    series: ["indycar"],
    raceSlugs: [
      "sonsio-grand-prix-2027-indycar-2027",
      "sonsio-grand-prix-2026-grand-prix-of-indianapolis-indycar-2026"
    ]
  },
  {
    slug: "iowa-speedway",
    name: "Iowa Speedway",
    series: ["nascar"],
    raceSlugs: ["iowa-corn-350-powered-by-ethanol-2027-nascar-2027"]
  },
  {
    slug: "istanbul-park",
    name: "Istanbul Park",
    series: ["f1"],
    raceSlugs: ["turkish-grand-prix-2027-f1-2027"]
  },
  {
    slug: "jeddah-corniche-circuit",
    name: "Jeddah Corniche Circuit",
    series: ["f1", "formula-e"],
    raceSlugs: [
      "jeddah-e-prix-2027-race-1-formula-e-2027",
      "jeddah-e-prix-2027-race-2-formula-e-2027",
      "saudi-arabian-grand-prix-2027-f1-2027",
      "jeddah-e-prix-2026-race-1-formula-e-2026",
      "jeddah-e-prix-2026-race-2-formula-e-2026",
      "saudi-arabian-grand-prix-2025",
      "saudi-arabian-grand-prix-2026-f1-2026"
    ]
  },
  {
    slug: "kansas-speedway",
    name: "Kansas Speedway",
    series: ["indycar", "nascar"],
    raceSlugs: [
      "adventhealth-400-2027-nascar-2027",
      "hollywood-casino-400-2027-nascar-2027",
      "indycar-at-kansas-speedway-2027-indycar-2027"
    ]
  },
  {
    slug: "las-vegas-motor-speedway",
    name: "Las Vegas Motor Speedway",
    series: ["nascar"],
    raceSlugs: [
      "pennzoil-400-2027-nascar-2027",
      "south-point-400-2027-nascar-2027"
    ]
  },
  {
    slug: "las-vegas-strip-circuit",
    name: "Las Vegas Strip Circuit",
    series: ["f1"],
    raceSlugs: [
      "las-vegas-grand-prix-2027-f1-2027",
      "las-vegas-grand-prix-2025",
      "las-vegas-grand-prix-2026-f1-2026"
    ]
  },
  {
    slug: "lusail-international-circuit",
    name: "Lusail International Circuit",
    series: ["f1", "motogp", "wec"],
    raceSlugs: [
      "grand-prix-of-qatar-2027-motogp-2027",
      "qatar-1812km-2027-wec-2027",
      "qatar-grand-prix-2027-f1-2027",
      "grand-prix-of-qatar-2026-motogp-2026",
      "qatar-1812km-2026-wec-2026",
      "qatar-grand-prix-2025",
      "qatar-grand-prix-2026-f1-2026"
    ]
  },
  {
    slug: "madring",
    name: "Madring",
    series: ["f1"],
    raceSlugs: [
      "spanish-grand-prix-2027-f1-2027",
      "spanish-grand-prix-2026-f1-2026"
    ]
  },
  {
    slug: "marina-bay-street-circuit",
    name: "Marina Bay Street Circuit",
    series: ["f1"],
    raceSlugs: [
      "singapore-grand-prix-2027-f1-2027",
      "singapore-grand-prix-2025",
      "singapore-grand-prix-2026-f1-2026"
    ]
  },
  {
    slug: "martinsville-speedway",
    name: "Martinsville Speedway",
    series: ["nascar"],
    raceSlugs: [
      "cook-out-400-at-martinsville-2027-nascar-2027",
      "xfinity-500-2027-nascar-2027"
    ]
  },
  {
    slug: "miami-international-autodrome",
    name: "Miami International Autodrome",
    series: ["f1", "formula-e"],
    raceSlugs: [
      "miami-e-prix-2027-formula-e-2027",
      "miami-grand-prix-2027-f1-2027",
      "miami-e-prix-2026-formula-e-2026",
      "miami-grand-prix-2025",
      "miami-grand-prix-2026-f1-2026"
    ]
  },
  {
    slug: "michigan-international-speedway",
    name: "Michigan International Speedway",
    series: ["nascar"],
    raceSlugs: ["firekeepers-casino-400-2027-nascar-2027"]
  },
  {
    slug: "mid-ohio-sports-car-course",
    name: "Mid-Ohio Sports Car Course",
    series: ["indycar"],
    raceSlugs: [
      "indy-at-mid-ohio-2027-indycar-2027",
      "honda-indy-200-at-mid-ohio-2026-indycar-2026"
    ]
  },
  {
    slug: "milwaukee-mile",
    name: "Milwaukee Mile",
    series: ["indycar"],
    raceSlugs: [
      "milwaukee-mile-race-1-2027-indycar-2027",
      "milwaukee-mile-race-2-2027-indycar-2027",
      "snap-on-makers-and-fixers-250-2026-milwaukee-race-1-indycar-2026",
      "snap-on-milwaukee-mile-250-2026-milwaukee-race-2-indycar-2026"
    ]
  },
  {
    slug: "misano-world-circuit-marco-simoncelli",
    name: "Misano World Circuit Marco Simoncelli",
    series: ["motogp"],
    raceSlugs: [
      "grand-prix-of-san-marino-and-the-rimini-riviera-2027-motogp-2027",
      "grand-prix-of-san-marino-and-the-rimini-riviera-2026-motogp-2026"
    ]
  },
  {
    slug: "mobility-resort-motegi",
    name: "Mobility Resort Motegi",
    series: ["motogp"],
    raceSlugs: [
      "grand-prix-of-japan-2027-motogp-2027",
      "grand-prix-of-japan-2026-motogp-2026"
    ]
  },
  {
    slug: "motorland-aragon",
    name: "MotorLand Aragón",
    series: ["motogp"],
    raceSlugs: [
      "grand-prix-of-aragon-2027-motogp-2027",
      "grand-prix-of-aragon-2026-motogp-2026"
    ]
  },
  {
    slug: "nashville-superspeedway",
    name: "Nashville Superspeedway",
    series: ["indycar", "nascar"],
    raceSlugs: [
      "borchetta-bourbon-music-city-grand-prix-2026-indycar-2026",
      "cracker-barrel-400-2027-nascar-2027"
    ]
  },
  {
    slug: "new-hampshire-motor-speedway",
    name: "New Hampshire Motor Speedway",
    series: ["nascar"],
    raceSlugs: ["nascar-cup-series-race-at-new-hampshire-2027-nascar-2027"]
  },
  {
    slug: "north-wilkesboro-speedway",
    name: "North Wilkesboro Speedway",
    series: ["nascar"],
    raceSlugs: ["nascar-cup-series-all-star-race-2027-nascar-2027"]
  },
  {
    slug: "pertamina-mandalika-international-circuit",
    name: "Pertamina Mandalika International Circuit",
    series: ["motogp"],
    raceSlugs: [
      "grand-prix-of-indonesia-2027-motogp-2027",
      "grand-prix-of-indonesia-2026-motogp-2026"
    ]
  },
  {
    slug: "petronas-sepang-international-circuit",
    name: "Petronas Sepang International Circuit",
    series: ["f1", "motogp"],
    raceSlugs: [
      "grand-prix-of-malaysia-2027-motogp-2027",
      "bahrain-grand-prix-in-malaysia-2026-f1-2026",
      "grand-prix-of-malaysia-2026-motogp-2026"
    ]
  },
  {
    slug: "phillip-island-grand-prix-circuit",
    name: "Phillip Island Grand Prix Circuit",
    series: ["motogp"],
    raceSlugs: ["grand-prix-of-australia-2026-motogp-2026"]
  },
  {
    slug: "phoenix-raceway",
    name: "Phoenix Raceway",
    series: ["indycar", "nascar"],
    raceSlugs: [
      "freeway-insurance-500-2027-nascar-2027",
      "good-ranchers-250-2026-indycar-at-phoenix-indycar-2026",
      "indycar-at-phoenix-2027-indycar-2027",
      "straight-talk-wireless-500-2027-nascar-2027"
    ]
  },
  {
    slug: "pocono-raceway",
    name: "Pocono Raceway",
    series: ["nascar"],
    raceSlugs: [
      "great-american-getaway-400-presented-by-visit-pa-2027-nascar-2027"
    ]
  },
  {
    slug: "portland-international-raceway",
    name: "Portland International Raceway",
    series: ["indycar"],
    raceSlugs: [
      "grand-prix-of-portland-2027-indycar-2027",
      "onlybulls-grand-prix-of-portland-2026-indycar-2026"
    ]
  },
  {
    slug: "red-bull-ring",
    name: "Red Bull Ring",
    series: ["f1", "motogp"],
    raceSlugs: [
      "austrian-grand-prix-2027-f1-2027",
      "grand-prix-of-austria-2027-motogp-2027",
      "austrian-grand-prix-2025",
      "austrian-grand-prix-2026-f1-2026",
      "grand-prix-of-austria-2026-motogp-2026"
    ]
  },
  {
    slug: "richmond-raceway",
    name: "Richmond Raceway",
    series: ["nascar"],
    raceSlugs: ["cook-out-400-at-richmond-2027-nascar-2027"]
  },
  {
    slug: "road-america",
    name: "Road America",
    series: ["indycar"],
    raceSlugs: [
      "grand-prix-at-road-america-2027-indycar-2027",
      "xpel-grand-prix-at-road-america-2026-indycar-2026"
    ]
  },
  {
    slug: "sachsenring",
    name: "Sachsenring",
    series: ["motogp"],
    raceSlugs: [
      "grand-prix-of-germany-2027-motogp-2027",
      "grand-prix-of-germany-2026-motogp-2026"
    ]
  },
  {
    slug: "san-diego-street-course",
    name: "San Diego Street Course",
    series: ["nascar"],
    raceSlugs: ["anduril-250-race-the-base-2027-nascar-2027"]
  },
  {
    slug: "sanya-street-circuit-haitang-bay-circuit",
    name: "Sanya Street Circuit (Haitang Bay Circuit)",
    series: ["formula-e"],
    raceSlugs: [
      "sanya-e-prix-2027-formula-e-2027",
      "sanya-e-prix-2026-formula-e-2026"
    ]
  },
  {
    slug: "sao-paulo-street-circuit",
    name: "São Paulo Street Circuit",
    series: ["formula-e"],
    raceSlugs: [
      "sao-paulo-e-prix-2027-formula-e-2027",
      "sao-paulo-e-prix-2025-formula-e-2026"
    ]
  },
  {
    slug: "shanghai-international-circuit",
    name: "Shanghai International Circuit",
    series: ["f1", "formula-e"],
    raceSlugs: [
      "chinese-grand-prix-2027-f1-2027",
      "shanghai-e-prix-2027-race-1-formula-e-2027",
      "shanghai-e-prix-2027-race-2-formula-e-2027",
      "chinese-grand-prix-2025",
      "chinese-grand-prix-2026-f1-2026",
      "shanghai-e-prix-2026-race-1-formula-e-2026",
      "shanghai-e-prix-2026-race-2-formula-e-2026"
    ]
  },
  {
    slug: "silverstone-circuit",
    name: "Silverstone Circuit",
    series: ["f1", "motogp", "wec"],
    raceSlugs: [
      "6-hours-of-silverstone-2027-wec-2027",
      "british-grand-prix-2027-f1-2027",
      "grand-prix-of-great-britain-2027-motogp-2027",
      "british-grand-prix-2025",
      "british-grand-prix-2026-f1-2026",
      "grand-prix-of-great-britain-2026-motogp-2026"
    ]
  },
  {
    slug: "sonoma-raceway",
    name: "Sonoma Raceway",
    series: ["nascar"],
    raceSlugs: ["toyota-save-mart-350-2027-nascar-2027"]
  },
  {
    slug: "streets-of-arlington",
    name: "Streets of Arlington",
    series: ["indycar"],
    raceSlugs: [
      "grand-prix-of-arlington-2027-indycar-2027",
      "java-house-grand-prix-of-arlington-2026-indycar-2026"
    ]
  },
  {
    slug: "streets-of-detroit",
    name: "Streets of Detroit",
    series: ["indycar"],
    raceSlugs: [
      "detroit-grand-prix-2027-indycar-2027",
      "chevrolet-detroit-grand-prix-2026-indycar-2026"
    ]
  },
  {
    slug: "streets-of-long-beach",
    name: "Streets of Long Beach",
    series: ["indycar"],
    raceSlugs: [
      "grand-prix-of-long-beach-2027-indycar-2027",
      "acura-grand-prix-of-long-beach-2026-indycar-2026"
    ]
  },
  {
    slug: "streets-of-markham",
    name: "Streets of Markham",
    series: ["indycar"],
    raceSlugs: [
      "indy-at-markham-2027-indycar-2027",
      "ontario-honda-dealers-indy-at-markham-2026-indycar-2026"
    ]
  },
  {
    slug: "streets-of-st-petersburg",
    name: "Streets of St. Petersburg",
    series: ["indycar"],
    raceSlugs: [
      "grand-prix-of-st-petersburg-2027-indycar-2027",
      "firestone-grand-prix-of-st-petersburg-2026-indycar-2026"
    ]
  },
  {
    slug: "streets-of-washington-temporary-circuit-around-the-national-mall",
    name: "Streets of Washington (temporary circuit around the National Mall)",
    series: ["indycar"],
    raceSlugs: ["freedom-250-grand-prix-of-washington-d-c-2026-indycar-2026"]
  },
  {
    slug: "suzuka-international-racing-course",
    name: "Suzuka International Racing Course",
    series: ["f1"],
    raceSlugs: [
      "japanese-grand-prix-2027-f1-2027",
      "japan-grand-prix-2025",
      "japanese-grand-prix-2026-f1-2026"
    ]
  },
  {
    slug: "talladega-superspeedway",
    name: "Talladega Superspeedway",
    series: ["nascar"],
    raceSlugs: [
      "jack-link-s-500-2027-nascar-2027",
      "yellawood-500-2027-nascar-2027"
    ]
  },
  {
    slug: "tempelhof-airport-street-circuit",
    name: "Tempelhof Airport Street Circuit",
    series: ["formula-e"],
    raceSlugs: [
      "berlin-e-prix-2027-race-1-formula-e-2027",
      "berlin-e-prix-2027-race-2-formula-e-2027",
      "berlin-e-prix-2026-race-1-formula-e-2026",
      "berlin-e-prix-2026-race-2-formula-e-2026"
    ]
  },
  {
    slug: "texas-motor-speedway",
    name: "Texas Motor Speedway",
    series: ["nascar"],
    raceSlugs: ["wurth-400-presented-by-liqui-moly-2027-nascar-2027"]
  },
  {
    slug: "tokyo-street-circuit",
    name: "Tokyo Street Circuit",
    series: ["formula-e"],
    raceSlugs: [
      "tokyo-e-prix-2027-race-1-formula-e-2027",
      "tokyo-e-prix-2027-race-2-formula-e-2027",
      "tokyo-e-prix-2026-race-1-formula-e-2026",
      "tokyo-e-prix-2026-race-2-formula-e-2026"
    ]
  },
  {
    slug: "tt-circuit-assen",
    name: "TT Circuit Assen",
    series: ["motogp"],
    raceSlugs: [
      "grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027",
      "grand-prix-of-the-netherlands-2026-dutch-tt-motogp-2026"
    ]
  },
  {
    slug: "watkins-glen-international",
    name: "Watkins Glen International",
    series: ["nascar"],
    raceSlugs: ["busch-light-at-the-glen-2027-nascar-2027"]
  },
  {
    slug: "weathertech-raceway-laguna-seca",
    name: "WeatherTech Raceway Laguna Seca",
    series: ["indycar"],
    raceSlugs: [
      "grand-prix-of-monterey-2027-indycar-2027",
      "indycar-grand-prix-of-monterey-2026-indycar-2026"
    ]
  },
  {
    slug: "world-wide-technology-raceway-gateway",
    name: "World Wide Technology Raceway (Gateway)",
    series: ["indycar", "nascar"],
    raceSlugs: [
      "bommarito-automotive-group-500-2026-indycar-2026",
      "enjoy-illinois-300-2027-nascar-2027",
      "indy-at-world-wide-technology-raceway-2027-indycar-2027"
    ]
  },
  {
    slug: "yas-marina-circuit",
    name: "Yas Marina Circuit",
    series: ["f1"],
    raceSlugs: [
      "abu-dhabi-grand-prix-2027-f1-2027",
      "abu-dhabi-grand-prix-2025",
      "abu-dhabi-grand-prix-2026-f1-2026"
    ]
  }
] as const

const SMALL_WORDS = new Set([
  "of",
  "the",
  "de",
  "del",
  "do",
  "la",
  "e",
  "y",
  "at",
  "in",
  "and"
])

const CIRCUIT_BY_SLUG: ReadonlyMap<string, CircuitTopicEntry> = new Map(
  CIRCUIT_TOPIC_CATALOG.map(entry => [entry.slug, entry])
)

const RACE_SLUG_TO_CIRCUIT_SLUG: ReadonlyMap<string, string> = new Map(
  CIRCUIT_TOPIC_CATALOG.flatMap(entry =>
    entry.raceSlugs.map(raceSlug => [raceSlug, entry.slug] as const)
  )
)

export function findCircuitTopicBySlug(slug: string): CircuitTopicEntry | null {
  return CIRCUIT_BY_SLUG.get(slug.toLowerCase()) ?? null
}

export function findCircuitSlugForRaceSlug(raceSlug: string): string | null {
  const normalized = raceSlug.toLowerCase().replace(/\/history$/, "")
  return RACE_SLUG_TO_CIRCUIT_SLUG.get(normalized) ?? null
}

export function humanizeSlug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part, index) => {
      if (part === "tt" || part === "gp") return part.toUpperCase()
      if (index > 0 && SMALL_WORDS.has(part)) return part
      return part.charAt(0).toUpperCase() + part.slice(1)
    })
    .join(" ")
}

export function circuitLabelFromSlug(
  slug: string,
  extraLabels?: ReadonlyMap<string, string>
): string {
  const normalized = slug.toLowerCase()
  const override = extraLabels?.get(normalized)
  if (override) return override
  const catalog = CIRCUIT_BY_SLUG.get(normalized)
  if (catalog) return catalog.name
  return humanizeSlug(normalized)
}

export function topicKeyLabel(
  key: string,
  options?: {
    shortSeries?: boolean
    circuitLabels?: ReadonlyMap<string, string>
  }
): string {
  const parsed = parseTopicKey(key)
  if (!parsed) return key
  switch (parsed.kind) {
    case "series": {
      const slug = parsed.slug as SeriesSlug
      if (options?.shortSeries) {
        return SERIES_CHIP_LABELS[slug] ?? SERIES_LABELS[slug] ?? parsed.slug
      }
      return SERIES_LABELS[slug] ?? parsed.slug
    }
    case "circuit":
      return circuitLabelFromSlug(parsed.slug, options?.circuitLabels)
    case "type": {
      const slug = parsed.slug as ChangeTypeSlug
      return CHANGE_TYPE_LABELS[slug] ?? humanizeSlug(parsed.slug)
    }
    case "race":
      return humanizeSlug(parsed.slug)
  }
}

function joinList(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? ""
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`
}

export function describeTopicSelection(
  topicKeys: readonly string[],
  circuitLabels?: ReadonlyMap<string, string>
): string {
  const seriesNames: string[] = []
  const circuitNames: string[] = []
  const typeNames: string[] = []

  for (const key of topicKeys) {
    const parsed = parseTopicKey(key)
    if (!parsed) continue
    if (parsed.kind === "series") {
      seriesNames.push(topicKeyLabel(key, { shortSeries: true }))
    } else if (parsed.kind === "circuit") {
      circuitNames.push(circuitLabelFromSlug(parsed.slug, circuitLabels))
    } else if (parsed.kind === "type") {
      typeNames.push(topicKeyLabel(key))
    }
  }

  let base: string
  if (seriesNames.length === 0 && circuitNames.length === 0) {
    base =
      "No specific series or circuit picked: you'll get updates across all six series."
  } else if (seriesNames.length > 0 && circuitNames.length > 0) {
    base = `You'll get updates for any ${joinList(seriesNames)} race, plus anything at ${joinList(circuitNames)}.`
  } else if (seriesNames.length > 0) {
    base = `You'll get updates for ${joinList(seriesNames)}.`
  } else {
    base = `You'll get updates for any race at ${joinList(circuitNames)}.`
  }

  if (typeNames.length > 0) {
    return `${base} Filtered to: ${typeNames.join(", ")}.`
  }
  return base
}
