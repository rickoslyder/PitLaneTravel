/**
 * Photographs for the IndyCar race pages and the IndyCar block on circuit
 * pages. These do not replace any race-card or circuit-hub photograph.
 * Captions describe only what the picture shows and carry its year.
 */

export type IndyCarPhotoImage = {
  alt: string
  caption: string
  author: string
  licence: string
  licenceUrl: string
  /** The Wikimedia Commons file page. */
  commonsUrl: string
  /** Largest file, and its size. */
  src: string
  srcSet?: string
  width: number
  height: number
}

export type IndyCarPhotoSlot =
  | "hero"
  | "hero-mobile"
  | "overview"
  | "getting-there"

export type IndyCarVenuePhotoSet = Partial<
  Record<IndyCarPhotoSlot, IndyCarPhotoImage>
>

const CC_BY_SA_4 = {
  licence: "CC BY-SA 4.0",
  licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0"
}
const CC_BY_SA_2 = {
  licence: "CC BY-SA 2.0",
  licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0"
}

const IMS = "/images/circuits/indianapolis-motor-speedway"
const BCN = "/images/circuits/circuit-de-barcelona-catalunya"
const CARDS = "/images/race-cards"

const BARCELONA_PIT_STRAIGHT = {
  ...CC_BY_SA_2,
  author: "United Autosports",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:2022_4_Hours_of_Barcelona_-_Main_Stand.jpg",
  alt: "Racing cars on the pit straight at Circuit de Barcelona-Catalunya, with a grandstand, the timing tower and hills in the distance (2022).",
  caption:
    "Racing cars on the pit straight at Circuit de Barcelona-Catalunya, with a grandstand, the timing tower and hills in the distance (2022)."
}

export const INDYCAR_VENUE_PHOTOS: Readonly<
  Record<string, IndyCarVenuePhotoSet>
> = {
  "indianapolis-motor-speedway": {
    hero: {
      ...CC_BY_SA_4,
      author: "Jota Bemba Stratos",
      commonsUrl:
        "https://commons.wikimedia.org/wiki/File:2017_Indianapolis_500-Mile_Race_-_30.jpg",
      alt: "Pit crews on the Indianapolis Motor Speedway pit lane at the 2017 Indianapolis 500, with the scoring pylon and packed grandstands behind.",
      caption:
        "Pit crews on the Indianapolis Motor Speedway pit lane at the 2017 Indianapolis 500, with the scoring pylon and packed grandstands behind.",
      src: `${CARDS}/indianapolis-500-indycar-1800.webp`,
      srcSet: `${CARDS}/indianapolis-500-indycar.webp 1600w, ${CARDS}/indianapolis-500-indycar-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "hero-mobile": {
      ...CC_BY_SA_4,
      author: "Michael Barera",
      commonsUrl:
        "https://commons.wikimedia.org/wiki/File:Indianapolis_Motor_Speedway_May_2026_6_(Pagoda).jpg",
      alt: "The Pagoda at Indianapolis Motor Speedway on a sunny May day, seen from the plaza.",
      caption:
        "The Pagoda at Indianapolis Motor Speedway on a sunny May day, seen from the plaza.",
      src: `${CARDS}/indianapolis-500-indycar-mobile.webp`,
      width: 960,
      height: 1200
    },
    "getting-there": {
      ...CC_BY_SA_4,
      author: "Susan M Dunn",
      commonsUrl:
        "https://commons.wikimedia.org/wiki/File:Fan_entrance_to_the_IMS.jpg",
      alt: "A fan entrance at Indianapolis Motor Speedway, with the venue name across the facade (2017).",
      caption:
        "A fan entrance at Indianapolis Motor Speedway, with the venue name across the facade (2017).",
      src: `${IMS}/indycar-getting-there-1600.webp`,
      srcSet: `${IMS}/indycar-getting-there-960.webp 960w, ${IMS}/indycar-getting-there-1600.webp 1600w`,
      width: 1600,
      height: 900
    }
  },
  "circuit-de-barcelona-catalunya": {
    hero: {
      ...BARCELONA_PIT_STRAIGHT,
      src: `${CARDS}/barcelona-indycar-1800.webp`,
      srcSet: `${CARDS}/barcelona-indycar.webp 1600w, ${CARDS}/barcelona-indycar-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "hero-mobile": {
      ...BARCELONA_PIT_STRAIGHT,
      src: `${CARDS}/barcelona-indycar-mobile.webp`,
      width: 960,
      height: 1200
    },
    overview: {
      ...CC_BY_SA_4,
      author: "Wilnel José Verdú Guerrero",
      commonsUrl:
        "https://commons.wikimedia.org/wiki/File:Curvas_1-6_de_Circuit_de_Barcelona-Catalunya_Montmel%C3%B3_(2023).jpg",
      alt: "Aerial view of the first corners at Circuit de Barcelona-Catalunya, with the hills beyond (2023).",
      caption:
        "Aerial view of the first corners at Circuit de Barcelona-Catalunya, with the hills beyond (2023).",
      src: `${BCN}/indycar-overview-1800.webp`,
      srcSet: `${BCN}/indycar-overview-1600.webp 1600w, ${BCN}/indycar-overview-1800.webp 1800w`,
      width: 1800,
      height: 1012
    }
  }
}

/** The overview has its own crop for phones. */
export const INDYCAR_OVERVIEW_MOBILE_SRC: Readonly<Record<string, string>> = {
  "circuit-de-barcelona-catalunya": `${BCN}/indycar-overview-mobile.webp`
}

/** The credit as one line of plain text. */
export function indyCarPhotoCreditLine(photo: IndyCarPhotoImage): string {
  return `Photo: ${photo.author}, ${photo.licence} (cropped), via Wikimedia Commons`
}
