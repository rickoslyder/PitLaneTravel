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
import {
  circuitPhotoSrc,
  circuitPhotoSrcSet,
  findCircuitPhoto
} from "@/data/circuit-photos"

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
    src: "/images/nascar/echopark-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/echopark-speedway/photo-640.webp 640w, /images/nascar/echopark-speedway/photo-1280.webp 1280w, /images/nascar/echopark-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1286,
    licenceCheckedOn: "2026-12-15"
  },
  "darlington-raceway": {
    alt: "Cars rolling down pit road at Darlington Raceway with crews at the wall and grandstands behind.",
    caption: "Pit road at Darlington Raceway on Southern 500 weekend (2015).",
    author: "Sgt. 1st Class Brian Hamilton, US Army",
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:NASCAR_Xfinity_Series_Pit_Stops_Darlington_2015.jpg",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:NASCAR_Xfinity_Series_Pit_Stops_Darlington_2015.jpg",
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
    src: "/images/nascar/bristol-motor-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/bristol-motor-speedway/photo-640.webp 640w, /images/nascar/bristol-motor-speedway/photo-1280.webp 1280w, /images/nascar/bristol-motor-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1440,
    licenceCheckedOn: "2026-12-15"
  },
  "martinsville-speedway": {
    alt: "Cars lined up on the backstretch pit road at Martinsville Speedway with a full grandstand behind the wall.",
    caption: "The backstretch pit road at Martinsville Speedway.",
    author: "Art10",
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:Martinsville_Backstretch.JPG",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Martinsville_Backstretch.JPG",
    src: "/images/nascar/martinsville-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/martinsville-speedway/photo-640.webp 640w, /images/nascar/martinsville-speedway/photo-1280.webp 1280w, /images/nascar/martinsville-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1277,
    licenceCheckedOn: "2026-12-15"
  },
  "talladega-superspeedway": {
    alt: "Two stock cars racing past the packed front-stretch grandstands at Talladega Superspeedway on a sunny day.",
    caption:
      "Racing past the front-stretch grandstands at Talladega Superspeedway (2010).",
    author: "Carol M. Highsmith",
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:The_Talladega_Superspeedway_Race,_Talladega,_Alabama_LCCN2010638580.tif",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:The_Talladega_Superspeedway_Race,_Talladega,_Alabama_LCCN2010638580.tif",
    src: "/images/nascar/talladega-superspeedway/photo-1920.webp",
    srcSet:
      "/images/nascar/talladega-superspeedway/photo-640.webp 640w, /images/nascar/talladega-superspeedway/photo-1280.webp 1280w, /images/nascar/talladega-superspeedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1230,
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
    src: "/images/nascar/charlotte-motor-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/charlotte-motor-speedway/photo-640.webp 640w, /images/nascar/charlotte-motor-speedway/photo-1280.webp 1280w, /images/nascar/charlotte-motor-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1280,
    licenceCheckedOn: "2026-12-15"
  },
  "north-wilkesboro-speedway": {
    alt: "Two cars on track at North Wilkesboro Speedway, seen from the grandstand steps over the turn and the infield garages.",
    caption:
      "The turn and infield at North Wilkesboro Speedway from the grandstand (2011).",
    author: "Glenn Courtney",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:North_Wilksboro_Speedway_April_2011.jpg",
    src: "/images/nascar/north-wilkesboro-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/north-wilkesboro-speedway/photo-640.webp 640w, /images/nascar/north-wilkesboro-speedway/photo-1280.webp 1280w, /images/nascar/north-wilkesboro-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1286,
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
    src: "/images/nascar/new-hampshire-motor-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/new-hampshire-motor-speedway/photo-640.webp 640w, /images/nascar/new-hampshire-motor-speedway/photo-1280.webp 1280w, /images/nascar/new-hampshire-motor-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1440,
    licenceCheckedOn: "2026-12-15"
  },
  "watkins-glen-international": {
    alt: "Cars through the first corner at Watkins Glen International during a sports-car race, seen from the grandstand.",
    caption: "Turn 1 at Watkins Glen International during an IMSA race (2025).",
    author: "Cyberwolf",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:2025_Watkins_glen_imsa_race_turn_1_gtd.jpg",
    src: "/images/nascar/watkins-glen-international/photo-1920.webp",
    srcSet:
      "/images/nascar/watkins-glen-international/photo-640.webp 640w, /images/nascar/watkins-glen-international/photo-1280.webp 1280w, /images/nascar/watkins-glen-international/photo-1920.webp 1920w",
    width: 1920,
    height: 1080,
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
    src: "/images/nascar/iowa-speedway/photo-1920.webp",
    srcSet:
      "/images/nascar/iowa-speedway/photo-640.webp 640w, /images/nascar/iowa-speedway/photo-1280.webp 1280w, /images/nascar/iowa-speedway/photo-1920.webp 1920w",
    width: 1920,
    height: 1277,
    licenceCheckedOn: "2026-12-15"
  },
  "san-diego-street-course": {
    alt: "Cars on the Naval Base Coronado street course, seen through a catch fence, with sponsor boards along the wall.",
    caption:
      "The street course on Naval Base Coronado during NASCAR race weekend (2026).",
    author: "Mass Communication Specialist 2nd Class August Clawson, US Navy",
    licence: "Public domain",
    licenceUrl:
      "https://commons.wikimedia.org/wiki/File:NASCAR_Races_on_Naval_Base_Coronado_(7)_9762776.jpg",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:NASCAR_Races_on_Naval_Base_Coronado_(7)_9762776.jpg",
    src: "/images/nascar/san-diego-street-course/photo-1920.webp",
    srcSet:
      "/images/nascar/san-diego-street-course/photo-640.webp 640w, /images/nascar/san-diego-street-course/photo-1280.webp 1280w, /images/nascar/san-diego-street-course/photo-1920.webp 1920w",
    width: 1920,
    height: 1080,
    licenceCheckedOn: "2026-12-15"
  }
}

