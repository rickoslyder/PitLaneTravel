/**
 * Race-card photographs hosted on this site.
 * Each credit is the photographer, the licence, and the file page.
 */

export type RaceCardPhotoUse = {
  slug: string
  name: string
}

/** A phone crop, a larger file and a caption for the race page hero. */
export type RaceCardPhotoHero = {
  /** The size of `src`. */
  width: number
  height: number
  large: { src: string; width: number; height: number }
  /** Used under 768px. */
  mobile: { src: string; width: number; height: number }
  caption: string
}

export type RaceCardPhoto = {
  src: string
  alt: string
  author: string
  licence: string
  licenceUrl: string
  /** The file page: Wikimedia Commons, or the site named in `sourceName`. */
  commonsUrl: string
  /** The photo site, when the file page is not on Wikimedia Commons. */
  sourceName?: string
  /** Shows a series' car at no particular venue, so circuit pages skip it. */
  anyVenue?: boolean
  /**
   * The value stored for the venue in `circuits.image_url`: this site's own
   * copy of the photograph (the same path as `src`). Any Formula 1 card
   * showing that stored image gets this credit, including seasons not listed
   * in `races`.
   */
  circuitImageUrl?: string
  /** Separate crops and a caption for the race page hero. */
  hero?: RaceCardPhotoHero
  races: readonly RaceCardPhotoUse[]
}

