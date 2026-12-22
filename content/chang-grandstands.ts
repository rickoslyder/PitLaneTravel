/*
 * Chang International Circuit grandstand guide content.
 *
 * This venue is MotoGP, so it is not wired into the Formula 1-only "Where to
 * sit" block on the circuit hub. The guide page, the guides index and the
 * sitemap are the only places this content appears.
 */

import { formatDistanceKm } from "@/lib/format-distance"

export const CHANG_CIRCUIT_NAME = "Chang International Circuit"

export const CHANG_GRANDSTAND_LENGTH_KM = 4.554

/**
 * Page-level access note, Chang only. The official length is rendered through
 * `formatDistanceKm` so miles stay a conversion and are never hand-written.
 */
export function changGrandstandAccessNote(): string {
  const length = formatDistanceKm(CHANG_GRANDSTAND_LENGTH_KM, {
    style: "long"
  })
  return [
    "The Grand Prix of Thailand is at Chang International Circuit in Buriram on March 5–7, 2027.",
    `Official MotoGP circuit notes describe a layout of ${length} with 12 turns and room for 100,000 people and grandstands around the circuit.`,
    "Official Thai GP and official MotoGP ticket pages treat these as three-day grandstand tickets.",
    "Open seating applies: choose any available seat when you arrive.",
    "Official ticket terms admit children under 110 cm free with a paying adult, but they may not occupy a grandstand seat.",
    "Official listings describe the Main, Side, Yamaha, Chantra, Marquez and Quartararo stands as partly covered, and as having a television screen in view.",
    "Official MotoGP notes describe the weather as typically hot and humid.",
    "Check the official ticket pages for current sale status."
  ].join(" ")
}

export interface ChangGrandstandSource {
  label: string
  href: string
}

export const CHANG_GRANDSTAND_SOURCES: readonly ChangGrandstandSource[] = [
  {
    label: "Official MotoGP Thailand grandstand map",
    href: "https://www.motogpthailand.com/en/map-of-the-grandstands-40"
  },
  {
    label: "Official MotoGP tickets",
    href: "https://tickets.motogp.com/en/22001-thailand/"
  },
  {
    label: "MotoGP Premier packages for the 2027 Thai Grand Prix",
    href: "https://motogppremier.motogp.com/2027-motogp-thailand"
  },
  {
    label: "MotoGP Premier Hero package",
    href: "https://motogppremier.motogp.com/2027-motogp-thailand/hero"
  },
  {
    label: "MotoGP Premier Rookie package",
    href: "https://motogppremier.motogp.com/2027-motogp-thailand/rookie"
  },
  {
    label: "Official MotoGP event notes",
    href: "https://www.motogp.com/en/calendar/2026/event/thailand/364a0bd9-d3c2-4ab3-a4cd-211ff469953e"
  }
]

export interface ChangGrandstandPhoto {
  src: string
  alt: string
  caption: string
  author: string
  licence: string
  licenceUrl: string
  /** The file page: Wikimedia Commons, or the site named in `sourceName`. */
  sourceUrl: string
  sourceName?: string
  width: number
  height: number
}

export const CHANG_GRANDSTAND_PAGE_PHOTO: ChangGrandstandPhoto = {
  src: "/images/circuits/chang-international-circuit/grandstands/chang-circuit-grandstand-view-2015.webp",
  alt: "View from under a grandstand roof over the empty main straight and infield at Chang International Circuit in Buriram, with blue sky and cloud beyond.",
  caption:
    "Looking down the main straight from a grandstand at Chang International Circuit, Buriram, 2015.",
  author: "::::=UT=::::",
  licence: "CC BY-SA 3.0",
  licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
  sourceUrl:
    "https://commons.wikimedia.org/wiki/File:Isan,_Mueang_Buri_Ram_District,_Buri_Ram_31000,_Thailand_-_panoramio_(8).jpg",
  width: 1600,
  height: 900
}

export const CHANG_GRANDSTAND_MAIN_STAND_PHOTO: ChangGrandstandPhoto = {
  src: "/images/circuits/chang-international-circuit/grandstands/chang-circuit-start-finish-straight-2018.webp",
  alt: "Fans on a grandstand terrace watch a MotoGP rider cross the start-finish line, with the infield loop and back section of Chang International Circuit behind.",
  caption:
    "The start-finish straight and infield at Chang International Circuit during the February 2018 MotoGP test.",
  author: "Box Repsol",
  licence: "CC BY 2.0",
  licenceUrl: "https://creativecommons.org/licenses/by/2.0",
  sourceUrl: "https://www.flickr.com/photos/box_repsol/38505981650/",
  sourceName: "Flickr",
  width: 1600,
  height: 900
}