/** The photograph of the series hub's hero. It shows Daytona International Speedway. */
export const NASCAR_HUB_HERO_PHOTO: NascarVenuePhoto = {
  alt: "The field running the front stretch at the 2024 Daytona 500 as seen from above, past the DAYTONA lettering on the infield grass, with the grandstands full below.",
  caption:
    "The field on the front stretch at the 2024 Daytona 500, from above.",
  author: "JazzyJoeyD",
  licence: "CC BY-SA 4.0",
  licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  commonsUrl: "https://commons.wikimedia.org/wiki/File:2024_Daytona_500.jpg",
  src: "/images/nascar/series-hub/photo-1920.webp",
  srcSet:
    "/images/nascar/series-hub/photo-640.webp 640w, /images/nascar/series-hub/photo-1280.webp 1280w, /images/nascar/series-hub/photo-1920.webp 1920w",
  width: 1920,
  height: 1081,
  licenceCheckedOn: "2026-12-15"
}

/**
 * The photograph for a venue. NASCAR's own files come first. A circuit that
 * already has a hero photograph on its hub or on an IndyCar page, and which
 * NASCAR races at too (Circuit of the Americas, Indianapolis, Kansas,
 * Nashville, Phoenix and Gateway), shows that same photograph: it is the
 * same venue, so the file is not filed under a second circuit.
 */
const REUSED_ALT: Readonly<Record<string, string>> = {
  "circuit-of-the-americas":
    "A raised view over Circuit of the Americas: the track curving past red, white and blue kerbs in the foreground, with green infield and the rest of the circuit beyond."
}

export function nascarVenuePhoto(venueSlug: string): IndyCarPhotoImage | null {
  const own = NASCAR_VENUE_PHOTOS[venueSlug]
  if (own) return own
  const indyCar = INDYCAR_VENUE_PHOTOS[venueSlug]?.hero
  if (indyCar) return indyCar
  const hub = findCircuitPhoto(venueSlug, "photo-hero")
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
    src: circuitPhotoSrc(hub, widest.width),
    srcSet: circuitPhotoSrcSet(hub),
    width: widest.width,
    height: widest.height
  }
}
