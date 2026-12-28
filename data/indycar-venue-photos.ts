/**
 * Photographs for the IndyCar race pages and the IndyCar block on circuit
 * pages. These do not replace any race-card or circuit-hub photograph.
 * Captions describe only what the picture shows and carry its year.
 */

import type { PhotoSeriesScope } from "@/lib/photo-series-scope"
import { creditNotesCrop } from "@/lib/credit-crop"

export type IndyCarPhotoImage = {
  alt: string
  caption: string
  author: string
  licence: string
  licenceUrl: string
  /** The Wikimedia Commons file page. */
  commonsUrl: string
  /** The championships this photograph may be shown for. */
  seriesScope: PhotoSeriesScope
  /** A publication date to cite instead of a licence, where the source asks. */
  creditDate?: string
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
  | "where-to-sit"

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
const CC_BY_2 = {
  licence: "CC BY 2.0",
  licenceUrl: "https://creativecommons.org/licenses/by/2.0"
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
  seriesScope: ["wec"] as const,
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
  seriesScope: ["indycar"] as const,
  alt: "The St. Petersburg street circuit from above, with barriers lining the downtown streets, Al Lang Stadium and the marina on Tampa Bay behind.",
  caption: "The St. Petersburg street circuit from above, 2012."
}

const PHOENIX_FROM_THE_HILL_2017 = {
  ...CC_BY_SA_4,
  author: "NWSPhoenix",
  commonsUrl: "https://commons.wikimedia.org/wiki/File:PIR_A.jpg",
  seriesScope: ["indycar", "nascar"] as const,
  alt: "Phoenix Raceway’s oval seen from a hillside, with the infield and desert mountains behind (2017).",
  caption: "Phoenix Raceway from the hillside, 2017."
}

const PHOENIX_FROM_MONUMENT_HILL_2016 = {
  ...CC_BY_SA_4,
  author: "Marine 69-71",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Avondale-Phoenix_International_Raceway.jpg",
  seriesScope: "agnostic" as const,
  alt: "The Phoenix Raceway oval and infield seen from Monument Hill, with mountains beyond (2016).",
  caption: "Phoenix Raceway from Monument Hill, 2016."
}

const ARLINGTON_GLOBE_LIFE_FIELD_2025 = {
  ...CC_BY_4,
  author: "BullDawg2021",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Globe_Life_Field_exterior_2025.jpg",
  seriesScope: "agnostic" as const,
  alt: "The entrance plaza of Globe Life Field in Arlington, Texas, with baseball sculptures and the stadium facade (2025).",
  caption:
    "Globe Life Field in Arlington’s Entertainment District, 2025. Not a race photo."
}

const ARLINGTON_STADIUM_2020 = {
  ...CC_BY_SA_4,
  author: "Michael Barera",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Arlington_June_2020_1_(AT%26T_Stadium).jpg",
  seriesScope: "agnostic" as const,
  alt: "AT&T Stadium seen from the street through trees (2020).",
  caption: "AT&T Stadium in Arlington, 2020."
}

const BARBER_FROM_THE_AIR_2017 = {
  ...CC_BY_SA_4,
  author: "BarberVintageMotorsportsMuseum",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Barber_Motorsports_Park,_Birmingham,_Alabama.jpg",
  seriesScope: "agnostic" as const,
  alt: "Aerial view of Barber Motorsports Park, with the museum building, car park and road course in forest (2017).",
  caption: "Barber Motorsports Park from the air, 2017."
}

const BARBER_CIRCUIT_FROM_THE_AIR_2013 = {
  ...CC_BY_SA_2,
  author: "formulanone",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Barber_Motorsports_Park_Aerial_(34804699780).jpg",
  seriesScope: "agnostic" as const,
  alt: "Aerial view of the Barber Motorsports Park road course and pit complex, surrounded by trees (2013).",
  caption: "The Barber road course and pit complex from the air, 2013."
}

const LONG_BEACH_GRAND_PRIX_2022 = {
  ...CC_BY_SA_2,
  author: "sachoben",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Grandstand_(52031234230).jpg",
  seriesScope: ["indycar"] as const,
  alt: "IndyCars race along a Long Beach street, with a grandstand and palm trees behind (2022).",
  caption: "The Long Beach Grand Prix, 2022."
}

const LONG_BEACH_WATERFRONT_2023 = {
  ...CC_BY_SA_4,
  author: "Vision360media",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Choura_Events_Large_Rental_Tent_Built_on_Top_of_Hotel_in_Long_Beach_during_the_Acura_Grand_Prix_of_Long_Beach.jpg",
  seriesScope: ["indycar"] as const,
  alt: "The Long Beach waterfront, marina and beach from a high viewpoint, with a hospitality tent on a rooftop (2023).",
  caption: "The Long Beach waterfront from a hotel, 2023."
}

/** The field heading into the first corner as the 2026 road-course race starts. */
const ROAD_COURSE_TURN_1_START = {
  ...CC_BY_SA_4,
  author: "Michael Barera",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:2026_Sonsio_Grand_Prix_10_(start).jpg",
  seriesScope: ["indycar"] as const,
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
  seriesScope: "agnostic" as const,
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
  seriesScope: ["indycar"] as const,
  alt: "Cars on the hill at Road America in autumn, with a sign bridge over the track and trees in fall colour (2007).",
  caption: "The hill section at Road America in autumn, 2007."
}

const MID_OHIO_TOWER = {
  ...CC_BY_SA_2,
  author: "redlegsfan21",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Mid-Ohio_Sports_Car_Course_(16168219601).jpg",
  seriesScope: ["indycar"] as const,
  alt: "The timing tower and the main straight at Mid-Ohio Sports Car Course during the 2012 IndyCar weekend.",
  caption: "The tower and straight at Mid-Ohio Sports Car Course, 2012."
}

const MARKHAM_AERIAL = {
  ...CC_BY_4,
  author: "Canmenwalker",
  commonsUrl: "https://commons.wikimedia.org/wiki/File:Downtown_Markham_2025.jpg",
  seriesScope: "agnostic" as const,
  alt: "Downtown Markham from the air, with towers, a motorway interchange and parkland (September 2025).",
  caption: "Downtown Markham from the air, 2025."
}

/** The hero and its phone crop share one photograph. */
const KANSAS_FRONT_STRETCH = {
  ...CC_BY_SA_2,
  author: "Balaji",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:The_Kansas_Speedway.jpg",
  seriesScope: ["nascar"] as const,
  alt: "The front stretch and grandstands at Kansas Speedway during the 2010 IndyCar weekend.",
  caption: "The front stretch at Kansas Speedway, 2010."
}

const GATEWAY_RACE_START = {
  ...CC_BY_SA_4,
  author: "Stl66dmk",
  commonsUrl: "https://commons.wikimedia.org/wiki/File:IndyCar_Gateway.jpg",
  seriesScope: ["indycar"] as const,
  alt: "Fans in the grandstand at the start of the 2021 race at World Wide Technology Raceway, with cars on the track at sunset.",
  caption: "The 2021 IndyCar race start at World Wide Technology Raceway."
}

const PORTLAND_ENTRANCE = {
  ...CC_BY_3,
  author: "Tedder",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Portland_International_Raceway_entrance.jpg",
  seriesScope: ["indycar"] as const,
  alt: "The entrance of Portland International Raceway, with flags and a sign bridge over the road (2009).",
  caption: "The entrance to Portland International Raceway, 2009."
}

const MILWAUKEE_STANDS = {
  ...CC_BY_SA_4,
  author: "Michael Barera",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:2024_Hy-Vee_Milwaukee_Mile_250s_079_(Milwaukee_Mile).jpg",
  seriesScope: ["indycar"] as const,
  alt: "Empty grandstand seats and the track at the Milwaukee Mile during race weekend (2024).",
  caption: "Grandstands and the track at the Milwaukee Mile, 2024."
}

const LAGUNA_SECA_CORKSCREW = {
  ...CC_BY_SA_3,
  author: "菅野崇",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Laguna_Seca's_Corkscrew_-_2014_(2).jpg",
  seriesScope: "agnostic" as const,
  alt: "The Corkscrew at WeatherTech Raceway Laguna Seca seen from above, with golden hills beyond (2014).",
  caption: "The Corkscrew at Laguna Seca, 2014."
}

/** A cleared photograph stored in its circuit's folder, named for the picture. */
const filled = (
  photo: ClearedPhoto,
  slug: string,
  base: string
): IndyCarPhotoImage => ({
  ...photo,
  src: `/images/circuits/${slug}/${base}-hero-1800.webp`,
  srcSet: `/images/circuits/${slug}/${base}.webp 1600w, /images/circuits/${slug}/${base}-hero-1800.webp 1800w`,
  width: 1800,
  height: 1012
})

const BARBER_ENTRANCE_2020 = {
  ...CC_BY_SA_4,
  author: "Cullen Steber",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Barber_Motorsports_Park_Enterance.jpg",
  seriesScope: "agnostic" as const,
  caption:
    "The entrance to Barber Motorsports Park and its museum, Birmingham, Alabama (2020).",
  alt: "High view down the tree-lined entrance road to Barber Motorsports Park, with the Barber sign beside the road."
}

const MONTMELO_CIRCUIT_AERIAL_2023 = {
  author: "Government of Catalonia",
  licence: "Generalitat de Catalunya legal notice",
  licenceUrl:
    "https://commons.wikimedia.org/wiki/File:Dispositiu_especial_per_al_Gran_Premi_de_MotoGP_al_Circuit_de_Barcelona-Catalunya_(31-08-2023).JPG",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Dispositiu_especial_per_al_Gran_Premi_de_MotoGP_al_Circuit_de_Barcelona-Catalunya_(31-08-2023).JPG",
  seriesScope: ["motogp"] as const,
  creditDate: "August 31, 2023",
  caption:
    "Circuit de Barcelona-Catalunya from the air, with the car parks and access roads around the track (2023).",
  alt: "Aerial view of the Circuit de Barcelona-Catalunya at Montmeló, with large car parks and a main road beside the track."
}

const IMS_ENTRANCE_ARCH_2011 = {
  ...CC_BY_2,
  author: "momentcaptured1",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Indianapolis_Motor_Speedway_Entrance_(5871853796).jpg",
  seriesScope: "agnostic" as const,
  caption: "The entrance arch at Indianapolis Motor Speedway (2011).",
  alt: "Visitors walk under the Indianapolis Motor Speedway entrance arch topped with the wing-and-wheel logo."
}

const KANSAS_AERIAL_PARKING_2018 = {
  ...CC_BY_SA_2,
  author: "elisfkc",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Village_West_(43710026305).jpg",
  seriesScope: "agnostic" as const,
  caption:
    "Kansas Speedway and the Village West district from the air (2018).",
  alt: "Aerial view of the Kansas Speedway oval with parking fields, roads and the surrounding Village West district."
}

const MID_OHIO_TURN_8_AUTUMN_2019 = {
  ...CC0,
  author: "Robert Yorde",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Over_the_Hill_(49012864917).jpg",
  seriesScope: ["indycar"] as const,
  caption:
    "Autumn at Mid-Ohio Sports Car Course, in the Ohio countryside near Lexington (2019).",
  alt: "A sports racer on the Mid-Ohio circuit under autumn-coloured trees, seen over a grass verge."
}

const WISCONSIN_FAIR_ENTRANCE_2015 = {
  ...CC_BY_3,
  author: "Corey Coyle",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Wisconsin_State_Fair_Main_Entrance_-_panoramio.jpg",
  seriesScope: "agnostic" as const,
  caption:
    "The main entrance arch at Wisconsin State Fair Park, home of the Milwaukee Mile (2015).",
  alt: "Brick entrance arch with tall spires over the main gate at Wisconsin State Fair Park."
}

const PHOENIX_FANS_WALKING_2020 = {
  ...CC_BY_2,
  author: "Zach Catanzareti Photo",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Fans_enter_phoenix_raceway_(50582617977).jpg",
  seriesScope: ["nascar"] as const,
  caption:
    "Fans walk in towards the grandstands at Phoenix Raceway on race day (2020).",
  alt: "Fans walking along the paved concourse towards the tall grandstand at Phoenix Raceway on a sunny day."
}

const PORTLAND_DELTA_PARK_STATION_2009 = {
  ...CC_BY_SA_3,
  author: "Finetooth",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Delta_Park_MAX_station.jpg",
  seriesScope: "agnostic" as const,
  caption:
    "Delta Park/Vanport MAX station, the light-rail stop near Portland International Raceway (2009).",
  alt: "MAX light-rail platform with the Expo Center sign at Delta Park/Vanport station."
}

const ROAD_AMERICA_HILLSIDE_2023 = {
  ...CC_BY_SA_4,
  author: "Michael Barera",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Road_America_June_2023_03_(turn_5).jpg",
  seriesScope: ["indycar"] as const,
  caption:
    "Spectators and golf carts on the grass banks above the track at Road America (2023).",
  alt: "Grass bank at Road America with golf carts, a canopy and camp chairs, looking across the track to the wooded hill beyond."
}

const DFW_SKYLINK_TERMINAL_D_2024 = {
  ...CC_BY_SA_4,
  author: "Moki8",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:American_Airlines_N917NN_and_Skylink_People_Mover_at_DFW.jpg",
  seriesScope: "agnostic" as const,
  caption:
    "An American Airlines Boeing 737 in AirCal heritage livery and the Skylink people mover at Dallas Fort Worth International Airport Terminal D (June 2024).",
  alt: "An American Airlines Boeing 737 in AirCal heritage livery at Dallas Fort Worth International Airport Terminal D, with a two-car Skylink people mover on its elevated guideway behind it."
}

const DETROIT_PEOPLE_MOVER_2025 = {
  ...CC_BY_SA_4,
  author: "42-BRT",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Renaissance_Center_station_on_Detroit_People_Mover,_exterior_with_train_(2025)_(3).jpg",
  seriesScope: "agnostic" as const,
  caption:
    "Renaissance Center station on the Detroit People Mover, which runs free around downtown (2025).",
  alt: "Detroit People Mover station in front of the Renaissance Center towers."
}

const LONG_BEACH_DOWNTOWN_STATION_2023 = {
  ...CC0,
  author: "OrdinaryScarlett",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Downtown_Long_Beach_station_platform,_November_2023.jpg",
  seriesScope: "agnostic" as const,
  caption: "Downtown Long Beach station on the Metro A Line (2023).",
  alt: "Platform at Downtown Long Beach station with the Metro \"M\" sign and a waiting train."
}

const MARKHAM_GO_STATION_2026 = {
  ...CC_BY_SA_4,
  author: "Dillan Payne",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Unionville_GO_Station,_October_24_2026_(01).jpg",
  seriesScope: "agnostic" as const,
  caption: "Unionville GO Station in Markham, Ontario (2026).",
  alt: "Brick and green-roofed Unionville GO Station building with traffic cones in front."
}

const ST_PETE_AIRPORT_ENTRANCE_2023 = {
  ...CC_BY_SA_4,
  author: "GRALISTAIR",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:St_Pete_Clearwater_airport.jpg",
  seriesScope: "agnostic" as const,
  caption:
    "The entrance sign at St. Pete-Clearwater International Airport (2023).",
  alt: "St. Pete-Clearwater International Airport entrance sign with palm trees and blue sky."
}

const LAGUNA_SECA_PARKING_BRIDGE_2011 = {
  ...CC_BY_SA_2,
  author: "Bill Abbott",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Flickr_-_wbaiv_-_DSC_0015.jpg",
  seriesScope: ["indycar"] as const,
  caption:
    "Car parks, spectator banks and the paddock bridge at Laguna Seca, seen from above the track (2011).",
  alt: "View over a packed car park and spectator hillside at Laguna Seca, with a tyre-branded arch over the track in the foreground."
}

const STL_LAMBERT_TERMINAL_2023 = {
  ...CC_BY_SA_2,
  author: "w_lemay",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Terminal_1,_St._Louis_Lambert_International_Airport,_St._Louis,_MO_-_52831858102.jpg",
  seriesScope: "agnostic" as const,
  caption:
    "St. Louis Lambert International Airport, Terminal 1 and the control tower (2023).",
  alt: "St. Louis Lambert International Airport Terminal 1 curved roofs and the control tower under a blue sky."
}

const IMS_CARB_DAY_FRONT_STRETCH_2010 = {
  ...CC_BY_SA_2,
  author: "redlegsfan21",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Indianapolis_Motor_Speedway_(15982572368).jpg",
  seriesScope: ["indycar"] as const,
  caption:
    "Looking down the front straight toward the Pagoda at Indianapolis Motor Speedway (2010).",
  alt: "The Indianapolis Motor Speedway front straight with its grandstands, pit road and the Pagoda in the distance."
}

const MID_OHIO_START_FINISH_TOWER_2014 = {
  ...CC_BY_SA_2,
  author: "Todd Fowler",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Finish_Line_(15508353985).jpg",
  seriesScope: ["indycar"] as const,
  caption: "The start/finish tower and pit lane at Mid-Ohio Sports Car Course (2014).",
  alt: "Red-roofed timing tower beside the Mid-Ohio start/finish straight, with the pit wall and trees behind."
}

const PORTLAND_FERRUCCI_2018 = {
  ...CC_BY_SA_4,
  author: "Talladega87",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Ferrucci_Portland_2018.jpg",
  seriesScope: ["indycar"] as const,
  caption:
    "An IndyCar leaves pit lane during testing at Portland International Raceway (2018).",
  alt: "Purple IndyCar leaving the pits at Portland International Raceway with grandstand fencing behind."
}

const ST_PETERSBURG_TURN_10_MARINA_2012 = {
  ...CC_BY_SA_3,
  author: "John O'Neill",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:2012_Honda_Grand_Prix_of_St._Petersburg_Panorama_of_corner_10.png",
  seriesScope: ["indycar"] as const,
  caption:
    "Turn 10 on the St. Petersburg street circuit, looking across the marina toward the downtown skyline (March 2012).",
  alt: "Turn 10 of the St. Petersburg street circuit lined with sponsor barriers, looking across the marina and boats toward the downtown skyline under blue sky and clouds."
}

const IMS_RACE_DAY_FANS_2011 = {
  ...CC_BY_2,
  author: "momentcaptured1",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Indy_500_fans_-_Race_Day_-_2011_(5815711999).jpg",
  seriesScope: ["indycar"] as const,
  caption:
    "Fans in the grandstands on race day at the Indianapolis 500 (2011).",
  alt: "Fans packed into the grandstands along the Indianapolis Motor Speedway front stretch with the Pagoda beyond."
}

const ST_PETE_CROWD_TO_SEATS_2011 = {
  ...CC_BY_2,
  author: "Valder137",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Crowd_heads_to_Seats_Prerace_GPSP_27March2011_(14676597956).jpg",
  seriesScope: ["indycar"] as const,
  caption:
    "The crowd heads for the seats before the race at the Honda Grand Prix of St. Petersburg (2011).",
  alt: "Crowds walk along a spectator concourse at the St. Petersburg Grand Prix, with a Ferris wheel and a domed building behind."
}

const PORTLAND_MUNOZ_2018 = {
  ...CC_BY_SA_4,
  author: "Talladega87",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Munoz_at_Portland.jpg",
  seriesScope: ["indycar"] as const,
  caption:
    "Spectators watch IndyCar from the stands at Portland International Raceway (2018).",
  alt: "IndyCar passing the pit wall at Portland International Raceway with spectators on the grandstand behind."
}

const MID_OHIO_ESSES_SPECTATOR_BANK_2014 = {
  ...CC_BY_SA_2,
  author: "Todd Fowler",
  commonsUrl:
    "https://commons.wikimedia.org/wiki/File:Entering_the_Esses_(15508203675).jpg",
  seriesScope: ["nascar"] as const,
  caption:
    "Spectators on the grass bank watch the cars through the Esses at Mid-Ohio Sports Car Course (2014).",
  alt: "Crowd in camp chairs on a grass bank at Mid-Ohio watching cars on the track, with a grandstand in the distance."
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
      seriesScope: ["indycar"] as const,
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
      seriesScope: ["indycar"] as const,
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
      seriesScope: ["indycar"] as const,
      alt: "A fan entrance at Indianapolis Motor Speedway, with the venue name across the facade (2017).",
      caption:
        "A fan entrance at Indianapolis Motor Speedway, with the venue name across the facade (2017).",
      src: `${IMS}/indycar-getting-there-1600.webp`,
      srcSet: `${IMS}/indycar-getting-there-960.webp 960w, ${IMS}/indycar-getting-there-1600.webp 1600w`,
      width: 1600,
      height: 900
    },
    overview: filled(
      IMS_CARB_DAY_FRONT_STRETCH_2010,
      "indianapolis-motor-speedway",
      "ims-carb-day-front-stretch-2010"
    ),
    "where-to-sit": filled(
      IMS_RACE_DAY_FANS_2011,
      "indianapolis-motor-speedway",
      "ims-race-day-fans-2011"
    )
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
      seriesScope: "agnostic" as const,
      alt: "Aerial view of the first corners at Circuit de Barcelona-Catalunya, with the hills beyond (2023).",
      caption:
        "Aerial view of the first corners at Circuit de Barcelona-Catalunya, with the hills beyond (2023).",
      src: `${BCN}/indycar-overview-1800.webp`,
      srcSet: `${BCN}/indycar-overview-1600.webp 1600w, ${BCN}/indycar-overview-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "getting-there": filled(
      MONTMELO_CIRCUIT_AERIAL_2023,
      "circuit-de-barcelona-catalunya",
      "montmelo-circuit-aerial-car-parks-2023"
    )
  },
  // Batch A. St. Petersburg has its hero only: no overview or getting-there
  // photograph has been cleared, and the same is true of getting there at
  // the other four. Barber's entrance photograph waits on a check that its
  // sign is still current. Those places stay as tracked placeholders.
  "streets-of-st-petersburg": {
    ...hero(
      ST_PETERSBURG_WATERFRONT_2012,
      "st-petersburg-street-circuit-waterfront-2012"
    ),
    overview: filled(
      ST_PETERSBURG_TURN_10_MARINA_2012,
      "streets-of-st-petersburg",
      "st-petersburg-turn-10-marina-2012"
    ),
    "getting-there": filled(
      ST_PETE_AIRPORT_ENTRANCE_2023,
      "streets-of-st-petersburg",
      "st-pete-clearwater-airport-entrance-2023"
    ),
    "where-to-sit": {
      ...ST_PETE_CROWD_TO_SEATS_2011,
      src: "/images/circuits/streets-of-st-petersburg/st-pete-crowd-to-seats-2011.webp",
      width: 1200,
      height: 675
    }
  },
  "phoenix-raceway": {
    ...hero(PHOENIX_FROM_THE_HILL_2017, "phoenix-raceway-oval-from-hill-2017"),
    overview: overview(PHOENIX_FROM_MONUMENT_HILL_2016, "phoenix-raceway"),
    "getting-there": filled(
      PHOENIX_FANS_WALKING_2020,
      "phoenix-raceway",
      "phoenix-raceway-fans-walking-to-grandstand-2020"
    )
  },
  "streets-of-arlington": {
    ...hero(
      ARLINGTON_GLOBE_LIFE_FIELD_2025,
      "arlington-globe-life-field-exterior-2025"
    ),
    overview: overview(ARLINGTON_STADIUM_2020, "streets-of-arlington"),
    "getting-there": filled(
      DFW_SKYLINK_TERMINAL_D_2024,
      "streets-of-arlington",
      "dfw-airport-skylink-terminal-d-2024"
    )
  },
  "barber-motorsports-park": {
    ...hero(BARBER_FROM_THE_AIR_2017, "barber-motorsports-park-aerial-2017"),
    overview: overview(
      BARBER_CIRCUIT_FROM_THE_AIR_2013,
      "barber-motorsports-park"
    ),
    "getting-there": filled(
      BARBER_ENTRANCE_2020,
      "barber-motorsports-park",
      "barber-motorsports-park-entrance-2020"
    )
  },
  "streets-of-long-beach": {
    ...hero(
      LONG_BEACH_GRAND_PRIX_2022,
      "long-beach-grand-prix-grandstand-2022"
    ),
    overview: overview(LONG_BEACH_WATERFRONT_2023, "streets-of-long-beach"),
    "getting-there": filled(
      LONG_BEACH_DOWNTOWN_STATION_2023,
      "streets-of-long-beach",
      "long-beach-downtown-station-2023"
    )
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
      seriesScope: ["indycar"] as const,
      alt: "IndyCars at the start of the 2026 Sonsio Grand Prix at Indianapolis Motor Speedway, seen from a grandstand with the crowd behind.",
      caption:
        "The start of the 2026 Sonsio Grand Prix at Indianapolis Motor Speedway.",
      src: `${ROAD_COURSE}/indycar-overview-1800.webp`,
      srcSet: `${ROAD_COURSE}/indycar-overview-1600.webp 1600w, ${ROAD_COURSE}/indycar-overview-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "getting-there": filled(
      IMS_ENTRANCE_ARCH_2011,
      "indianapolis-motor-speedway-road-course",
      "ims-entrance-arch-2011"
    )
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
      seriesScope: "agnostic" as const,
      alt: "Hart Plaza and the downtown Detroit skyline on a foggy day (December 2025).",
      caption: "Hart Plaza and downtown Detroit, December 2025.",
      src: `${DETROIT}/indycar-overview-1800.webp`,
      srcSet: `${DETROIT}/indycar-overview-1600.webp 1600w, ${DETROIT}/indycar-overview-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "getting-there": filled(
      DETROIT_PEOPLE_MOVER_2025,
      "streets-of-detroit",
      "detroit-people-mover-renaissance-center-2025"
    )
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
      seriesScope: "agnostic" as const,
      alt: "The Road America frontstretch and pit lane seen from a bridge under a blue sky (2007).",
      caption: "The frontstretch and pit lane at Road America, 2007.",
      src: `${ROAD_AMERICA}/indycar-overview-1800.webp`,
      srcSet: `${ROAD_AMERICA}/indycar-overview-1600.webp 1600w, ${ROAD_AMERICA}/indycar-overview-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "getting-there": filled(
      ROAD_AMERICA_HILLSIDE_2023,
      "road-america",
      "road-america-hillside-viewing-area-2023"
    )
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
    },
    overview: filled(
      MID_OHIO_START_FINISH_TOWER_2014,
      "mid-ohio-sports-car-course",
      "mid-ohio-start-finish-tower-2014"
    ),
    "getting-there": filled(
      MID_OHIO_TURN_8_AUTUMN_2019,
      "mid-ohio-sports-car-course",
      "mid-ohio-turn-8-autumn-2019"
    ),
    "where-to-sit": filled(
      MID_OHIO_ESSES_SPECTATOR_BANK_2014,
      "mid-ohio-sports-car-course",
      "mid-ohio-esses-spectator-bank-2014"
    )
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
      seriesScope: "agnostic" as const,
      alt: "Enterprise Boulevard in Markham on a clear day, outside race week (October 2025).",
      caption:
        "Enterprise Boulevard in Markham, photographed in October 2025.",
      src: `${MARKHAM}/indycar-overview-1800.webp`,
      srcSet: `${MARKHAM}/indycar-overview-1600.webp 1600w, ${MARKHAM}/indycar-overview-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "getting-there": filled(
      MARKHAM_GO_STATION_2026,
      "streets-of-markham",
      "markham-unionville-go-station-2026"
    )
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
      seriesScope: "agnostic" as const,
      alt: "Aerial view of Kansas Speedway, with the tri-oval, infield and grandstands (2021).",
      caption: "Kansas Speedway from the air, 2021.",
      src: `${KANSAS}/kansas-speedway-aerial-2021-hero-1800.webp`,
      srcSet: `${KANSAS}/kansas-speedway-aerial-2021.webp 1600w, ${KANSAS}/kansas-speedway-aerial-2021-hero-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "getting-there": filled(
      KANSAS_AERIAL_PARKING_2018,
      "kansas-speedway",
      "kansas-speedway-aerial-parking-2018"
    )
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
      seriesScope: ["nascar"] as const,
      alt: "A spotter tower and grandstand beside the oval at World Wide Technology Raceway (2014).",
      caption:
        "A spotter tower and grandstand beside the oval at World Wide Technology Raceway, 2014.",
      src: `${GATEWAY}/gateway-spotter-tower-2014-hero-1800.webp`,
      srcSet: `${GATEWAY}/gateway-spotter-tower-2014.webp 1600w, ${GATEWAY}/gateway-spotter-tower-2014-hero-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "getting-there": filled(
      STL_LAMBERT_TERMINAL_2023,
      "world-wide-technology-raceway-gateway",
      "stl-lambert-terminal-1-2023"
    )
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
    },
    overview: filled(
      PORTLAND_FERRUCCI_2018,
      "portland-international-raceway",
      "portland-indycar-test-ferrucci-2018"
    ),
    "getting-there": filled(
      PORTLAND_DELTA_PARK_STATION_2009,
      "portland-international-raceway",
      "portland-max-delta-park-station-2009"
    ),
    "where-to-sit": filled(
      PORTLAND_MUNOZ_2018,
      "portland-international-raceway",
      "portland-indycar-munoz-2018"
    )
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
      seriesScope: "agnostic" as const,
      alt: "The Milwaukee Mile infield apron and grandstand at Wisconsin State Fair Park, with fairground rides behind (2023).",
      caption: "The Milwaukee Mile and the State Fair grounds, 2023.",
      src: `${MILWAUKEE}/milwaukee-mile-state-fair-park-2023-hero-1800.webp`,
      srcSet: `${MILWAUKEE}/milwaukee-mile-state-fair-park-2023.webp 1600w, ${MILWAUKEE}/milwaukee-mile-state-fair-park-2023-hero-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "getting-there": filled(
      WISCONSIN_FAIR_ENTRANCE_2015,
      "milwaukee-mile",
      "wisconsin-state-fair-park-main-entrance-2015"
    )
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
      seriesScope: "agnostic" as const,
      alt: "WeatherTech Raceway Laguna Seca and a tower seen from the hillside (2014).",
      caption: "Laguna Seca from the hillside, 2014.",
      src: `${LAGUNA_SECA}/laguna-seca-circuit-overview-2014-hero-1800.webp`,
      srcSet: `${LAGUNA_SECA}/laguna-seca-circuit-overview-2014.webp 1600w, ${LAGUNA_SECA}/laguna-seca-circuit-overview-2014-hero-1800.webp 1800w`,
      width: 1800,
      height: 1012
    },
    "getting-there": filled(
      LAGUNA_SECA_PARKING_BRIDGE_2011,
      "weathertech-raceway-laguna-seca",
      "laguna-seca-parking-and-paddock-bridge-2011"
    )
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
    "/images/circuits/streets-of-long-beach/indycar-overview-mobile.webp",
  "indianapolis-motor-speedway-road-course": `${ROAD_COURSE}/indycar-overview-mobile.webp`,
  "streets-of-detroit": `${DETROIT}/indycar-overview-mobile.webp`,
  "road-america": `${ROAD_AMERICA}/indycar-overview-mobile.webp`,
  "streets-of-markham": `${MARKHAM}/indycar-overview-mobile.webp`,
  "kansas-speedway": `${KANSAS}/kansas-speedway-aerial-2021-mobile.webp`,
  "world-wide-technology-raceway-gateway": `${GATEWAY}/gateway-spotter-tower-2014-mobile.webp`,
  "milwaukee-mile": `${MILWAUKEE}/milwaukee-mile-state-fair-park-2023-mobile.webp`,
  "weathertech-raceway-laguna-seca": `${LAGUNA_SECA}/laguna-seca-circuit-overview-2014-mobile.webp`,
  "indianapolis-motor-speedway": `${IMS}/ims-carb-day-front-stretch-2010-mobile.webp`,
  "mid-ohio-sports-car-course":
    "/images/circuits/mid-ohio-sports-car-course/mid-ohio-start-finish-tower-2014-mobile.webp",
  "portland-international-raceway":
    "/images/circuits/portland-international-raceway/portland-indycar-test-ferrucci-2018-mobile.webp",
  "streets-of-st-petersburg":
    "/images/circuits/streets-of-st-petersburg/st-petersburg-turn-10-marina-2012-mobile.webp"
}

