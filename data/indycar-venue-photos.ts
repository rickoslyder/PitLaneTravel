/**
 * Photographs for the IndyCar race pages and the IndyCar block on circuit
 * pages. These do not replace any race-card or circuit-hub photograph.
 * Captions describe only what the picture shows and carry its year.
 */

import { creditNotesCrop } from "@/lib/race-series-image"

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
const CC_BY_SA_2_5 = {
  licence: "CC BY-SA 2.5",
  licenceUrl: "https://creativecommons.org/licenses/by-sa/2.5/"
}
const CC_BY_4 = {
  licence: "CC BY 4.0",
  licenceUrl: "https://creativecommons.org/licenses/by/4.0/"
}
const CC0 = {
  licence: "CC0",
  licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/"
}
const CC_BY_SA_3 = {
  licence: "CC BY-SA 3.0",
  licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0"
}
const CC_BY_3 = {
  licence: "CC BY 3.0",
  licenceUrl: "https://creativecommons.org/licenses/by/3.0"
}

const IMS = "/images/circuits/indianapolis-motor-speedway"
const BCN = "/images/circuits/circuit-de-barcelona-catalunya"
const CARDS = "/images/race-cards"
const ROAD_COURSE = "/images/circuits/indianapolis-motor-speedway-road-course"
const DETROIT = "/images/circuits/streets-of-detroit"
const ROAD_AMERICA = "/images/circuits/road-america"
const MARKHAM = "/images/circuits/streets-of-markham"
const KANSAS = "/images/circuits/kansas-speedway"
const GATEWAY = "/images/circuits/world-wide-technology-raceway-gateway"
const MILWAUKEE = "/images/circuits/milwaukee-mile"
const LAGUNA_SECA = "/images/circuits/weathertech-raceway-laguna-seca"

const BARCELONA_PIT_STRAIGHT = {
  ...CC_BY_SA_2,
  author: "United Autosports",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:2022_4_Hours_of_Barcelona_-_Main_Stand.jpg",
  alt: "Racing cars on the pit straight at Circuit de Barcelona-Catalunya, with a grandstand, the timing tower and hills in the distance (2022).",
  caption:
    "Racing cars on the pit straight at Circuit de Barcelona-Catalunya, with a grandstand, the timing tower and hills in the distance (2022)."
}

/** The field heading into the first corner as the 2026 road-course race starts. */
const ROAD_COURSE_TURN_1_START = {
  ...CC_BY_SA_4,
  author: "Michael Barera",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:2026_Sonsio_Grand_Prix_10_(start).jpg",
  alt: "The field heads into the first corner at the start of the 2026 Sonsio Grand Prix at Indianapolis Motor Speedway, with grandstands and a video board behind.",
  caption:
    "The field into turn 1 at the 2026 Sonsio Grand Prix, Indianapolis Motor Speedway."
}

/** The Detroit skyline from the riverfront: a city view, not the circuit. */
const DETROIT_SKYLINE = {
  ...CC0,
  author: "TheWxResearcher",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Detroit_Skyline_Panorama_from_Riverwalk_2026-04-28_1251.jpg",
  alt: "The Detroit skyline and Renaissance Center beyond grass and the riverfront on a bright spring day (2026).",
  caption:
    "Downtown Detroit and the Renaissance Center from the riverfront, 2026."
}

/** The hill at Road America under the sign bridge, in autumn. */
const ROAD_AMERICA_HILL = {
  ...CC_BY_SA_2_5,
  author: "Royalbroil",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:RoadAmericaTurn5Fall2007.jpg",
  alt: "Cars on the hill at Road America in autumn, with a sign bridge over the track and trees in fall colour (2007).",
  caption: "The hill section at Road America in autumn, 2007."
}

const MID_OHIO_TOWER = {
  ...CC_BY_SA_2,
  author: "redlegsfan21",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Mid-Ohio_Sports_Car_Course_(16168219601).jpg",
  alt: "The timing tower and the main straight at Mid-Ohio Sports Car Course during the 2012 IndyCar weekend.",
  caption: "The tower and straight at Mid-Ohio Sports Car Course, 2012."
}

