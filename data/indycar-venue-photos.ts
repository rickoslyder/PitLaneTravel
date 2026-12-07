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
const CC_BY_SA_3 = {
  licence: "CC BY-SA 3.0",
  licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
}
const CC_BY_4 = {
  licence: "CC BY 4.0",
  licenceUrl: "https://creativecommons.org/licenses/by/4.0"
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

/** What a cleared photograph is, before its files and their sizes. */
type ClearedPhoto = Omit<
  IndyCarPhotoImage,
  "src" | "srcSet" | "width" | "height"
>

/**
 * A hero photograph: the desktop file, and a crop of it for phones. Both are
 * stored with the race-card photographs, under the picture's own name.
 */
const hero = (photo: ClearedPhoto, key: string): IndyCarVenuePhotoSet => ({
  hero: {
    ...photo,
    src: `${CARDS}/${key}-hero-1800.webp`,
    srcSet: `${CARDS}/${key}.webp 1600w, ${CARDS}/${key}-hero-1800.webp 1800w`,
    width: 1800,
    height: 1012
  },
  "hero-mobile": {
    ...photo,
    src: `${CARDS}/${key}-mobile.webp`,
    width: 960,
    height: 1200
  }
})

/** An overview photograph, stored in its circuit's folder. */
const overview = (photo: ClearedPhoto, slug: string): IndyCarPhotoImage => ({
  ...photo,
  src: `/images/circuits/${slug}/indycar-overview-1800.webp`,
  srcSet: `/images/circuits/${slug}/indycar-overview-1600.webp 1600w, /images/circuits/${slug}/indycar-overview-1800.webp 1800w`,
  width: 1800,
  height: 1012
})

const ST_PETERSBURG_WATERFRONT_2012 = {
  ...CC_BY_SA_3,
  author: "John O'Neill",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:2012_Honda_Grand_Prix_of_St._Petersburg_Progress_Energy_Corners.jpg",
  alt: "The St. Petersburg street circuit from above, with barriers lining the downtown streets, Al Lang Stadium and the marina on Tampa Bay behind.",
  caption: "The St. Petersburg street circuit from above, 2012."
}

const PHOENIX_FROM_THE_HILL_2017 = {
  ...CC_BY_SA_4,
  author: "NWSPhoenix",
  commonsUrl: "https://commons.wikimedia.org/wiki/File:PIR_A.jpg",
  alt: "Phoenix Raceway’s oval seen from a hillside, with the infield and desert mountains behind (2017).",
  caption: "Phoenix Raceway from the hillside, 2017."
}

const PHOENIX_FROM_MONUMENT_HILL_2016 = {
  ...CC_BY_SA_4,
  author: "Marine 69-71",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Avondale-Phoenix_International_Raceway.jpg",
  alt: "The Phoenix Raceway oval and infield seen from Monument Hill, with mountains beyond (2016).",
  caption: "Phoenix Raceway from Monument Hill, 2016."
}

const ARLINGTON_GLOBE_LIFE_FIELD_2025 = {
  ...CC_BY_4,
  author: "BullDawg2021",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Globe_Life_Field_exterior_2025.jpg",
  alt: "The entrance plaza of Globe Life Field in Arlington, Texas, with baseball sculptures and the stadium facade (2025).",
  caption:
    "Globe Life Field in Arlington’s Entertainment District, 2025. Not a race photo."
}

const ARLINGTON_STADIUM_2020 = {
  ...CC_BY_SA_4,
  author: "Michael Barera",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Arlington_June_2020_1_(AT%26T_Stadium).jpg",
  alt: "AT&T Stadium seen from the street through trees (2020).",
  caption: "AT&T Stadium in Arlington, 2020."
}

const BARBER_FROM_THE_AIR_2017 = {
  ...CC_BY_SA_4,
  author: "BarberVintageMotorsportsMuseum",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Barber_Motorsports_Park,_Birmingham,_Alabama.jpg",
  alt: "Aerial view of Barber Motorsports Park, with the museum building, car park and road course in forest (2017).",
  caption: "Barber Motorsports Park from the air, 2017."
}

const BARBER_CIRCUIT_FROM_THE_AIR_2013 = {
  ...CC_BY_SA_2,
  author: "formulanone",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Barber_Motorsports_Park_Aerial_(34804699780).jpg",
  alt: "Aerial view of the Barber Motorsports Park road course and pit complex, surrounded by trees (2013).",
  caption: "The Barber road course and pit complex from the air, 2013."
}

const LONG_BEACH_GRAND_PRIX_2022 = {
  ...CC_BY_SA_2,
  author: "sachoben",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Grandstand_(52031234230).jpg",
  alt: "IndyCars race along a Long Beach street, with a grandstand and palm trees behind (2022).",
  caption: "The Long Beach Grand Prix, 2022."
}

const LONG_BEACH_WATERFRONT_2023 = {
  ...CC_BY_SA_4,
  author: "Vision360media",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Choura_Events_Large_Rental_Tent_Built_on_Top_of_Hotel_in_Long_Beach_during_the_Acura_Grand_Prix_of_Long_Beach.jpg",
  alt: "The Long Beach waterfront, marina and beach from a high viewpoint, with a hospitality tent on a rooftop (2023).",
  caption: "The Long Beach waterfront from a hotel, 2023."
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
  },
  // Batch A. St. Petersburg has its hero only: no overview or getting-there
  // photograph has been cleared, and the same is true of getting there at
  // the other four. Barber's entrance photograph waits on a check that its
  // sign is still current. Those places stay as tracked placeholders.
  "streets-of-st-petersburg": hero(
    ST_PETERSBURG_WATERFRONT_2012,
    "st-petersburg-street-circuit-waterfront-2012"
  ),
  "phoenix-raceway": {
    ...hero(PHOENIX_FROM_THE_HILL_2017, "phoenix-raceway-oval-from-hill-2017"),
    overview: overview(PHOENIX_FROM_MONUMENT_HILL_2016, "phoenix-raceway")
  },
  "streets-of-arlington": {
    ...hero(
      ARLINGTON_GLOBE_LIFE_FIELD_2025,
      "arlington-globe-life-field-exterior-2025"
    ),
    overview: overview(ARLINGTON_STADIUM_2020, "streets-of-arlington")
  },
  "barber-motorsports-park": {
    ...hero(BARBER_FROM_THE_AIR_2017, "barber-motorsports-park-aerial-2017"),
    overview: overview(
      BARBER_CIRCUIT_FROM_THE_AIR_2013,
      "barber-motorsports-park"
    )
  },
  "streets-of-long-beach": {
    ...hero(
      LONG_BEACH_GRAND_PRIX_2022,
      "long-beach-grand-prix-grandstand-2022"
    ),
    overview: overview(LONG_BEACH_WATERFRONT_2023, "streets-of-long-beach")
  }
}

/** The overview has its own crop for phones. */
export const INDYCAR_OVERVIEW_MOBILE_SRC: Readonly<Record<string, string>> = {
  "circuit-de-barcelona-catalunya": `${BCN}/indycar-overview-mobile.webp`,
  "phoenix-raceway":
    "/images/circuits/phoenix-raceway/indycar-overview-mobile.webp",
  "streets-of-arlington":
    "/images/circuits/streets-of-arlington/indycar-overview-mobile.webp",
  "barber-motorsports-park":
    "/images/circuits/barber-motorsports-park/indycar-overview-mobile.webp",
  "streets-of-long-beach":
    "/images/circuits/streets-of-long-beach/indycar-overview-mobile.webp"
}

/** The credit as one line of plain text. */
export function indyCarPhotoCreditLine(photo: IndyCarPhotoImage): string {
  return `Photo: ${photo.author}, ${photo.licence} (cropped), via Wikimedia Commons`
}