/** The where-to-sit photograph has its own crop for phones. */
export const INDYCAR_WHERE_TO_SIT_MOBILE_SRC: Readonly<
  Record<string, string>
> = {
  "indianapolis-motor-speedway": `${IMS}/ims-race-day-fans-2011-mobile.webp`,
  "mid-ohio-sports-car-course":
    "/images/circuits/mid-ohio-sports-car-course/mid-ohio-esses-spectator-bank-2014-mobile.webp",
  "portland-international-raceway":
    "/images/circuits/portland-international-raceway/portland-indycar-munoz-2018-mobile.webp",
  "streets-of-st-petersburg":
    "/images/circuits/streets-of-st-petersburg/st-pete-crowd-to-seats-2011-mobile.webp"
}

/**
 * The credit as one line of plain text. CC BY and BY-SA licences ask for the
 * crop to be said; CC0 asks for nothing.
 */
export function indyCarPhotoCreditLine(photo: IndyCarPhotoImage): string {
  if (photo.creditDate) {
    return `Photo: ${photo.author}, ${photo.licence}, ${photo.creditDate}, via Wikimedia Commons`
  }
  const cropped = creditNotesCrop(photo) ? " (cropped)" : ""
  return `Photo: ${photo.author}, ${photo.licence}${cropped}, via Wikimedia Commons`
}