const MARKHAM_AERIAL = {
  ...CC_BY_4,
  author: "Canmenwalker",
  commonsUrl: "https://commons.wikimedia.org/wiki/File:Downtown_Markham_2025.jpg",
  alt: "Downtown Markham from the air, with towers, a motorway interchange and parkland (September 2025).",
  caption: "Downtown Markham from the air, 2025."
}

/** The hero and its phone crop share one photograph. */
const KANSAS_FRONT_STRETCH = {
  ...CC_BY_SA_2,
  author: "Balaji",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:The_Kansas_Speedway.jpg",
  alt: "The front stretch and grandstands at Kansas Speedway during the 2010 IndyCar weekend.",
  caption: "The front stretch at Kansas Speedway, 2010."
}

const GATEWAY_RACE_START = {
  ...CC_BY_SA_4,
  author: "Stl66dmk",
  commonsUrl: "https://commons.wikimedia.org/wiki/File:IndyCar_Gateway.jpg",
  alt: "Fans in the grandstand at the start of the 2021 race at World Wide Technology Raceway, with cars on the track at sunset.",
  caption: "The 2021 IndyCar race start at World Wide Technology Raceway."
}

const PORTLAND_ENTRANCE = {
  ...CC_BY_3,
  author: "Tedder",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Portland_International_Raceway_entrance.jpg",
  alt: "The entrance of Portland International Raceway, with flags and a sign bridge over the road (2009).",
  caption: "The entrance to Portland International Raceway, 2009."
}

const MILWAUKEE_STANDS = {
  ...CC_BY_SA_4,
  author: "Michael Barera",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:2024_Hy-Vee_Milwaukee_Mile_250s_079_(Milwaukee_Mile).jpg",
  alt: "Empty grandstand seats and the track at the Milwaukee Mile during race weekend (2024).",
  caption: "Grandstands and the track at the Milwaukee Mile, 2024."
}

