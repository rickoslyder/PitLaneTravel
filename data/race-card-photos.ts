/**
 * Race-card photographs hosted on this site.
 * Each credit is the photographer, the licence, and the file page.
 */

import type { PhotoSeriesScope } from "@/lib/photo-series-scope"
import { RACE_HERO_MAPS, type RaceHeroMap } from "@/data/race-hero-maps"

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
  /** The championships this photograph may be shown for. */
  seriesScope: PhotoSeriesScope
  /** The photo site, when the file page is not on Wikimedia Commons. */
  sourceName?: string
  /** Shows a series' car at no particular venue, so circuit pages skip it. */
  anyVenue?: boolean
  /** Shows racing rather than the venue, so circuit pages skip it. */
  raceAction?: boolean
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
    seriesScope: ["motogp"],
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
    raceAction: true,
    alt: "MotoGP riders on track at Circuit Ricardo Tormo",
    author: "Box Repsol",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Pol_Espargar%C3%B3,_Fabio_Di_Giannantonio,_Takaaki_Nakagami_and_Darryn_Binder_2022_Valencia.jpg",
    seriesScope: ["motogp"],
    races: [
      {
        slug: "grand-prix-of-valencia-2026-motogp-2026",
        name: "Grand Prix of Valencia 2026"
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
    seriesScope: ["f1"],
    races: [
      { slug: "austin-e-prix-2027-formula-e-2027", name: "Austin E-Prix 2027" }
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
    seriesScope: "agnostic",
    races: [
      { slug: "miami-e-prix-2027-formula-e-2027", name: "Miami E-Prix 2027" }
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
    seriesScope: ["motogp"],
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
    seriesScope: ["formula-e"],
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
    seriesScope: ["motogp"],
    circuitImageUrl: "/images/race-cards/lusail-motogp.webp",
    races: [
      { slug: "qatar-grand-prix-2025", name: "Qatar Grand Prix 2025" },
      { slug: "qatar-grand-prix-2026-f1-2026", name: "Qatar Grand Prix 2026" }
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
    seriesScope: ["indycar"],
    races: [
      {
        slug: "111th-running-of-the-indianapolis-500-2027-indycar-2027",
        name: "111th Running of the Indianapolis 500 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/goiania-motogp.webp",
    alt: "The grandstand and a corner of the Goiânia circuit, seen from a covered stand, with a few motorcycles on the track in the distance",
    author: "Boaventuravinicius",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Moto_GP_2026-_Goi%C3%A2nia.jpg",
    seriesScope: ["motogp"],
    races: [
      {
        slug: "grand-prix-of-brazil-2027-motogp-2027",
        name: "Grand Prix of Brazil 2027"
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
    seriesScope: "agnostic",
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
    seriesScope: "agnostic",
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
    seriesScope: "agnostic",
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
    src: "/images/race-cards/mandalika-motogp.webp",
    alt: "Turn 10 at the Mandalika circuit, with the coast and hills beyond",
    author: "Box Repsol",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Turn_10_Mandalika_International_Circuit.jpg",
    seriesScope: "agnostic",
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
    seriesScope: ["motogp"],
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
    seriesScope: ["f1"],
    circuitImageUrl: "/images/race-cards/yas-marina-formula-1-night.webp",
    races: [
      { slug: "abu-dhabi-grand-prix-2025", name: "Abu Dhabi Grand Prix 2025" },
      {
        slug: "abu-dhabi-grand-prix-2026-f1-2026",
        name: "Abu Dhabi Grand Prix 2026"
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
    seriesScope: ["f1"],
    circuitImageUrl: "/images/race-cards/monaco-harbour-grand-prix.webp",
    races: [
      { slug: "monaco-grand-prix-2025", name: "Monaco Grand Prix 2025" },
      {
        slug: "monaco-grand-prix-2026-f1-2026",
        name: "Monaco Grand Prix 2026"
      },
      { slug: "monaco-grand-prix-2027-f1-2027", name: "Monaco Grand Prix 2027" }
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
    seriesScope: ["f1"],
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
    seriesScope: ["f1"],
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
    seriesScope: ["f1"],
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
    seriesScope: ["f1"],
    circuitImageUrl: "/images/race-cards/interlagos-formula-1.webp",
    races: [
      { slug: "brazil-grand-prix-2025", name: "São Paulo Grand Prix 2025" },
      {
        slug: "brazilian-grand-prix-2026-f1-2026",
        name: "Brazilian Grand Prix 2026"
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
    seriesScope: ["f1"],
    circuitImageUrl: "/images/race-cards/monza-formula-1.webp",
    races: [
      { slug: "monza-grand-prix-2025", name: "Italian Grand Prix 2025" },
      {
        slug: "italian-grand-prix-2026-f1-2026",
        name: "Italian Grand Prix 2026"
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
    seriesScope: ["f1"],
    circuitImageUrl: "/images/race-cards/bahrain-formula-1.webp",
    races: [
      { slug: "bahrain-grand-prix-2025", name: "Bahrain Grand Prix 2025" },
      {
        slug: "bahrain-grand-prix-2026-f1-2026",
        name: "Bahrain Grand Prix 2026"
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
    seriesScope: ["f1"],
    circuitImageUrl: "/images/race-cards/baku-formula-1.webp",
    races: [
      {
        slug: "azerbaijan-grand-prix-2025",
        name: "Azerbaijan Grand Prix 2025"
      },
      {
        slug: "azerbaijan-grand-prix-2026-f1-2026",
        name: "Azerbaijan Grand Prix 2026"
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
    seriesScope: ["f1"],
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
    seriesScope: "agnostic",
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
    seriesScope: ["f1"],
    circuitImageUrl: "/images/race-cards/montreal-formula-1.webp",
    races: [
      { slug: "canada-grand-prix-2025", name: "Canadian Grand Prix 2025" },
      {
        slug: "canadian-grand-prix-2026-f1-2026",
        name: "Canadian Grand Prix 2026"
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
    seriesScope: "agnostic",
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
    seriesScope: ["f1"],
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
    seriesScope: ["f1"],
    circuitImageUrl: "/images/race-cards/las-vegas-formula-1.webp",
    races: [
      { slug: "las-vegas-grand-prix-2025", name: "Las Vegas Grand Prix 2025" },
      {
        slug: "las-vegas-grand-prix-2026-f1-2026",
        name: "Las Vegas Grand Prix 2026"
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
    seriesScope: ["f1"],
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
    seriesScope: ["f1"],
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
    seriesScope: ["f1"],
    circuitImageUrl: "/images/race-cards/red-bull-ring-formula-1.webp",
    races: [
      { slug: "austrian-grand-prix-2025", name: "Austrian Grand Prix 2025" },
      {
        slug: "austrian-grand-prix-2026-f1-2026",
        name: "Austrian Grand Prix 2026"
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
    seriesScope: ["f1"],
    circuitImageUrl: "/images/race-cards/shanghai-formula-1.webp",
    races: [
      { slug: "chinese-grand-prix-2025", name: "Chinese Grand Prix 2025" },
      {
        slug: "chinese-grand-prix-2026-f1-2026",
        name: "Chinese Grand Prix 2026"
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
    seriesScope: ["f1"],
    circuitImageUrl: "/images/race-cards/silverstone-formula-1.webp",
    races: [
      { slug: "british-grand-prix-2025", name: "British Grand Prix 2025" },
      {
        slug: "british-grand-prix-2026-f1-2026",
        name: "British Grand Prix 2026"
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
    seriesScope: ["f1"],
    circuitImageUrl: "/images/race-cards/suzuka-formula-1.webp",
    races: [
      { slug: "japan-grand-prix-2025", name: "Japanese Grand Prix 2025" },
      {
        slug: "japanese-grand-prix-2026-f1-2026",
        name: "Japanese Grand Prix 2026"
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
    seriesScope: ["f1"],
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
    seriesScope: ["motogp"],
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
    seriesScope: ["motogp"],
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
    seriesScope: ["wec"],
    races: [
      {
        slug: "bapco-energies-8-hours-of-bahrain-2026-wec-2026",
        name: "Bapco Energies 8 Hours of Bahrain 2026"
      }
    ]
  },
  {
    src: "/images/race-cards/st-petersburg-street-circuit-waterfront-2012-hero-1800.webp",
    alt: "Aerial of the St. Petersburg street circuit: barriers lining the downtown streets, Al Lang Stadium and the marina on Tampa Bay behind (2012).",
    author: "John O'Neill",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:2012_Honda_Grand_Prix_of_St._Petersburg_Progress_Energy_Corners.jpg",
    seriesScope: ["indycar"],
    races: [
      {
        slug: "grand-prix-of-st-petersburg-2027-indycar-2027",
        name: "Firestone Grand Prix of St. Petersburg"
      }
    ]
  },
  {
    src: "/images/race-cards/phoenix-raceway-oval-from-hill-2017-hero-1800.webp",
    alt: "Phoenix Raceway oval seen from a hillside, with the infield and desert mountains behind (2017, before the 2018 start/finish rebuild).",
    author: "NWSPhoenix",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl: "https://commons.wikimedia.org/wiki/File:PIR_A.jpg",
    seriesScope: ["indycar", "nascar"],
    races: [
      {
        slug: "indycar-at-phoenix-2027-indycar-2027",
        name: "Würth 250 at Phoenix Raceway"
      }
    ]
  },
  {
    src: "/images/race-cards/barber-motorsports-park-aerial-2017-hero-1800.webp",
    alt: "Aerial of Barber Motorsports Park: museum building, car park and road course in forest (2017).",
    author: "BarberVintageMotorsportsMuseum",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Barber_Motorsports_Park,_Birmingham,_Alabama.jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "indy-grand-prix-at-barber-2027-indycar-2027",
        name: "Children's of Alabama Indy Grand Prix"
      }
    ]
  },
  {
    src: "/images/circuits/autodromo-enzo-e-dino-ferrari/photo-hero-1800.webp",
    alt: "Imola pit lane, pit building and grandstand beside the main straight (6 Hours of Imola 2026).",
    author: "Marcin Pultyn",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl: "https://commons.wikimedia.org/wiki/File:Imola_6h_2026.jpg",
    seriesScope: ["wec"],
    races: [
      { slug: "6-hours-of-imola-2027-wec-2027", name: "6 Hours of Imola 2027" }
    ]
  },
  {
    src: "/images/race-cards/long-beach-seaside-way-overpass-2011.webp",
    alt: "Seaside Way at the Long Beach street circuit under the Shoreline Drive overpass: painted red/white kerbs, blue run-off and barrier, public traffic (2011, no race furniture).",
    author: "formulanone from Huntsville, United States",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:LongBeachCircuit-NearEndOfSeaside_(33976607063).jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "grand-prix-of-long-beach-2027-indycar-2027",
        name: "Acura Grand Prix of Long Beach"
      }
    ]
  },
  {
    src: "/images/circuits/silverstone-circuit/photo-hero-1800.webp",
    alt: "The Silverstone Wing pit and paddock building seen across the infield under a blue sky.",
    author: "Supermac1961",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:The_Silverstone_%27Wing%27_as_seen_from_the_Porsche_Experience_Centre_-_Flickr_-_Supermac1961.jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "6-hours-of-silverstone-2027-wec-2027",
        name: "6 Hours of Silverstone 2027"
      }
    ]
  },
  {
    src: "/images/circuits/kansas-speedway/kansas-speedway-aerial-2021-hero-1800.webp",
    alt: "Aerial of Kansas Speedway: tri-oval, infield and grandstands (2021).",
    author: "Lectrician2",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Kansas_Speedway_Aerial.jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "indycar-at-kansas-speedway-2027-indycar-2027",
        name: "IndyCar at Kansas Speedway 2027"
      }
    ]
  },
  {
    src: "/images/circuits/indianapolis-motor-speedway-road-course/photo-hero-1800.webp",
    alt: "Aerial of Indianapolis Motor Speedway looking north, with the road course in the infield and grandstands along the main straight.",
    author: "tpsdave",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Indianapolis-motor-speedway-1848561.jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "sonsio-grand-prix-2027-indycar-2027",
        name: "Sonsio Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/circuit-de-la-sarthe-ford-chicanes.webp",
    alt: 'Ford Chicane and pit entry of the Circuit de la Sarthe with "LE MANS" painted on the asphalt, a few cars small in the distance and marshals beside the track (2009 qualifying).',
    author: "Mike Roberts from London, United Kingdom",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Circuit_de_la_Sarthe_Ford_Chicanes.jpg",
    seriesScope: ["wec"],
    races: [
      {
        slug: "24-hours-of-le-mans-2027-wec-2027",
        name: "24 Hours of Le Mans 2027"
      }
    ]
  },
  {
    src: "/images/circuits/world-wide-technology-raceway-gateway/gateway-spotter-tower-2014-hero-1800.webp",
    alt: "Spotter tower and grandstand beside the oval at World Wide Technology Raceway (2014).",
    author: "Stl66dmk",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Gateway_MSP_Circle_Track_Tower.jpg",
    seriesScope: ["nascar"],
    races: [
      {
        slug: "indy-at-world-wide-technology-raceway-2027-indycar-2027",
        name: "IndyCar at World Wide Technology Raceway 2027"
      }
    ]
  },
  {
    src: "/images/circuits/road-america/indycar-overview-1800.webp",
    alt: "Road America frontstretch and pit lane seen from the bridge under a blue sky (2007).",
    author: "Royal Broil",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:10.27.07_Road_America_-_frontstretch,_pit_lane.jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "grand-prix-at-road-america-2027-indycar-2027",
        name: "XPEL Grand Prix at Road America"
      }
    ]
  },
  {
    src: "/images/race-cards/mid-ohio-tower-and-course-2012-1800.webp",
    alt: "Timing tower and main straight at Mid-Ohio Sports Car Course (2012 IndyCar weekend).",
    author: "redlegsfan21",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Mid-Ohio_Sports_Car_Course_(16168219601).jpg",
    seriesScope: ["indycar"],
    races: [
      {
        slug: "indy-at-mid-ohio-2027-indycar-2027",
        name: "The Honda Indy 200 at Mid-Ohio"
      }
    ]
  },
  {
    src: "/images/circuits/autodromo-jose-carlos-pace/photo-hero-1800.webp",
    alt: "Aerial of Autodromo Jose Carlos Pace (Interlagos) around the Senna S.",
    author: "ProtoplasmaKid",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_del_Aut%C3%B3dromo_Jos%C3%A9_Carlos_Pace_02.jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "rolex-6-hours-of-sao-paulo-2027-wec-2027",
        name: "Rolex 6 Hours of São Paulo 2027"
      },
      {
        slug: "brazilian-grand-prix-2027-f1-2027",
        name: "Brazilian Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/circuits/circuit-de-barcelona-catalunya/indycar-overview-1800.webp",
    alt: "Aerial of the first corners at Circuit de Barcelona-Catalunya with the hills beyond (2023).",
    author: "Wilnel José Verdú Guerrero",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Curvas_1-6_de_Circuit_de_Barcelona-Catalunya_Montmel%C3%B3_(2023).jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "grand-prix-of-barcelona-2027-indycar-2027",
        name: "INDYCAR Grand Prix of Barcelona"
      }
    ]
  },
  {
    src: "/images/race-cards/milwaukee-mile-stands-and-track-2024-hero-1800.webp",
    alt: "Empty grandstand seats and the track at the Milwaukee Mile during race weekend (2024).",
    author: "Michael Barera",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:2024_Hy-Vee_Milwaukee_Mile_250s_079_(Milwaukee_Mile).jpg",
    seriesScope: ["indycar"],
    races: [
      {
        slug: "milwaukee-mile-race-1-2027-indycar-2027",
        name: "Snap-on INDYCAR Weekend at the Milwaukee Mile, Race 1"
      },
      {
        slug: "milwaukee-mile-race-2-2027-indycar-2027",
        name: "Snap-on INDYCAR Weekend at the Milwaukee Mile, Race 2"
      }
    ]
  },
  {
    src: "/images/race-cards/laguna-seca-corkscrew-from-above-2014-hero-1800.webp",
    alt: "The Corkscrew at WeatherTech Raceway Laguna Seca seen from above, with golden hills beyond (2014).",
    author: "菅野崇",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Laguna_Seca%27s_Corkscrew_-_2014_(2).jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "grand-prix-of-monterey-2027-indycar-2027",
        name: "INDYCAR Grand Prix of Monterey"
      }
    ]
  },
  {
    src: "/images/circuits/circuit-of-the-americas/photo-overview-1200.webp",
    alt: "Circuit of The Americas observation tower and main grandstand seen from the track, a few cars small in the distance (2020 Lone Star Le Mans weekend).",
    author: "United Autosports",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:2019%E2%80%9320_FIA_World_Endurance_Championship_-_2020_Lone_Star_Le_Mans_-_Circuit_of_the_Americas.jpg",
    seriesScope: ["wec"],
    races: [
      {
        slug: "lone-star-le-mans-2027-wec-2027",
        name: "Lone Star Le Mans 2027"
      }
    ]
  },
  {
    src: "/images/circuits/fuji-speedway/photo-hero-1800.webp",
    alt: "Snow-capped Mount Fuji behind the main grandstand and pit lane at Fuji Speedway.",
    author: "MATSUOKA Kohei",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Fuji_Speedway_with_Mount_Fuji.jpg",
    seriesScope: ["wec"],
    races: [
      { slug: "6-hours-of-fuji-2027-wec-2027", name: "6 Hours of Fuji 2027" }
    ]
  },
  {
    src: "/images/circuits/mobility-resort-motegi/photo-hero-1800.webp",
    alt: "Empty orange grandstand seats across the banked oval at Mobility Resort Motegi, pit building and wooded hills beyond.",
    author: "Abasaa",
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:Super_Speedway_(Twin_Ring_Motegi)_01.JPG",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Super_Speedway_(Twin_Ring_Motegi)_01.JPG",
    seriesScope: ["motogp"],
    races: [
      {
        slug: "grand-prix-of-japan-2027-motogp-2027",
        name: "Grand Prix of Japan 2027"
      }
    ]
  },
  {
    src: "/images/circuits/petronas-sepang-international-circuit/photo-hero-1800.webp",
    alt: "Sepang main grandstand with its tent canopy and the circuit's tower, empty track in front.",
    author: "Postmortem",
    licence: "Public domain",
    licenceUrl: "https://commons.wikimedia.org/wiki/File:Sepang_tribune.jpg",
    commonsUrl: "https://commons.wikimedia.org/wiki/File:Sepang_tribune.jpg",
    seriesScope: ["motogp"],
    races: [
      {
        slug: "grand-prix-of-malaysia-2027-motogp-2027",
        name: "Grand Prix of Malaysia 2027"
      }
    ]
  },
  {
    src: "/images/circuits/circuit-de-monaco/photo-overview-1200.webp",
    alt: "Fairmont Hairpin on the Circuit de Monaco.",
    author: "Alexander Migl",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Fairmont_Hairpin_Monaco_IMG_1012.jpg",
    seriesScope: "agnostic",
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
    src: "/images/circuits/brands-hatch/photo-hero-1800.webp",
    alt: "Sheene Curve at Brands Hatch from the grandstand, the track sweeping between grass banks and trees, a couple of cars tiny in the distance (2018).",
    author: "Matt Buck",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Brands_Hatch_Sheene_Curve_2018_(45518207712).jpg",
    seriesScope: ["formula-e"],
    races: [
      {
        slug: "london-e-prix-2027-race-1-formula-e-2027",
        name: "London E-Prix 2027 (Race 1)"
      }
    ]
  },
  {
    src: "/images/race-cards/brands-hatch-indy-circuit-aerial-2024.webp",
    alt: "Aerial of the Brands Hatch Indy circuit and paddock, with Kent woodland beyond (2024).",
    author: "TCExplorer",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Brands_Hatch_Indy_circuit_from_above_-_geograph.org.uk_-_7773314.jpg",
    seriesScope: ["formula-e"],
    races: [
      {
        slug: "london-e-prix-2027-race-2-formula-e-2027",
        name: "London E-Prix 2027 (Race 2)"
      }
    ]
  },
  {
    src: "/images/circuits/shanghai-international-circuit/photo-hero-1800.webp",
    alt: 'Aerial of the Shanghai International Circuit with the lotus-canopy grandstands and the "Shanghai" shape of the track (2018).',
    author: "Ericbenjaming",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl: "https://commons.wikimedia.org/wiki/File:RTT_2018.jpg",
    seriesScope: "agnostic",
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
    src: "/images/circuits/autodromo-hermanos-rodriguez/photo-hero-1800.webp",
    alt: "Aerial of the Autodromo Hermanos Rodriguez with the Foro Sol stadium section and its canopy.",
    author: "ProtoplasmaKid",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_del_Aut%C3%B3dromo_Hermanos_Rodr%C3%ADguez_01.jpg",
    seriesScope: ["f1"],
    races: [
      {
        slug: "mexico-city-e-prix-2027-formula-e-2027",
        name: "Mexico City E-Prix 2027"
      }
    ]
  },
  {
    src: "/images/circuits/bahrain-international-circuit/photo-hero-1800.webp",
    alt: 'Bahrain International Circuit back straight: track, grandstands and the "Bahrain Grand Prix" gantry, a few cars tiny in the distance.',
    author: "Derek Morrison",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Bahrain_International_Circuit_back_straight.jpg",
    seriesScope: ["f1"],
    races: [
      {
        slug: "bahrain-grand-prix-2027-f1-2027",
        name: "Bahrain Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/losail-floodlit-main-straight-2010.webp",
    alt: "Floodlit Losail main straight at night, catch fencing in the foreground, two bikes small in the distance (2010).",
    author: "daly3d abd from Qatar, Doha",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl: "https://commons.wikimedia.org/wiki/File:Qatar_MotoGP_2010.jpg",
    seriesScope: ["motogp"],
    races: [
      {
        slug: "grand-prix-of-qatar-2027-motogp-2027",
        name: "Grand Prix of Qatar 2027"
      }
    ]
  },
  {
    src: "/images/circuits/suzuka-international-racing-course/photo-hero-1800.webp",
    alt: "Suzuka main straight and grandstands from the pit wall.",
    author: "Wata0929",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Suzukacircuit_main-straight.jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "japanese-grand-prix-2027-f1-2027",
        name: "Japanese Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/buenos-aires-galvez-aerial-2026.webp",
    alt: "Aerial of the Autódromo Oscar y Juan Gálvez, Buenos Aires, during its 2026 renovation: full lap layout, lake beside the back straight.",
    author: "GCBA",
    licence: "CC BY 2.5 ar",
    licenceUrl: "https://creativecommons.org/licenses/by/2.5/ar",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Aut%C3%B3dromo_G%C3%A1lvez_vista_a%C3%A9rea.jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "grand-prix-of-argentina-2027-motogp-2027",
        name: "Grand Prix of Argentina 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/shanghai-international-circuit-skysat-2018.webp",
    alt: "Satellite aerial of the Shanghai International Circuit (SkySat, April 7, 2018).",
    author: "Planet Labs, Inc.",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Shanghai_International_Circuit,_April_7,_2018_SkySat.jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "chinese-grand-prix-2027-f1-2027",
        name: "Chinese Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/circuit-of-the-americas-skysat-2018.webp",
    alt: "Satellite aerial of Circuit of The Americas (SkySat, April 22, 2018).",
    author: "Planet Labs, Inc.",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Circuit_of_the_Americas,_April_22,_2018_SkySat.jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "grand-prix-of-the-united-states-2027-motogp-2027",
        name: "Grand Prix of the United States 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/berlin-tempelhof-apron-terminal-2015.webp",
    alt: "Berlin Tempelhof airfield circuit on the old apron in front of the terminal building, marshals trackside and one car small in the distance (2015).",
    author: "Queryzo",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Formel_E_in_Berlin_1.JPG",
    seriesScope: ["formula-e"],
    races: [
      {
        slug: "berlin-e-prix-2027-race-1-formula-e-2027",
        name: "Berlin E-Prix 2027 (Race 1)"
      }
    ]
  },
  {
    src: "/images/circuits/circuito-de-jerez-angel-nieto/photo-hero-1800.webp",
    alt: "Jerez main straight, grandstand and control tower under a cloudy sky.",
    author: "El Pantera",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Circuito_Jerez_-_20170528_140446.jpg",
    seriesScope: ["motogp"],
    races: [
      {
        slug: "grand-prix-of-spain-2027-motogp-2027",
        name: "Grand Prix of Spain 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/berlin-tempelhof-turn-10-2015.webp",
    alt: "Turn 10 of the Berlin Tempelhof circuit: track, barrier and the terminal behind, marshals and a car further down the track (2015).",
    author: "Queryzo",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Formel_E_in_Berlin_2.JPG",
    seriesScope: ["formula-e"],
    races: [
      {
        slug: "berlin-e-prix-2027-race-2-formula-e-2027",
        name: "Berlin E-Prix 2027 (Race 2)"
      }
    ]
  },
  {
    src: "/images/circuits/circuit-de-spa-francorchamps/photo-hero-1800.webp",
    alt: "Eau Rouge and Raidillon at Spa-Francorchamps with the pit lane and paddock beside the track (2022).",
    author: "United Autosports",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:2022_4_Hours_of_Spa-Francorchamps_-_Circuit.jpg",
    seriesScope: ["wec"],
    races: [
      {
        slug: "totalenergies-6-hours-of-spa-francorchamps-2027-wec-2027",
        name: "6 Hours of Spa-Francorchamps 2027"
      }
    ]
  },
  {
    src: "/images/circuits/bugatti-circuit/photo-hero-1800.webp",
    alt: "Aerial of the Bugatti Circuit at Le Mans: track curving past gravel traps and the paddock.",
    author: "duky.duke",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl: "https://commons.wikimedia.org/wiki/File:Bugatti_Circuit1.jpg",
    seriesScope: ["motogp"],
    races: [
      {
        slug: "grand-prix-of-france-2027-motogp-2027",
        name: "Grand Prix of France 2027"
      }
    ]
  },
  {
    src: "/images/circuits/circuit-gilles-villeneuve/photo-hero-1800.webp",
    alt: "Aerial of Circuit Gilles Villeneuve beside the Olympic Basin and the St Lawrence (2026).",
    author: "Hayden Soloviev",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Circuit_Gilles_Villeneuve_in_2026.jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "canadian-grand-prix-2027-f1-2027",
        name: "Canadian Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/mugello-main-straight-grandstand-2011.webp",
    alt: "Mugello main straight and packed grandstand with the Tuscan hills behind, one bike small on the track (2011).",
    author: "Mugello circuit press office",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    commonsUrl: "https://commons.wikimedia.org/wiki/File:Ducati_ambience.jpg",
    seriesScope: ["motogp"],
    races: [
      {
        slug: "grand-prix-of-italy-2027-motogp-2027",
        name: "Grand Prix of Italy 2027"
      }
    ]
  },
  {
    src: "/images/circuits/circuit-de-barcelona-catalunya/photo-hero-1800.webp",
    alt: "Circuit de Barcelona-Catalunya main straight with pit lane and grandstand (2014).",
    author: "Ank Kumar",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Barcelona,_Circuit_de_Catalunya_(Ank_kumar)_06.jpg",
    seriesScope: ["motogp"],
    races: [
      {
        slug: "grand-prix-of-catalunya-2027-motogp-2027",
        name: "Grand Prix of Catalunya 2027"
      }
    ]
  },
  {
    src: "/images/circuits/tt-circuit-assen/assen-main-grandstand-2006-hero-1800.webp",
    alt: "Wave-roofed main grandstand at TT Circuit Assen with blue, white and orange seats, a few motorcycles small on the track (2006).",
    author: "Algont",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:TT-circuit-Assen0605.jpg",
    seriesScope: ["motogp"],
    races: [
      {
        slug: "grand-prix-of-the-netherlands-2027-dutch-tt-motogp-2027",
        name: "Grand Prix of the Netherlands 2027 (Dutch TT)"
      }
    ]
  },
  {
    src: "/images/race-cards/silverstone-circuit-skysat-2018.webp",
    alt: "Satellite aerial of Silverstone Circuit (SkySat, July 2, 2018).",
    author: "Planet Labs, Inc.",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Silverstone_Circuit,_July_2,_2018_SkySat.jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "british-grand-prix-2027-f1-2027",
        name: "British Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/circuits/sachsenring/photo-hero-1800.webp",
    alt: "Aerial of the Sachsenring from the south-west, track looping around the paddock, Hohenstein-Ernstthal beyond.",
    author: "Carsten Steger",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Aerial_image_of_Sachsenring_(view_from_the_southwest).jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "grand-prix-of-germany-2027-motogp-2027",
        name: "Grand Prix of Germany 2027"
      }
    ]
  },
  {
    src: "/images/circuits/red-bull-ring/photo-hero-1800.webp",
    alt: "Aerial of the Red Bull Ring with the Styrian mountains behind.",
    author: "Vanessa Machelett",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Luftaufnahme_(c)Red_Bull_Ring.jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "austrian-grand-prix-2027-f1-2027",
        name: "Austrian Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/brno-masaryk-circuit-aerial-2018.webp",
    alt: "Aerial of the Masaryk Circuit (Brno) winding through the wooded hills (2018).",
    author: "dendrofil",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Okruh_20180422_072410.jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "grand-prix-of-czechia-2027-motogp-2027",
        name: "Grand Prix of Czechia 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/tokyo-street-circuit-turns-9-10-2024.webp",
    alt: "Tokyo Street Circuit between Turns 9 and 10, with blue-wrapped barriers and catch fencing and Tokyo Big Sight beyond (2024).",
    author: "Morio",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Tokyo_Street_Circuit_turn_9_-_turn10_2024_Tokyo_e-Prix.jpg",
    seriesScope: ["formula-e"],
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
    src: "/images/race-cards/silverstone-grand-prix-day-aerial-2010.webp",
    alt: "Oblique aerial of Silverstone Circuit on Grand Prix day 2010: Hangar Straight, grandstands and car parks.",
    author: "Mike McBey",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Silverstone,_England,_on_Grand_Prix_day_(38713135300).jpg",
    seriesScope: ["f1"],
    races: [
      {
        slug: "grand-prix-of-great-britain-2027-motogp-2027",
        name: "Grand Prix of Great Britain 2027"
      }
    ]
  },
  {
    src: "/images/circuits/red-bull-ring/photo-overview-1200.webp",
    alt: "View over the Red Bull Ring from the main grandstand: pit straight, track and mountains (2018).",
    author: "United Autosports",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Ua-elms-rbr-2018-119.jpg",
    seriesScope: ["wec"],
    races: [
      {
        slug: "grand-prix-of-austria-2027-motogp-2027",
        name: "Grand Prix of Austria 2027"
      }
    ]
  },
  {
    src: "/images/circuits/autodromo-nazionale-monza/photo-hero-1800.webp",
    alt: "First chicane at Monza: empty track, kerbs and grandstand behind.",
    author: "crash71100",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Autodromo_Nazionale_di_Monza,_first_chicane_-_Flickr_-_crash71100.jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "italian-grand-prix-2027-f1-2027",
        name: "Italian Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/circuits/misano-world-circuit-marco-simoncelli/photo-hero-1800.webp",
    alt: "Wide view across Misano World Circuit: track, floodlight masts and grandstand, hills in the distance.",
    author: "Enrico Siboni",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Misano_World_Circuit_Panoramica_(Misano_Adriatico).jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "grand-prix-of-san-marino-and-the-rimini-riviera-2027-motogp-2027",
        name: "Grand Prix of San Marino and the Rimini Riviera 2027"
      }
    ]
  },
  {
    src: "/images/circuits/motorland-aragon/photo-hero-1800.webp",
    alt: "MotorLand Aragon main straight from the pit wall, start gantry and grandstands ahead.",
    author: "Willtron",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Motorland_Arag%C3%B3n,_recta_principal.jpg",
    seriesScope: ["motogp"],
    races: [
      {
        slug: "grand-prix-of-aragon-2027-motogp-2027",
        name: "Grand Prix of Aragón 2027"
      }
    ]
  },
  {
    src: "/images/circuits/istanbul-park/photo-hero-1800.webp",
    alt: "Aerial of Istanbul Park (Intercity Istanbul Park).",
    author: "Adbar",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Istanbul_Park_aerial.jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "turkish-grand-prix-2027-f1-2027",
        name: "Turkish Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/circuits/bahrain-international-circuit/photo-overview-1200.webp",
    alt: "Turn at Bahrain International Circuit: track, kerbs, grass and gravel with grandstands in the distance.",
    author: "Sjrake",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Bahrain-International-Circuit-curve-19-vip-tower.JPG",
    seriesScope: ["motogp"],
    races: [
      {
        slug: "bapco-energies-8-hours-of-bahrain-2027-wec-2027",
        name: "Bapco Energies 8 Hours of Bahrain 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/las-vegas-strip-circuit-sphere-2024.webp",
    alt: "The Las Vegas Strip Circuit at night below the Sphere, with track barriers and a grandstand beside the circuit (2024).",
    author: "Nascar9919",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:2024_Las_Vegas_Grand_Prix_at_the_Sphere_-_Saturday,_November_23,_Orbi.jpg",
    seriesScope: ["f1"],
    races: [
      {
        slug: "las-vegas-grand-prix-2027-f1-2027",
        name: "Las Vegas Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/circuits/lusail-international-circuit/photo-hero-1800.webp",
    alt: 'Illuminated "Losail International Circuit" title board on the gantry above the empty floodlit main straight at night.',
    author: "Trinidade",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    commonsUrl: "https://commons.wikimedia.org/wiki/File:Title_board_LIS.JPG",
    seriesScope: ["motogp"],
    races: [
      { slug: "qatar-grand-prix-2027-f1-2027", name: "Qatar Grand Prix 2027" },
      { slug: "qatar-1812km-2027-wec-2027", name: "Qatar 1812km 2027" }
    ]
  },
  {
    src: "/images/race-cards/yas-marina-sunset-2014.webp",
    alt: "Yas Marina Circuit track and painted run-off at sunset under floodlight masts.",
    author: "Cesar I. Martins",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Sunset_at_Yas_Marina_circuit_-_Abu_Dhabi_2014.jpg",
    seriesScope: "agnostic",
    races: [
      {
        slug: "abu-dhabi-grand-prix-2027-f1-2027",
        name: "Abu Dhabi Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/race-cards/portland-raceway-entrance-2009-hero-1800.webp",
    alt: "Entrance to Portland International Raceway: flags and the sign bridge over the road (2009).",
    author: "Tedder",
    licence: "CC BY 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by/3.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Portland_International_Raceway_entrance.jpg",
    seriesScope: ["indycar"],
    races: [
      {
        slug: "grand-prix-of-portland-2027-indycar-2027",
        name: "OnlyBulls Grand Prix of Portland"
      }
    ]
  },
  {
    src: "/images/race-cards/baku-city-circuit-flame-towers-pexels.webp",
    alt: "Empty Baku City Circuit straight between catch fencing and Rolex-branded barriers, with the Flame Towers and old-town buildings ahead and a track worker in a hi-vis vest at the right.",
    author: "Seljan Salimova",
    licence: "Pexels License",
    licenceUrl: "https://www.pexels.com/license/",
    commonsUrl: "https://www.pexels.com/photo/28403116/",
    seriesScope: ["f1"],
    sourceName: "Pexels",
    races: [
      {
        slug: "azerbaijan-grand-prix-2027-f1-2027",
        name: "Azerbaijan Grand Prix 2027"
      }
    ]
  },
  {
    src: "/images/circuits/autodromo-internacional-do-algarve/photo-hero-1800.webp",
    alt: "Packed main grandstand at the Autodromo Internacional do Algarve above the track and gravel trap (2012).",
    author: "Klugschnacker",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Aut%C3%B3dromo_Internacional_do_Algarve_(2012-09-23),_by_Klugschnacker_in_Wikipedia_(16).JPG",
    seriesScope: ["motogp"],
    races: [
      {
        slug: "grand-prix-of-portugal-2027-motogp-2027",
        name: "Grand Prix of Portugal 2027"
      }
    ]
  },
  {
    src: "/images/circuits/circuit-ricardo-tormo/photo-hero-1800.webp",
    alt: "Fans filling the grandstand above the second corner at Circuit Ricardo Tormo, more stands curving round the track behind (2023).",
    author: "Elmundodelmotor",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Afici%C3%B3n_en_la_segunda_curva_en_ricardo_tormo.jpg",
    seriesScope: ["motogp"],
    races: [
      {
        slug: "grand-prix-of-valencia-2027-motogp-2027",
        name: "Grand Prix of Valencia 2027"
      }
    ]
  }
]

/**
 * A race card that shows a locator map where no free-licence photograph of
 * the venue exists. It is the wide, light crop of the same illustration that
 * opens the race page, so the file, alt text and OpenStreetMap credit all
 * come from `data/race-hero-maps.ts`. It is a drawing, never labelled a photo.
 */
export type RaceCardMap = {
  mapId: RaceHeroMap["id"]
  /** The wide light crop, 16:9. */
  src: string
  alt: string
  credit: RaceHeroMap["credit"]
  seriesScope: PhotoSeriesScope
  races: readonly RaceCardPhotoUse[]
}

/** The cards that wear a locator map, by map and race slug. */
const RACE_CARD_MAP_SLUGS: readonly (readonly [
  RaceHeroMap["id"],
  readonly string[]
])[] = [
  ["madrid-ifema-map", ["spanish-grand-prix-2027-f1-2027"]],
  ["arlington-street-map", ["grand-prix-of-arlington-2027-indycar-2027"]],
  ["detroit-street-map", ["detroit-grand-prix-2027-indycar-2027"]],
  ["markham-street-map", ["indy-at-markham-2027-indycar-2027"]],
  ["sanya-haitang-map", ["sanya-e-prix-2027-formula-e-2027"]],
  [
    "jeddah-corniche-map",
    [
      "jeddah-e-prix-2027-race-1-formula-e-2027",
      "jeddah-e-prix-2027-race-2-formula-e-2027"
    ]
  ]
]

export const RACE_CARD_MAPS: readonly RaceCardMap[] = RACE_CARD_MAP_SLUGS.map(
  ([mapId, slugs]) => {
    const map = RACE_HERO_MAPS.find(entry => entry.id === mapId)
    if (!map) throw new Error(`No race hero map named ${mapId}`)
    return {
      mapId,
      src: map.wide.light.src,
      alt: map.alt,
      credit: map.credit,
      // A drawing of the streets: no series' cars or branding.
      seriesScope: "agnostic",
      races: slugs.map(slug => {
        const race = map.races.find(entry => entry.slug === slug)
        if (!race) throw new Error(`${slug} is not a page of ${mapId}`)
        return race
      })
    }
  }
)