export const RACE_CARD_PHOTOS: readonly RaceCardPhoto[] = [
  {
    src: "/images/race-cards/sepang-motogp-2014-pack.webp",
    alt: "A pack of MotoGP bikes leans through a wide corner on the opening lap, a Repsol Honda leading in the foreground, with a packed grandstand under a steel roof behind.",
    author: "Box Repsol",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Dani_Pedrosa_leads_the_pack_2014_Sepang.jpeg",
    hero: {
      width: 1600,
      height: 900,
      large: {
        src: "/images/race-cards/sepang-motogp-2014-pack-1800.webp",
        width: 1800,
        height: 1012
      },
      mobile: {
        src: "/images/race-cards/sepang-motogp-2014-pack-mobile.webp",
        width: 960,
        height: 1200
      },
      caption:
        "Riders sweep through a corner in front of a packed grandstand on the opening lap of the 2014 Malaysian Grand Prix at Sepang."
    },
    races: [
      {
        slug: "grand-prix-of-malaysia-2026-motogp-2026",
        name: "Grand Prix of Malaysia 2026"
      }
    ]
  },
  {
    src: "/images/race-cards/valencia-motogp.webp",
    alt: "MotoGP riders on track at Circuit Ricardo Tormo",
    author: "Box Repsol",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Pol_Espargar%C3%B3,_Fabio_Di_Giannantonio,_Takaaki_Nakagami_and_Darryn_Binder_2022_Valencia.jpg",
    races: [
      {
        slug: "grand-prix-of-valencia-2026-motogp-2026",
        name: "Grand Prix of Valencia 2026"
      },
      {
        slug: "grand-prix-of-valencia-2027-motogp-2027",
        name: "Grand Prix of Valencia 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/mexico-city-formula-e.webp",
    alt: "Formula E cars on track at the Autódromo Hermanos Rodríguez",
    author: "Eder Lozada",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Porsche_at_the_2022_Mexico_City_ePrix.jpg",
    races: [
      {
        slug: "mexico-city-e-prix-2027-formula-e-2027",
        name: "Mexico City E-Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/austin-cota-tower-view.webp",
    alt: "Circuit of the Americas seen from the observation tower, with the track winding through Turns 3 to 16 under a clear blue sky.",
    author: "pedrik",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Circuit_of_the_Americas,_Austin,_TX_(30066328424).jpg",
    races: [
      {
        slug: "austin-e-prix-2027-formula-e-2027",
        name: "Austin E-Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/miami-hard-rock-stadium-exterior.webp",
    alt: "Hard Rock Stadium in Miami Gardens, the centrepiece of the Miami International Autodrome, seen from its paved forecourt under a cloudy sky.",
    author: "Bobak Ha'Eri",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:2026-0119_CFP_NCG_pregame_view_-_exterior.jpeg",
    races: [
      {
        slug: "miami-e-prix-2027-formula-e-2027",
        name: "Miami E-Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/sanya-haitang-bay-aerial.webp",
    alt: "Aerial view of Haitang Bay in Sanya, Hainan, showing the coastal resort strip, lagoon and roads of the Sanya Street Circuit area.",
    author: "Charlie fong",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Haitang_Bay_in_Sanya.jpg",
    races: [
      { slug: "sanya-e-prix-2027-formula-e-2027", name: "Sanya E-Prix 2027" }
    ]
  },
  {
    src: "/images/race-cards/jeddah-yacht-club-corniche.webp",
    alt: "Jeddah Yacht Club and Marina on the Red Sea waterfront beside the Jeddah Corniche Circuit in Saudi Arabia.",
    author: "Kolaiel",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Jeddah_Yacht_Club_6.jpg",
    races: [
      {
        slug: "jeddah-e-prix-2027-race-1-formula-e-2027",
        name: "Jeddah E-Prix 2027 (Race 1)"
      },
      {
        slug: "jeddah-e-prix-2027-race-2-formula-e-2027",
        name: "Jeddah E-Prix 2027 (Race 2)"
      }
    ]
  },
  {
    src: "/images/race-cards/monaco-formula-e-harbour.webp",
    alt: "A Formula E car racing past packed harbour grandstands and yachts at Circuit de Monaco during the Monaco E-Prix.",
    author: "Jaguar MENA",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl: "https://www.flickr.com/photos/56721991@N06/34567859762/",
    sourceName: "Flickr",
    races: [
      {
        slug: "monaco-e-prix-2027-race-1-formula-e-2027",
        name: "Monaco E-Prix 2027 (Race 1)"
      },
      {
        slug: "monaco-e-prix-2027-race-2-formula-e-2027",
        name: "Monaco E-Prix 2027 (Race 2)"
      }
    ]
  },
  {
    src: "/images/race-cards/shanghai-international-circuit-aerial.webp",
    alt: "Overhead view of the Shanghai International Circuit in Jiading, Shanghai, showing the track layout, main straight and lotus-canopy grandstands.",
    author: "Planet Labs, Inc.",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Shanghai_International_Circuit,_April_7,_2018_SkySat.jpg",
    races: [
      {
        slug: "shanghai-e-prix-2027-race-1-formula-e-2027",
        name: "Shanghai E-Prix 2027 (Race 1)"
      },
      {
        slug: "shanghai-e-prix-2027-race-2-formula-e-2027",
        name: "Shanghai E-Prix 2027 (Race 2)"
      }
    ]
  },
  {
    src: "/images/race-cards/madring-ifema-madrid.webp",
    alt: "The IFEMA Madrid exhibition centre entrance in north-east Madrid, the complex that hosts the Madring circuit, under a clear blue sky.",
    author: "Siobhan Leachman",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:IFEMA_Madrid_Venue_for_the_XX_International_Botanical_Congress.jpg",
    races: [
      {
        slug: "spanish-grand-prix-2027-f1-2027",
        name: "Spanish Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/buriram-motogp.webp",
    alt: "A MotoGP rider celebrating at the Chang International Circuit",
    author: "Box Repsol",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Marc_M%C3%A1rquez_2019_Buriram_11.jpeg",
    races: [
      {
        slug: "grand-prix-of-thailand-2027-motogp-2027",
        name: "Grand Prix of Thailand 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/sao-paulo-street-circuit.webp",
    alt: "The São Paulo street circuit",
    author: "Boaventuravinicius",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Pista_f%C3%B3rmula_E_2023.jpg",
    races: [
      {
        slug: "sao-paulo-e-prix-2027-formula-e-2027",
        name: "São Paulo E-Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/lusail-motogp.webp",
    alt: "2015 MotoGP action at Lusail International Circuit",
    author: "Box Repsol",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Dani_Pedrosa_leads_the_pack_2015_Losail_2.jpeg",
    circuitImageUrl: "/images/race-cards/lusail-motogp.webp",
    races: [
      { slug: "qatar-grand-prix-2025", name: "Qatar Grand Prix 2025" },
      {
        slug: "qatar-grand-prix-2026-f1-2026",
        name: "Qatar Grand Prix 2026"
      },
      {
        slug: "qatar-grand-prix-2027-f1-2027",
        name: "Qatar Grand Prix 2027"
      },
      {
        slug: "grand-prix-of-qatar-2027-motogp-2027",
        name: "Grand Prix of Qatar 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/ims-infield-from-stands-2026.webp",
    alt: "The Indianapolis Motor Speedway infield road course and grandstands, seen from a spectator stand on a sunny May day.",
    author: "Michael Barera",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Indianapolis_Motor_Speedway_May_2026_8.jpg",
    races: [
      {
        slug: "111th-running-of-the-indianapolis-500-2027-indycar-2027",
        name: "111th Running of the Indianapolis 500 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/goiania-motogp.webp",
    alt: "MotoGP bikes on the circuit in Goiânia",
    author: "Boaventuravinicius",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Moto_GP_2026-_Goi%C3%A2nia.jpg",
    races: [
      {
        slug: "grand-prix-of-brazil-2027-motogp-2027",
        name: "Grand Prix of Brazil 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/buenos-aires-motorcycle.webp",
    alt: "A grand prix motorcycle at the Buenos Aires circuit",
    author: "Box Repsol",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Carlos_Checa_1995_Buenos_Aires.jpg",
    races: [
      {
        slug: "grand-prix-of-argentina-2027-motogp-2027",
        name: "Grand Prix of Argentina 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/cota-motogp.webp",
    alt: "MotoGP riders racing at Circuit of the Americas",
    author: "Box Repsol",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Marc_M%C3%A1rquez_leads_the_group_2019_Austin.jpeg",
    races: [
      {
        slug: "grand-prix-of-the-united-states-2027-motogp-2027",
        name: "Grand Prix of the United States 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/berlin-formula-e.webp",
    alt: "A Formula E car on the Berlin E-Prix circuit",
    author: "Steffen Prößdorf",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:2023-04-23_Motorsport,_ABB_FIA_Formula_E_World_Championship,_Berlin_E-Prix_2023_1DX_1445_by_Stepro.jpg",
    races: [
      {
        slug: "berlin-e-prix-2027-race-1-formula-e-2027",
        name: "Berlin E-Prix 2027 (Race 1)"
      },
      {
        slug: "berlin-e-prix-2027-race-2-formula-e-2027",
        name: "Berlin E-Prix 2027 (Race 2)"
      }
    ]
  },
  {
    src: "/images/race-cards/jerez-motogp.webp",
    alt: "MotoGP riders racing at the Jerez circuit",
    author: "Box Repsol",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Jorge_Lorenzo_leads_the_pack_2015_Jerez_2.jpeg",
    races: [
      {
        slug: "grand-prix-of-spain-2027-motogp-2027",
        name: "Grand Prix of Spain 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/le-mans-motogp.webp",
    alt: "A MotoGP rider on track at the Le Mans circuit",
    author: "Matthieu Pelletier",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Valentino_ROSSI_-_Movistar_Yamaha_MotoGP_-_MotoGP_2014_-_Le_Mans_(14216954461).jpg",
    races: [
      {
        slug: "grand-prix-of-france-2027-motogp-2027",
        name: "Grand Prix of France 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/formula-e-porsche.webp",
    anyVenue: true,
    alt: "A Formula E car on track",
    author: "Matt Buck",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:IMGP7259_(51542731449).jpg",
    races: [
      {
        slug: "london-e-prix-2027-race-1-formula-e-2027",
        name: "London E-Prix 2027 (Race 1)"
      },
      {
        slug: "london-e-prix-2027-race-2-formula-e-2027",
        name: "London E-Prix 2027 (Race 2)"
      }
    ]
  },
  {
    src: "/images/race-cards/mugello-motogp.webp",
    alt: "MotoGP riders on track at the Mugello circuit",
    author: "joevanni_99",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl: "https://commons.wikimedia.org/wiki/File:Mugello_Circuit.jpg",
    races: [
      {
        slug: "grand-prix-of-italy-2027-motogp-2027",
        name: "Grand Prix of Italy 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/catalunya-motogp.webp",
    alt: "A MotoGP rider on track at the Circuit de Barcelona-Catalunya",
    author: "Anyul Rivas",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Marc_M%C3%A1rquez_(28235169747).jpg",
    races: [
      {
        slug: "grand-prix-of-catalunya-2027-motogp-2027",
        name: "Grand Prix of Catalunya 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/zandvoort-circuit.webp",
    alt: "Aerial view of Circuit Zandvoort",
    author: "dronepicr",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Formula_one_Circuit_Park_in_the_dunes_of_Zandvoort_in_the_Netherlands_(47856564401).jpg",
    circuitImageUrl: "/images/race-cards/zandvoort-circuit.webp",
    races: [
      { slug: "dutch-grand-prix-2025", name: "Dutch Grand Prix 2025" },
      { slug: "dutch-grand-prix-2026-f1-2026", name: "Dutch Grand Prix 2026" },
      {
        slug: "zandvoort-e-prix-2027-race-1-formula-e-2027",
        name: "Zandvoort E-Prix 2027 (Race 1)"
      },
      {
        slug: "zandvoort-e-prix-2027-race-2-formula-e-2027",
        name: "Zandvoort E-Prix 2027 (Race 2)"
      }
    ]
  },
  {
    src: "/images/race-cards/portimao-circuit.webp",
    alt: "Aerial view of the Autódromo Internacional do Algarve",
    author: "Vitor Oliveira",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Aut%C3%B3dromo_Internacional_do_Algarve_-_Portim%C3%A3o_-_Portugal_%F0%9F%87%B5%F0%9F%87%B9_(53656876708).jpg",
    races: [
      {
        slug: "portuguese-grand-prix-2027-f1-2027",
        name: "Portuguese Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/jarama-circuit.webp",
    alt: "Aerial view of the Circuito del Jarama",
    author: "Carlos Teixidor Cadenas",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Circuito_de_Madrid_Jarama_-_RACE,_o_%22Circuito_del_Jarama%22._Comunidad_de_Madrid._Espa%C3%B1a,_Spain.jpg",
    races: [
      {
        slug: "madrid-e-prix-2027-race-1-formula-e-2027",
        name: "Madrid E-Prix 2027 (Race 1)"
      },
      {
        slug: "madrid-e-prix-2027-race-2-formula-e-2027",
        name: "Madrid E-Prix 2027 (Race 2)"
      }
    ]
  },
  {
    src: "/images/race-cards/assen-motogp.webp",
    alt: "MotoGP riders on track at the Assen circuit",
    author: "Jarno Loeff",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:2010_Dutch_TT_-_GT_Corner.jpg",
    races: [
      {
        slug: "grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027",
        name: "Grand Prix of the Netherlands 2027 (Dutch TT)"
      }
    ]
  },
  {
    src: "/images/race-cards/sachsenring-motogp.webp",
    alt: "A MotoGP bike on track at the Sachsenring",
    author: "Neuwieser",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:MotoGP_-_Sachsenring_2018_(42154521000).jpg",
    races: [
      {
        slug: "grand-prix-of-germany-2027-motogp-2027",
        name: "Grand Prix of Germany 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/brno-motogp.webp",
    alt: "MotoGP riders on track at the Brno circuit",
    author: "Box Repsol",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Stefan_Bradl_and_%C3%81lex_M%C3%A1rquez_2020_Brno.jpg",
    races: [
      {
        slug: "grand-prix-of-czechia-2027-motogp-2027",
        name: "Grand Prix of Czechia 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/tokyo-formula-e.webp",
    alt: "A Formula E car on track at the Tokyo E-Prix",
    author: "Morio",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Antonio_Felix_da_Costa_2024_Tokyo_FP2.jpg",
    races: [
      {
        slug: "tokyo-e-prix-2027-race-1-formula-e-2027",
        name: "Tokyo E-Prix 2027 (Race 1)"
      },
      {
        slug: "tokyo-e-prix-2027-race-2-formula-e-2027",
        name: "Tokyo E-Prix 2027 (Race 2)"
      }
    ]
  },
  {
    src: "/images/race-cards/silverstone-motogp.webp",
    alt: "A MotoGP rider on track at Silverstone",
    author: "Matt Billings",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Jorge_Lorenzo_Silverstone_Moto_Gp_2010.jpg",
    races: [
      {
        slug: "grand-prix-of-great-britain-2027-motogp-2027",
        name: "Grand Prix of Great Britain 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/red-bull-ring-motogp.webp",
    alt: "A MotoGP rider on track at the Red Bull Ring",
    author: "Lukas Raich",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:MotoGP_2026_Austria_Nr._33_Binder_(2).jpg",
    races: [
      {
        slug: "grand-prix-of-austria-2027-motogp-2027",
        name: "Grand Prix of Austria 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/misano-motogp.webp",
    alt: "MotoGP riders racing at the Misano circuit",
    author: "Box Repsol",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Valentino_Rossi_and_Marc_M%C3%A1rquez_leading_the_pack_2015_Misano.jpeg",
    races: [
      {
        slug: "grand-prix-of-san-marino-and-the-rimini-riviera-2027-motogp-2027",
        name: "Grand Prix of San Marino and the Rimini Riviera 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/motorland-motogp.webp",
    alt: "MotoGP riders racing at MotorLand Aragón",
    author: "Box Repsol",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Marc_M%C3%A1rquez,_Jack_Miller_and_Jorge_Mart%C3%ADn_2021_Arag%C3%B3n.jpg",
    races: [
      {
        slug: "grand-prix-of-aragon-2027-motogp-2027",
        name: "Grand Prix of Aragón 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/istanbul-park-formula-1.webp",
    alt: "A Formula 1 car on track at Istanbul Park",
    author: "Mark McArdle",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Fernando_Alonso_2009_Turkey.jpg",
    races: [
      {
        slug: "turkish-grand-prix-2027-f1-2027",
        name: "Turkish Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/portimao-motogp.webp",
    alt: "MotoGP riders racing at the Autódromo Internacional do Algarve",
    author: "Box Repsol",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:15_Portimao_GP_20_a_22_de_Noviembre_de_2020._Cto_de_Portimao,_Portugal_(50633340583).jpg",
    races: [
      {
        slug: "grand-prix-of-portugal-2027-motogp-2027",
        name: "Grand Prix of Portugal 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/mandalika-motogp.webp",
    alt: "Turn 10 at the Mandalika circuit, with the coast and hills beyond",
    author: "Box Repsol",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Turn_10_Mandalika_International_Circuit.jpg",
    races: [
      {
        slug: "grand-prix-of-indonesia-2027-motogp-2027",
        name: "Grand Prix of Indonesia 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/adelaide-street-circuit.webp",
    alt: "Aerial view of the Adelaide Street Circuit",
    author: "Avatar5991",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Adelaide_Street_Circuit.jpg",
    races: [
      {
        slug: "grand-prix-of-australia-2027-motogp-2027",
        name: "Grand Prix of Australia 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/yas-marina-formula-1-night.webp",
    alt: "Formula 1 cars racing at night at Yas Marina Circuit",
    author: "JiteshJagadish",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Yas_Marina_circuit_by_night.jpg",
    circuitImageUrl: "/images/race-cards/yas-marina-formula-1-night.webp",
    races: [
      { slug: "abu-dhabi-grand-prix-2025", name: "Abu Dhabi Grand Prix 2025" },
      {
        slug: "abu-dhabi-grand-prix-2026-f1-2026",
        name: "Abu Dhabi Grand Prix 2026"
      },
      {
        slug: "abu-dhabi-grand-prix-2027-f1-2027",
        name: "Abu Dhabi Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/monaco-harbour-grand-prix.webp",
    alt: "Monaco harbour and the circuit during the 2023 Monaco Grand Prix",
    author: "Gabriel Hutchinson Photography",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl: "https://commons.wikimedia.org/wiki/File:Monaco_F1_2023.jpg",
    circuitImageUrl: "/images/race-cards/monaco-harbour-grand-prix.webp",
    races: [
      { slug: "monaco-grand-prix-2025", name: "Monaco Grand Prix 2025" },
      {
        slug: "monaco-grand-prix-2026-f1-2026",
        name: "Monaco Grand Prix 2026"
      },
      {
        slug: "monaco-grand-prix-2027-f1-2027",
        name: "Monaco Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/albert-park-formula-1.webp",
    alt: "Albert Park's main straight and grandstands, seen from above the team garages",
    author: "AllAussieTraveller",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Albert_Park_circuit_main_straight,_pictured_from_above_teams%27_garages_in_2022.jpg",
    circuitImageUrl: "/images/race-cards/albert-park-formula-1.webp",
    races: [
      {
        slug: "australian-grand-prix-2025",
        name: "Australian Grand Prix 2025"
      },
      {
        slug: "australian-grand-prix-2026-f1-2026",
        name: "Australian Grand Prix 2026"
      },
      {
        slug: "australian-grand-prix-2027-f1-2027",
        name: "Australian Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/imola-formula-1.webp",
    alt: "An Alpine Formula 1 car on track at Imola, with Pirelli boards behind",
    author: "Jmmuguerza",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:2025_Emilia_Romagna_Grand_Prix_01.jpg",
    circuitImageUrl: "/images/race-cards/imola-formula-1.webp",
    races: [
      { slug: "imola-grand-prix-2025", name: "Emilia Romagna Grand Prix 2025" }
    ]
  },
  {
    src: "/images/race-cards/mexico-city-formula-1.webp",
    alt: "The main straight and pit building at the Autódromo Hermanos Rodríguez",
    author: "ProtoplasmaKid",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Main_straight_-_Mexican_Grand_Prix_16.JPG",
    circuitImageUrl: "/images/race-cards/mexico-city-formula-1.webp",
    races: [
      { slug: "mexico-grand-prix-2025", name: "Mexico City Grand Prix 2025" },
      {
        slug: "mexico-city-grand-prix-2026-f1-2026",
        name: "Mexico City Grand Prix 2026"
      },
      {
        slug: "mexico-city-grand-prix-2027-f1-2027",
        name: "Mexico City Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/interlagos-formula-1.webp",
    alt: "Formula 1 cars racing past a packed grandstand at Interlagos",
    author: "Governo do Estado de São Paulo",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:F%C3%B3rmula_1_Heineken_Grande_Pr%C3%AAmio_de_S%C3%A3o_Paulo_2022_(52497099897).jpg",
    circuitImageUrl: "/images/race-cards/interlagos-formula-1.webp",
    races: [
      { slug: "brazil-grand-prix-2025", name: "São Paulo Grand Prix 2025" },
      {
        slug: "brazilian-grand-prix-2026-f1-2026",
        name: "Brazilian Grand Prix 2026"
      },
      {
        slug: "brazilian-grand-prix-2027-f1-2027",
        name: "Brazilian Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/monza-formula-1.webp",
    alt: "An Alpine Formula 1 car on track at Monza",
    author: "Eustace Bagge",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Franco_Colapinto_2025_Italian_Grand_Prix_FP3.jpg",
    circuitImageUrl: "/images/race-cards/monza-formula-1.webp",
    races: [
      { slug: "monza-grand-prix-2025", name: "Italian Grand Prix 2025" },
      {
        slug: "italian-grand-prix-2026-f1-2026",
        name: "Italian Grand Prix 2026"
      },
      {
        slug: "italian-grand-prix-2027-f1-2027",
        name: "Italian Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/bahrain-formula-1.webp",
    alt: "Formula 1 cars on the opening lap at Bahrain International Circuit",
    author: "Habeed Hameed",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:First_lap_2014_Bahrain_Grand_Prix_(1).jpg",
    circuitImageUrl: "/images/race-cards/bahrain-formula-1.webp",
    races: [
      { slug: "bahrain-grand-prix-2025", name: "Bahrain Grand Prix 2025" },
      {
        slug: "bahrain-grand-prix-2026-f1-2026",
        name: "Bahrain Grand Prix 2026"
      },
      {
        slug: "bahrain-grand-prix-2027-f1-2027",
        name: "Bahrain Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/baku-formula-1.webp",
    alt: "Formula 1 cars on the start-finish straight in Baku, with city towers behind",
    author: "Press Service of the President of the Republic of Azerbaijan",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Formula_1_2026_Azerbaijan_Grand_Prix_3.jpg",
    circuitImageUrl: "/images/race-cards/baku-formula-1.webp",
    races: [
      {
        slug: "azerbaijan-grand-prix-2025",
        name: "Azerbaijan Grand Prix 2025"
      },
      {
        slug: "azerbaijan-grand-prix-2026-f1-2026",
        name: "Azerbaijan Grand Prix 2026"
      },
      {
        slug: "azerbaijan-grand-prix-2027-f1-2027",
        name: "Azerbaijan Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/barcelona-formula-1.webp",
    alt: "An Aston Martin Formula 1 car at the Circuit de Barcelona-Catalunya",
    author: "jtstewart",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:2024_Spanish_Grand_Prix_(53810013882).jpg",
    circuitImageUrl: "/images/race-cards/barcelona-formula-1.webp",
    races: [
      { slug: "spanish-grand-prix-2025", name: "Spanish Grand Prix 2025" },
      {
        slug: "barcelona-grand-prix-2026-f1-2026",
        name: "Barcelona Grand Prix 2026"
      }
    ]
  },
  {
    src: "/images/race-cards/spa-formula-1.webp",
    alt: "Eau Rouge and Raidillon climbing into the forest at Spa-Francorchamps",
    author: "FrDr",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Circuit_de_Spa-Francorchamps_03.jpg",
    circuitImageUrl: "/images/race-cards/spa-formula-1.webp",
    races: [
      { slug: "belgian-grand-prix-2025", name: "Belgian Grand Prix 2025" },
      {
        slug: "belgian-grand-prix-2026-f1-2026",
        name: "Belgian Grand Prix 2026"
      },
      {
        slug: "belgian-grand-prix-2027-f1-2027",
        name: "Belgian Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/montreal-formula-1.webp",
    alt: "Formula 1 cars on the opening lap at Circuit Gilles Villeneuve, past the grandstands",
    author: "Bassfish22",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Opening_lap_of_the_2025_Canadian_Grand_Prix_(cropped).jpg",
    circuitImageUrl: "/images/race-cards/montreal-formula-1.webp",
    races: [
      { slug: "canada-grand-prix-2025", name: "Canadian Grand Prix 2025" },
      {
        slug: "canadian-grand-prix-2026-f1-2026",
        name: "Canadian Grand Prix 2026"
      },
      {
        slug: "canadian-grand-prix-2027-f1-2027",
        name: "Canadian Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/cota-formula-1.webp",
    alt: "The main straight and grandstand at Circuit of the Americas",
    author: "Steve from Austin, TX, USA",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Circuit_of_the_Americas_-_Main_Straight.jpg",
    circuitImageUrl: "/images/race-cards/cota-formula-1.webp",
    races: [
      { slug: "austin-grand-prix-2025", name: "United States Grand Prix 2025" },
      {
        slug: "united-states-grand-prix-2026-f1-2026",
        name: "United States Grand Prix 2026"
      },
      {
        slug: "united-states-grand-prix-2027-f1-2027",
        name: "United States Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/hungaroring-formula-1.webp",
    alt: "Fans on the main straight at the Hungaroring",
    author: "Michał Obrochta",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Hungarian_Formula_1_GP_-_main_straight.jpg",
    circuitImageUrl: "/images/race-cards/hungaroring-formula-1.webp",
    races: [
      { slug: "hungarian-grand-prix-2025", name: "Hungarian Grand Prix 2025" },
      {
        slug: "hungarian-grand-prix-2026-f1-2026",
        name: "Hungarian Grand Prix 2026"
      },
      {
        slug: "hungarian-grand-prix-2027-f1-2027",
        name: "Hungarian Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/las-vegas-formula-1.webp",
    alt: "A Red Bull Formula 1 car at night on the Las Vegas Strip Circuit",
    author: "DHSgov",
    licence: "public domain",
    licenceUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Las_Vegas_Grand_Prix_(54941205212).jpg",
    circuitImageUrl: "/images/race-cards/las-vegas-formula-1.webp",
    races: [
      { slug: "las-vegas-grand-prix-2025", name: "Las Vegas Grand Prix 2025" },
      {
        slug: "las-vegas-grand-prix-2026-f1-2026",
        name: "Las Vegas Grand Prix 2026"
      },
      {
        slug: "las-vegas-grand-prix-2027-f1-2027",
        name: "Las Vegas Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/marina-bay-formula-1.webp",
    alt: "Marina Bay Street Circuit grandstands with the Singapore skyline behind",
    author: "Choo Yut Shing",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Singapore_Grand_Prix_F1_Race_(53185165012).jpg",
    circuitImageUrl: "/images/race-cards/marina-bay-formula-1.webp",
    races: [
      { slug: "singapore-grand-prix-2025", name: "Singapore Grand Prix 2025" },
      {
        slug: "singapore-grand-prix-2026-f1-2026",
        name: "Singapore Grand Prix 2026"
      },
      {
        slug: "singapore-grand-prix-2027-f1-2027",
        name: "Singapore Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/miami-formula-1.webp",
    alt: "The start-finish straight and grandstands at Miami International Autodrome",
    author: "Bassfish22",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Start-Finish_Straight_at_the_2024_Miami_Grand_Prix.jpg",
    circuitImageUrl: "/images/race-cards/miami-formula-1.webp",
    races: [
      { slug: "miami-grand-prix-2025", name: "Miami Grand Prix 2025" },
      { slug: "miami-grand-prix-2026-f1-2026", name: "Miami Grand Prix 2026" },
      { slug: "miami-grand-prix-2027-f1-2027", name: "Miami Grand Prix 2027" }
    ]
  },
  {
    src: "/images/race-cards/red-bull-ring-formula-1.webp",
    alt: "A Red Bull Formula 1 car on track at the Red Bull Ring",
    author: "Lukas Raich",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:FIA_F1_Austria_2025_Nr._1_Verstappen.jpg",
    circuitImageUrl: "/images/race-cards/red-bull-ring-formula-1.webp",
    races: [
      { slug: "austrian-grand-prix-2025", name: "Austrian Grand Prix 2025" },
      {
        slug: "austrian-grand-prix-2026-f1-2026",
        name: "Austrian Grand Prix 2026"
      },
      {
        slug: "austrian-grand-prix-2027-f1-2027",
        name: "Austrian Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/shanghai-formula-1.webp",
    alt: "Two Sauber Formula 1 cars on the grid at Shanghai International Circuit",
    author: "Liauzh",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Bottas_%26_Zhou_on_the_grid_-_Sprint_race,_Chinese_GP_2024.jpg",
    circuitImageUrl: "/images/race-cards/shanghai-formula-1.webp",
    races: [
      { slug: "chinese-grand-prix-2025", name: "Chinese Grand Prix 2025" },
      {
        slug: "chinese-grand-prix-2026-f1-2026",
        name: "Chinese Grand Prix 2026"
      },
      {
        slug: "chinese-grand-prix-2027-f1-2027",
        name: "Chinese Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/silverstone-formula-1.webp",
    alt: "Drivers wave to fans from the parade truck at Silverstone",
    author: "Jen Ross",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:2024_British_Grand_Prix,_drivers_parade_(1).jpg",
    circuitImageUrl: "/images/race-cards/silverstone-formula-1.webp",
    races: [
      { slug: "british-grand-prix-2025", name: "British Grand Prix 2025" },
      {
        slug: "british-grand-prix-2026-f1-2026",
        name: "British Grand Prix 2026"
      },
      {
        slug: "british-grand-prix-2027-f1-2027",
        name: "British Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/suzuka-formula-1.webp",
    alt: "Formula 1 cars on the opening lap at Suzuka",
    author: "Morio",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:2012_Japanese_GP_opening_lap.jpg",
    circuitImageUrl: "/images/race-cards/suzuka-formula-1.webp",
    races: [
      { slug: "japan-grand-prix-2025", name: "Japanese Grand Prix 2025" },
      {
        slug: "japanese-grand-prix-2026-f1-2026",
        name: "Japanese Grand Prix 2026"
      },
      {
        slug: "japanese-grand-prix-2027-f1-2027",
        name: "Japanese Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/jeddah-formula-1.webp",
    alt: "The floodlit Jeddah Corniche Circuit at night, curving past a Ferris wheel on the Red Sea waterfront",
    author: "Irfan Rahat",
    licence: "Pexels License",
    licenceUrl: "https://www.pexels.com/license/",
    commonsUrl: "https://www.pexels.com/photo/12692700/",
    sourceName: "Pexels",
    circuitImageUrl: "/images/race-cards/jeddah-formula-1.webp",
    races: [
      {
        slug: "saudi-arabian-grand-prix-2025",
        name: "Saudi Arabian Grand Prix 2025"
      },
      {
        slug: "saudi-arabian-grand-prix-2026-f1-2026",
        name: "Saudi Arabian Grand Prix 2026"
      },
      {
        slug: "saudi-arabian-grand-prix-2027-f1-2027",
        name: "Saudi Arabian Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/chang-circuit-track-view-2018.webp",
    alt: "A MotoGP rider passes below a grandstand roof on the main straight at Chang International Circuit, with the infield and run-off areas beyond.",
    author: "Box Repsol",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl: "https://www.flickr.com/photos/box_repsol/38505982610/",
    sourceName: "Flickr",
    races: [
      {
        slug: "grand-prix-of-thailand-2026-motogp-2026",
        name: "Grand Prix of Thailand 2026"
      }
    ]
  },
  {
    src: "/images/race-cards/lusail-sunset-floodlights-2021.webp",
    alt: "A MotoGP rider leans through a corner at sunset, with the low sun and rows of floodlight towers silhouetted along the horizon.",
    author: "Box Repsol",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl: "https://www.flickr.com/photos/box_repsol/51008967553/",
    sourceName: "Flickr",
    races: [
      {
        slug: "grand-prix-of-qatar-2026-motogp-2026",
        name: "Grand Prix of Qatar 2026"
      }
    ]
  },
  {
    src: "/images/race-cards/bahrain-wec-start-2022.webp",
    alt: "A tightly packed field of prototype and GT cars rounds the first corner at the start of the 8 Hours of Bahrain, with headlights on in the haze.",
    author: "United Autosports",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:2022_8_Hours_of_Bahrain_-_The_start_of_the_race.jpg",
    races: [
      {
        slug: "bapco-energies-8-hours-of-bahrain-2026-wec-2026",
        name: "Bapco Energies 8 Hours of Bahrain 2026"
      }
    ]
  },
  {
    src: "/images/race-cards/bahrain-wec-race-2022.webp",
    alt: "A group of Le Mans Prototype cars heads down the Sakhir straight in the opening laps of the 8 Hours of Bahrain.",
    author: "United Autosports",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:2022_8_Hours_of_Bahrain_-_The_race.jpg",
    races: [
      {
        slug: "bapco-energies-8-hours-of-bahrain-2027-wec-2027",
        name: "Bapco Energies 8 Hours of Bahrain 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/spa-wec-hypercar-start-2024.webp",
    alt: "A pack of WEC Hypercars in red, yellow, blue and white spreads across the Spa-Francorchamps track at the start of the 6 Hours race, with red-and-yellow kerbs in the foreground.",
    author: "MarcelX42",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:2024_6_Hours_of_Spa-Francorchamps_(DSC08756).jpg",
    hero: {
      width: 1600,
      height: 900,
      large: {
        src: "/images/race-cards/spa-wec-hypercar-start-2024-hero-1800.webp",
        width: 1800,
        height: 1012
      },
      mobile: {
        src: "/images/race-cards/spa-wec-hypercar-start-2024-mobile.webp",
        width: 960,
        height: 1200
      },
      caption:
        "The Hypercar field at the start of the 6 Hours of Spa-Francorchamps (2024)."
    },
    races: [
      {
        slug: "totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027",
        name: "6 Hours of Spa-Francorchamps 2027"
      }
    ]
  }
]