const LAGUNA_SECA_CORKSCREW = {
  ...CC_BY_SA_3,
  author: "菅野崇",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Laguna_Seca's_Corkscrew_-_2014_(2).jpg",
  alt: "The Corkscrew at WeatherTech Raceway Laguna Seca seen from above, with golden hills beyond (2014).",
  caption: "The Corkscrew at Laguna Seca, 2014."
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
  "indianapolis-motor-speedway-road-course": {
    hero: {
      ...ROAD_COURSE_TURN_1_START,
      src: `${CARDS}/ims-road-course-turn-1-start-2026-1800.webp`,
      srcSet: `${CARDS}/ims-road-course-turn-1-start-2026.webp 1600w, ${CARDS}/ims-road-course-turn-1-start-2026-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "hero-mobile": {
      ...ROAD_COURSE_TURN_1_START,
      src: `${CARDS}/ims-road-course-turn-1-start-2026-mobile.webp`,
      width: 960,
      height: 1200
    },
    overview: {
      ...CC_BY_SA_4,
      author: "Michael Barera",
      commonsUrl:
        "https://commons.wikimedia.org/wiki/File:2026_Sonsio_Grand_Prix_01_(start).jpg",
      alt: "IndyCars at the start of the 2026 Sonsio Grand Prix at Indianapolis Motor Speedway, seen from a grandstand with the crowd behind.",
      caption:
        "The start of the 2026 Sonsio Grand Prix at Indianapolis Motor Speedway.",
      src: `${ROAD_COURSE}/indycar-overview-1800.webp`,
      srcSet: `${ROAD_COURSE}/indycar-overview-1600.webp 1600w, ${ROAD_COURSE}/indycar-overview-1800.webp 1800w`,
      width: 1800,
      height: 1012
    }
  },
  "streets-of-detroit": {
    hero: {
      ...DETROIT_SKYLINE,
      src: `${CARDS}/detroit-skyline-riverwalk-2026-1800.webp`,
      srcSet: `${CARDS}/detroit-skyline-riverwalk-2026.webp 1600w, ${CARDS}/detroit-skyline-riverwalk-2026-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "hero-mobile": {
      ...DETROIT_SKYLINE,
      src: `${CARDS}/detroit-skyline-riverwalk-2026-mobile.webp`,
      width: 960,
      height: 1200
    },
    overview: {
      ...CC_BY_SA_4,
      author: "Michael Barera",
      commonsUrl:
        "https://commons.wikimedia.org/wiki/File:Detroit_December_2025_17_(Philip_A._Hart_Plaza_and_city_skyline).jpg",
      alt: "Hart Plaza and the downtown Detroit skyline on a foggy day (December 2025).",
      caption: "Hart Plaza and downtown Detroit, December 2025.",
      src: `${DETROIT}/indycar-overview-1800.webp`,
      srcSet: `${DETROIT}/indycar-overview-1600.webp 1600w, ${DETROIT}/indycar-overview-1800.webp 1800w`,
      width: 1800,
      height: 1012
    }
  },
  "road-america": {
    hero: {
      ...ROAD_AMERICA_HILL,
      src: `${CARDS}/road-america-hill-autumn-2007-1800.webp`,
      srcSet: `${CARDS}/road-america-hill-autumn-2007.webp 1600w, ${CARDS}/road-america-hill-autumn-2007-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "hero-mobile": {
      ...ROAD_AMERICA_HILL,
      src: `${CARDS}/road-america-hill-autumn-2007-mobile.webp`,
      width: 960,
      height: 1200
    },
    overview: {
      ...CC_BY_SA_2,
      author: "Royal Broil",
      commonsUrl:
        "https://commons.wikimedia.org/wiki/File:10.27.07_Road_America_-_frontstretch,_pit_lane.jpg",
      alt: "The Road America frontstretch and pit lane seen from a bridge under a blue sky (2007).",
      caption: "The frontstretch and pit lane at Road America, 2007.",
      src: `${ROAD_AMERICA}/indycar-overview-1800.webp`,
      srcSet: `${ROAD_AMERICA}/indycar-overview-1600.webp 1600w, ${ROAD_AMERICA}/indycar-overview-1800.webp 1800w`,
      width: 1800,
      height: 1012
    }
  },
  "mid-ohio-sports-car-course": {
    hero: {
      ...MID_OHIO_TOWER,
      src: `${CARDS}/mid-ohio-tower-and-course-2012-1800.webp`,
      srcSet: `${CARDS}/mid-ohio-tower-and-course-2012.webp 1600w, ${CARDS}/mid-ohio-tower-and-course-2012-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "hero-mobile": {
      ...MID_OHIO_TOWER,
      src: `${CARDS}/mid-ohio-tower-and-course-2012-mobile.webp`,
      width: 960,
      height: 1200
    }
  },
  "streets-of-markham": {
    hero: {
      ...MARKHAM_AERIAL,
      src: `${CARDS}/markham-downtown-aerial-2025-1800.webp`,
      srcSet: `${CARDS}/markham-downtown-aerial-2025.webp 1600w, ${CARDS}/markham-downtown-aerial-2025-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "hero-mobile": {
      ...MARKHAM_AERIAL,
      src: `${CARDS}/markham-downtown-aerial-2025-mobile.webp`,
      width: 960,
      height: 1200
    },
    overview: {
      ...CC_BY_SA_4,
      author: "Dillan Payne",
      commonsUrl:
        "https://commons.wikimedia.org/wiki/File:Enterprise_Boulevard_in_Markham,_October_25_2025_(01).jpg",
      alt: "Enterprise Boulevard in Markham on a clear day, outside race week (October 2025).",
      caption:
        "Enterprise Boulevard in Markham, photographed in October 2025.",
      src: `${MARKHAM}/indycar-overview-1800.webp`,
      srcSet: `${MARKHAM}/indycar-overview-1600.webp 1600w, ${MARKHAM}/indycar-overview-1800.webp 1800w`,
      width: 1800,
      height: 1012
    }
  },
  "kansas-speedway": {
    hero: {
      ...KANSAS_FRONT_STRETCH,
      src: `${CARDS}/kansas-speedway-front-stretch-2010-hero-1800.webp`,
      srcSet: `${CARDS}/kansas-speedway-front-stretch-2010.webp 1600w, ${CARDS}/kansas-speedway-front-stretch-2010-hero-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "hero-mobile": {
      ...KANSAS_FRONT_STRETCH,
      src: `${CARDS}/kansas-speedway-front-stretch-2010-mobile.webp`,
      width: 960,
      height: 1200
    },
    overview: {
      ...CC_BY_SA_4,
      author: "Lectrician2",
      commonsUrl:
        "https://commons.wikimedia.org/wiki/File:Kansas_Speedway_Aerial.jpg",
      alt: "Aerial view of Kansas Speedway, with the tri-oval, infield and grandstands (2021).",
      caption: "Kansas Speedway from the air, 2021.",
      src: `${KANSAS}/kansas-speedway-aerial-2021-hero-1800.webp`,
      srcSet: `${KANSAS}/kansas-speedway-aerial-2021.webp 1600w, ${KANSAS}/kansas-speedway-aerial-2021-hero-1800.webp 1800w`,
      width: 1800,
      height: 1012
    }
  },
  "world-wide-technology-raceway-gateway": {
    hero: {
      ...GATEWAY_RACE_START,
      src: `${CARDS}/gateway-indycar-salute-2021-hero-1800.webp`,
      srcSet: `${CARDS}/gateway-indycar-salute-2021.webp 1600w, ${CARDS}/gateway-indycar-salute-2021-hero-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "hero-mobile": {
      ...GATEWAY_RACE_START,
      src: `${CARDS}/gateway-indycar-salute-2021-mobile.webp`,
      width: 960,
      height: 1200
    },
    overview: {
      ...CC_BY_SA_4,
      author: "Stl66dmk",
      commonsUrl:
        "https://commons.wikimedia.org/wiki/File:Gateway_MSP_Circle_Track_Tower.jpg",
      alt: "A spotter tower and grandstand beside the oval at World Wide Technology Raceway (2014).",
      caption:
        "A spotter tower and grandstand beside the oval at World Wide Technology Raceway, 2014.",
      src: `${GATEWAY}/gateway-spotter-tower-2014-hero-1800.webp`,
      srcSet: `${GATEWAY}/gateway-spotter-tower-2014.webp 1600w, ${GATEWAY}/gateway-spotter-tower-2014-hero-1800.webp 1800w`,
      width: 1800,
      height: 1012
    }
  },
  "portland-international-raceway": {
    hero: {
      ...PORTLAND_ENTRANCE,
      src: `${CARDS}/portland-raceway-entrance-2009-hero-1800.webp`,
      srcSet: `${CARDS}/portland-raceway-entrance-2009.webp 1600w, ${CARDS}/portland-raceway-entrance-2009-hero-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "hero-mobile": {
      ...PORTLAND_ENTRANCE,
      src: `${CARDS}/portland-raceway-entrance-2009-mobile.webp`,
      width: 960,
      height: 1200
    }
  },
  "milwaukee-mile": {
    hero: {
      ...MILWAUKEE_STANDS,
      src: `${CARDS}/milwaukee-mile-stands-and-track-2024-hero-1800.webp`,
      srcSet: `${CARDS}/milwaukee-mile-stands-and-track-2024.webp 1600w, ${CARDS}/milwaukee-mile-stands-and-track-2024-hero-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "hero-mobile": {
      ...MILWAUKEE_STANDS,
      src: `${CARDS}/milwaukee-mile-stands-and-track-2024-mobile.webp`,
      width: 960,
      height: 1200
    },
    overview: {
      ...CC_BY_SA_4,
      author: "Michael Barera",
      commonsUrl:
        "https://commons.wikimedia.org/wiki/File:West_Allis_July_2023_56_(Wisconsin_State_Fair_Park--Milwaukee_Mile).jpg",
      alt: "The Milwaukee Mile infield apron and grandstand at Wisconsin State Fair Park, with fairground rides behind (2023).",
      caption: "The Milwaukee Mile and the State Fair grounds, 2023.",
      src: `${MILWAUKEE}/milwaukee-mile-state-fair-park-2023-hero-1800.webp`,
      srcSet: `${MILWAUKEE}/milwaukee-mile-state-fair-park-2023.webp 1600w, ${MILWAUKEE}/milwaukee-mile-state-fair-park-2023-hero-1800.webp 1800w`,
      width: 1800,
      height: 1012
    }
  },
  "weathertech-raceway-laguna-seca": {
    hero: {
      ...LAGUNA_SECA_CORKSCREW,
      src: `${CARDS}/laguna-seca-corkscrew-from-above-2014-hero-1800.webp`,
      srcSet: `${CARDS}/laguna-seca-corkscrew-from-above-2014.webp 1600w, ${CARDS}/laguna-seca-corkscrew-from-above-2014-hero-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "hero-mobile": {
      ...LAGUNA_SECA_CORKSCREW,
      src: `${CARDS}/laguna-seca-corkscrew-from-above-2014-mobile.webp`,
      width: 960,
      height: 1200
    },
    overview: {
      ...CC_BY_SA_3,
      author: "菅野崇",
      commonsUrl:
        "https://commons.wikimedia.org/wiki/File:DSC_3963_-_panoramio.jpg",
      alt: "WeatherTech Raceway Laguna Seca and a tower seen from the hillside (2014).",
      caption: "Laguna Seca from the hillside, 2014.",
      src: `${LAGUNA_SECA}/laguna-seca-circuit-overview-2014-hero-1800.webp`,
      srcSet: `${LAGUNA_SECA}/laguna-seca-circuit-overview-2014.webp 1600w, ${LAGUNA_SECA}/laguna-seca-circuit-overview-2014-hero-1800.webp 1800w`,
      width: 1800,
      height: 1012
    }
  }
}

/** The overview has its own crop for phones. */
export const INDYCAR_OVERVIEW_MOBILE_SRC: Readonly<Record<string, string>> = {
  "circuit-de-barcelona-catalunya": `${BCN}/indycar-overview-mobile.webp`,
  "indianapolis-motor-speedway-road-course": `${ROAD_COURSE}/indycar-overview-mobile.webp`,
  "streets-of-detroit": `${DETROIT}/indycar-overview-mobile.webp`,
  "road-america": `${ROAD_AMERICA}/indycar-overview-mobile.webp`,
  "streets-of-markham": `${MARKHAM}/indycar-overview-mobile.webp`,
  "kansas-speedway": `${KANSAS}/kansas-speedway-aerial-2021-mobile.webp`,
  "world-wide-technology-raceway-gateway": `${GATEWAY}/gateway-spotter-tower-2014-mobile.webp`,
  "milwaukee-mile": `${MILWAUKEE}/milwaukee-mile-state-fair-park-2023-mobile.webp`,
  "weathertech-raceway-laguna-seca": `${LAGUNA_SECA}/laguna-seca-circuit-overview-2014-mobile.webp`
}

/**
 * The credit as one line of plain text. CC BY and BY-SA licences ask for the
 * crop to be said; CC0 asks for nothing.
 */
export function indyCarPhotoCreditLine(photo: IndyCarPhotoImage): string {
  const cropped = creditNotesCrop(photo) ? " (cropped)" : ""
  return `Photo: ${photo.author}, ${photo.licence}${cropped}, via Wikimedia Commons`
}
