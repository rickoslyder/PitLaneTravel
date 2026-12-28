/**
 * Photographs of the NASCAR venues, for the series hub and the race pages.
 *
 * Each is a Wikimedia Commons file with a reusable licence (no NC or ND),
 * read on the file page on `licenceCheckedOn`, and each shows the venue it is
 * filed under. A venue with no usable photograph has no entry: its card draws
 * the track-type tile instead. Files are in public/images/nascar/<venue slug>/.
 * The same photograph is never filed under two venues; the test in
 * lib/circuit-photo-uniqueness.test.ts checks it.
 */

import {
  INDYCAR_VENUE_PHOTOS,
  type IndyCarPhotoImage
} from "@/data/indycar-venue-photos"
// Only the two circuits reused below: the race cards load this file in the
// browser, and data/circuit-photos.ts holds every circuit's records.
import circuitOfTheAmericas from "@/data/circuit-photos/circuit-of-the-americas"
import nashvilleSuperspeedway from "@/data/circuit-photos/nashville-superspeedway"
import { circuitPhotoSrc, circuitPhotoSrcSet } from "@/data/circuit-photo-src"

export type NascarVenuePhoto = IndyCarPhotoImage & {
  /** The day the licence was read on the Commons file page, `yyyy-MM-dd`. */
  licenceCheckedOn: string
}

