/**
 * Photographs used by the Indianapolis 500 first-timer guide. Each is a crop
 * of a Wikimedia Commons file, hosted on this site. The public credits page
 * lists them too.
 */

export interface IndycarGuidePhoto {
  id: "pagoda" | "pylon" | "carb-day"
  src: string
  width: number
  height: number
  alt: string
  author: string
  licence: string
  licenceUrl: string
  commonsUrl: string
}

export const INDY_500_FIRST_TIMER_PHOTOS: Record<
  IndycarGuidePhoto["id"],
  IndycarGuidePhoto
> = {
  pagoda: {
    id: "pagoda",
    src: "/images/guides/indycar/ims-pagoda-victory-podium.webp",
    width: 960,
    height: 720,
    alt: "The Pagoda at Indianapolis Motor Speedway seen from below, with the round Victory Podium in front (2021).",
    author: "CantingWall3286",
    licence: "CC0",
    licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Indianapolis_Motor_Speedway_Victory_Circle.jpg"
  },
  pylon: {
    id: "pylon",
    src: "/images/guides/indycar/ims-scoring-pylon.webp",
    width: 960,
    height: 720,
    alt: "The scoring pylon and grandstands beside the front straight at Indianapolis Motor Speedway (2018).",
    author: "Zach Catanzareti Photo",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:Frontstretch_of_Indianapolis_Motor_Speedway_(40652603200).jpg"
  },
  "carb-day": {
    id: "carb-day",
    src: "/images/guides/indycar/ims-carb-day-pit-stop.webp",
    width: 800,
    height: 450,
    alt: "A Carb Day pit stop at Indianapolis Motor Speedway, with the Pagoda and grandstands behind (2017).",
    author: "NaBUru38",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    commonsUrl:
      "https://commons.wikimedia.org/wiki/File:2017_Indianapolis_500_Carb_Day_Pit_Stop_Challenge_-_07.jpg"
  }
}