/** Photographs by venue slug (the slug of the circuit name). */
export const NASCAR_VENUE_PHOTOS: Record<string, NascarVenuePhoto> = {
  "daytona-international-speedway": {
    alt: "The pit road and tri-oval grandstand at Daytona International Speedway under a clear blue sky, with the World Center of Racing building above the checkered seating.",
    caption:
      "Pit road and the tri-oval grandstand at Daytona International Speedway (2024).",
    author: "JazzyJoeyD",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Daytona_Speedway_Grandstand_and_Suites.jpg",
    seriesScope: "agnostic",
    src: "/images/nascar/daytona-international-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/daytona-international-speedway/photo-640.webp 640w, /images/nascar/daytona-international-speedway/photo-1280.webp 1280w, /images/nascar/daytona-international-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1081,
    licenceCheckedOn: "2026-12-15"
  },
  "echopark-speedway": {
    alt: "The main front-stretch grandstand and press tower under a clear sky, with the red sign from when the track was named Atlanta Motor Speedway.",
    caption:
      "The main grandstand in 2008, when the track was still named Atlanta Motor Speedway.",
    author: "Hans J E",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:2008_Atlanta_Motor_Speedway_Oct_26_Pep_Boys_500_(70)_(2977344225).jpg",
    seriesScope: "agnostic",
    src: "/images/nascar/echopark-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/echopark-speedway/photo-640.webp 640w, /images/nascar/echopark-speedway/photo-1280.webp 1280w, /images/nascar/echopark-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1286,
    licenceCheckedOn: "2026-12-15"
  },
  "darlington-raceway": {
    alt: "The empty front stretch at Darlington Raceway seen over rows of grandstand seats, with DARLINGTON S.C. lettered on the wall and the infield and tree line beyond.",
    caption: "Darlington Raceway from the grandstand (2021).",
    author: "Senior Master Sgt. Edward Snyder, US National Guard",
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:South_Carolina_National_Guard_teams_up_with_second_Darlington_Raceway_COVID_vaccination_event_(16).jpg",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:South_Carolina_National_Guard_teams_up_with_second_Darlington_Raceway_COVID_vaccination_event_(16).jpg",
    seriesScope: ["nascar"],
    src: "/images/nascar/darlington-raceway/photo-1920.webp",
    srcSet:
      "/images/nascar/darlington-raceway/photo-640.webp 640w, /images/nascar/darlington-raceway/photo-1280.webp 1280w, /images/nascar/darlington-raceway/photo-1920.webp 1920w",
    width: 1920,
    height: 1280,
    licenceCheckedOn: "2026-12-15"
  },
  "bristol-motor-speedway": {
    alt: "A raised view across the whole bowl at Bristol Motor Speedway: the high-banked oval, the infield and the grandstands that ring it.",
    caption: "The Bristol Motor Speedway bowl from the stands (2013).",
    author: "CDJudd76",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Bristol_Motor_Speedway.jpeg",
    seriesScope: ["nascar"],
    src: "/images/nascar/bristol-motor-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/bristol-motor-speedway/photo-640.webp 640w, /images/nascar/bristol-motor-speedway/photo-1280.webp 1280w, /images/nascar/bristol-motor-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1440,
    licenceCheckedOn: "2026-12-15"
  },
  "martinsville-speedway": {
    alt: "The main grandstand and press box at Martinsville Speedway seen from the infield, with the empty track and yellow-lined paving in front and the scoring pylon to the left.",
    caption:
      "The main grandstand at Martinsville Speedway from the infield (2011).",
    author: "GalaxyTrooper",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Martinsville_Speedway,_September_2011.JPG",
    seriesScope: "agnostic",
    src: "/images/nascar/martinsville-speedway/photo-1778.webp",
    srcSet:
      "/images/nascar/martinsville-speedway/photo-640.webp 640w, /images/nascar/martinsville-speedway/photo-1280.webp 1280w, /images/nascar/martinsville-speedway/photo-1778.webp 1778w",
    width: 1778,
    height: 1000,
    licenceCheckedOn: "2026-12-15"
  },
  "talladega-superspeedway": {
    alt: "An aerial view of Talladega Superspeedway: the long tri-oval ringed by infield camping lots, with the front-stretch grandstand and pit road along the bottom edge and no cars on the track.",
    caption: "Talladega Superspeedway from the air (2007).",
    author: "AuburnPilot",
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:TalladegaSuperspeedway2.jpg",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:TalladegaSuperspeedway2.jpg",
    seriesScope: "agnostic",
    src: "/images/nascar/talladega-superspeedway/photo-1920.webp",
    srcSet:
      "/images/nascar/talladega-superspeedway/photo-640.webp 640w, /images/nascar/talladega-superspeedway/photo-1280.webp 1280w, /images/nascar/talladega-superspeedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1440,
    licenceCheckedOn: "2026-12-15"
  },
  "texas-motor-speedway": {
    alt: "An aerial view of Texas Motor Speedway in Fort Worth, with the oval, the grandstands, the infield and the car parks around it.",
    caption: "Texas Motor Speedway from the air (2023).",
    author: "Murphpics",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:TexasMotorSpeedway23.jpg",
    seriesScope: "agnostic",
    src: "/images/nascar/texas-motor-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/texas-motor-speedway/photo-640.webp 640w, /images/nascar/texas-motor-speedway/photo-1280.webp 1280w, /images/nascar/texas-motor-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1081,
    licenceCheckedOn: "2026-12-15"
  },
  "las-vegas-motor-speedway": {
    alt: "The main grandstand at Las Vegas Motor Speedway with the track name across the top and on the start-finish wall.",
    caption: "The main grandstand at Las Vegas Motor Speedway (2009).",
    author: "Rik",
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:LVMS_Main_Grandstand.JPG",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:LVMS_Main_Grandstand.JPG",
    seriesScope: "agnostic",
    src: "/images/nascar/las-vegas-motor-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/las-vegas-motor-speedway/photo-640.webp 640w, /images/nascar/las-vegas-motor-speedway/photo-1280.webp 1280w, /images/nascar/las-vegas-motor-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1440,
    licenceCheckedOn: "2026-12-15"
  },
  "charlotte-motor-speedway": {
    alt: "Rows of empty grandstand seats curving along the front stretch at Charlotte Motor Speedway under a blue sky.",
    caption:
      "Grandstand seating along the front stretch at Charlotte Motor Speedway (2012).",
    author: "Chad Davis",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Charlotte_Motor_Speedway_(52617218217).jpg",
    seriesScope: "agnostic",
    src: "/images/nascar/charlotte-motor-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/charlotte-motor-speedway/photo-640.webp 640w, /images/nascar/charlotte-motor-speedway/photo-1280.webp 1280w, /images/nascar/charlotte-motor-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1280,
    licenceCheckedOn: "2026-12-15"
  },
  "north-wilkesboro-speedway": {
    alt: "The press box lettered The Legend Lives On and rows of empty grandstand seats above the banked turn at North Wilkesboro Speedway.",
    caption:
      "The press box and grandstand at North Wilkesboro Speedway (2025).",
    author: "CavsFan45",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:North_Wilkesboro_Speedway_2025-17.jpg",
    seriesScope: ["nascar"],
    src: "/images/nascar/north-wilkesboro-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/north-wilkesboro-speedway/photo-640.webp 640w, /images/nascar/north-wilkesboro-speedway/photo-1280.webp 1280w, /images/nascar/north-wilkesboro-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1440,
    licenceCheckedOn: "2026-12-15"
  },
  "pocono-raceway": {
    alt: "The scoring pylon, pit road and the long front-stretch grandstand at Pocono Raceway under a bright sky.",
    caption: "Pit road and the grandstand at Pocono Raceway (2017).",
    author: "Zach Catanzareti Photo",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Pocono_(36180075901).jpg",
    seriesScope: ["nascar"],
    src: "/images/nascar/pocono-raceway/photo-1920.webp",
    srcSet:
      "/images/nascar/pocono-raceway/photo-640.webp 640w, /images/nascar/pocono-raceway/photo-1280.webp 1280w, /images/nascar/pocono-raceway/photo-1920.webp 1920w",
    width: 1920,
    height: 1343,
    licenceCheckedOn: "2026-12-15"
  },
  "michigan-international-speedway": {
    alt: "The front stretch at Michigan International Speedway from the infield, with the red and yellow striped grandstands under a deep blue sky.",
    caption:
      "The front stretch at Michigan International Speedway from the infield (2014).",
    author: "N8huckins",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:MIS_front_stretch_from_infield.JPG",
    seriesScope: ["nascar"],
    src: "/images/nascar/michigan-international-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/michigan-international-speedway/photo-640.webp 640w, /images/nascar/michigan-international-speedway/photo-1280.webp 1280w, /images/nascar/michigan-international-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1440,
    licenceCheckedOn: "2026-12-15"
  },
  "chicagoland-speedway": {
    alt: "The grandstand, tower and light poles at Chicagoland Speedway seen across a lawn on an overcast day.",
    caption:
      "The grandstand and tower at Chicagoland Speedway from outside the fence (2016).",
    author: "Adam Moss",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Chicagoland_Speedway_(29658887840).jpg",
    seriesScope: "agnostic",
    src: "/images/nascar/chicagoland-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/chicagoland-speedway/photo-640.webp 640w, /images/nascar/chicagoland-speedway/photo-1280.webp 1280w, /images/nascar/chicagoland-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1440,
    licenceCheckedOn: "2026-12-15"
  },
  "sonoma-raceway": {
    alt: "The green main grandstand and the Sonoma Raceway sign above the pit area, with hills beyond.",
    caption: "The main grandstand and pit area at Sonoma Raceway (2024).",
    author: "LumensPixelsFrames",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Sonoma_Raceway_March_2024.jpg",
    seriesScope: "agnostic",
    src: "/images/nascar/sonoma-raceway/photo-1920.webp",
    srcSet:
      "/images/nascar/sonoma-raceway/photo-640.webp 640w, /images/nascar/sonoma-raceway/photo-1280.webp 1280w, /images/nascar/sonoma-raceway/photo-1920.webp 1920w",
    width: 1920,
    height: 1280,
    licenceCheckedOn: "2026-12-15"
  },
  "homestead-miami-speedway": {
    alt: "A wide view of Homestead-Miami Speedway from the grandstand: the front stretch, the pit lane and the welcome tower.",
    caption:
      "The front stretch and welcome tower at Homestead-Miami Speedway (2015).",
    author: "Chad Sparkes",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Homestead_Miami_Speedway_Panaramic_(22692235444).jpg",
    seriesScope: ["nascar"],
    src: "/images/nascar/homestead-miami-speedway/photo-1754.webp",
    srcSet:
      "/images/nascar/homestead-miami-speedway/photo-640.webp 640w, /images/nascar/homestead-miami-speedway/photo-1280.webp 1280w, /images/nascar/homestead-miami-speedway/photo-1754.webp 1754w",
    width: 1754,
    height: 877,
    licenceCheckedOn: "2026-12-15"
  },
  "dover-motor-speedway": {
    alt: "An aerial view of Dover Motor Speedway, the concrete oval with the hotel and casino beside the grandstand.",
    caption: "Dover Motor Speedway from the air (2025).",
    author: "Quintin Soloviev",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:NASCAR_Dover_Motor_Speedway.jpg",
    seriesScope: "agnostic",
    src: "/images/nascar/dover-motor-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/dover-motor-speedway/photo-640.webp 640w, /images/nascar/dover-motor-speedway/photo-1280.webp 1280w, /images/nascar/dover-motor-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1344,
    licenceCheckedOn: "2026-12-15"
  },
  "richmond-raceway": {
    alt: "The Richmond track grandstand and tower seen across the infield garage area, with team haulers lined up.",
    caption:
      "The grandstand and infield garages at Richmond, then named Richmond International Raceway (2007).",
    author: "Kev",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Richmond_International_Raceway_from_stands.jpg",
    seriesScope: ["nascar"],
    src: "/images/nascar/richmond-raceway/photo-1920.webp",
    srcSet:
      "/images/nascar/richmond-raceway/photo-640.webp 640w, /images/nascar/richmond-raceway/photo-1280.webp 1280w, /images/nascar/richmond-raceway/photo-1920.webp 1920w",
    width: 1920,
    height: 1440,
    licenceCheckedOn: "2026-12-15"
  },
  "new-hampshire-motor-speedway": {
    alt: "The grandstand and infield campers beside the track at New Hampshire Motor Speedway, with wooded hills behind.",
    caption:
      "The grandstand and infield at the track then named New Hampshire International Speedway (2007).",
    author: "SayCheeeeeese",
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:New_Hampshire_International_Speedway_(2007).jpg",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:New_Hampshire_International_Speedway_(2007).jpg",
    seriesScope: ["nascar"],
    src: "/images/nascar/new-hampshire-motor-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/new-hampshire-motor-speedway/photo-640.webp 640w, /images/nascar/new-hampshire-motor-speedway/photo-1280.webp 1280w, /images/nascar/new-hampshire-motor-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1440,
    licenceCheckedOn: "2026-12-15"
  },
  "watkins-glen-international": {
    alt: "The Watkins Glen International track curving past red and yellow painted kerbs and a large I Love NY graphic on the infield, with an empty grandstand and the hills beyond.",
    caption:
      "Kerbs and the infield graphic at Watkins Glen International (2021).",
    author: "United Autosports",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Watkins_Glen_-_2021_6_Hours_of_Watkins_Glen.jpg",
    seriesScope: "agnostic",
    src: "/images/nascar/watkins-glen-international/photo-1920.webp",
    srcSet:
      "/images/nascar/watkins-glen-international/photo-640.webp 640w, /images/nascar/watkins-glen-international/photo-1280.webp 1280w, /images/nascar/watkins-glen-international/photo-1920.webp 1920w",
    width: 1920,
    height: 1278,
    licenceCheckedOn: "2026-12-15"
  },
  "iowa-speedway": {
    alt: "The pit area at Iowa Speedway with the scoring pylon above a line of cars and crews.",
    caption: "The pit area and scoring pylon at Iowa Speedway (2007).",
    author: "Matt Owen",
    licence: "CC BY 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Pit_Area_(530140459).jpg",
    seriesScope: ["nascar"],
    src: "/images/nascar/iowa-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/iowa-speedway/photo-640.webp 640w, /images/nascar/iowa-speedway/photo-1280.webp 1280w, /images/nascar/iowa-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1277,
    licenceCheckedOn: "2026-12-15"
  },
  "san-diego-street-course": {
    alt: "The aircraft carrier USS Carl Vinson moored behind the concrete wall and catch fence of the Naval Base Coronado street course, with a fire engine parked at the fence and the empty track in front.",
    caption:
      "The street course wall on Naval Base Coronado, with USS Carl Vinson alongside (2026).",
    author: "Mass Communication Specialist Seaman Arianna Nieves, US Navy",
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:Naval_Base_Coronado_Hosts_NASCAR_San_Diego_Weekend_(11)_9763654.jpg",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Naval_Base_Coronado_Hosts_NASCAR_San_Diego_Weekend_(11)_9763654.jpg",
    seriesScope: "agnostic",
    src: "/images/nascar/san-diego-street-course/photo-1920.webp",
    srcSet:
      "/images/nascar/san-diego-street-course/photo-640.webp 640w, /images/nascar/san-diego-street-course/photo-1280.webp 1280w, /images/nascar/san-diego-street-course/photo-1920.webp 1920w",
    width: 1920,
    height: 1143,
    licenceCheckedOn: "2026-12-15"
  },
  "indianapolis-motor-speedway": {
    alt: "The Yard of Bricks across the start-finish line at Indianapolis Motor Speedway, looking down the empty front stretch between the two grandstands.",
    caption:
      "The Yard of Bricks and the empty front stretch at Indianapolis Motor Speedway.",
    author: "Mike Kalasnik",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Indianapolis_Motor_Speedway_November_2018_(31245565117).jpg",
    seriesScope: "agnostic",
    src: "/images/nascar/indianapolis-motor-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/indianapolis-motor-speedway/photo-640.webp 640w, /images/nascar/indianapolis-motor-speedway/photo-1280.webp 1280w, /images/nascar/indianapolis-motor-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1280,
    licenceCheckedOn: "2026-12-15"
  },
  "world-wide-technology-raceway-gateway": {
    alt: "The tower and timing building beside the oval at the Illinois track now named World Wide Technology Raceway, with spectators on the roof and the empty track behind a catch fence.",
    caption:
      "The tower beside the oval at World Wide Technology Raceway, then named Gateway Motorsports Park (2014).",
    author: "Stl66dmk",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Gateway_MSP_Circle_Track_Tower.jpg",
    seriesScope: ["nascar"],
    src: "/images/nascar/world-wide-technology-raceway-gateway/photo-1920.webp",
    srcSet:
      "/images/nascar/world-wide-technology-raceway-gateway/photo-640.webp 640w, /images/nascar/world-wide-technology-raceway-gateway/photo-1280.webp 1280w, /images/nascar/world-wide-technology-raceway-gateway/photo-1920.webp 1920w",
    width: 1920,
    height: 1440,
    licenceCheckedOn: "2026-12-15"
  }
}

/**
 * The photograph of the series hub's hero. It is the Daytona International
 * Speedway photograph: the empty pit road and tri-oval grandstand.
 */
export const NASCAR_HUB_HERO_PHOTO: NascarVenuePhoto =
  NASCAR_VENUE_PHOTOS["daytona-international-speedway"]

/**
 * The photograph for a venue. NASCAR's own files come first. A circuit that
 * already has a hero photograph on its hub or on an IndyCar page, and which
 * NASCAR races at too (Circuit of the Americas, Kansas, Nashville and
 * Phoenix), shows that same photograph: it is the
 * same venue, so the file is not filed under a second circuit.
 */
const REUSED_ALT: Readonly<Record<string, string>> = {
  "circuit-of-the-americas":
    "A raised view over Circuit of the Americas: the track curving past red, white and blue kerbs in the foreground, with green infield and the rest of the circuit beyond."
}

/** Venues with no file of their own, which borrow one as described above. */
const REUSED_VENUE_SLUGS = [
  "circuit-of-the-americas",
  "kansas-speedway",
  "nashville-superspeedway",
  "phoenix-raceway"
] as const

const REUSED_CIRCUIT_PHOTOS = [
  ...circuitOfTheAmericas,
  ...nashvilleSuperspeedway
]

export function nascarVenuePhoto(venueSlug: string): IndyCarPhotoImage | null {
  const own = NASCAR_VENUE_PHOTOS[venueSlug]
  if (own) return own
  const indyCar = INDYCAR_VENUE_PHOTOS[venueSlug]?.hero
  if (indyCar) return indyCar
  const hub = REUSED_CIRCUIT_PHOTOS.find(
    photo => photo.circuitSlug === venueSlug && photo.slot === "photo-hero"
  )
  if (!hub) return null
  const widest = hub.sizes[hub.sizes.length - 1]
  const alt = hub.alt ?? REUSED_ALT[venueSlug]
  if (!widest || !alt) return null
  return {
    alt,
    caption: hub.caption ?? alt,
    author: hub.author,
    licence: hub.licence,
    licenceUrl: hub.licenceUrl,
    commonsUrl: hub.sourcePageUrl,
    seriesScope: hub.seriesScope,
    src: circuitPhotoSrc(hub, widest.width),
    srcSet: circuitPhotoSrcSet(hub),
    width: widest.width,
    height: widest.height
  }
}

/** Every NASCAR venue with a photograph, by venue slug. */
export function nascarVenuePhotos(): {
  venueSlug: string
  photo: IndyCarPhotoImage
}[] {
  return [...Object.keys(NASCAR_VENUE_PHOTOS), ...REUSED_VENUE_SLUGS].flatMap(
    venueSlug => {
      const photo = nascarVenuePhoto(venueSlug)
      return photo ? [{ venueSlug, photo }] : []
    }
  )
}
